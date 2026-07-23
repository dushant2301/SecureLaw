import React, { useState } from 'react';
import { cryptoApi } from '../services/api';
import { Key, User, ShieldAlert, Download, Copy, Check, Info, ArrowRight, ShieldCheck } from 'lucide-react';

const GenerateKeys = () => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Client');
  const [loading, setLoading] = useState(false);
  const [keys, setKeys] = useState(null);
  const [error, setError] = useState(null);
  const [copiedPublic, setCopiedPublic] = useState(false);
  const [copiedPrivate, setCopiedPrivate] = useState(false);

  const addAuditLog = (action, details) => {
    try {
      const logs = JSON.parse(localStorage.getItem('securelaw_audit_logs') || '[]');
      const newLog = {
        id: Date.now(),
        action,
        user: `${role} (${name})`,
        details,
        timestamp: "Just now",
        status: "Active"
      };
      localStorage.setItem('securelaw_audit_logs', JSON.stringify([newLog, ...logs].slice(0, 10)));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setKeys(null);
    setCopiedPublic(false);
    setCopiedPrivate(false);

    try {
      const data = await cryptoApi.generateKeys(name, role);
      setKeys(data);
      addAuditLog("Keypair Generated", "RSA-4096 credentials generated");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Key generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'public') {
      setCopiedPublic(true);
      setTimeout(() => setCopiedPublic(false), 2000);
    } else {
      setCopiedPrivate(true);
      setTimeout(() => setCopiedPrivate(false), 2000);
    }
  };

  const downloadFile = (content, filename) => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div>
        <h1 className="text-xl font-semibold text-slate-100 mb-1">Generate Security Keys</h1>
        <p className="text-xs text-slate-400 font-normal">
          Establish cryptographic identity. Public keys are exchanged; private keys must remain fully confidential.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Parameters Column */}
        <div className="lg:col-span-1">
          <div className="soc-card p-6 flex flex-col justify-between min-h-[300px]">
            <div>
              <h2 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <Key className="w-4 h-4 text-sky-400" /> Key Parameters
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" /> Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full soc-input rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Select Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('Lawyer')}
                      className={`py-1.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                        role === 'Lawyer'
                          ? 'bg-blue-600/20 border-blue-500/50 text-sky-400'
                          : 'bg-[#0B172A] border-[#1E293B] text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      Lawyer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('Client')}
                      className={`py-1.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                        role === 'Client'
                          ? 'bg-blue-600/20 border-blue-500/50 text-sky-400'
                          : 'bg-[#0B172A] border-[#1E293B] text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      Client
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-400 text-xs rounded-xl flex gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_0_12px_rgba(59,130,246,0.3)] flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    <>Generate Credentials <ArrowRight className="w-3.5 h-3.5" /></>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          {keys ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Alert Warn */}
              <div className="p-4 bg-amber-950/40 border border-amber-500/30 text-amber-300 rounded-2xl flex gap-3 text-xs leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">Confidentiality Warning: Save Your Private Key!</span>
                  The system does not save keys. You must download and save <strong>private.pem</strong> locally. If lost, credentials cannot be recovered.
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Public Key Display */}
                <div className="soc-card p-5 flex flex-col h-96">
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" /> Public Key
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => copyToClipboard(keys.public_key, 'public')}
                        className="p-1.5 bg-[#0B172A] border border-[#1E293B] hover:bg-[#1E293B] rounded-lg text-slate-400 hover:text-white transition-colors"
                        title="Copy to clipboard"
                      >
                        {copiedPublic ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => downloadFile(keys.public_key, `${keys.role.toLowerCase()}_public.pem`)}
                        className="p-1.5 bg-[#0B172A] border border-[#1E293B] hover:bg-[#1E293B] rounded-lg text-slate-400 hover:text-white transition-colors"
                        title="Download file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <pre className="flex-1 bg-[#0B172A] border border-[#1E293B] rounded-xl p-3 text-[10px] text-slate-300 overflow-y-auto font-mono text-left select-all whitespace-pre-wrap leading-tight">
                    {keys.public_key}
                  </pre>
                </div>

                {/* Private Key Display */}
                <div className="soc-card p-5 flex flex-col h-96">
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-400" /> Private Key
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => copyToClipboard(keys.private_key, 'private')}
                        className="p-1.5 bg-[#0B172A] border border-[#1E293B] hover:bg-[#1E293B] rounded-lg text-slate-400 hover:text-white transition-colors"
                        title="Copy to clipboard"
                      >
                        {copiedPrivate ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => downloadFile(keys.private_key, `${keys.role.toLowerCase()}_private.pem`)}
                        className="p-1.5 bg-[#0B172A] border border-[#1E293B] hover:bg-[#1E293B] rounded-lg text-slate-400 hover:text-white transition-colors"
                        title="Download file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <pre className="flex-1 bg-[#0B172A] border border-[#1E293B] rounded-xl p-3 text-[10px] text-slate-300 overflow-y-auto font-mono text-left select-all whitespace-pre-wrap leading-tight">
                    {keys.private_key}
                  </pre>
                </div>
              </div>
            </div>
          ) : (
            <div className="soc-card p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
              <div className="w-12 h-12 bg-[#0B172A] rounded-xl border border-[#1E293B] flex items-center justify-center mb-4 text-slate-500">
                <Info className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-100 mb-1">No credentials generated</h3>
              <p className="text-xs text-slate-400 max-w-xs leading-normal">
                Submit your parameters in the left panel to initialize your 4096-bit RSA cryptographic keypair.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerateKeys;
