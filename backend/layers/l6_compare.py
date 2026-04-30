# backend/layers/l6_compare.py

import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
import warnings
from typing import Optional

try:
    from statsmodels.tsa.arima.model import ARIMA
    STATSMODELS_AVAILABLE = True
except ImportError:
    STATSMODELS_AVAILABLE = False

warnings.filterwarnings('ignore')


def run_comparison(datasets: list[dict]) -> dict:
    """
    Main entry point. Accepts list of { label, df } dicts.
    Returns full comparison report.
    """
    if len(datasets) < 1:
        raise ValueError("Provide at least 1 dataset.")

    dfs    = [d['df'] for d in datasets]
    labels = [d['label'] for d in datasets]

    combined = pd.concat(dfs, ignore_index=True)

    return {
        'per_dataset':       _per_dataset_summary(dfs, labels),
        'category_delta':    _category_delta(dfs, labels),
        'category_share':    _category_share(dfs, labels),
        'savings_rate':      _savings_rate(combined),
        'burn_rate':         _burn_rate(combined),
        'anomalies':         _detect_anomalies(combined),
        'duplicate_payments':_detect_duplicate_payments(combined),
        'forecast':          _forecast_next_period(combined),
        'variance_report':   _variance_report(dfs, labels),
    }


# ─── Per-dataset summary ──────────────────────────────────────────────────────

def _per_dataset_summary(dfs: list, labels: list) -> list:
    summaries = []
    for df, label in zip(dfs, labels):
        debits  = df[df['type'] == 'debit']['amount_base'].sum()
        credits = df[df['type'] == 'credit']['amount_base'].sum()
        summaries.append({
            'label':         label,
            'total_debit':   round(debits, 2),
            'total_credit':  round(credits, 2),
            'net':           round(credits - debits, 2),
            'transaction_count': len(df),
            'date_range': {
                'start': str(df['date'].min()),
                'end':   str(df['date'].max()),
            },
            'top_category': _top_category(df),
        })
    return summaries


def _top_category(df: pd.DataFrame) -> str:
    if 'category' not in df.columns or df['category'].isna().all():
        return 'Unknown'
    debits_by_cat = df[df['type'] == 'debit'].groupby('category')['amount_base'].sum()
    return debits_by_cat.idxmax() if len(debits_by_cat) > 0 else 'Unknown'


# ─── Category delta (core comparison formula) ────────────────────────────────

def _category_delta(dfs: list, labels: list) -> list:
    """
    Growth % formula: ((new - old) / old) * 100
    Compares every pair of datasets.
    """
    if len(dfs) < 2:
        return []

    results = []

    # Compare first dataset against each subsequent one
    base_label = labels[0]
    base_by_cat = dfs[0].groupby('category')['amount_base'].sum()

    for i in range(1, len(dfs)):
        comp_label  = labels[i]
        comp_by_cat = dfs[i].groupby('category')['amount_base'].sum()

        all_cats = set(base_by_cat.index) | set(comp_by_cat.index)

        for cat in all_cats:
            old_val = base_by_cat.get(cat, 0)
            new_val = comp_by_cat.get(cat, 0)

            if old_val == 0:
                growth_pct = 100.0 if new_val > 0 else 0.0
            else:
                growth_pct = round((new_val - old_val) / abs(old_val) * 100, 2)

            results.append({
                'category':    cat,
                'base_label':  base_label,
                'comp_label':  comp_label,
                'base_amount': round(old_val, 2),
                'comp_amount': round(new_val, 2),
                'delta_abs':   round(new_val - old_val, 2),
                'delta_pct':   growth_pct,
                'direction':   'up' if growth_pct > 0 else ('down' if growth_pct < 0 else 'flat'),
            })

    return sorted(results, key=lambda x: abs(x['delta_pct']), reverse=True)


# ─── Category share ───────────────────────────────────────────────────────────

