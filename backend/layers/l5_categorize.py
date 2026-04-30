# backend/layers/l5_categorize.py

import os
import joblib
import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from typing import Tuple

MODEL_PATH = os.path.join(os.path.dirname(__file__), '../models/category_model.pkl')

# ─── Rule engine (Tier 1) ─────────────────────────────────────────────────────

CATEGORY_RULES: dict[str, list[str]] = {
    'Food & Dining':   ['swiggy', 'zomato', 'blinkit', 'dunzo', 'cafe', 'restaurant',
                        'pizza', 'mcdonald', 'kfc', 'dominos', 'starbucks', 'food'],
    'Transport':       ['uber', 'ola', 'rapido', 'irctc', 'indigo', 'spicejet',
                        'makemytrip', 'redbus', 'metro', 'petrol', 'fuel', 'parking'],
    'Cloud Infra':     ['aws', 'amazon web', 'azure', 'gcp', 'google cloud',
                        'digitalocean', 'cloudflare', 'vercel', 'heroku', 'linode'],
    'Software & SaaS': ['zoom', 'slack', 'notion', 'github', 'figma', 'jira',
                        'atlassian', 'microsoft 365', 'office 365', 'adobe',
                        'canva', 'dropbox', 'gsuite', 'google workspace'],
    'Payroll':         ['salary', 'payroll', 'ctc', 'neft salary', 'wages',
                        'stipend', 'reimbursement', 'employee'],
    'Subscriptions':   ['netflix', 'spotify', 'hotstar', 'prime video', 'youtube',
                        'apple', 'icloud', 'zee5', 'sony liv'],
    'Utilities':       ['bescom', 'bses', 'tata power', 'electricity', 'water bill',
                        'jio', 'airtel', 'vi ', 'bsnl', 'broadband', 'internet'],
    'Office Supplies': ['staples', 'paper', 'stationery', 'printer', 'ink', 'office'],
    'Marketing':       ['facebook ads', 'google ads', 'meta ads', 'instagram',
                        'linkedin ads', 'advertising', 'campaign', 'marketing'],
    'Travel & Hotels': ['hotel', 'airbnb', 'oyo', 'treebo', 'booking.com',
                        'expedia', 'travel', 'flight', 'airline'],
    'Banking & Fees':  ['bank charge', 'processing fee', 'gst', 'tds', 'tax',
                        'interest', 'emi', 'loan', 'insurance premium'],
    'Healthcare':      ['hospital', 'pharmacy', 'medicine', 'clinic', 'doctor',
                        'diagnostic', 'lab', 'apollo', 'medplus', 'netmeds'],
}


def categorize_df(df: pd.DataFrame) -> pd.DataFrame:
    """
    Apply categorization to the 'description' column.
    Adds: category, category_confidence, category_method columns.
    """
    df = df.copy()
    model = _load_model()

    results = df['description'].fillna('').apply(
        lambda desc: _categorize_single(desc, model)
    )

    df['category']            = results.apply(lambda r: r[0])
    df['category_confidence'] = results.apply(lambda r: r[1])
    df['category_method']     = results.apply(lambda r: r[2])

    return df


def _categorize_single(description: str, model) -> Tuple[str, float, str]:
    """3-tier categorization for one transaction description."""
    desc = str(description).lower().strip()

    # Tier 1: Rule engine (exact keyword match)
    for category, keywords in CATEGORY_RULES.items():
        if any(kw in desc for kw in keywords):
            return category, 1.0, 'rule'

    # Tier 2: ML model
    if model is not None:
        try:
            proba = model.predict_proba([desc])[0]
            best_idx = proba.argmax()
            confidence = float(proba[best_idx])
            category = model.classes_[best_idx]
            if confidence >= 0.65:
                return category, round(confidence, 3), 'model'
        except Exception:
            pass

    # Tier 3: Manual fallback
    return 'Uncategorized', 0.0, 'manual_needed'


def train_model(training_csv_path: str) -> dict:
    """
    Train Naive Bayes classifier on labelled transactions.
    CSV format: description,category
    """
    df = pd.read_csv(training_csv_path)
    df = df.dropna(subset=['description', 'category'])

    X = df['description'].str.lower().str.strip()
    y = df['category'].str.strip()

    if len(df) < 20:
        raise ValueError("Need at least 20 labelled examples to train the model.")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y if y.nunique() > 1 else None
    )

    model = Pipeline([
        ('tfidf', TfidfVectorizer(
            ngram_range=(1, 2),
            min_df=1,
            max_features=10000,
            sublinear_tf=True,
        )),
        ('clf', MultinomialNB(alpha=0.1)),
    ])

    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    return {
        'status': 'trained',
        'samples': len(df),
        'classes': list(model.classes_),
        'report': classification_report(y_test, y_pred, output_dict=True),
    }


def _load_model():
    """Load the trained model from disk. Returns None if not yet trained."""
    try:
        return joblib.load(MODEL_PATH)
    except FileNotFoundError:
        return None
