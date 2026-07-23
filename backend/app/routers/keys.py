import uuid
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app.services.crypto_service import CryptoService
from app.utils.utils import KEYS_DIR, cleanup_file

router = APIRouter(prefix="/api/keys", tags=["Keys"])

class GenerateKeysRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Name of the user")
    role: str = Field(..., description="Role of the user: 'Lawyer' or 'Client'")

class KeyGenerationResponse(BaseModel):
    key_id: str
    name: str
    role: str
    public_key: str
    private_key: str

@router.post("/generate", response_model=KeyGenerationResponse)
async def generate_keys(request: GenerateKeysRequest):
    """
    Generates an RSA-4096 public and private key pair for the user.
    Saves them temporarily on the server and returns the PEM strings.
    """
    if request.role not in ["Lawyer", "Client"]:
        raise HTTPException(status_code=400, detail="Invalid role. Must be 'Lawyer' or 'Client'.")
        
    try:
        private_pem, public_pem = CryptoService.generate_key_pair()
        
        # Save keys temporarily on server
        key_id = str(uuid.uuid4())
        private_path = KEYS_DIR / f"{key_id}_private.pem"
        public_path = KEYS_DIR / f"{key_id}_public.pem"
        
        with open(private_path, "wb") as f:
            f.write(private_pem)
            
        with open(public_path, "wb") as f:
            f.write(public_pem)
            
        return KeyGenerationResponse(
            key_id=key_id,
            name=request.name,
            role=request.role,
            public_key=public_pem.decode("utf-8"),
            private_key=private_pem.decode("utf-8")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Key generation failed: {str(e)}")

@router.get("/download/{key_id}/{key_type}")
async def download_key(key_id: str, key_type: str):
    """
    Allows downloading of the public or private key PEM file temporarily stored on the server.
    """
    if key_type not in ["public", "private"]:
        raise HTTPException(status_code=400, detail="Invalid key type. Must be 'public' or 'private'.")
        
    filename = f"{key_id}_{key_type}.pem"
    file_path = KEYS_DIR / filename
    
    # Simple check to prevent path traversal
    resolved_path = file_path.resolve()
    if KEYS_DIR.resolve() not in resolved_path.parents:
        raise HTTPException(status_code=403, detail="Access denied.")
        
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Key file not found or expired.")
        
    return FileResponse(
        path=file_path,
        media_type="application/x-pem-file",
        filename=f"{key_type}.pem"
    )
