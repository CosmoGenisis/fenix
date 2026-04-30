# backend/main.py

import sys
import os
import logging
from pathlib import Path

# Setup path for layers import
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'layers'))

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load environment variables
try:
    from dotenv import load_dotenv
    env_path = Path(__file__).parent.parent / '.env.local'
    if env_path.exists():
        load_dotenv(env_path)
    else:
        load_dotenv()
except ImportError:
    logger.warning("python-dotenv not installed; using system environment variables")

import uuid
import asyncio
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

# Import all processing layers
try:
    from l0_intake    import parse_file
    from l1_registry  import DatasetRegistry
    from l2_cleaning  import clean_dataset
    from l3_schema    import detect_schema, apply_mapping
    from l4_normalize import normalize
    from l5_categorize import categorize_df, train_model
    from l6_compare   import run_comparison
    from l7_audit     import AuditTrail, ConflictResolver
    from l8_ai        import build_ai_payload, get_ai_insights
    logger.info("All processing layers imported successfully")
except ImportError as e:
    logger.error(f"Failed to import processing layers: {e}")
    raise

app = FastAPI(title='Finance Analyzer API', version='1.0.0')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:3000', 'http://localhost:3001', '*'],
    allow_methods=['*'],
    allow_headers=['*'],
)

# In-memory session store (use Redis or Supabase in production)
sessions: dict[str, DatasetRegistry] = {}
audits:   dict[str, AuditTrail]      = {}


def get_or_create_session(session_id: str) -> tuple[DatasetRegistry, AuditTrail]:
    """Create or retrieve a session with its audit trail."""
    if session_id not in sessions:
        sessions[session_id] = DatasetRegistry()
        audits[session_id]   = AuditTrail()
        logger.info(f"Created new session: {session_id}")
    return sessions[session_id], audits[session_id]


# ── POST /upload ──────────────────────────────────────────────────────────────

