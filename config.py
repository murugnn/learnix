"""
Configuration file for the Learnix Engine.
Adjust these settings based on your deployment needs.
"""
import os

# Supabase Configuration — use a function to read env vars lazily
# (so it works even if config.py is imported before load_dotenv() is called)
def get_supabase_config():
    return {
        'url': os.getenv('SUPABASE_URL'),
        'key': os.getenv('SUPABASE_SERVICE_KEY') or os.getenv('SUPABASE_KEY'),
        'storage_bucket': 'question-papers',
    }

# Keep a static reference for backward compatibility (updated after load_dotenv)
SUPABASE_CONFIG = {
    'url': None,
    'key': None,
    'storage_bucket': 'question-papers',
}

# Model Configuration
MODEL_CONFIG = {
    'name': 'all-MiniLM-L6-v2',  # Sentence transformer model
    'cache_folder': './cache',   # Where to cache the model
}

# Search Configuration
SEARCH_CONFIG = {
    'default_similarity_threshold': 0.5,
    'default_top_k': 20,
    'max_top_k': 100,
}

API_CONFIG = {
    'cors_origins': [
        'http://localhost:3000', # The origin of your frontend
        'http://127.0.0.1:3000', # Sometimes browsers use this loopback address
        'http://localhost:3001', # Backup port if 3000 is taken
    ],
    'max_query_length': 500,
}

# Data Configuration (CORRECTED SECTION)
DATA_CONFIG = {
    'pdf_folder': './pdf_files',
    'chroma_persist_dir': './chroma_db',
    'data_folder': './exam_data',
}

# Pass Strategy & Simulation Config
PASS_CONFIG = {
    'default_external_pass_threshold': 40,
    'default_overall_pass_threshold': 75,
    'num_simulations': 10000,
}