# backend/layers/l2_cleaning.py

import pandas as pd
import numpy as np
import re
from typing import Tuple

try:
    import ftfy
except ImportError:
    ftfy = None

NULL_THRESHOLD = 0.80        # drop columns with >80% nulls
DUP_DESCRIPTION_RATIO = 85  # rapidfuzz score threshold for near-duplicate descriptions


def clean_dataset(df: pd.DataFrame) -> Tuple[pd.DataFrame, dict]:
    """
    Full cleaning pipeline. Returns (cleaned_df, cleaning_report).
    cleaning_report contains confidence score and list of changes made.
    """
    report = {
        'changes': [],
        'rows_before': len(df),
        'cols_before': len(df.columns),
    }

    df = df.copy()

    # Step 1: Fix broken unicode strings
    df = _fix_unicode(df, report)

    # Step 2: Strip whitespace from all string columns
    df = _strip_whitespace(df, report)

    # Step 3: Drop fully empty rows and columns
    df = _drop_empty(df, report)

    # Step 4: Detect and fix header shift (first row is data, not headers)
    df = _fix_header_shift(df, report)

    # Step 5: Remove footer totals (last row with "Total", "Sum", "Grand Total")
    df = _remove_footer(df, report)

    # Step 6: Drop columns with >80% null values
    df = _drop_high_null_cols(df, report)

    # Step 7: Clean numeric columns (remove commas, currency symbols, parentheses)
    df = _clean_numeric_columns(df, report)

    # Step 8: Remove exact duplicate rows
    df = _remove_exact_duplicates(df, report)

    # Step 9: Flag near-duplicate transactions (same date + amount + similar description)
    df = _flag_near_duplicates(df, report)

    report['rows_after'] = len(df)
    report['cols_after'] = len(df.columns)
    report['confidence_score'] = _compute_confidence(report)

    return df, report


# ─── Individual cleaning steps ───────────────────────────────────────────────

