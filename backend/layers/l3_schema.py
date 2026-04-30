# backend/layers/l3_schema.py

import re
import pandas as pd
from typing import Tuple

try:
    from rapidfuzz import process, fuzz
except ImportError:
    process = None
    fuzz = None

# ─── Synonym dictionary per field ────────────────────────────────────────────

FIELD_SYNONYMS = {
    'date': [
        'date', 'txn dt', 'transaction date', 'value date', 'posting date',
        'trans date', 'book date', 'entry date', 'trade date', 'effective date',
        'voucher date', 'bill date', 'invoice date',
    ],
    'amount': [
        'amount', 'amt', 'value', 'net amount', 'net amt', 'transaction amount',
        'txn amount', 'total', 'total amount',
    ],
    'debit': [
        'debit', 'dr', 'dr amt', 'withdrawal', 'debit amount', 'expense',
        'payment', 'paid', 'outflow', 'out',
    ],
    'credit': [
        'credit', 'cr', 'cr amt', 'deposit', 'credit amount', 'income',
        'receipt', 'inflow', 'in', 'received',
    ],
    'balance': [
        'balance', 'bal', 'closing balance', 'closing bal', 'running balance',
        'available balance', 'net balance', 'ledger balance',
    ],
    'description': [
        'description', 'narration', 'particulars', 'remarks', 'details',
        'memo', 'note', 'reference', 'ref', 'transaction description',
        'payment details', 'beneficiary', 'payee',
    ],
    'category': [
        'category', 'cat', 'type', 'head', 'cost center', 'account head',
        'gl code', 'expense type', 'cost type', 'ledger', 'account',
    ],
    'vendor': [
        'vendor', 'supplier', 'merchant', 'party', 'name', 'vendor name',
        'supplier name', 'company', 'payee name',
    ],
    'invoice_id': [
        'invoice', 'invoice no', 'invoice number', 'bill no', 'bill number',
        'voucher no', 'ref no', 'reference number', 'txn id', 'transaction id',
    ],
}

# ─── Date pattern registry ────────────────────────────────────────────────────

DATE_PATTERNS = [
    (r'^\d{2}/\d{2}/\d{4}$', 'DD/MM/YYYY'),
    (r'^\d{4}-\d{2}-\d{2}$', 'YYYY-MM-DD'),
    (r'^\d{2}-[A-Za-z]{3}-\d{2}$', 'DD-Mon-YY'),
    (r'^\d{2}-[A-Za-z]{3}-\d{4}$', 'DD-Mon-YYYY'),
    (r'^\d{2}\.\d{2}\.\d{4}$', 'DD.MM.YYYY'),
    (r'^\d{1,2}/\d{1,2}/\d{2}$', 'D/M/YY'),
    (r'^\d{8}$', 'YYYYMMDD'),
    (r'^[A-Za-z]{3} \d{1,2},? \d{4}$', 'Mon D YYYY'),
]

CURRENCY_SYMBOLS = {
    '₹': 'INR', '$': 'USD', '€': 'EUR',
    '£': 'GBP', '¥': 'JPY', '¢': 'USD',
    'د.إ': 'AED', 'ر.س': 'SAR',
}

CURRENCY_CODES = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AED', 'SAR', 'SGD', 'AUD']


def detect_schema(df: pd.DataFrame) -> dict:
    """
    Detect what each column represents.
    Returns mapping: { original_col_name: { field, confidence, sample } }
    """
    mapping = {}

    for col in df.columns:
        field, confidence, method = _map_column(col, df[col])
        mapping[col] = {
            'original': col,
            'field': field,
            'confidence': confidence,
            'method': method,
            'sample': df[col].dropna().head(3).tolist(),
            'dtype': str(df[col].dtype),
        }

    currency = detect_currency(df)
    return {
        'column_mapping': mapping,
        'detected_currency': currency,
        'mapped_fields': {v['field']: k for k, v in mapping.items() if v['field'] != 'unknown'},
    }


def _map_column(col_name: str, series: pd.Series) -> Tuple[str, float, str]:
    """Map a single column to a canonical field name."""
    col_lower = col_name.lower().strip()

    # 1. Exact match
    for field, aliases in FIELD_SYNONYMS.items():
        if col_lower in aliases:
            return field, 1.0, 'exact'

    # 2. Fuzzy match across all aliases
    if process and fuzz:
        all_aliases = [(alias, field) for field, aliases in FIELD_SYNONYMS.items() for alias in aliases]
        alias_list = [a[0] for a in all_aliases]

        result = process.extractOne(col_lower, alias_list, scorer=fuzz.token_sort_ratio)
        if result and result[1] >= 75:
            matched_alias = result[0]
            matched_field = next(f for a, f in all_aliases if a == matched_alias)
            return matched_field, round(result[1] / 100, 2), 'fuzzy'

    # 3. Content-based detection
    field, confidence = _detect_by_content(series)
    if field != 'unknown':
        return field, confidence, 'content'

    return 'unknown', 0.0, 'none'


def _detect_by_content(series: pd.Series) -> Tuple[str, float]:
    """Detect field type by examining actual cell values."""
    sample = series.dropna().head(30).astype(str)
    if sample.empty:
        return 'unknown', 0.0

    # Check if looks like dates
    date_hits = 0
    for val in sample:
        for pattern, _ in DATE_PATTERNS:
            if re.match(pattern, val.strip()):
                date_hits += 1
                break
    if date_hits / len(sample) > 0.7:
        return 'date', round(date_hits / len(sample), 2)

    # Check if purely numeric (likely amount)
    try:
        numeric = pd.to_numeric(sample.str.replace(',', '').str.replace('₹', ''), errors='coerce')
        if numeric.notna().mean() > 0.8:
            return 'amount', 0.75
    except Exception:
        pass

    # Long strings = likely description
    avg_len = sample.str.len().mean()
    if avg_len > 20:
        return 'description', 0.60

    return 'unknown', 0.0


def detect_currency(df: pd.DataFrame) -> str:
    """Scan all string columns for currency symbols or codes."""
    text_blob = ' '.join(
        df.select_dtypes(include='object')
          .head(50)
          .fillna('')
          .values.flatten()
          .tolist()
    )

    for symbol, code in CURRENCY_SYMBOLS.items():
        if symbol in text_blob:
            return code

    text_upper = text_blob.upper()
    for code in CURRENCY_CODES:
        if code in text_upper:
            return code

    return 'UNKNOWN'


def apply_mapping(df: pd.DataFrame, schema: dict) -> pd.DataFrame:
    """
    Rename columns to canonical names based on detected schema.
    Only renames columns with confidence >= 0.70.
    """
    rename_map = {}
    for original_col, info in schema['column_mapping'].items():
        if info['confidence'] >= 0.70 and info['field'] != 'unknown':
            canonical = info['field']
            # Avoid overwriting existing canonical columns
            if canonical not in rename_map.values():
                rename_map[original_col] = canonical

    return df.rename(columns=rename_map)
