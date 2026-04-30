# backend/layers/__init__.py
"""
Finance Analyzer Processing Layers Package

This package contains the 9-layer data processing pipeline:
- L0: Intake - File parsing and initial data extraction
- L1: Registry - Dataset registration and session management
- L2: Cleaning - Data cleaning and quality assessment
- L3: Schema - Schema detection and column mapping
- L4: Normalize - Data normalization and standardization
- L5: Categorize - Transaction categorization (rule + ML)
- L6: Compare - Cross-dataset comparison and analysis
- L7: Audit - Audit trail and conflict resolution
- L8: AI - AI-powered insights generation
"""

__version__ = '1.0.0'

# Import key classes and functions for easier access
from .l0_intake import parse_file
from .l1_registry import DatasetRegistry
from .l2_cleaning import clean_dataset
from .l3_schema import detect_schema, apply_mapping
from .l4_normalize import normalize
from .l5_categorize import categorize_df, train_model
from .l6_compare import run_comparison
from .l7_audit import AuditTrail, ConflictResolver
from .l8_ai import build_ai_payload, get_ai_insights

__all__ = [
    # L0 - Intake
    'parse_file',
    
    # L1 - Registry
    'DatasetRegistry',
    
    # L2 - Cleaning
    'clean_dataset',
    
    # L3 - Schema
    'detect_schema',
    'apply_mapping',
    
    # L4 - Normalize
    'normalize',
    
    # L5 - Categorize
    'categorize_df',
    'train_model',
    
    # L6 - Compare
    'run_comparison',
    
    # L7 - Audit
    'AuditTrail',
    'ConflictResolver',
    
    # L8 - AI
    'build_ai_payload',
    'get_ai_insights',
]
