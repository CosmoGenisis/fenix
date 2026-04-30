# backend/layers/l8_ai.py

import json
import os
import httpx
from typing import Dict, Optional

try:
    import redis
    REDIS_AVAILABLE = True
except ImportError:
    REDIS_AVAILABLE = False

from l7_audit import generate_payload_hash

REDIS_URL     = os.getenv('REDIS_URL', 'redis://localhost:6379')
GEMINI_KEY    = os.getenv('GEMINI_API_KEY', '')
OPENAI_KEY    = os.getenv('OPENAI_API_KEY', '')
ANTHROPIC_KEY = os.getenv('ANTHROPIC_API_KEY', '')

AI_CACHE_TTL  = 86400  # 24 hours in seconds

_redis = None
if REDIS_AVAILABLE:
    try:
        _redis = redis.from_url(REDIS_URL, decode_responses=True)
        _redis.ping()
    except Exception:
        _redis = None


SYSTEM_PROMPT = """
You are a senior financial analyst. You receive a structured JSON summary
of financial data. Generate a concise, actionable report.

Your output must be valid JSON with these exact keys:
{
  "executive_summary": "2-3 sentence overview",
  "top_concerns": ["concern 1", "concern 2", "concern 3"],
  "cost_cut_actions": [
    {"action": "description", "estimated_saving": 0, "priority": "high|medium|low"}
  ],
  "positive_trends": ["trend 1"],
  "risk_flags": ["flag 1"],
  "forecast_narrative": "1 sentence on what next period looks like"
}

Be specific. Use the exact numbers provided. Do not hallucinate data.
Respond ONLY with the JSON object — no preamble, no markdown, no backticks.
""".strip()


def build_ai_payload(comparison_result: dict, label: str = '') -> dict:
    """
    Build the structured summary sent to the AI.
    Never send raw DataFrames — only pre-computed metrics.
    """
    cat_delta = comparison_result.get('category_delta', [])
    top_growth = sorted(
        [x for x in cat_delta if x['delta_pct'] > 0],
        key=lambda x: x['delta_pct'], reverse=True
    )[:5]
    top_reduction = sorted(
        [x for x in cat_delta if x['delta_pct'] < 0],
        key=lambda x: x['delta_pct']
    )[:3]

    return {
        'comparison_label':  label,
        'per_dataset':       comparison_result.get('per_dataset', []),
        'savings_rate':      comparison_result.get('savings_rate', {}),
        'burn_rate':         comparison_result.get('burn_rate', {}),
        'top_growth_categories': [
            {'category': x['category'],
             'delta_pct': x['delta_pct'],
             'amount': x['comp_amount']}
            for x in top_growth
        ],
        'top_reduction_categories': [
            {'category': x['category'],
             'delta_pct': x['delta_pct'],
             'amount': x['comp_amount']}
            for x in top_reduction
        ],
        'anomaly_count':     len(comparison_result.get('anomalies', [])),
        'anomaly_samples':   comparison_result.get('anomalies', [])[:3],
        'duplicate_count':   len(comparison_result.get('duplicate_payments', [])),
        'duplicate_samples': comparison_result.get('duplicate_payments', [])[:2],
        'forecast':          comparison_result.get('forecast', {}),
        'volatile_categories': [
            x for x in comparison_result.get('variance_report', [])
            if x.get('volatile')
        ][:3],
    }


async def get_ai_insights(payload: dict, provider: str = 'gemini') -> dict:
    """
    Call AI provider with the structured payload.
    Returns cached result if available.
    provider: 'gemini' | 'openai' | 'anthropic'
    """
    cache_key = f'ai_insight:{generate_payload_hash(payload)}'

    # Check cache first
    if _redis:
        cached = _redis.get(cache_key)
        if cached:
            return {'result': json.loads(cached), 'cached': True}

    user_message = json.dumps(payload, indent=2, default=str)

    if provider == 'gemini':
        result = await _call_gemini(user_message)
    elif provider == 'openai':
        result = await _call_openai(user_message)
    elif provider == 'anthropic':
        result = await _call_anthropic(user_message)
    else:
        raise ValueError(f"Unknown provider: {provider}")

    # Cache the result
    if _redis and result:
        _redis.setex(cache_key, AI_CACHE_TTL, json.dumps(result))

    return {'result': result, 'cached': False}


async def _call_gemini(user_message: str) -> dict:
    url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key={GEMINI_KEY}'
    body = {
        'contents': [{'parts': [{'text': f'{SYSTEM_PROMPT}\n\n{user_message}'}]}],
        'generationConfig': {'temperature': 0.2, 'maxOutputTokens': 1000},
    }
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(url, json=body)
        resp.raise_for_status()
        text = resp.json()['candidates'][0]['content']['parts'][0]['text']
        return _safe_parse_json(text)


async def _call_openai(user_message: str) -> dict:
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            'https://api.openai.com/v1/chat/completions',
            headers={'Authorization': f'Bearer {OPENAI_KEY}'},
            json={
                'model': 'gpt-4o',
                'messages': [
                    {'role': 'system', 'content': SYSTEM_PROMPT},
                    {'role': 'user',   'content': user_message},
                ],
                'temperature': 0.2,
                'max_tokens': 1000,
            }
        )
        resp.raise_for_status()
        text = resp.json()['choices'][0]['message']['content']
        return _safe_parse_json(text)


async def _call_anthropic(user_message: str) -> dict:
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            'https://api.anthropic.com/v1/messages',
            headers={
                'x-api-key': ANTHROPIC_KEY,
                'anthropic-version': '2023-06-01',
            },
            json={
                'model': 'claude-sonnet-4-20250514',
                'max_tokens': 1000,
                'system': SYSTEM_PROMPT,
                'messages': [{'role': 'user', 'content': user_message}],
            }
        )
        resp.raise_for_status()
        text = resp.json()['content'][0]['text']
        return _safe_parse_json(text)


def _safe_parse_json(text: str) -> dict:
    """Strip markdown fences and parse JSON safely."""
    text = text.strip()
    if text.startswith('```'):
        text = text.split('```')[1]
        if text.startswith('json'):
            text = text[4:]
    text = text.strip().rstrip('`').strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {'error': 'AI returned invalid JSON', 'raw': text}
