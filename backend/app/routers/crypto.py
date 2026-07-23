import zipfile
import json
from pathlib import Path
from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.services.crypto_service import CryptoService
from app.utils.utils import (
    UPLOADS_DIR, ENCRYPTED_DIR, DECRYPTED_DIR, SIGNATURES_DIR,
    validate_and_save_upload, cleanup_file
)

router = APIRouter(prefix="/api", tags=["Cryptography"])

class VerifyResponse(BaseModel):
    valid: bool
    message: str

@router.post("/encrypt")
async def encrypt_file_endpoint(
    file: UploadFile = File(..., description="The file to encrypt"),
    public_key: UploadFile = File(..., description="The receiver's RSA public key (public.pem)")
):
    """
    Encrypts a file using Hybrid Encryption (AES-256-GCM and RSA-OAEP).
    Returns a ZIP file containing:
    - encrypted_file.bin (the encrypted data)
    - encrypted_key.bin (the AES key encrypted with the public key)
    - nonce.bin (the initialization vector)
    - metadata.json (stores the original filename)
    """
    saved_file_path = None
    saved_key_path = None
    zip_path = None
    
    try:
        # Validate and save inputs
        saved_file_path = await validate_and_save_upload(file, UPLOADS_DIR)
        saved_key_path = await validate_and_save_upload(public_key, UPLOADS_DIR)
        
        # Read file and key data
        with open(saved_file_path, "rb") as f:
            file_data = f.read()
            
        with open(saved_key_path, "rb") as f:
            public_key_pem = f.read()
            
        # Execute hybrid encryption
        ciphertext, encrypted_aes_key, nonce = CryptoService.encrypt_file(
            file_data, public_key_pem
        )
        
        # Write outputs to temporary files to package in a ZIP
        original_name = file.filename or "file.bin"
        base_name = Path(original_name).stem
        
        zip_filename = f"secure_package_{saved_file_path.stem}.zip"
        zip_path = ENCRYPTED_DIR / zip_filename
        
        with zipfile.ZipFile(zip_path, "w") as zf:
            zf.writestr("encrypted_file.bin", ciphertext)
            zf.writestr("encrypted_key.bin", encrypted_aes_key)
            zf.writestr("nonce.bin", nonce)
            
            # Pack metadata with original filename
            metadata = {
                "original_filename": original_name
            }
            zf.writestr("metadata.json", json.dumps(metadata))
            
        return FileResponse(
            path=zip_path,
            media_type="application/zip",
            filename=f"encrypted_{base_name}.zip"
        )
        
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Encryption failed: {str(e)}")
    finally:
        # Cleanup input files immediately
        if saved_file_path:
            cleanup_file(saved_file_path)
        if saved_key_path:
            cleanup_file(saved_key_path)

@router.post("/decrypt")
async def decrypt_file_endpoint(
    encrypted_file: UploadFile = File(..., description="The encrypted_file.bin"),
    encrypted_key: UploadFile = File(..., description="The encrypted_key.bin"),
    nonce: UploadFile = File(..., description="The nonce.bin"),
    private_key: UploadFile = File(..., description="The private.pem key file"),
    original_filename: str = None
):
    """
    Decrypts an encrypted file using Hybrid Decryption.
    Requires the encrypted_file.bin, encrypted_key.bin, nonce.bin, and private.pem.
    """
    saved_enc_file = None
    saved_enc_key = None
    saved_nonce = None
    saved_priv_key = None
    decrypted_file_path = None
    
    try:
        # Save all files temporarily
        saved_enc_file = await validate_and_save_upload(encrypted_file, UPLOADS_DIR)
        saved_enc_key = await validate_and_save_upload(encrypted_key, UPLOADS_DIR)
        saved_nonce = await validate_and_save_upload(nonce, UPLOADS_DIR)
        saved_priv_key = await validate_and_save_upload(private_key, UPLOADS_DIR)
        
        # Read contents
        with open(saved_enc_file, "rb") as f:
            ciphertext = f.read()
        with open(saved_enc_key, "rb") as f:
            encrypted_aes_key = f.read()
        with open(saved_nonce, "rb") as f:
            nonce_bytes = f.read()
        with open(saved_priv_key, "rb") as f:
            private_key_pem = f.read()
            
        # Execute hybrid decryption
        decrypted_data = CryptoService.decrypt_file(
            ciphertext=ciphertext,
            encrypted_aes_key=encrypted_aes_key,
            nonce=nonce_bytes,
            private_key_pem=private_key_pem
        )
        
        # Save decrypted file to disk temporarily to send via FileResponse
        out_name = original_filename or "decrypted_file.bin"
        decrypted_file_path = DECRYPTED_DIR / f"decrypted_{saved_enc_file.stem}_{out_name}"
        
        with open(decrypted_file_path, "wb") as f:
            f.write(decrypted_data)
            
        return FileResponse(
            path=decrypted_file_path,
            media_type="application/octet-stream",
            filename=out_name
        )
        
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Decryption failed: {str(e)}")
    finally:
        # Clean up all uploaded and generated files
        if saved_enc_file:
            cleanup_file(saved_enc_file)
        if saved_enc_key:
            cleanup_file(saved_enc_key)
        if saved_nonce:
            cleanup_file(saved_nonce)
        if saved_priv_key:
            cleanup_file(saved_priv_key)

