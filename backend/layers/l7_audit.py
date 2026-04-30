# backend/layers/l7_audit.py

import uuid
import json
import hashlib
import pandas as pd
from datetime import datetime
from typing import Any, Optional


class AuditTrail:
    """
    Logs every transformation applied to every dataset.
    Provides full traceability: raw value → final value + rule applied.
    """

    def __init__(self):
        self._log: list[dict] = []

    def record(
        self,
        dataset_id:   str,
        row_index:    Optional[int],
        field:        str,
        original:     Any,
        transformed:  Any,
        rule_applied: str,
        confidence_before: Optional[float] = None,
        confidence_after:  Optional[float] = None,
    ):
        self._log.append({
            'transform_id':       str(uuid.uuid4()),
            'dataset_id':         dataset_id,
            'row_index':          row_index,
            'field':              field,
            'original_value':     str(original),
            'transformed_value':  str(transformed),
            'rule_applied':       rule_applied,
            'confidence_before':  confidence_before,
            'confidence_after':   confidence_after,
            'timestamp':          datetime.utcnow().isoformat(),
        })

    def get_log(self, dataset_id: Optional[str] = None) -> list[dict]:
        if dataset_id:
            return [e for e in self._log if e['dataset_id'] == dataset_id]
        return self._log

    def export_json(self) -> str:
        return json.dumps(self._log, indent=2, default=str)

    def to_dataframe(self) -> pd.DataFrame:
        return pd.DataFrame(self._log)


class ConflictResolver:
    """
    Resolves conflicts when two datasets overlap in date range.
    Default strategy: higher-confidence dataset wins.
    """

    @staticmethod
    def find_overlaps(ds1: dict, ds2: dict) -> pd.DataFrame:
        """
        Merge two normalized DataFrames on date.
        Returns rows where the same date appears in both datasets
        with different amounts.
        """
        df1 = ds1['df'][['date', 'amount_base', 'category']].copy()
        df2 = ds2['df'][['date', 'amount_base', 'category']].copy()

        df1['_source'] = ds1['label']
        df2['_source'] = ds2['label']

        merged = pd.merge(df1, df2, on='date', suffixes=('_1', '_2'))
        conflicts = merged[
            abs(merged['amount_base_1'] - merged['amount_base_2']) > 0.01
        ].copy()

        conflicts['conflict_delta'] = (
            conflicts['amount_base_1'] - conflicts['amount_base_2']
        ).abs().round(2)

        return conflicts

    @staticmethod
    def resolve(ds1: dict, ds2: dict, strategy: str = 'confidence') -> dict:
        """
        Return the dataset that should be used as authoritative.
        strategy: 'confidence' | 'label_1' | 'label_2' | 'higher_amount'
        """
        if strategy == 'confidence':
            return ds1 if ds1.get('confidence', 1.0) >= ds2.get('confidence', 1.0) else ds2
        elif strategy == 'label_1':
            return ds1
        elif strategy == 'label_2':
            return ds2
        elif strategy == 'higher_amount':
            s1 = ds1['df']['amount_base'].sum()
            s2 = ds2['df']['amount_base'].sum()
            return ds1 if s1 >= s2 else ds2
        return ds1


def generate_payload_hash(payload: dict) -> str:
    """
    SHA-256 hash of the AI input payload.
    Used as Redis cache key — same data = no repeat API call.
    """
    serialized = json.dumps(payload, sort_keys=True, default=str)
    return hashlib.sha256(serialized.encode()).hexdigest()


# Global audit trail instance
audit = AuditTrail()
