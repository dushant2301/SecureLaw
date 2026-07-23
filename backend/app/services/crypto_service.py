import os
from typing import Tuple
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import serialization, hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidSignature

class CryptoService:
    @staticmethod
    def generate_key_pair() -> Tuple[bytes, bytes]:
        """
        Generates a 4096-bit RSA key pair.
        Returns (private_key_pem, public_key_pem).
        """
        private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=4096
        )
        
        # Serialize private key to PEM
        private_pem = private_key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.PKCS8,
            encryption_algorithm=serialization.NoEncryption()
        )
        
        # Serialize public key to PEM
        public_pem = private_key.public_key().public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo
        )
        
        return private_pem, public_pem

    @staticmethod
    def encrypt_file(file_data: bytes, public_key_pem: bytes) -> Tuple[bytes, bytes, bytes]:
        """
        Hybrid Encryption:
        1. Generates a random 256-bit AES key and a 12-byte nonce.
        2. Encrypts file data using AES-256-GCM.
        3. Encrypts the AES key using the receiver's RSA public key with OAEP padding.
        Returns (ciphertext, encrypted_aes_key, nonce).
        """
        # Load the public key
        try:
            public_key = serialization.load_pem_public_key(public_key_pem)
        except Exception as e:
            raise ValueError(f"Invalid public key format: {str(e)}")

        # 1. Generate random AES key (32 bytes = 256 bits) and random nonce (12 bytes)
        aes_key = AESGCM.generate_key(bit_length=256)
        nonce = os.urandom(12)

        # 2. Encrypt file data with AES-256-GCM
        aesgcm = AESGCM(aes_key)
        ciphertext = aesgcm.encrypt(nonce, file_data, None)

        # 3. Encrypt AES key using RSA public key (OAEP + SHA-256)
        encrypted_aes_key = public_key.encrypt(
            aes_key,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None
            )
        )

        return ciphertext, encrypted_aes_key, nonce

    @staticmethod
    def decrypt_file(
        ciphertext: bytes,
        encrypted_aes_key: bytes,
        nonce: bytes,
        private_key_pem: bytes
    ) -> bytes:
        """
        Hybrid Decryption:
        1. Decrypts the AES key using the receiver's RSA private key with OAEP padding.
        2. Decrypts the file data using AES-256-GCM.
        Returns decrypted original file data.
        """
        # Load the private key
        try:
            private_key = serialization.load_pem_private_key(
                private_key_pem,
                password=None
            )
        except Exception as e:
            raise ValueError(f"Invalid private key format: {str(e)}")

        # 1. Decrypt AES key
        try:
            aes_key = private_key.decrypt(
                encrypted_aes_key,
                padding.OAEP(
                    mgf=padding.MGF1(algorithm=hashes.SHA256()),
                    algorithm=hashes.SHA256(),
                    label=None
                )
            )
        except Exception as e:
            raise ValueError(f"Failed to decrypt the AES key (RSA decryption failed). Make sure you uploaded the correct private key corresponding to the public key used for encryption. Error: {str(e)}")

        # 2. Decrypt file data using AES-256-GCM
        try:
            aesgcm = AESGCM(aes_key)
            plaintext = aesgcm.decrypt(nonce, ciphertext, None)
        except Exception as e:
            raise ValueError(f"Failed to decrypt the file data (AES-GCM decryption failed). Data might be corrupted or the key is invalid. Error: {str(e)}")

        return plaintext

    @staticmethod
    def sign_file(file_data: bytes, private_key_pem: bytes) -> bytes:
        """
        Generates an RSA-PSS digital signature for the file data using SHA-256.
        Returns signature bytes.
        """
        try:
            private_key = serialization.load_pem_private_key(
                private_key_pem,
                password=None
            )
        except Exception as e:
            raise ValueError(f"Invalid private key format: {str(e)}")

        try:
            signature = private_key.sign(
                file_data,
                padding.PSS(
                    mgf=padding.MGF1(hashes.SHA256()),
                    salt_length=padding.PSS.MAX_LENGTH
                ),
                hashes.SHA256()
            )
        except Exception as e:
            raise ValueError(f"Signing failed: {str(e)}")

        return signature

    @staticmethod
    def verify_signature(
        file_data: bytes,
        signature: bytes,
        public_key_pem: bytes
    ) -> bool:
        """
        Verifies an RSA-PSS digital signature for the file data using SHA-256 and the sender's public key.
        Returns True if valid, False otherwise.
        """
        try:
            public_key = serialization.load_pem_public_key(public_key_pem)
        except Exception as e:
            raise ValueError(f"Invalid public key format: {str(e)}")

        try:
            public_key.verify(
                signature,
                file_data,
                padding.PSS(
                    mgf=padding.MGF1(hashes.SHA256()),
                    salt_length=padding.PSS.MAX_LENGTH
                ),
                hashes.SHA256()
            )
            return True
        except InvalidSignature:
            return False
        except Exception as e:
            raise ValueError(f"Signature verification failed to process: {str(e)}")
