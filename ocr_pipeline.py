"""
OCR Pipeline for Learnix.
Handles: PDF/Image → OCR text extraction → AI structured question extraction → DB storage.

Usage:
    from ocr_pipeline import process_paper
    process_paper(paper_id, subject_id, file_bytes)
"""
import os
import io
import json
import logging
import tempfile
from typing import List, Dict, Any, Optional

logger = logging.getLogger(__name__)


# =============================================================================
# Stage 1: OCR Text Extraction
# =============================================================================

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF file using pypdf first, falling back to OCR if needed."""
    text = ""

    # Try direct text extraction first (works for digitally-created PDFs)
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            page_text = page.extract_text() or ""
            text += page_text + "\n"

        # If we got meaningful text, return it
        if len(text.strip()) > 100:
            logger.info(f"Extracted {len(text)} chars directly from PDF (no OCR needed)")
            return text.strip()
    except Exception as e:
        logger.warning(f"Direct PDF text extraction failed: {e}")

    # Fall back to OCR for scanned PDFs
    logger.info("PDF appears to be scanned. Falling back to OCR...")
    return _ocr_pdf_pages(file_bytes)


def _ocr_pdf_pages(file_bytes: bytes) -> str:
    """Convert PDF pages to images and run Tesseract OCR on each."""
    try:
        from pdf2image import convert_from_bytes
        import pytesseract
    except ImportError as e:
        logger.error(f"OCR dependencies missing: {e}. Install: pip install pytesseract pdf2image")
        raise RuntimeError(f"OCR dependency missing: {e.name}")

    try:
        # Convert PDF pages to images
        images = convert_from_bytes(file_bytes, dpi=300)
        logger.info(f"Converted PDF to {len(images)} page images for OCR")

        full_text = ""
        for i, image in enumerate(images):
            page_text = pytesseract.image_to_string(image, lang='eng')
            full_text += f"\n--- Page {i + 1} ---\n{page_text}"
            logger.info(f"OCR completed for page {i + 1}: {len(page_text)} chars")

        return full_text.strip()
    except Exception as e:
        logger.error(f"OCR processing failed: {e}")
        raise


def extract_text_from_image(file_bytes: bytes) -> str:
    """Extract text from an image file using Tesseract OCR."""
    try:
        import pytesseract
        from PIL import Image
    except ImportError as e:
        raise RuntimeError(f"OCR dependency missing: {e.name}")

    try:
        image = Image.open(io.BytesIO(file_bytes))
        text = pytesseract.image_to_string(image, lang='eng')
        logger.info(f"OCR extracted {len(text)} chars from image")
        return text.strip()
    except Exception as e:
        logger.error(f"Image OCR failed: {e}")
        raise


# =============================================================================
# Stage 2: AI Structured Extraction
# =============================================================================

EXTRACTION_PROMPT = """You are an expert exam paper analyzer. Given the raw text of a university question paper, extract ALL questions into a structured JSON array.

For each question, extract:
- "question": the full question text (clean up OCR artifacts like random characters or broken words)
- "marks": integer marks allocated for this question
- "module": the module, part, or section (e.g., "Module-1", "Module-2", "Section A", "Part A")
- "topic": the academic topic this question is about (be specific, e.g., "Page Replacement Algorithms" not just "Memory Management")

IMPORTANT RULES:
1. Return ONLY a valid JSON array, no markdown formatting, no explanation, no code blocks
2. If marks are not clearly visible, estimate from the section pattern (e.g., short answer = 3-5 marks, long answer = 8-15 marks)
3. Handle sub-questions (a, b, c) as SEPARATE entries with their individual marks
4. Clean up OCR noise (random characters, broken words, garbled text)
5. Skip administrative text like "Answer any 5 questions" or "Time: 3 hours"
6. If a question has "OR" alternatives, include both as separate questions

RAW TEXT FROM QUESTION PAPER:
---
{ocr_text}
---

