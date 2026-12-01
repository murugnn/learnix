"""
Database module for Learnix.
Handles all Supabase interactions for the university content pipeline.
Falls back gracefully when Supabase is not configured (local dev with JSON files).
"""
import os
import logging
from typing import List, Dict, Any, Optional

logger = logging.getLogger(__name__)

# Lazy-load the Supabase client to avoid import errors when not installed
_supabase_client = None


def _get_client():
    """Get or create the Supabase client singleton."""
    global _supabase_client
    if _supabase_client is not None:
        return _supabase_client

    url = os.getenv('SUPABASE_URL')
    key = os.getenv('SUPABASE_SERVICE_KEY') or os.getenv('SUPABASE_KEY')

    if not url or not key:
        logger.warning("SUPABASE_URL or SUPABASE_KEY not set. Database features disabled.")
        return None

    try:
        from supabase import create_client
        _supabase_client = create_client(url, key)
        logger.info("✅ Supabase client initialized successfully.")
        return _supabase_client
    except ImportError:
        logger.error("❌ 'supabase' package not installed. Run: pip install supabase")
        return None
    except Exception as e:
        logger.error(f"❌ Failed to initialize Supabase client: {e}")
        return None


def is_database_available() -> bool:
    """Check if the database is configured and accessible."""
    return _get_client() is not None


# =============================================================================
# Universities
# =============================================================================

def get_universities() -> List[Dict[str, Any]]:
    """Get all registered universities/boards."""
    client = _get_client()
    if not client:
        return []
    result = client.table('universities').select('*').order('name').execute()
    return result.data


def get_university_by_code(code: str) -> Optional[Dict[str, Any]]:
    """Get a university by its code (e.g., 'KTU')."""
    client = _get_client()
    if not client:
        return None
    result = client.table('universities').select('*').eq('code', code.upper()).single().execute()
    return result.data


# =============================================================================
# Subjects
# =============================================================================

def get_subjects(university_code: str, level: str) -> List[Dict[str, Any]]:
    """
    Get all subjects for a university and level.
    Replaces the filesystem-based directory scanning in app.py.
    """
    client = _get_client()
    if not client:
        return []

    # First get the university ID
    uni = client.table('universities').select('id').eq('code', university_code.upper()).single().execute()
    if not uni.data:
        logger.warning(f"University not found: {university_code}")
        return []

    result = (
        client.table('subjects')
        .select('id, code, name, level, scheme')
        .eq('university_id', uni.data['id'])
        .eq('level', level.upper())
        .order('name')
        .execute()
    )
    return result.data


def get_subject_by_code(university_code: str, subject_code: str, level: str) -> Optional[Dict[str, Any]]:
    """Get a specific subject by university code, subject code, and level."""
    client = _get_client()
    if not client:
        return None

    result = (
        client.table('subjects')
        .select('id, code, name, level, scheme, university_id')
        .eq('code', subject_code.upper())
        .eq('level', level.upper())
        .execute()
    )

    if result.data:
        # Filter by university
        for subj in result.data:
            uni = client.table('universities').select('code').eq('id', subj['university_id']).single().execute()
            if uni.data and uni.data['code'] == university_code.upper():
                return subj
    return None


def create_subject(university_id: str, code: str, name: str, level: str, scheme: str = None) -> Dict[str, Any]:
    """Create a new subject."""
    client = _get_client()
    if not client:
        raise RuntimeError("Database not available")

    result = (
        client.table('subjects')
        .insert({
            'university_id': university_id,
            'code': code.upper().replace(' ', ''),
            'name': name,
            'level': level.upper(),
            'scheme': scheme,
        })
        .execute()
    )
    return result.data[0] if result.data else {}


# =============================================================================
# Questions
# =============================================================================

def get_questions(subject_id: str, verified_only: bool = False) -> List[Dict[str, Any]]:
    """
    Get all questions for a subject.
    This is what ExamAnalyzer.load_from_database() calls.
    """
    client = _get_client()
    if not client:
        return []

    query = (
        client.table('questions')
        .select('id, question_text, topic, marks, module, is_verified, paper_id')
        .eq('subject_id', subject_id)
    )

    if verified_only:
        query = query.eq('is_verified', True)

    result = query.order('created_at').execute()
    return result.data


