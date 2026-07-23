# SecureLaw Exchange

SecureLaw Exchange is a production-quality, secure file exchange web application designed to demonstrate robust client-lawyer security communication protocols. It satisfies the core cybersecurity principles of **Confidentiality**, **Integrity**, and **Authenticity** using standard, verified cryptographic primitives (RSA-4096, AES-256-GCM, SHA-256, OAEP padding, and PSS signatures).

---

## Cryptographic Architecture

To provide an industrial-strength secure environment, this application implements a **Hybrid Cryptography System**:

```mermaid
graph TD
    A[Sender: Original Document] --> B[Symmetric Encryption: AES-256-GCM]
    C[Random 256-bit AES Key] --> B
    B --> D[encrypted_file.bin]
    C --> E[Asymmetric Encryption: RSA-OAEP-4096]
    F[Receiver Public Key: public.pem] --> E
    E --> G[encrypted_key.bin]
    
    H[Sender Private Key: private.pem] --> I[Digital Signing: RSA-PSS + SHA-256]
    A --> I
    I --> J[signature.sig]
```

1. **Confidentiality**: Files are never encrypted directly with RSA (which is mathematically slow and insecure for large datasets). Instead, they are encrypted symmetrically using **AES-256-GCM**. The random 256-bit AES session key is then encrypted (wrapped) using the receiver's **RSA-4096** public key with **OAEP padding (SHA-256)**.
2. **Integrity**: AES-256-GCM generates a 12-byte random nonce and a 16-byte authentication tag that ensures files cannot be altered during transit without triggering verification failures on decryption.
3. **Authenticity**: Documents are hashed with **SHA-256** and signed using **RSA-PSS** padding with the sender's private key. The receiver uses the sender's public key to verify that the digital signature matches the file hash, confirming the sender's identity.

---

## Tech Stack

### Frontend
- **Framework**: React 19, Vite
- **Styling**: Tailwind CSS v4, Custom Glassmorphic Panels
- **Icons**: Lucide Icons
- **HTTP Client**: Axios
- **Routing**: React Router DOM

### Backend
- **Framework**: Python 3, FastAPI, Uvicorn
- **Cryptography Engine**: PyCA Cryptography (`cryptography` library)

---

## Project Structure

```text
SecureLaw-Exchange/
├── backend/
│   ├── app/
│   │   ├── crypto/            # Directory for future custom cryptography rules
│   │   ├── models/            # Storage models
│   │   ├── routers/
│   │   │   ├── crypto.py      # /api/encrypt, /api/decrypt, /api/sign, /api/verify
│   │   │   └── keys.py        # /api/keys/generate, /api/keys/download
│   │   ├── schemas/           # Pydantic schema models
│   │   ├── services/
│   │   │   └── crypto_service.py # Core RSA & AES operations wrapper
│   │   ├── storage/           # Server-side temp file directories
│   │   │   ├── keys/
│   │   │   ├── uploads/
│   │   │   ├── encrypted/
│   │   │   ├── decrypted/
│   │   │   └── signatures/
│   │   ├── utils/
│   │   │   └── utils.py       # File validations & sanitization
│   │   └── main.py            # FastAPI entry point
│   ├── requirements.txt
│   └── test_crypto.py         # Backend cryptographic core validator
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── Decrypt.jsx
│   │   │   ├── Encrypt.jsx
│   │   │   ├── GenerateKeys.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── KeyExchangeDemo.jsx
│   │   │   ├── Sign.jsx
│   │   │   └── Verify.jsx
│   │   ├── services/
│   │   │   └── api.js         # Axios integration Layer
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css          # Tailwind CSS v4 imports
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Installation & Setup

### Running Backend (Uvicorn)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the cryptographic unit tests to verify mathematical correctness:
   ```bash
   python test_crypto.py
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend API will run at `http://localhost:8000`.

### Running Frontend (Vite)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite React client:
   ```bash
   npm run dev
   ```
   Open the browser at the logged address (usually `http://localhost:5173`).

---

## API Documentation

### 1. Key Generation
- **Endpoint**: `POST /api/keys/generate`
- **Request Body**:
  ```json
  {
    "name": "Lawyer Name",
    "role": "Lawyer"
  }
  ```
- **Response**: Generates RSA-4096 private/public keypair, stores them temporarily on the server under a UUID, and returns key strings.

### 2. File Encryption
- **Endpoint**: `POST /api/encrypt`
- **Multipart Data**:
  - `file`: The target file to encrypt (max 10MB)
  - `public_key`: The receiver's RSA public key PEM file (`public.pem`)
- **Response**: A ZIP file download containing `encrypted_file.bin`, `encrypted_key.bin`, `nonce.bin`, and a `metadata.json` containing the original filename.

### 3. File Decryption
- **Endpoint**: `POST /api/decrypt`
- **Multipart Data**:
  - `encrypted_file`: The encrypted binary data (`encrypted_file.bin`)
  - `encrypted_key`: The encrypted session key (`encrypted_key.bin`)
  - `nonce`: The initialization vector (`nonce.bin`)
  - `private_key`: The receiver's private key PEM file (`private.pem`)
- **Response**: Decrypted original file contents sent as a direct file download stream.

### 4. Digital Signature
- **Endpoint**: `POST /api/sign`
- **Multipart Data**:
  - `file`: The document to sign
  - `private_key`: The sender's private key PEM file (`private.pem`)
- **Response**: Digital signature byte stream returned as a `signature.sig` file download.

### 5. Signature Verification
- **Endpoint**: `POST /api/verify`
- **Multipart Data**:
  - `file`: The original unencrypted file
  - `signature`: The signature file (`signature.sig`)
  - `public_key`: The sender's public key PEM file (`public.pem`)
- **Response**:
  ```json
  {
    "valid": true,
    "message": "✓ Signature Valid"
  }
  ```

---

## Future Improvements
- **Key Ring Management**: Store public keys locally on client browsers using indexDB.
- **Client-side Cryptography**: Implement WebCrypto API for local zero-knowledge encrypt/decrypt, completely avoiding key transmission.
- **Multicast Encrypted Files**: Allow encrypting a single file for multiple recipients using multiple RSA wrapped session keys.
- **PKI & Certificate Authority integration**: Implement certificate chains to prove key authenticity through a central trust anchor.
