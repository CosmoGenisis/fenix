# backend/layers/l0_intake.py

import pandas as pd
import chardet
import hashlib
import io
from pathlib import Path
from typing import Union

SUPPORTED_EXTENSIONS = {'.csv', '.tsv', '.xlsx', '.xls', '.json', '.txt'}


def detect_encoding(raw_bytes: bytes) -> str:
    """Detect file encoding using chardet. Falls back through common encodings."""
    result = chardet.detect(raw_bytes)
    confidence = result.get('confidence', 0)
    detected = result.get('encoding', 'utf-8')

    if confidence >= 0.75 and detected:
        return detected

    # Manual fallback order
    for enc in ['utf-8', 'utf-8-sig', 'latin-1', 'cp1252', 'iso-8859-1']:
        try:
            raw_bytes.decode(enc)
            return enc
        except (UnicodeDecodeError, LookupError):
            continue

    return 'utf-8'


def detect_file_type(raw_bytes: bytes, filename: str) -> str:
    """Detect true file type from bytes, not just extension."""
    ext = Path(filename).suffix.lower()
    try:
        import magic
        mime = magic.from_buffer(raw_bytes[:2048], mime=True)
        if 'spreadsheet' in mime or 'excel' in mime:
            return '.xlsx'
        if 'csv' in mime or 'plain' in mime:
            return '.csv'
        if 'json' in mime:
            return '.json'
    except Exception:
        pass
    return ext if ext in SUPPORTED_EXTENSIONS else '.csv'


def compute_file_hash(raw_bytes: bytes) -> str:
    """SHA-256 hash of file contents. Used as dedup key and cache key."""
    return hashlib.sha256(raw_bytes).hexdigest()


def parse_file(raw_bytes: bytes, filename: str) -> dict:
    """
    Main entry point. Parse any supported file into a dict of DataFrames.
    Returns: { sheet_name: pd.DataFrame } — always a dict even for CSV.
    """
    encoding = detect_encoding(raw_bytes)
    file_type = detect_file_type(raw_bytes, filename)
    file_hash = compute_file_hash(raw_bytes)

    sheets = {}

    if file_type in ('.xlsx', '.xls'):
        sheets = _parse_excel(raw_bytes, filename)

    elif file_type in ('.csv', '.tsv', '.txt'):
        sep = '\t' if file_type == '.tsv' else ','
        df = _parse_csv(raw_bytes, encoding, sep)
        sheets[Path(filename).stem] = df

    elif file_type == '.json':
        df = _parse_json(raw_bytes, encoding)
        sheets[Path(filename).stem] = df

    else:
        raise ValueError(f"Unsupported file type: {file_type}")

    return {
        'sheets': sheets,
        'file_hash': file_hash,
        'encoding': encoding,
        'file_type': file_type,
        'filename': filename,
        'total_sheets': len(sheets),
    }


def _parse_excel(raw_bytes: bytes, filename: str) -> dict:
    """Read all sheets from an Excel file."""
    buf = io.BytesIO(raw_bytes)
    engine = 'openpyxl' if filename.endswith('.xlsx') else 'xlrd'
    xl = pd.ExcelFile(buf, engine=engine)
    sheets = {}
    for sheet in xl.sheet_names:
        df = pd.read_excel(buf, sheet_name=sheet, engine=engine, header=0)
        if not df.empty:
            sheets[sheet] = df
    return sheets


def _parse_csv(raw_bytes: bytes, encoding: str, sep: str = ',') -> pd.DataFrame:
    """Parse CSV/TSV with encoding and separator detection."""
    buf = io.BytesIO(raw_bytes)
    try:
        df = pd.read_csv(buf, encoding=encoding, sep=sep,
                         on_bad_lines='skip', low_memory=False)
        # Auto-detect separator if only 1 column parsed (wrong sep)
        if len(df.columns) == 1:
            buf.seek(0)
            for alt_sep in [';', '|', '\t', ',']:
                if alt_sep == sep:
                    continue
                buf.seek(0)
                try:
                    df2 = pd.read_csv(buf, encoding=encoding, sep=alt_sep,
                                      on_bad_lines='skip')
                    if len(df2.columns) > 1:
                        return df2
                except Exception:
                    continue
    except UnicodeDecodeError:
        buf.seek(0)
        df = pd.read_csv(buf, encoding='latin-1', sep=sep, on_bad_lines='skip')
    return df


def _parse_json(raw_bytes: bytes, encoding: str) -> pd.DataFrame:
    """Parse JSON — handles both array-of-objects and nested structures."""
    import json
    data = json.loads(raw_bytes.decode(encoding))
    if isinstance(data, list):
        return pd.DataFrame(data)
    if isinstance(data, dict):
        # Try to find the array key
        for key, val in data.items():
            if isinstance(val, list) and len(val) > 0:
                return pd.DataFrame(val)
        return pd.DataFrame([data])
    raise ValueError("JSON structure not recognized as tabular data")
