# backend/models/__init__.py
"""
Machine Learning Models Package

This directory stores trained ML models for the Finance Analyzer.
Currently supports:
- category_model.pkl: Transaction categorization model (TF-IDF + Naive Bayes)

Models are trained using the /train endpoint and loaded on-demand by L5 (categorize layer).
"""

__version__ = '1.0.0'
