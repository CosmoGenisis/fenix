# backend/layers/l1_registry.py

import uuid
from datetime import datetime
from typing import Optional
import pandas as pd


class DatasetRegistry:
    """
    Holds all datasets uploaded in a single analysis session.
    Each dataset is tagged with metadata for comparison.
    """

    def __init__(self):
        self._datasets: dict[str, dict] = {}

    def register(
        self,
        df: pd.DataFrame,
        label: str,
        file_hash: str,
        domain: str = 'expenses',        # expenses | payroll | sales | ecommerce
        granularity: str = 'monthly',    # daily | weekly | monthly | quarterly
        currency: str = 'INR',
        confidence: float = 1.0,
        source_filename: str = '',
    ) -> str:
        """Register a cleaned DataFrame into the session. Returns dataset_id."""
        dataset_id = str(uuid.uuid4())

        time_range = _detect_time_range(df)

        self._datasets[dataset_id] = {
            'id': dataset_id,
            'label': label,
            'file_hash': file_hash,
            'domain': domain,
            'granularity': granularity,
            'currency': currency,
            'confidence': confidence,
            'source_filename': source_filename,
            'time_range': time_range,
            'row_count': len(df),
            'col_count': len(df.columns),
            'registered_at': datetime.utcnow().isoformat(),
            'df': df,                   # in-memory; swap for DB ref in production
        }
        return dataset_id

    def get(self, dataset_id: str) -> Optional[dict]:
        return self._datasets.get(dataset_id)

    def get_df(self, dataset_id: str) -> Optional[pd.DataFrame]:
        ds = self._datasets.get(dataset_id)
        return ds['df'] if ds else None

    def all_ids(self) -> list[str]:
        return list(self._datasets.keys())

    def all_datasets(self) -> list[dict]:
        """Return metadata for all datasets (without the DataFrame)."""
        return [
            {k: v for k, v in ds.items() if k != 'df'}
            for ds in self._datasets.values()
        ]

    def summary(self) -> dict:
        return {
            'total_datasets': len(self._datasets),
            'datasets': self.all_datasets(),
        }


def _detect_time_range(df: pd.DataFrame) -> dict:
    """Auto-detect earliest and latest dates in the DataFrame."""
    date_cols = [c for c in df.columns if 'date' in str(c).lower()]
    if not date_cols:
        return {'start': None, 'end': None}
    col = date_cols[0]
    try:
        parsed = pd.to_datetime(df[col], errors='coerce', dayfirst=True).dropna()
        if parsed.empty:
            return {'start': None, 'end': None}
        return {
            'start': parsed.min().date().isoformat(),
            'end': parsed.max().date().isoformat(),
        }
    except Exception:
        return {'start': None, 'end': None}


# Singleton per request — in FastAPI use dependency injection
registry = DatasetRegistry()
