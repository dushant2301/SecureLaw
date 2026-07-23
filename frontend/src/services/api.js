import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const cryptoApi = {
  /**
   * Generates RSA-4096 keypair for name and role
   */
  generateKeys: async (name, role) => {
    const response = await api.post('/api/keys/generate', { name, role });
    return response.data;
  },

  /**
   * Generates key download URL
   */
  getKeyDownloadUrl: (keyId, keyType) => {
    return `${API_BASE_URL}/api/keys/download/${keyId}/${keyType}`;
  },

  /**
   * Hybrid encrypts file using receiver public key PEM file
   */
  encryptFile: async (file, publicKeyFile, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('public_key', publicKeyFile);

    const response = await api.post('/api/encrypt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob', // We expect a ZIP file response
      onUploadProgress,
    });
    return response.data;
  },

  /**
   * Hybrid decrypts file using components + private key PEM file
   */
  decryptFile: async (encryptedFile, encryptedKey, nonce, privateKeyFile, originalFilename, onUploadProgress) => {
    const formData = new FormData();
    formData.append('encrypted_file', encryptedFile);
    formData.append('encrypted_key', encryptedKey);
    formData.append('nonce', nonce);
    formData.append('private_key', privateKeyFile);
    if (originalFilename) {
      formData.append('original_filename', originalFilename);
    }

    const response = await api.post('/api/decrypt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob', // We expect the decrypted file stream
      onUploadProgress,
    });
    return response.data;
  },

  /**
   * Digitally signs file using private key PEM file
   */
  signFile: async (file, privateKeyFile, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('private_key', privateKeyFile);

    const response = await api.post('/api/sign', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob', // We expect the signature.sig file stream
      onUploadProgress,
    });
    return response.data;
  },

  /**
   * Verifies digital signature using file, signature, and public key
   */
  verifySignature: async (file, signatureFile, publicKeyFile) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('signature', signatureFile);
    formData.append('public_key', publicKeyFile);

    const response = await api.post('/api/verify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default api;