Output ONLY the JSON array:"""


def extract_questions_with_ai(ocr_text: str) -> List[Dict[str, Any]]:
    """Use Groq LLM to extract structured questions from OCR text."""
    try:
        from langchain_groq import ChatGroq
    except ImportError:
        raise RuntimeError("langchain-groq not installed")

    groq_key = os.getenv('GROQ_API_KEY')
    if not groq_key:
        raise RuntimeError("GROQ_API_KEY not set")

    llm = ChatGroq(model_name="llama-3.1-8b-instant", temperature=0.0)

    # Truncate if too long (Llama 3 context limit)
    max_chars = 12000
    if len(ocr_text) > max_chars:
        logger.warning(f"OCR text truncated from {len(ocr_text)} to {max_chars} chars")
        ocr_text = ocr_text[:max_chars]

    prompt = EXTRACTION_PROMPT.format(ocr_text=ocr_text)

    try:
        response = llm.invoke(prompt)
        raw_response = response.content.strip()

        # Clean up common LLM output issues
        # Remove markdown code block delimiters if present
        if raw_response.startswith("```"):
            raw_response = raw_response.split("\n", 1)[1] if "\n" in raw_response else raw_response[3:]
        if raw_response.endswith("```"):
            raw_response = raw_response[:-3]
        raw_response = raw_response.strip()

        # Parse JSON
        questions = json.loads(raw_response)

        if not isinstance(questions, list):
            logger.error(f"AI returned non-list: {type(questions)}")
            return []

        # Validate and clean each question
        valid_questions = []
        for q in questions:
            if not isinstance(q, dict):
                continue
            cleaned = {
                'question': str(q.get('question', '')).strip(),
                'marks': _safe_int(q.get('marks', 0)),
                'module': str(q.get('module', 'Unknown')).strip(),
                'topic': str(q.get('topic', 'Untagged')).strip(),
            }
            if cleaned['question'] and len(cleaned['question']) > 10:
                valid_questions.append(cleaned)

        logger.info(f"AI extracted {len(valid_questions)} valid questions from OCR text")
        return valid_questions

    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse AI response as JSON: {e}")
        logger.error(f"Raw response: {raw_response[:500]}")
        return []
    except Exception as e:
        logger.error(f"AI extraction failed: {e}")
        return []


def _safe_int(value) -> int:
    """Safely convert a value to int."""
    try:
        return int(value)
    except (ValueError, TypeError):
        return 0


# =============================================================================
# Stage 3: Full Pipeline
# =============================================================================

def process_paper(paper_id: str, subject_id: str, file_bytes: bytes,
                  file_type: str = 'pdf') -> List[Dict[str, Any]]:
    """
    Full OCR pipeline: file → text → structured questions → DB.

    Args:
        paper_id: UUID of the question_papers record
        subject_id: UUID of the subject
        file_bytes: raw bytes of the uploaded file
        file_type: 'pdf' or 'image'

    Returns:
        List of extracted question dicts
    """
    import db as database

    logger.info(f"Starting OCR pipeline for paper {paper_id}")
    database.update_paper_status(paper_id, 'processing')

    try:
        # Stage 1: Extract text
        if file_type == 'pdf' or file_bytes[:4] == b'%PDF':
            ocr_text = extract_text_from_pdf(file_bytes)
        else:
            ocr_text = extract_text_from_image(file_bytes)

        if not ocr_text or len(ocr_text.strip()) < 50:
            logger.error(f"OCR produced insufficient text ({len(ocr_text)} chars)")
            database.update_paper_status(paper_id, 'failed', ocr_text)
            return []

        # Save raw OCR text for debugging
        database.update_paper_status(paper_id, 'processing', ocr_text)

        # Stage 2: AI extraction
        questions = extract_questions_with_ai(ocr_text)

        if not questions:
            logger.error("AI extraction returned no questions")
            database.update_paper_status(paper_id, 'failed')
            return []

        # Stage 3: Store in database
        stored = database.insert_questions(paper_id, subject_id, questions)
        database.update_paper_status(paper_id, 'completed')

        logger.info(f"✅ Pipeline complete for paper {paper_id}: {len(stored)} questions extracted")
        return stored

    except Exception as e:
        logger.error(f"OCR pipeline failed for paper {paper_id}: {e}", exc_info=True)
        database.update_paper_status(paper_id, 'failed')
        return []
