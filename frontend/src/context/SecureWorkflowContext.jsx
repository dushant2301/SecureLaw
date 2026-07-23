import React, { createContext, useContext, useState, useEffect } from 'react';

const SecureWorkflowContext = createContext();

export const useSecureWorkflow = () => useContext(SecureWorkflowContext);

export const SecureWorkflowProvider = ({ children }) => {
  // Key state (Strings for localStorage persistence)
  const [senderPrivateKeyStr, setSenderPrivateKeyStr] = useState(localStorage.getItem('senderPrivateKey') || null);
  const [senderPublicKeyStr, setSenderPublicKeyStr] = useState(localStorage.getItem('senderPublicKey') || null);
  const [receiverPrivateKeyStr, setReceiverPrivateKeyStr] = useState(localStorage.getItem('receiverPrivateKey') || null);
  const [receiverPublicKeyStr, setReceiverPublicKeyStr] = useState(localStorage.getItem('receiverPublicKey') || null);
  
  // Names of the loaded key files for better UI context
  const [senderKeyName, setSenderKeyName] = useState(localStorage.getItem('senderKeyName') || 'private.pem');
  const [receiverKeyName, setReceiverKeyName] = useState(localStorage.getItem('receiverKeyName') || 'private.pem');

  // File state (In-memory only session storage)
  const [currentFile, setCurrentFile] = useState(null);
  
  // Persist keys to localStorage automatically
  useEffect(() => {
    if (senderPrivateKeyStr) localStorage.setItem('senderPrivateKey', senderPrivateKeyStr);
    else localStorage.removeItem('senderPrivateKey');
  }, [senderPrivateKeyStr]);

  useEffect(() => {
    if (senderPublicKeyStr) localStorage.setItem('senderPublicKey', senderPublicKeyStr);
    else localStorage.removeItem('senderPublicKey');
  }, [senderPublicKeyStr]);

  useEffect(() => {
    if (receiverPrivateKeyStr) localStorage.setItem('receiverPrivateKey', receiverPrivateKeyStr);
    else localStorage.removeItem('receiverPrivateKey');
  }, [receiverPrivateKeyStr]);

  useEffect(() => {
    if (receiverPublicKeyStr) localStorage.setItem('receiverPublicKey', receiverPublicKeyStr);
    else localStorage.removeItem('receiverPublicKey');
  }, [receiverPublicKeyStr]);

  useEffect(() => {
    if (senderKeyName) localStorage.setItem('senderKeyName', senderKeyName);
  }, [senderKeyName]);

  useEffect(() => {
    if (receiverKeyName) localStorage.setItem('receiverKeyName', receiverKeyName);
  }, [receiverKeyName]);

  // Helper functions to load files into strings
  const loadSenderKeys = async (privateKeyFile, publicKeyFile) => {
    if (privateKeyFile) {
      const text = await privateKeyFile.text();
      setSenderPrivateKeyStr(text);
      setSenderKeyName(privateKeyFile.name);
    }
    if (publicKeyFile) {
      const text = await publicKeyFile.text();
      setSenderPublicKeyStr(text);
    }
  };

  const loadReceiverKeys = async (privateKeyFile, publicKeyFile) => {
    if (privateKeyFile) {
      const text = await privateKeyFile.text();
      setReceiverPrivateKeyStr(text);
      setReceiverKeyName(privateKeyFile.name);
    }
    if (publicKeyFile) {
      const text = await publicKeyFile.text();
      setReceiverPublicKeyStr(text);
    }
  };

  // Convert strings back into File objects for API payload submission
  const getSenderPrivateKeyFile = () => senderPrivateKeyStr ? new File([senderPrivateKeyStr], "sender_private.pem") : null;
  const getSenderPublicKeyFile = () => senderPublicKeyStr ? new File([senderPublicKeyStr], "sender_public.pem") : null;
  const getReceiverPrivateKeyFile = () => receiverPrivateKeyStr ? new File([receiverPrivateKeyStr], "receiver_private.pem") : null;
  const getReceiverPublicKeyFile = () => receiverPublicKeyStr ? new File([receiverPublicKeyStr], "receiver_public.pem") : null;

  // Session reset
  const clearSession = () => {
    setSenderPrivateKeyStr(null);
    setSenderPublicKeyStr(null);
    setReceiverPrivateKeyStr(null);
    setReceiverPublicKeyStr(null);
    setCurrentFile(null);
    localStorage.clear();
  };

  const clearDocument = () => {
    setCurrentFile(null);
  };

  return (
    <SecureWorkflowContext.Provider value={{
      senderPrivateKeyStr, senderPublicKeyStr, 
      receiverPrivateKeyStr, receiverPublicKeyStr,
      senderKeyName, receiverKeyName,
      loadSenderKeys, loadReceiverKeys, 
      clearSession, clearDocument,
      currentFile, setCurrentFile,
      getSenderPrivateKeyFile, getSenderPublicKeyFile, 
      getReceiverPrivateKeyFile, getReceiverPublicKeyFile
    }}>
      {children}
    </SecureWorkflowContext.Provider>
  );
};