def _fix_unicode(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    str_cols = df.select_dtypes(include='object').columns
    for col in str_cols:
        if ftfy:
            df[col] = df[col].apply(lambda x: ftfy.fix_text(str(x)) if pd.notna(x) else x)
    report['changes'].append('unicode_fixed')
    return df


def _strip_whitespace(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    str_cols = df.select_dtypes(include='object').columns
    df[str_cols] = df[str_cols].apply(lambda c: c.str.strip())
    df.columns = [str(c).strip() for c in df.columns]
    report['changes'].append('whitespace_stripped')
    return df


def _drop_empty(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    before = df.shape
    df = df.dropna(how='all')       # rows where every value is null
    df = df.loc[:, df.notna().any()]  # cols where every value is null
    df = df.reset_index(drop=True)
    if df.shape != before:
        report['changes'].append(f'dropped_empty: {before[0]-df.shape[0]} rows, {before[1]-df.shape[1]} cols')
    return df


def _fix_header_shift(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    """If first data row looks like a header row, shift it up."""
    if df.empty:
        return df

    first_row = df.iloc[0].astype(str)
    numeric_count = sum(1 for v in first_row if _is_numeric_string(v))
    numeric_ratio = numeric_count / max(len(first_row), 1)

    # If first row has <30% numeric values and current header has >50% numeric
    current_header_numeric = sum(1 for c in df.columns if _is_numeric_string(str(c)))
    current_header_numeric_ratio = current_header_numeric / max(len(df.columns), 1)

    if current_header_numeric_ratio > 0.5 and numeric_ratio < 0.3:
        df.columns = df.iloc[0].astype(str).tolist()
        df = df[1:].reset_index(drop=True)
        report['changes'].append('header_shift_fixed')

    return df


def _remove_footer(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    """Remove rows that are summary/total rows at the bottom."""
    if df.empty:
        return df

    FOOTER_KEYWORDS = ['total', 'grand total', 'sum', 'subtotal', 'net total', 'closing']

    def is_footer_row(row):
        for val in row.astype(str):
            if any(kw in val.lower() for kw in FOOTER_KEYWORDS):
                return True
        return False

    # Check last 5 rows only
    tail_indices = df.tail(5).index.tolist()
    footer_indices = [i for i in tail_indices if is_footer_row(df.loc[i])]

    if footer_indices:
        df = df.drop(index=footer_indices).reset_index(drop=True)
        report['changes'].append(f'footer_removed: {len(footer_indices)} rows')

    return df


def _drop_high_null_cols(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    """Drop columns where more than NULL_THRESHOLD % of values are null."""
    null_pct = df.isnull().mean()
    drop_cols = null_pct[null_pct > NULL_THRESHOLD].index.tolist()
    if drop_cols:
        df = df.drop(columns=drop_cols)
        report['changes'].append(f'high_null_cols_dropped: {drop_cols}')
    return df


def _clean_numeric_columns(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    """
    Detect columns that should be numeric and clean them.
    Handles: 1,20,000 | (500) | ₹1200 | 1.200,50 | -500
    """
    for col in df.columns:
        if df[col].dtype == object:
            sample = df[col].dropna().head(30).astype(str)
            cleaned = sample.apply(_parse_number)
            valid_ratio = cleaned.notna().mean()
            if valid_ratio >= 0.7:
                df[col] = df[col].apply(_parse_number)
                report['changes'].append(f'numeric_cleaned: {col}')
    return df


def _remove_exact_duplicates(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    before = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    removed = before - len(df)
    if removed > 0:
        report['changes'].append(f'exact_duplicates_removed: {removed}')
    return df


def _flag_near_duplicates(df: pd.DataFrame, report: dict) -> pd.DataFrame:
    """
    Flag rows that might be duplicate payments:
    same date + same amount + description similarity > 85%
    Uses rapidfuzz for fuzzy string matching.
    """
    try:
        from rapidfuzz import fuzz
    except ImportError:
        return df

    # Find date and amount columns
    date_col = _find_col(df, ['date', 'txn dt', 'value date'])
    amt_col = _find_col(df, ['amount', 'amt', 'dr amt', 'credit', 'debit'])
    desc_col = _find_col(df, ['description', 'narration', 'particulars'])

    if not all([date_col, amt_col, desc_col]):
        return df

    df['_is_near_dup'] = False
    flagged = []

    for i in range(len(df)):
        if i in flagged:
            continue
        for j in range(i + 1, min(i + 50, len(df))):  # check next 50 rows only
            if j in flagged:
                continue
            try:
                same_date = str(df.at[i, date_col]) == str(df.at[j, date_col])
                same_amt = abs(float(df.at[i, amt_col] or 0) - float(df.at[j, amt_col] or 0)) < 0.01
                sim_desc = fuzz.token_sort_ratio(
                    str(df.at[i, desc_col]),
                    str(df.at[j, desc_col])
                ) > DUP_DESCRIPTION_RATIO

                if same_date and same_amt and sim_desc:
                    df.at[j, '_is_near_dup'] = True
                    flagged.append(j)
            except (ValueError, TypeError):
                continue

    near_dup_count = df['_is_near_dup'].sum()
    if near_dup_count > 0:
        report['changes'].append(f'near_duplicates_flagged: {near_dup_count}')

    return df


# ─── Helpers ─────────────────────────────────────────────────────────────────

def _parse_number(val) -> float:
    """Parse messy number strings into float."""
    if pd.isna(val):
        return np.nan
    s = str(val).strip()
    # Remove currency symbols and spaces
    s = re.sub(r'[₹$€£¥\s]', '', s)
    # Handle negative in parentheses: (500) → -500
    if s.startswith('(') and s.endswith(')'):
        s = '-' + s[1:-1]
    # Remove all commas (handles 1,20,000 and 1,200,000)
    s = s.replace(',', '')
    try:
        return float(s)
    except (ValueError, TypeError):
        return np.nan


def _is_numeric_string(s: str) -> bool:
    try:
        float(re.sub(r'[,₹$€£\s()]', '', s))
        return True
    except (ValueError, TypeError):
        return False


def _find_col(df: pd.DataFrame, candidates: list[str]) -> str | None:
    """Find the first column matching any candidate name (case-insensitive)."""
    cols_lower = {c.lower().strip(): c for c in df.columns}
    for cand in candidates:
        if cand.lower() in cols_lower:
            return cols_lower[cand.lower()]
    return None


def _compute_confidence(report: dict) -> float:
    """
    Confidence score formula:
    Starts at 1.0, penalized for each type of issue found.
    """
    score = 1.0
    changes = report['changes']

    if 'header_shift_fixed' in changes:
        score -= 0.08
    if any('footer_removed' in c for c in changes):
        score -= 0.05
    if any('high_null_cols_dropped' in c for c in changes):
        score -= 0.10
    if any('near_duplicates_flagged' in c for c in changes):
        score -= 0.08
    if any('exact_duplicates_removed' in c for c in changes):
        score -= 0.05

    rows_after = report.get('rows_after', report['rows_before'])
    row_loss_ratio = 1 - (rows_after / max(report['rows_before'], 1))
    score -= row_loss_ratio * 0.2   # penalize heavy row loss

    return round(max(score, 0.0), 2)