@router.post("/sign")
async def sign_file_endpoint(
    file: UploadFile = File(..., description="The file to digitally sign"),
    private_key: UploadFile = File(..., description="The sender's RSA private key (private.pem)")
):
    """
    Digitally signs a file using RSA-PSS and SHA-256.
    Returns the signature.sig file.
    """
    saved_file = None
    saved_priv_key = None
    sig_path = None
    
    try:
        saved_file = await validate_and_save_upload(file, UPLOADS_DIR)
        saved_priv_key = await validate_and_save_upload(private_key, UPLOADS_DIR)
        
        with open(saved_file, "rb") as f:
            file_data = f.read()
        with open(saved_priv_key, "rb") as f:
            private_key_pem = f.read()
            
        signature = CryptoService.sign_file(file_data, private_key_pem)
        
        # Write signature to file to return it
        sig_filename = f"{saved_file.stem}.sig"
        sig_path = SIGNATURES_DIR / sig_filename
        
        with open(sig_path, "wb") as f:
            f.write(signature)
            
        return FileResponse(
            path=sig_path,
            media_type="application/octet-stream",
            filename="signature.sig"
        )
        
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Signing failed: {str(e)}")
    finally:
        if saved_file:
            cleanup_file(saved_file)
        if saved_priv_key:
            cleanup_file(saved_priv_key)

@router.post("/verify", response_model=VerifyResponse)
async def verify_file_endpoint(
    file: UploadFile = File(..., description="The original file"),
    signature: UploadFile = File(..., description="The signature file (signature.sig)"),
    public_key: UploadFile = File(..., description="The sender's RSA public key (public.pem)")
):
    """
    Verifies the RSA-PSS digital signature of a file.
    Returns status JSON.
    """
    saved_file = None
    saved_sig = None
    saved_pub_key = None
    
    try:
        saved_file = await validate_and_save_upload(file, UPLOADS_DIR)
        saved_sig = await validate_and_save_upload(signature, UPLOADS_DIR)
        saved_pub_key = await validate_and_save_upload(public_key, UPLOADS_DIR)
        
        with open(saved_file, "rb") as f:
            file_data = f.read()
        with open(saved_sig, "rb") as f:
            signature_bytes = f.read()
        with open(saved_pub_key, "rb") as f:
            public_key_pem = f.read()
            
        is_valid = CryptoService.verify_signature(
            file_data=file_data,
            signature=signature_bytes,
            public_key_pem=public_key_pem
        )
        
        if is_valid:
            return VerifyResponse(valid=True, message="✓ Signature Valid")
        else:
            return VerifyResponse(valid=False, message="✗ Signature Invalid")
            
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Verification failed to run: {str(e)}")
    finally:
        if saved_file:
            cleanup_file(saved_file)
        if saved_sig:
            cleanup_file(saved_sig)
        if saved_pub_key:
            cleanup_file(saved_pub_key)
