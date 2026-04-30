# backend/layers/l4_normalize.py

import re
import requests
import pandas as pd
import numpy as np
from dateutil import parser as dateparser
from functools import lru_cache
from typing import Optional
from datetime import date


# ─── Internal canonical schema ────────────────────────────────────────────────
# Every dataset becomes this structure before comparison.

CANONICAL_COLUMNS = [
    'date',             # datetime.date
    'amount',           # float, always positive
    'original_amount',  # float, as-is from source
    'currency',         # str, e.g. 'INR'
    'amount_base',      # float, converted to base currency
    'base_currency',    # str, target currency for comparison
    'description',      # str
    'category',         # str or None (filled by L5)
    'type',             # 'debit' | 'credit' | 'unknown'
    'vendor',           # str or None
    'invoice_id',       # str or None
    'source_dataset_id',# str UUID
    'source_label',     # str, human label
    'confidence',       # float 0-1
    '_is_near_dup',     # bool
]

BASE_CURRENCY = 'INR'   # change to your preferred base


def normalize(
    df: pd.DataFrame,
    schema: dict,
    dataset_id: str,
    dataset_label: str,
    source_currency: str = 'INR',
    confidence: float = 1.0,
) -> pd.DataFrame:
    """
    Convert a cleaned, schema-detected DataFrame into the canonical format.
    """
    mapped = schema.get('mapped_fields', {})
    out = pd.DataFrame()

    # ── Date ──────────────────────────────────────────────────────────────────
    date_col = mapped.get('date')
    if date_col and date_col in df.columns:
        out['date'] = df[date_col].apply(_parse_date)
    else:
        out['date'] = pd.NaT

    # ── Amount logic: handle separate debit/credit columns ───────────────────
    debit_col  = mapped.get('debit')
    credit_col = mapped.get('credit')
    amount_col = mapped.get('amount')

    if debit_col and credit_col:
        debit  = df[debit_col].apply(_to_float).fillna(0)
        credit = df[credit_col].apply(_to_float).fillna(0)
        out['amount']   = debit + credit
        out['type']     = np.where(debit > 0, 'debit', np.where(credit > 0, 'credit', 'unknown'))
    elif amount_col:
        amounts = df[amount_col].apply(_to_float)
        out['amount']   = amounts.abs()
        out['type']     = np.where(amounts < 0, 'debit', 'credit')
    else:
        out['amount'] = np.nan
        out['type']   = 'unknown'

    out['original_amount'] = out['amount'].copy()
    out['currency']        = source_currency

    # ── Forex conversion ─────────────────────────────────────────────────────
    if source_currency != BASE_CURRENCY:
        out['amount_base'] = out.apply(
            lambda r: _convert_currency(
                r['original_amount'], source_currency, BASE_CURRENCY,
                r['date'] if pd.notna(r['date']) else date.today()
            ), axis=1
        )
    else:
        out['amount_base'] = out['amount']

    out['base_currency'] = BASE_CURRENCY

    # ── Description ───────────────────────────────────────────────────────────
    desc_col = mapped.get('description')
    if desc_col and desc_col in df.columns:
        out['description'] = df[desc_col].astype(str).str.strip()
    else:
        out['description'] = ''

    # ── Optional fields ───────────────────────────────────────────────────────
    out['category']  = None
    out['vendor']    = df[mapped['vendor']].astype(str) if mapped.get('vendor') and mapped['vendor'] in df.columns else None
    out['invoice_id']= df[mapped['invoice_id']].astype(str) if mapped.get('invoice_id') and mapped['invoice_id'] in df.columns else None

    # ── Metadata ──────────────────────────────────────────────────────────────
    out['source_dataset_id'] = dataset_id
    out['source_label']      = dataset_label
    out['confidence']        = confidence
    out['_is_near_dup']      = df.get('_is_near_dup', False)

    # Drop rows where both date and amount are null
    out = out.dropna(subset=['amount'], how='any')
    out = out.reset_index(drop=True)

    return out


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _parse_date(val) -> Optional[date]:
    """Parse any date string into datetime.date. Returns None on failure."""
    if pd.isna(val):
        return None
    try:
        return dateparser.parse(str(val), dayfirst=True).date()
    except Exception:
        return None


def _to_float(val) -> float:
    """Convert messy number strings to float."""
    if pd.isna(val):
        return np.nan
    s = str(val).strip()
    s = re.sub(r'[₹$€£¥\s]', '', s)
    if s.startswith('(') and s.endswith(')'):
        s = '-' + s[1:-1]
    s = s.replace(',', '')
    try:
        return float(s)
    except (ValueError, TypeError):
        return np.nan


@lru_cache(maxsize=512)
def _get_fx_rate(from_ccy: str, to_ccy: str, on_date: str) -> float:
    """
    Fetch historical FX rate from Frankfurter API.
    Cached with lru_cache — same (from, to, date) is fetched once per session.
    Formula: amount_base = amount / rate
    """
    if from_ccy == to_ccy:
        return 1.0
    try:
        url = f'https://api.frankfurter.app/{on_date}'
        resp = requests.get(url, params={'from': from_ccy, 'to': to_ccy}, timeout=5)
        resp.raise_for_status()
        return resp.json()['rates'][to_ccy]
    except Exception:
        return 1.0   # fallback: no conversion


def _convert_currency(amount: float, from_ccy: str, to_ccy: str, on_date) -> float:
    """Convert amount using historical rate on the transaction date."""
    if pd.isna(amount):
        return np.nan
    date_str = on_date.isoformat() if hasattr(on_date, 'isoformat') else str(on_date)
    rate = _get_fx_rate(from_ccy, to_ccy, date_str)
    return round(amount * rate, 4)