@app.post('/upload')
async def upload_file(
    file:        UploadFile = File(...),
    session_id:  str  = Form(...),
    label:       str  = Form('Dataset'),
    domain:      str  = Form('expenses'),
    granularity: str  = Form('monthly'),
    currency:    str  = Form('INR'),
    sheet_index: int  = Form(0),
):
    """
    Upload a file, run the full pipeline (L0→L5), register into session.
    Returns: dataset_id, schema, cleaning_report, sample_rows
    """
    try:
        registry, audit = get_or_create_session(session_id)
        
        logger.info(f"Processing upload: {file.filename} for session {session_id}")
        raw = await file.read()

        # L0: Parse
        try:
            parsed = parse_file(raw, file.filename)
        except Exception as e:
            logger.error(f"L0 Parse failed: {e}")
            raise HTTPException(400, f"Failed to parse file: {str(e)}")
        
        sheet_name = list(parsed['sheets'].keys())[sheet_index]
        df_raw = parsed['sheets'][sheet_name]

        # L2: Clean
        try:
            df_clean, cleaning_report = clean_dataset(df_raw)
        except Exception as e:
            logger.error(f"L2 Clean failed: {e}")
            raise HTTPException(400, f"Failed to clean dataset: {str(e)}")

        # L3: Schema detection
        try:
            schema = detect_schema(df_clean)
            df_mapped = apply_mapping(df_clean, schema)
        except Exception as e:
            logger.error(f"L3 Schema detection failed: {e}")
            raise HTTPException(400, f"Failed to detect schema: {str(e)}")

        # L4: Normalize
        try:
            dataset_id = str(uuid.uuid4())
            df_norm = normalize(
                df_mapped, schema, dataset_id, label,
                source_currency=schema['detected_currency'] or currency,
                confidence=cleaning_report['confidence_score'],
            )
        except Exception as e:
            logger.error(f"L4 Normalize failed: {e}")
            raise HTTPException(400, f"Failed to normalize dataset: {str(e)}")

        # L5: Categorize
        try:
            df_final = categorize_df(df_norm)
        except Exception as e:
            logger.error(f"L5 Categorize failed: {e}")
            raise HTTPException(400, f"Failed to categorize dataset: {str(e)}")

        # L1: Register
        try:
            registry.register(
                df_final, label, parsed['file_hash'],
                domain=domain, granularity=granularity,
                currency=currency,
                confidence=cleaning_report['confidence_score'],
                source_filename=file.filename,
            )
        except Exception as e:
            logger.error(f"L1 Registry failed: {e}")
            raise HTTPException(400, f"Failed to register dataset: {str(e)}")

        logger.info(f"Successfully processed upload: {dataset_id}")
        
        return {
            'dataset_id':      dataset_id,
            'label':           label,
            'sheet_name':      sheet_name,
            'cleaning_report': cleaning_report,
            'schema':          {k: {fk: fv for fk, fv in v.items() if fk != 'sample'}
                                for k, v in schema['column_mapping'].items()},
            'detected_currency': schema['detected_currency'],
            'row_count':       len(df_final),
            'sample':          df_final.head(5).to_dict(orient='records'),
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Unexpected error in upload_file: {e}")
        raise HTTPException(500, f"Internal server error: {str(e)}")


# ── POST /compare ────────────────────────────────────────────────────────────

@app.post('/compare')
async def compare(session_id: str, dataset_ids: Optional[list[str]] = None):
    """
    Run the full comparison engine across all (or selected) datasets in session.
    """
    try:
        registry, _ = get_or_create_session(session_id)
        ids = dataset_ids or registry.all_ids()

        if len(ids) < 1:
            raise HTTPException(400, 'Upload at least one dataset first.')

        datasets = []
        for did in ids:
            ds = registry.get(did)
            if ds:
                datasets.append({'label': ds['label'], 'df': ds['df']})

        result = run_comparison(datasets)
        logger.info(f"Comparison completed for session {session_id} with {len(datasets)} datasets")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Error in compare: {e}")
        raise HTTPException(500, f"Comparison failed: {str(e)}")


# ── POST /insights ────────────────────────────────────────────────────────────

@app.post('/insights')
async def insights(
    session_id:  str,
    provider:    str = 'gemini',
    dataset_ids: Optional[list[str]] = None,
):
    """
    Run comparison and feed results to AI for narrative insights.
    Response is cached for 24h by payload hash.
    """
    try:
        compare_result = await compare(session_id, dataset_ids)
        payload = build_ai_payload(compare_result, label=session_id)
        result = await get_ai_insights(payload, provider=provider)
        logger.info(f"Generated AI insights for session {session_id} using {provider}")
        return result
    except Exception as e:
        logger.exception(f"Error in insights: {e}")
        raise HTTPException(500, f"Insights generation failed: {str(e)}")


# ── GET /session/{session_id} ────────────────────────────────────────────────

@app.get('/session/{session_id}')
async def get_session(session_id: str):
    """Retrieve session summary and all registered datasets."""
    try:
        registry, _ = get_or_create_session(session_id)
        summary = registry.summary()
        logger.info(f"Retrieved session summary for {session_id}")
        return summary
    except Exception as e:
        logger.exception(f"Error in get_session: {e}")
        raise HTTPException(500, f"Failed to retrieve session: {str(e)}")


# ── POST /train ───────────────────────────────────────────────────────────────

@app.post('/train')
async def train(csv_path: str = Form(...)):
    """Train the ML categorization model from a labelled CSV (description,category)."""
    try:
        if not os.path.exists(csv_path):
            raise HTTPException(404, f"Training CSV file not found: {csv_path}")
        
        result = train_model(csv_path)
        logger.info(f"Model training completed successfully")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Error in train: {e}")
        raise HTTPException(500, f"Model training failed: {str(e)}")


# ── GET /audit/{session_id} ──────────────────────────────────────────────────

@app.get('/audit/{session_id}')
async def get_audit(session_id: str, dataset_id: Optional[str] = None):
    """Retrieve audit trail for a session or specific dataset."""
    try:
        _, audit = get_or_create_session(session_id)
        log = audit.get_log(dataset_id)
        logger.info(f"Retrieved audit log for session {session_id}")
        return log
    except Exception as e:
        logger.exception(f"Error in get_audit: {e}")
        raise HTTPException(500, f"Failed to retrieve audit log: {str(e)}")


# ── Health check ──────────────────────────────────────────────────────────────

@app.get('/health')
async def health():
    """Health check endpoint."""
    return {'status': 'ok', 'version': '1.0.0', 'timestamp': __import__('datetime').datetime.utcnow().isoformat()}


if __name__ == '__main__':
    import uvicorn
    logger.info("Starting Finance Analyzer API server...")
    uvicorn.run('main:app', host='0.0.0.0', port=8000, reload=True)
