import sys
from pathlib import Path

# Add project root to path
sys.path.append(str(Path(__file__).parent))

from app.services.crypto_service import CryptoService

def test_cryptography_flow():
    print("=== Testing Cryptographic Services ===")
    
    # 1. Test Key Pair Generation
    print("[1] Generating RSA-4096 key pair...")
    private_pem, public_pem = CryptoService.generate_key_pair()
    
    assert b"BEGIN PRIVATE KEY" in private_pem
    assert b"BEGIN PUBLIC KEY" in public_pem
    print("[OK] RSA-4096 Keys Generated and Serialized successfully.")
    
    # 2. Test Hybrid Encryption/Decryption
    print("\n[2] Testing Hybrid Encryption (AES-256-GCM + RSA-OAEP)...")
    original_message = b"Confidential client-lawyer communications content."
    
    ciphertext, encrypted_aes_key, nonce = CryptoService.encrypt_file(
        original_message, public_pem
    )
    
    print(f"  - Message size: {len(original_message)} bytes")
    print(f"  - Ciphertext size: {len(ciphertext)} bytes")
    print(f"  - Encrypted AES Key size: {len(encrypted_aes_key)} bytes")
    print(f"  - Nonce size: {len(nonce)} bytes")
    
    assert len(nonce) == 12
    assert len(encrypted_aes_key) == 512  # RSA-4096 gives 512 bytes encrypted output
    
    print("  - Decrypting...")
    decrypted_message = CryptoService.decrypt_file(
        ciphertext=ciphertext,
        encrypted_aes_key=encrypted_aes_key,
        nonce=nonce,
        private_key_pem=private_pem
    )
    
    assert decrypted_message == original_message
    print("[OK] Hybrid Encryption & Decryption succeeded. Plaintext recovered perfectly.")
    
    # 3. Test PSS Signature & Verification
    print("\n[3] Testing Digital Signatures (RSA-PSS + SHA-256)...")
    file_content = b"Contract terms agreed upon by Lawyer and Client."
    
    print("  - Signing message...")
    signature = CryptoService.sign_file(file_content, private_pem)
    
    assert len(signature) == 512  # RSA-4096 signature size is 512 bytes
    print(f"  - Signature size: {len(signature)} bytes")
    
    print("  - Verifying signature...")
    is_valid = CryptoService.verify_signature(file_content, signature, public_pem)
    assert is_valid is True
    print("[OK] Valid signature verified successfully.")
    
    # Test signature failure on modified file
    print("  - Verifying signature with modified file content...")
    modified_content = file_content + b" modified!"
    is_invalid_verified = CryptoService.verify_signature(modified_content, signature, public_pem)
    assert is_invalid_verified is False
    print("[OK] Modified file correctly detected as INVALID signature.")
    
    print("\n=== All Cryptography Tests Passed! ===")

if __name__ == "__main__":
    try:
        test_cryptography_flow()
    except Exception as e:
        print(f"[ERROR] Test Failed: {str(e)}")
        sys.exit(1)