def _category_share(dfs: list, labels: list) -> list:
    """
    Spend split formula: (category_total / grand_total) * 100
    """
    shares = []
    for df, label in zip(dfs, labels):
        total = df[df['type'] == 'debit']['amount_base'].sum()
        if total == 0:
            continue
        by_cat = df[df['type'] == 'debit'].groupby('category')['amount_base'].sum()
        for cat, amt in by_cat.items():
            shares.append({
                'dataset':    label,
                'category':   cat,
                'amount':     round(amt, 2),
                'share_pct':  round(amt / total * 100, 2),
            })
    return shares


# ─── Savings rate ────────────────────────────────────────────────────────────

def _savings_rate(df: pd.DataFrame) -> dict:
    """
    Savings rate formula: ((income - spend) / income) * 100
    Flag if savings_rate < 20%.
    """
    income = df[df['type'] == 'credit']['amount_base'].sum()
    spend  = df[df['type'] == 'debit']['amount_base'].sum()

    if income == 0:
        return {'savings_rate_pct': None, 'flag': False, 'income': 0, 'spend': round(spend, 2)}

    rate = round((income - spend) / income * 100, 2)
    return {
        'savings_rate_pct': rate,
        'income':           round(income, 2),
        'spend':            round(spend, 2),
        'saved':            round(income - spend, 2),
        'flag':             rate < 20,
        'flag_reason':      'Savings rate below 20%' if rate < 20 else None,
    }


# ─── Burn rate (rolling 30-day) ──────────────────────────────────────────────

def _burn_rate(df: pd.DataFrame) -> dict:
    """
    Burn rate = rolling 30-day total spend.
    Alert if current burn > 1.15x the average burn.
    """
    debits = df[df['type'] == 'debit'].copy()
    if debits.empty or 'date' not in debits.columns:
        return {}

    debits['date'] = pd.to_datetime(debits['date'])
    debits = debits.sort_values('date').set_index('date')

    rolling = debits['amount_base'].rolling('30D').sum()
    current_burn = float(rolling.iloc[-1]) if not rolling.empty else 0
    avg_burn     = float(rolling.mean()) if not rolling.empty else 0

    return {
        'current_30d_burn': round(current_burn, 2),
        'avg_30d_burn':     round(avg_burn, 2),
        'burn_ratio':       round(current_burn / avg_burn, 3) if avg_burn > 0 else None,
        'spike_flag':       current_burn > avg_burn * 1.15,
        'spike_reason':     f'Burn rate {round((current_burn/avg_burn-1)*100,1)}% above average' if current_burn > avg_burn * 1.15 else None,
    }


# ─── Anomaly detection — Isolation Forest ────────────────────────────────────

def _detect_anomalies(df: pd.DataFrame) -> list:
    """
    IsolationForest flags unusual transactions.
    contamination=0.05 means top 5% outliers are flagged.
    Features: amount_base, day_of_week, month
    """
    if len(df) < 10:
        return []

    df = df.copy()
    df['date'] = pd.to_datetime(df['date'], errors='coerce')
    df = df.dropna(subset=['date', 'amount_base'])

    df['day_of_week'] = df['date'].dt.dayofweek
    df['month']       = df['date'].dt.month

    features = df[['amount_base', 'day_of_week', 'month']].fillna(0)

    iso = IsolationForest(contamination=0.05, random_state=42, n_estimators=100)
    df['_anomaly_score'] = iso.fit_predict(features)

    anomalies = df[df['_anomaly_score'] == -1].copy()

    return anomalies[['date', 'description', 'amount_base', 'category', 'source_label']]\
        .rename(columns={'amount_base': 'amount'})\
        .to_dict(orient='records')


# ─── Duplicate payment detection ─────────────────────────────────────────────

