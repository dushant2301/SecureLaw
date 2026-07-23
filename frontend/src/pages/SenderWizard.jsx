import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle, Lock, FileText, Download, ShieldCheck, Loader2, XCircle, RotateCcw, Trash2, Activity } from 'lucide-react';
import JSZip from 'jszip';
import { cryptoApi } from '../services/api';
import { useSecureWorkflow } from '../context/SecureWorkflowContext';

export default function SenderWizard() {
  const {
    senderPrivateKeyStr, senderPublicKeyStr,
    receiverPublicKeyStr, senderKeyName, receiverKeyName,
    loadSenderKeys, loadReceiverKeys,
    currentFile, setCurrentFile, clearDocument,
    getSenderPrivateKeyFile, getReceiverPublicKeyFile, clearSession
  } = useSecureWorkflow();

  const [progressLog, setProgressLog] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [finalZipBlob, setFinalZipBlob] = useState(null);
  const [error, setError] = useState(null);

  const addLog = (msg) => setProgressLog(prev => [...prev, msg]);

  const handleSenderUpload = (e) => {
    const files = e.target.files;
    let priv = null, pub = null;
    for (let i = 0; i < files.length; i++) {
      if (files[i].name.includes('private')) priv = files[i];
      if (files[i].name.includes('public')) pub = files[i];
    }
    // Allow single uploads if they don't upload both at once, but prompt for both is better
    if (!priv && files.length > 0) priv = files[0]; // fallback
    loadSenderKeys(priv, pub);
  };

  const handleReceiverUpload = (e) => {
    loadReceiverKeys(null, e.target.files[0]);
  };

  const handleProcess = async () => {
    setIsProcessing(true);
    setError(null);
    setProgressLog([]);
    setFinalZipBlob(null);
    addLog('Starting secure pipeline...');

    try {
      const senderPriv = getSenderPrivateKeyFile();
      const receiverPub = getReceiverPublicKeyFile();

      if (!senderPriv || !receiverPub || !currentFile) {
         throw new Error("Missing keys or document. Please check the inputs.");
      }

      // 1. Sign Document
      addLog('Signing document with your private key...');
      const signatureBlob = await cryptoApi.signFile(currentFile, senderPriv);
      addLog('Signature generated successfully.');

      // 2. Encrypt Document
      addLog('Generating AES key & encrypting document...');
      addLog('Encrypting AES session key with receiver public key...');
      const backendZipBlob = await cryptoApi.encryptFile(currentFile, receiverPub);
      
      // 3. Unpack backend ZIP and repack with signature
      addLog('Packaging into final secure ZIP...');
      const jszip = new JSZip();
      const loadedBackendZip = await JSZip.loadAsync(backendZipBlob);
      
      const encryptedFile = await loadedBackendZip.file('encrypted_file.bin').async('uint8array');
      const encryptedKey = await loadedBackendZip.file('encrypted_key.bin').async('uint8array');
      const nonce = await loadedBackendZip.file('nonce.bin').async('uint8array');
      const metadataFile = loadedBackendZip.file('metadata.json');
      const metadata = metadataFile ? await metadataFile.async('blob') : null;

      const finalZip = new JSZip();
      finalZip.file('encrypted_file.bin', encryptedFile);
      finalZip.file('encrypted_key.bin', encryptedKey);
      finalZip.file('nonce.bin', nonce);
      finalZip.file('signature.sig', signatureBlob);
      if (metadata) {
        finalZip.file('metadata.json', metadata);
      }

      const finalBlob = await finalZip.generateAsync({ type: 'blob' });
      setFinalZipBlob(finalBlob);
      
      addLog('Completed pipeline.');
      setIsProcessing(false);
      
    } catch (err) {
      console.error(err);
      let errorMsg = err.message || 'An error occurred during processing.';
      if (err.response && err.response.data) {
        if (err.response.data instanceof Blob) {
          try {
            const text = await err.response.data.text();
            const json = JSON.parse(text);
            errorMsg = json.detail || errorMsg;
          } catch (e) {
            // Ignore parse errors
          }
        } else if (err.response.data.detail) {
          errorMsg = err.response.data.detail;
        }
      }
      setError(errorMsg);
      setIsProcessing(false);
    }
  };

  const downloadFinalZip = () => {
    if (!finalZipBlob) return;
    const url = URL.createObjectURL(finalZipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `secure_package_${currentFile?.name || 'file'}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const hasSenderKeys = senderPrivateKeyStr !== null;
  const hasReceiverKey = receiverPublicKeyStr !== null;
  const isReady = hasSenderKeys && hasReceiverKey && currentFile;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 h-full">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-blue-600 dark:text-blue-400" /> One-Click Sender Pipeline
          </h1>
          <p className="text-slate-500 dark:text-gray-400 mt-2">All cryptographic steps executed sequentially in your browser session.</p>
        </div>
        <button 
          onClick={() => { if(window.confirm('Reset the entire session and clear all keys?')) clearSession(); }}
          className="flex items-center gap-2 text-sm text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors bg-red-50 dark:bg-red-500/10 px-4 py-2 rounded-lg"
        >
          <RotateCcw className="w-4 h-4" /> Reset Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Pane: Inputs & Configuration */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Sender & Receiver Keys */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="soc-card p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Your Keys (Sender)
                </h3>
                {hasSenderKeys && <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400" />}
              </div>
              {hasSenderKeys ? (
                <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="text-green-700 dark:text-green-400 font-medium text-sm">Loaded from session</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">Private key active for signing</p>
                  </div>
                  <label className="cursor-pointer text-xs text-blue-600 dark:text-blue-400 hover:underline">
                    Replace
                    <input type="file" multiple className="hidden" accept=".pem,.key,.pub" onChange={handleSenderUpload} />
                  </label>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-blue-500 dark:hover:border-blue-500/50 rounded-xl p-6 transition-all bg-slate-50 dark:bg-transparent">
                  <UploadCloud className="w-6 h-6 text-slate-400 dark:text-gray-400 mb-2" />
                  <span className="text-sm text-slate-900 dark:text-white font-medium">Load Sender Keys</span>
                  <input type="file" multiple className="hidden" accept=".pem,.key,.pub" onChange={handleSenderUpload} />
                </label>
              )}
            </div>

            <div className="soc-card p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Recipient Key
                </h3>
                {hasReceiverKey && <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400" />}
              </div>
              {hasReceiverKey ? (
                <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="text-green-700 dark:text-green-400 font-medium text-sm">Loaded from session</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">Public key active for encryption</p>
                  </div>
                  <label className="cursor-pointer text-xs text-blue-600 dark:text-blue-400 hover:underline">
                    Replace
                    <input type="file" className="hidden" accept=".pem,.pub" onChange={handleReceiverUpload} />
                  </label>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-blue-500 dark:hover:border-blue-500/50 rounded-xl p-6 transition-all bg-slate-50 dark:bg-transparent">
                  <UploadCloud className="w-6 h-6 text-slate-400 dark:text-gray-400 mb-2" />
                  <span className="text-sm text-slate-900 dark:text-white font-medium">Load Recipient Public Key</span>
                  <input type="file" className="hidden" accept=".pem,.pub" onChange={handleReceiverUpload} />
                </label>
              )}
            </div>
          </div>

          {/* Document Upload */}
          <div className="soc-card p-6">
             <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Target Document
             </h3>
             {currentFile ? (
                <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded-xl p-6 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    {currentFile.type.startsWith('image/') ? (
                      <img src={URL.createObjectURL(currentFile)} alt="preview" className="w-16 h-16 rounded object-cover border border-slate-200 dark:border-white/10" />
                    ) : (
                      <div className="w-16 h-16 bg-white dark:bg-[#0B172A] rounded flex items-center justify-center border border-slate-200 dark:border-white/5 shadow-sm">
                         <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                      </div>
                    )}
                    <div>
                      <p className="text-slate-900 dark:text-white font-semibold">{currentFile.name}</p>
                      <p className="text-sm text-slate-500 dark:text-gray-400">{(currentFile.size / 1024 / 1024).toFixed(2)} MB • Ready to Secure</p>
                    </div>
                  </div>
                  <button onClick={clearDocument} className="p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
             ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-blue-500 dark:hover:border-blue-500/50 rounded-xl p-10 transition-all bg-slate-50 dark:bg-[#07111F]/50">
                  <UploadCloud className="w-10 h-10 text-slate-400 dark:text-gray-400 mb-3" />
                  <span className="text-lg text-slate-900 dark:text-white font-medium">Upload File to Secure</span>
                  <span className="text-sm text-slate-500 dark:text-gray-400 mt-1">Stored securely in RAM. Max 10MB.</span>
                  <input type="file" className="hidden" onChange={e => setCurrentFile(e.target.files[0])} />
                </label>
             )}
          </div>

          {/* Action Button */}
          <button
            onClick={handleProcess}
            disabled={!isReady || isProcessing}
            className={`w-full py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
              !isReady 
                ? 'bg-slate-100 dark:bg-gray-800 text-slate-400 dark:text-gray-500 cursor-not-allowed border border-slate-200 dark:border-white/5' 
                : isProcessing 
                  ? 'bg-blue-600/50 text-white cursor-wait'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] dark:shadow-[0_0_25px_rgba(37,99,235,0.4)]'
            }`}
          >
            {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <ShieldCheck className="w-6 h-6" />}
            {isProcessing ? 'Executing Pipeline...' : 'Secure Document'}
          </button>
        </div>

        {/* Right Pane: Timeline & Output */}
        <div className="lg:col-span-5 soc-card p-6 flex flex-col relative overflow-hidden">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-2 mb-6">
            <Activity className="w-4 h-4 text-sky-500 dark:text-sky-400" /> Pipeline Progress
          </h3>
          
          <div className="flex-1 space-y-4">
            {!isProcessing && progressLog.length === 0 && !error && (
               <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-gray-500 text-center px-4">
                  <Lock className="w-12 h-12 mb-3 opacity-20" />
                  <p className="text-sm">Configure inputs and click Secure Document to begin the pipeline.</p>
               </div>
            )}

            <AnimatePresence>
              {progressLog.map((log, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  key={i} 
                  className="flex items-start gap-3 text-sm text-slate-600 dark:text-gray-300"
                >
                  <div className="mt-0.5 relative z-10">
                    <CheckCircle className={`w-4 h-4 ${log.includes('Completed') ? 'text-green-500 dark:text-green-400' : 'text-blue-500 dark:text-blue-400'}`} />
                  </div>
                  <span className={log.includes('Completed') ? 'text-green-600 dark:text-green-400 font-medium' : ''}>{log}</span>
                </motion.div>
              ))}
            </AnimatePresence>

            {isProcessing && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 text-sm text-blue-600 dark:text-blue-400 pt-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
               </motion.div>
            )}

            {error && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex items-start gap-3 mt-4">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-700 dark:text-red-400 font-medium text-sm">Pipeline Error</p>
                  <p className="text-red-600 dark:text-red-300/80 text-xs mt-1">{error}</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Download Button Area */}
          <AnimatePresence>
            {finalZipBlob && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="mt-6 pt-6 border-t border-slate-100 dark:border-[#1E293B]"
              >
                <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-4 mb-4 text-center">
                   <p className="text-emerald-700 dark:text-emerald-400 font-semibold text-sm">Ready to Transfer</p>
                   <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">Send this ZIP over email or insecure channels.</p>
                </div>
                <button
                  onClick={downloadFinalZip}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] dark:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-colors"
                >
                  <Download className="w-5 h-5" /> Download Secure Package
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