def get_all_questions_for_university(university_code: str, level: str = None) -> List[Dict[str, Any]]:
    """
    Get ALL questions across all subjects for a university (and optionally a level).
    Used by ExamAnalyzer to bulk-load data.
    """
    client = _get_client()
    if not client:
        return []

    # Get university
    uni = client.table('universities').select('id').eq('code', university_code.upper()).single().execute()
    if not uni.data:
        return []

    # Get subjects for this university
    subj_query = client.table('subjects').select('id, code, name, level').eq('university_id', uni.data['id'])
    if level:
        subj_query = subj_query.eq('level', level.upper())
    subjects = subj_query.execute()

    if not subjects.data:
        return []

    # Build a mapping of subject_id -> subject info
    subject_map = {s['id']: s for s in subjects.data}
    subject_ids = list(subject_map.keys())

    # Get all questions for these subjects
    all_questions = []
    # Supabase has a row limit, so we batch by subject
    for sid in subject_ids:
        result = (
            client.table('questions')
            .select('id, question_text, topic, marks, module, is_verified, paper_id, subject_id')
            .eq('subject_id', sid)
            .execute()
        )
        for q in result.data:
            q['subject_code'] = subject_map[sid]['code']
            q['subject_name'] = subject_map[sid]['name']
            q['level'] = subject_map[sid]['level']
        all_questions.extend(result.data)

    return all_questions


def insert_questions(paper_id: str, subject_id: str, questions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Bulk insert extracted questions from the OCR pipeline.
    """
    client = _get_client()
    if not client:
        raise RuntimeError("Database not available")

    rows = []
    for q in questions:
        rows.append({
            'paper_id': paper_id,
            'subject_id': subject_id,
            'question_text': q.get('question', '').strip(),
            'topic': q.get('topic', 'Untagged').strip(),
            'marks': int(q.get('marks', 0)),
            'module': q.get('module', 'Unknown'),
            'is_verified': False,
        })

    if not rows:
        return []

    result = client.table('questions').insert(rows).execute()
    return result.data


def update_question(question_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
    """Update a single question (admin edit/correction)."""
    client = _get_client()
    if not client:
        raise RuntimeError("Database not available")

    allowed_fields = {'question_text', 'topic', 'marks', 'module', 'is_verified'}
    filtered = {k: v for k, v in updates.items() if k in allowed_fields}

    result = client.table('questions').update(filtered).eq('id', question_id).execute()
    return result.data[0] if result.data else {}


def approve_paper_questions(paper_id: str) -> int:
    """Mark all questions from a paper as verified."""
    client = _get_client()
    if not client:
        raise RuntimeError("Database not available")

    result = (
        client.table('questions')
        .update({'is_verified': True})
        .eq('paper_id', paper_id)
        .execute()
    )
    return len(result.data)


# =============================================================================
# Question Papers
# =============================================================================

def create_paper(subject_id: str, year: int = None, month: str = None,
                 file_url: str = None, file_name: str = None,
                 uploaded_by: str = None) -> Dict[str, Any]:
    """Create a new question paper record."""
    client = _get_client()
    if not client:
        raise RuntimeError("Database not available")

    result = (
        client.table('question_papers')
        .insert({
            'subject_id': subject_id,
            'year': year,
            'month': month,
            'file_url': file_url,
            'file_name': file_name,
            'uploaded_by': uploaded_by,
            'ocr_status': 'pending',
        })
        .execute()
    )
    return result.data[0] if result.data else {}


def update_paper_status(paper_id: str, status: str, ocr_raw_text: str = None) -> Dict[str, Any]:
    """Update the OCR processing status of a paper."""
    client = _get_client()
    if not client:
        raise RuntimeError("Database not available")

    updates = {'ocr_status': status}
    if ocr_raw_text is not None:
        updates['ocr_raw_text'] = ocr_raw_text

    result = client.table('question_papers').update(updates).eq('id', paper_id).execute()
    return result.data[0] if result.data else {}


def get_paper(paper_id: str) -> Optional[Dict[str, Any]]:
    """Get a question paper by ID."""
    client = _get_client()
    if not client:
        return None

    result = client.table('question_papers').select('*').eq('id', paper_id).single().execute()
    return result.data


def get_papers_for_subject(subject_id: str) -> List[Dict[str, Any]]:
    """Get all papers for a subject."""
    client = _get_client()
    if not client:
        return []

    result = (
        client.table('question_papers')
        .select('*')
        .eq('subject_id', subject_id)
        .order('year', desc=True)
        .execute()
    )
    return result.data


# =============================================================================
# File Upload (Supabase Storage)
# =============================================================================

def upload_file(bucket: str, file_path: str, file_bytes: bytes, content_type: str = 'application/pdf') -> str:
    """
    Upload a file to Supabase Storage and return its public URL.
    """
    client = _get_client()
    if not client:
        raise RuntimeError("Database not available")

    try:
        client.storage.from_(bucket).upload(
            file_path,
            file_bytes,
            file_options={"content-type": content_type}
        )
        # Get the public URL
        url = client.storage.from_(bucket).get_public_url(file_path)
        return url
    except Exception as e:
        logger.error(f"Failed to upload file to storage: {e}")
        raise
