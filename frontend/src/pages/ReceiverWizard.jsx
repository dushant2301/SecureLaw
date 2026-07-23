import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle, Lock, FileText, Download, ShieldCheck, Loader2, XCircle, RotateCcw, Trash2, Activity } from 'lucide-react';
import JSZip from 'jszip';
import { cryptoApi } from '../services/api';
import { useSecureWorkflow } from '../context/SecureWorkflowContext';

export default function ReceiverWizard() {
  const {
    receiverPrivateKeyStr, senderPublicKeyStr,
    receiverKeyName, senderKeyName,
    loadReceiverKeys, loadSenderKeys, clearSession,
    getReceiverPrivateKeyFile, getSenderPublicKeyFile
  } = useSecureWorkflow();

  const [secureZipFile, setSecureZipFile] = useState(null);
  const [zipParts, setZipParts] = useState(null);
  
  const [progressLog, setProgressLog] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [decryptedFileBlob, setDecryptedFileBlob] = useState(null);
  const [originalFilename, setOriginalFilename] = useState('decrypted_file');
  const [error, setError] = useState(null);

  const addLog = (msg) => setProgressLog(prev => [...prev, msg]);

  const handleReceiverUpload = (e) => {
    loadReceiverKeys(e.target.files[0], null);
  };

  const handleSenderUpload = (e) => {
    loadSenderKeys(null, e.target.files[0]);
  };

  const processZip = async (file) => {
    if (!file) return;
    setSecureZipFile(file);
    try {
      const jszip = new JSZip();
      const zip = await jszip.loadAsync(file);
      
      const encryptedFile = await zip.file('encrypted_file.bin')?.async('uint8array');
      const encryptedKey = await zip.file('encrypted_key.bin')?.async('uint8array');
      const nonce = await zip.file('nonce.bin')?.async('uint8array');
      const signature = await zip.file('signature.sig')?.async('uint8array');
      const metadataFile = zip.file('metadata.json');
      let metadata = null;
      if (metadataFile) {
        const metadataText = await metadataFile.async('text');
        metadata = JSON.parse(metadataText);
      }

      if (!encryptedFile || !encryptedKey || !nonce || !signature) {
        throw new Error("Invalid Secure Package. Missing required cryptographic files in ZIP.");
      }

      setZipParts({
        encryptedFile: new File([encryptedFile], 'encrypted_file.bin'),
        encryptedKey: new File([encryptedKey], 'encrypted_key.bin'),
        nonce: new File([nonce], 'nonce.bin'),
        signature: new File([signature], 'signature.sig'),
        originalFilename: metadata?.original_filename || 'decrypted_file'
      });
      
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to parse ZIP file.');
      setSecureZipFile(null);
      setZipParts(null);
    }
  };

  const clearZip = () => {
    setSecureZipFile(null);
    setZipParts(null);
    setDecryptedFileBlob(null);
    setProgressLog([]);
    setError(null);
  };

  const handleProcess = async () => {
    setIsProcessing(true);
    setError(null);
    setProgressLog([]);
    setDecryptedFileBlob(null);
    addLog('Starting decryption pipeline...');

    try {
      const receiverPriv = getReceiverPrivateKeyFile();
      const senderPub = getSenderPublicKeyFile();

      if (!receiverPriv || !senderPub || !zipParts) {
         throw new Error("Missing keys or package.");
      }

      // 1. Decrypt File
      addLog('Decrypting AES key with your private key...');
      addLog('Decrypting document payload...');
      const decryptedBlob = await cryptoApi.decryptFile(
        zipParts.encryptedFile,
        zipParts.encryptedKey,
        zipParts.nonce,
        receiverPriv,
        zipParts.originalFilename
      );
      
      const decryptedFile = new File([decryptedBlob], zipParts.originalFilename);
      addLog('Document decrypted successfully.');

      // 2. Verify Signature
      addLog('Verifying mathematical signature against sender public key...');
      const verifyResult = await cryptoApi.verifySignature(
        decryptedFile,
        zipParts.signature,
        senderPub
      );

      if (!verifyResult.valid) {
        throw new Error("Signature Invalid! The document was modified in transit or sent by an imposter.");
      }
      
      addLog('Signature verified (Authentic & Intact).');
      
      setDecryptedFileBlob(decryptedBlob);
      setOriginalFilename(zipParts.originalFilename);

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

  const downloadDecryptedFile = () => {
    if (!decryptedFileBlob) return;
    const url = URL.createObjectURL(decryptedFileBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = originalFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const hasReceiverKey = receiverPrivateKeyStr !== null;
  const hasSenderKey = senderPublicKeyStr !== null;
  const isReady = hasReceiverKey && hasSenderKey && zipParts;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 h-full">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-emerald-600 dark:text-emerald-400" /> One-Click Receiver Pipeline
          </h1>
          <p className="text-slate-500 dark:text-gray-400 mt-2">Automatically extract, decrypt, and verify incoming secure packages.</p>
        </div>
        <button 
          onClick={() => { if(window.confirm('Reset the entire session and clear all keys?')) { clearZip(); clearSession(); } }}
          className="flex items-center gap-2 text-sm text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors bg-red-50 dark:bg-red-500/10 px-4 py-2 rounded-lg"
        >
          <RotateCcw className="w-4 h-4" /> Reset Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Pane: Inputs & Configuration */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Receiver & Sender Keys */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="soc-card p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Your Key (Receiver)
                </h3>
                {hasReceiverKey && <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400" />}
              </div>
              {hasReceiverKey ? (
                <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="text-green-700 dark:text-green-400 font-medium text-sm">Loaded from session</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">Private key active for decryption</p>
                  </div>
                  <label className="cursor-pointer text-xs text-emerald-600 dark:text-emerald-400 hover:underline">
                    Replace
                    <input type="file" className="hidden" accept=".pem,.key" onChange={handleReceiverUpload} />
                  </label>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500 dark:hover:border-emerald-500/50 rounded-xl p-6 transition-all bg-slate-50 dark:bg-transparent">
                  <UploadCloud className="w-6 h-6 text-slate-400 dark:text-gray-400 mb-2" />
                  <span className="text-sm text-slate-900 dark:text-white font-medium">Load Your Private Key</span>
                  <input type="file" className="hidden" accept=".pem,.key" onChange={handleReceiverUpload} />
                </label>
              )}
            </div>

            <div className="soc-card p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Sender Key
                </h3>
                {hasSenderKey && <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400" />}
              </div>
              {hasSenderKey ? (
                <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="text-green-700 dark:text-green-400 font-medium text-sm">Loaded from session</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">Public key active for verification</p>
                  </div>
                  <label className="cursor-pointer text-xs text-emerald-600 dark:text-emerald-400 hover:underline">
                    Replace
                    <input type="file" className="hidden" accept=".pem,.pub" onChange={handleSenderUpload} />
                  </label>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500 dark:hover:border-emerald-500/50 rounded-xl p-6 transition-all bg-slate-50 dark:bg-transparent">
                  <UploadCloud className="w-6 h-6 text-slate-400 dark:text-gray-400 mb-2" />
                  <span className="text-sm text-slate-900 dark:text-white font-medium">Load Sender Public Key</span>
                  <input type="file" className="hidden" accept=".pem,.pub" onChange={handleSenderUpload} />
                </label>
              )}
            </div>
          </div>

          {/* Secure Package Upload */}
          <div className="soc-card p-6">
             <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Secure Package
             </h3>
             {secureZipFile && zipParts ? (
                <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-6 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white dark:bg-[#0B172A] rounded flex items-center justify-center border border-slate-200 dark:border-white/5 relative shadow-sm">
                       <FileText className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                       <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold border-2 border-white dark:border-[#0B172A]">
                         ✓
                       </span>
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-white font-semibold">{secureZipFile.name}</p>
                      <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">ZIP extracted to memory</p>
                    </div>
                  </div>
                  <button onClick={clearZip} className="p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
             ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500 dark:hover:border-emerald-500/50 rounded-xl p-10 transition-all bg-slate-50 dark:bg-[#07111F]/50">
                  <UploadCloud className="w-10 h-10 text-slate-400 dark:text-gray-400 mb-3" />
                  <span className="text-lg text-slate-900 dark:text-white font-medium">Upload Secure ZIP</span>
                  <span className="text-sm text-slate-500 dark:text-gray-400 mt-1">We will automatically unpack and verify it.</span>
                  <input type="file" className="hidden" accept=".zip" onChange={e => processZip(e.target.files[0])} />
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
                  ? 'bg-emerald-600/50 text-white cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] dark:shadow-[0_0_25px_rgba(16,185,129,0.4)]'
            }`}
          >
            {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <ShieldCheck className="w-6 h-6" />}
            {isProcessing ? 'Executing Pipeline...' : 'Decrypt & Verify'}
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
                  <p className="text-sm">Configure inputs and click Decrypt & Verify to begin the pipeline.</p>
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
                    <CheckCircle className={`w-4 h-4 ${log.includes('Completed') || log.includes('Authentic') ? 'text-green-500 dark:text-green-400' : 'text-blue-500 dark:text-blue-400'}`} />
                  </div>
                  <span className={log.includes('Completed') || log.includes('Authentic') ? 'text-green-600 dark:text-green-400 font-medium' : ''}>{log}</span>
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
            {decryptedFileBlob && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="mt-6 pt-6 border-t border-slate-100 dark:border-[#1E293B]"
              >
                <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-4 mb-4 text-center">
                   <p className="text-emerald-700 dark:text-emerald-400 font-semibold text-sm">Access Granted</p>
                   <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">The file was successfully decrypted and its signature was verified to be authentic.</p>
                </div>
                <button
                  onClick={downloadDecryptedFile}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] dark:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-colors"
                >
                  <Download className="w-5 h-5" /> Download Original Document
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