def _detect_duplicate_payments(df: pd.DataFrame) -> list:
    """
    Flags transactions where:
    - Same first 8 chars of description
    - Amount within ±1 unit
    - Within 5 calendar days
    """
    if df.empty:
        return []

    df = df.copy()
    df['date'] = pd.to_datetime(df['date'], errors='coerce')
    df = df.dropna(subset=['date', 'amount_base']).sort_values('date')

    duplicates = []
    rows = df.reset_index(drop=True)

    for i in range(len(rows)):
        for j in range(i + 1, min(i + 100, len(rows))):
            r1, r2 = rows.iloc[i], rows.iloc[j]
            if abs((r2['date'] - r1['date']).days) > 5:
                break
            same_amt  = abs(r1['amount_base'] - r2['amount_base']) < 1.0
            desc_match= str(r1['description'])[:8].lower() == str(r2['description'])[:8].lower()
            if same_amt and desc_match:
                duplicates.append({
                    'txn_1': {
                        'date': str(r1['date'].date()),
                        'description': r1['description'],
                        'amount': r1['amount_base'],
                        'dataset': r1['source_label'],
                    },
                    'txn_2': {
                        'date': str(r2['date'].date()),
                        'description': r2['description'],
                        'amount': r2['amount_base'],
                        'dataset': r2['source_label'],
                    },
                    'days_apart': abs((r2['date'] - r1['date']).days),
                })

    return duplicates


# ─── ARIMA Forecast ──────────────────────────────────────────────────────────

def _forecast_next_period(df: pd.DataFrame, steps: int = 3) -> dict:
    """
    ARIMA(1,1,1) forecast on monthly spend totals.
    Returns: predicted amounts + 95% confidence intervals.
    """
    if not STATSMODELS_AVAILABLE:
        return {'error': 'statsmodels not installed for forecasting'}
    
    try:
        debits = df[df['type'] == 'debit'].copy()
        debits['date'] = pd.to_datetime(debits['date'], errors='coerce')
        debits = debits.dropna(subset=['date'])

        monthly = debits.resample('ME', on='date')['amount_base'].sum()

        if len(monthly) < 4:
            return {'error': 'Need at least 4 months of data for forecasting.'}

        order = (1, 1, 1) if len(monthly) >= 12 else (1, 1, 0)

        model  = ARIMA(monthly, order=order)
        result = model.fit()
        fc     = result.get_forecast(steps=steps)
        pred   = fc.predicted_mean
        ci     = fc.conf_int(alpha=0.05)

        return {
            'order': order,
            'periods_forecasted': steps,
            'forecast': [
                {
                    'period':     str(pred.index[i].date()),
                    'predicted':  round(float(pred.iloc[i]), 2),
                    'ci_lower':   round(float(ci.iloc[i, 0]), 2),
                    'ci_upper':   round(float(ci.iloc[i, 1]), 2),
                }
                for i in range(steps)
            ],
            'historical_avg': round(float(monthly.mean()), 2),
        }
    except Exception as e:
        return {'error': str(e)}


# ─── Variance report (same category across multiple datasets) ────────────────

def _variance_report(dfs: list, labels: list) -> list:
    """
    For each category, compute mean and std deviation across all datasets.
    High std_dev = volatile category = investigate.
    """
    all_cats = set()
    for df in dfs:
        if 'category' in df.columns:
            all_cats.update(df['category'].dropna().unique())

    results = []
    for cat in all_cats:
        amounts = []
        for df, label in zip(dfs, labels):
            total = df[(df['category'] == cat) & (df['type'] == 'debit')]['amount_base'].sum()
            amounts.append({'label': label, 'amount': round(total, 2)})

        vals    = [a['amount'] for a in amounts]
        avg     = np.mean(vals)
        std_dev = np.std(vals)
        cv      = (std_dev / avg * 100) if avg > 0 else 0  # coefficient of variation

        results.append({
            'category': cat,
            'per_dataset': amounts,
            'average': round(avg, 2),
            'std_dev': round(std_dev, 2),
            'coefficient_of_variation_pct': round(cv, 2),
            'volatile': cv > 30,   # flag if CV > 30% = high volatility
        })

    return sorted(results, key=lambda x: x['std_dev'], reverse=True)
