import os
import re
import uuid
import shutil
from pathlib import Path
from fastapi import HTTPException, UploadFile

# Define base and storage directories relative to app
BASE_DIR = Path(__file__).resolve().parent.parent
STORAGE_DIR = BASE_DIR / "storage"

KEYS_DIR = STORAGE_DIR / "keys"
UPLOADS_DIR = STORAGE_DIR / "uploads"
ENCRYPTED_DIR = STORAGE_DIR / "encrypted"
DECRYPTED_DIR = STORAGE_DIR / "decrypted"
SIGNATURES_DIR = STORAGE_DIR / "signatures"

# Standard file size limit: 10MB
MAX_FILE_SIZE = 10 * 1024 * 1024

def init_directories():
    """Initializes standard folders on server startup."""
    for folder in [KEYS_DIR, UPLOADS_DIR, ENCRYPTED_DIR, DECRYPTED_DIR, SIGNATURES_DIR]:
        folder.mkdir(parents=True, exist_ok=True)

def sanitize_filename(filename: str) -> str:
    """Sanitizes filename to prevent directory traversal and remove invalid characters."""
    # Strip path components
    filename = os.path.basename(filename)
    # Remove characters other than letters, numbers, dot, dash, underscore
    filename = re.sub(r'[^a-zA-Z0-9._-]', '_', filename)
    return filename

def generate_uuid_filename(original_filename: str) -> str:
    """Generates a UUID-based filename keeping the extension, preventing collisions and leakage."""
    sanitized = sanitize_filename(original_filename)
    ext = Path(sanitized).suffix
    return f"{uuid.uuid4()}{ext}"

async def validate_and_save_upload(file: UploadFile, target_dir: Path) -> Path:
    """
    Validates the upload file size and sanitizes/saves it with a UUID name to the target directory.
    Returns the absolute path of the saved file.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file has no filename.")
    
    # Save to a temporary location checking the size in chunks to prevent large memory load
    target_filename = generate_uuid_filename(file.filename)
    save_path = target_dir / target_filename
    
    size_counter = 0
    try:
        with open(save_path, "wb") as buffer:
            while chunk := await file.read(1024 * 1024):  # Read in 1MB chunks
                size_counter += len(chunk)
                if size_counter > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413, 
                        detail=f"File exceeds maximum allowed size of {MAX_FILE_SIZE // (1024 * 1024)}MB."
                    )
                buffer.write(chunk)
    except HTTPException:
        # Re-raise size limit exception
        if save_path.exists():
            os.remove(save_path)
        raise
    except Exception as e:
        if save_path.exists():
            os.remove(save_path)
        raise HTTPException(status_code=500, detail=f"Failed to save uploaded file: {str(e)}")
        
    return save_path

def cleanup_file(file_path: Path):
    """Safely deletes a temporary file from storage."""
    try:
        # Double check to prevent deleting files outside storage directory (directory traversal check)
        if STORAGE_DIR in Path(file_path).resolve().parents:
            if file_path.exists() and file_path.is_file():
                os.remove(file_path)
    except Exception:
        pass  # Fail-silent for cleanup
