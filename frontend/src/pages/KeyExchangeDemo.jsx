import React, { useState } from 'react';
import { Shield, Key, Lock, Unlock, FileSignature, CheckCircle, ArrowRight, UserCheck, Send, RotateCcw } from 'lucide-react';

const KeyExchangeDemo = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "1. Generate RSA Keypairs",
      desc: "Both Lawyer and Client generate a 4096-bit RSA key pair consisting of a private key (kept secret) and a public key (shared openly).",
      action: "Generate Keys"
    },
    {
      title: "2. Exchange Public Keys",
      desc: "The Lawyer and Client share their public keys with each other. The Lawyer now holds the Client's public key, and the Client holds the Lawyer's public key.",
      action: "Exchange Public Keys"
    },
    {
      title: "3. Encrypt File (Hybrid)",
      desc: "The Lawyer encrypts a legal document using the Client's public key. The backend generates a random AES session key, encrypts the file with AES-256-GCM, and encrypts the AES key using the Client's RSA-4096 public key.",
      action: "Encrypt Document"
    },
    {
      title: "4. Create Digital Signature",
      desc: "To prove the file was not altered and came from the Lawyer, the Lawyer hashes the file (SHA-256) and signs it using their private key (RSA-PSS). This creates signature.sig.",
      action: "Sign Document"
    },
    {
      title: "5. Secure Transfer",
      desc: "The encrypted file bundle (encrypted_file.bin, encrypted_key.bin, nonce.bin) and the digital signature (signature.sig) are sent across the insecure network to the Client.",
      action: "Send Encrypted Package"
    },
    {
      title: "6. Decrypt & Verify Signature",
      desc: "The Client decrypts the AES key using their private key, decrypts the file contents, and then verifies the signature.sig using the Lawyer's public key to confirm authenticity and integrity.",
      action: "Decrypt & Verify"
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-1">Cryptographic Key Exchange Simulation</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">
          Interact with the steps to visualize how Lawyers and Clients exchange files securely.
        </p>
      </div>

      {/* Main Simulation Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Left Column: Avatars and Visual Flow */}
        <div className="lg:col-span-2 soc-card p-6 md:p-8 flex flex-col justify-between min-h-[440px] hover:transform-none">
          
          {/* Simulation Stage */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 my-auto relative">
            
            {/* Lawyer Side (Left) */}
            <div className="flex flex-col items-center text-center w-36 z-10">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-300 shadow-sm ${
                currentStep >= 0 ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-500/50 text-blue-600 dark:text-sky-400 shadow-[0_0_15px_rgba(37,99,235,0.1)] dark:glow-blue' : 'bg-white dark:bg-[#0B172A] border-slate-200 dark:border-[#1E293B] text-slate-400 dark:text-slate-500'
              }`}>
                <UserCheck className={`w-8 h-8 ${currentStep >= 0 ? 'text-blue-600 dark:text-sky-400' : ''}`} />
              </div>
              <h3 className="text-slate-800 dark:text-slate-100 font-semibold text-xs mt-2.5">Lawyer (Dushant)</h3>
              
              {/* Lawyer Credentials Held */}
              <div className="mt-3.5 space-y-1 w-full">
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border block ${
                  currentStep >= 1 ? 'bg-slate-800 dark:bg-[#0B172A] text-white dark:text-slate-200 border-slate-700 dark:border-[#1E293B]' : 'bg-slate-50 dark:bg-[#0B172A]/50 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-[#1E293B]/40'
                }`}>
                  Private Key (Lawyer)
                </span>
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border block ${
                  currentStep >= 1 ? 'bg-slate-800 dark:bg-[#0B172A] text-white dark:text-slate-200 border-slate-700 dark:border-[#1E293B]' : 'bg-slate-50 dark:bg-[#0B172A]/50 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-[#1E293B]/40'
                }`}>
                  Public Key (Lawyer)
                </span>
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border block ${
                  currentStep >= 2 ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-sky-400 border-blue-300 dark:border-blue-500/30' : 'bg-slate-50 dark:bg-[#0B172A]/50 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-[#1E293B]/40'
                }`}>
                  Public Key (Client)
                </span>
              </div>
            </div>

            {/* Central Animated Canvas (Connector) */}
            <div className="flex-1 w-full sm:w-auto h-20 sm:h-auto flex items-center justify-center relative">
              <svg className="w-full h-8 hidden sm:block overflow-visible" fill="none">
                <path 
                  d="M 10,16 L 240,16" 
                  stroke="currentColor"
                  className="text-slate-200 dark:text-[#1E293B]" 
                  strokeWidth="2" 
                  strokeLinecap="round"
                />
                
                {(currentStep === 1 || currentStep === 4) && (
                  <path 
                    d="M 10,16 L 240,16" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round"
                    className="text-blue-500 dark:text-[#38BDF8] animate-flow-dash-light"
                  />
                )}
              </svg>

              {/* Floating Package Animation */}
              {currentStep === 1 && (
                <div className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center bg-blue-100 dark:bg-sky-950/80 border border-blue-300 dark:border-sky-500/40 text-blue-700 dark:text-sky-300 px-2.5 py-1 rounded-xl text-[10px] font-bold font-mono animate-pulse shadow-sm">
                  <Key className="w-3.5 h-3.5 mr-1" /> Public Key Exchange
                </div>
              )}

              {currentStep === 2 && (
                <div className="absolute top-1/2 -translate-y-1/2 bg-white dark:bg-[#0B172A] border border-blue-200 dark:border-blue-900/40 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-xl text-[10px] font-semibold shadow-sm">
                  <Lock className="w-3 h-3 inline mr-1 text-blue-500 dark:text-sky-400" /> Wrapped AES Key
                </div>
              )}

              {currentStep === 3 && (
                <div className="absolute top-1/2 -translate-y-1/2 bg-white dark:bg-[#0B172A] border border-amber-200 dark:border-amber-900/40 text-amber-600 dark:text-amber-300 px-2.5 py-1 rounded-xl text-[10px] font-semibold shadow-sm">
                  <FileSignature className="w-3 h-3 inline mr-1 text-amber-500 dark:text-amber-400" /> Signed Hash (PSS)
                </div>
              )}

              {currentStep === 4 && (
                <div className="absolute top-1/2 -translate-y-1/2 flex flex-col gap-1 items-center bg-white dark:bg-[#0B172A] border border-blue-200 dark:border-blue-900/40 p-2 rounded-xl shadow-md">
                  <span className="text-[9px] text-blue-600 dark:text-sky-400 font-mono font-bold">secure_package.zip</span>
                  <span className="text-[9px] text-amber-600 dark:text-amber-400 font-mono font-bold">signature.sig</span>
                </div>
              )}

              {currentStep === 5 && (
                <div className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-500/40 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-xl text-center shadow-[0_0_15px_rgba(16,185,129,0.2)] dark:glow-green">
                  <CheckCircle className="w-5 h-5 mb-0.5 text-emerald-500 dark:text-emerald-400" />
                  <span className="text-[10px] font-bold">Verified & Decrypted</span>
                </div>
              )}

              {currentStep === 0 && (
                <span className="text-[10px] text-slate-400 dark:text-slate-500 italic">Sim channel inactive</span>
              )}
            </div>

            {/* Client Side (Right) */}
            <div className="flex flex-col items-center text-center w-36 z-10">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-300 shadow-sm ${
                currentStep >= 0 ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-500/50 text-blue-600 dark:text-sky-400 shadow-[0_0_15px_rgba(37,99,235,0.1)] dark:glow-blue' : 'bg-white dark:bg-[#0B172A] border-slate-200 dark:border-[#1E293B] text-slate-400 dark:text-slate-500'
              }`}>
                <UserCheck className={`w-8 h-8 ${currentStep >= 0 ? 'text-blue-600 dark:text-sky-400' : ''}`} />
              </div>
              <h3 className="text-slate-800 dark:text-slate-100 font-semibold text-xs mt-2.5">Client</h3>
              
              {/* Client Credentials Held */}
              <div className="mt-3.5 space-y-1 w-full">
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border block ${
                  currentStep >= 1 ? 'bg-slate-800 dark:bg-[#0B172A] text-white dark:text-slate-200 border-slate-700 dark:border-[#1E293B]' : 'bg-slate-50 dark:bg-[#0B172A]/50 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-[#1E293B]/40'
                }`}>
                  Private Key (Client)
                </span>
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border block ${
                  currentStep >= 1 ? 'bg-slate-800 dark:bg-[#0B172A] text-white dark:text-slate-200 border-slate-700 dark:border-[#1E293B]' : 'bg-slate-50 dark:bg-[#0B172A]/50 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-[#1E293B]/40'
                }`}>
                  Public Key (Client)
                </span>
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border block ${
                  currentStep >= 2 ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-sky-400 border-blue-300 dark:border-blue-500/30' : 'bg-slate-50 dark:bg-[#0B172A]/50 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-[#1E293B]/40'
                }`}>
                  Public Key (Lawyer)
                </span>
              </div>
            </div>

          </div>

          {/* Stepper Progress Indicator */}
          <div className="flex justify-between items-center mt-6 pt-5 border-t border-slate-100 dark:border-[#1E293B]">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Step {currentStep + 1} of 6</span>
            <div className="flex gap-2">
              <button
                onClick={handleReset}
                className="p-2 bg-white dark:bg-[#0B172A] border border-slate-200 dark:border-[#1E293B] hover:bg-slate-50 dark:hover:bg-[#1E293B] rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white transition-all shadow-sm"
                title="Reset simulation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              
              {currentStep < steps.length - 1 ? (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] dark:shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                >
                  Next: {steps[currentStep + 1].action} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 bg-slate-800 dark:bg-[#0B172A] border border-slate-700 dark:border-[#1E293B] hover:bg-slate-700 dark:hover:bg-[#1E293B] text-white dark:text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
                >
                  Restart Simulation
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Step Description */}
        <div className="lg:col-span-1 space-y-6">
          {/* Details Card */}
          <div className="soc-card p-6 min-h-[250px] flex flex-col justify-between hover:transform-none">
            <div>
              <div className="text-[10px] font-bold text-blue-600 dark:text-sky-400 tracking-wider uppercase mb-1.5">Simulation Details</div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-2">{steps[currentStep].title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{steps[currentStep].desc}</p>
            </div>
            
            {/* Visual Checklist */}
            <div className="mt-4 border-t border-slate-100 dark:border-[#1E293B] pt-4 space-y-2">
              {steps.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                    idx < currentStep 
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30' 
                      : idx === currentStep 
                        ? 'bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-sky-400 border border-blue-300 dark:border-blue-500/50 animate-pulse font-bold' 
                        : 'bg-slate-50 dark:bg-[#0B172A] border border-slate-200 dark:border-[#1E293B] text-slate-400 dark:text-slate-600'
                  }`}>
                    {idx < currentStep && <CheckCircle className="w-2.5 h-2.5 text-emerald-500 dark:text-emerald-400" />}
                  </div>
                  <span className={idx === currentStep ? 'text-slate-900 dark:text-slate-100 font-semibold text-xs' : idx < currentStep ? 'text-slate-400 dark:text-slate-500 line-through text-xs' : 'text-slate-500 text-xs'}>
                    {s.title.substring(3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Security Badge */}
          <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-500/30 rounded-xl flex gap-3 text-xs leading-normal text-slate-600 dark:text-slate-300 shadow-sm">
            <Shield className="w-4.5 h-4.5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100 block mb-0.5">Secure Network Integrity</span>
              This pipeline demonstrates mathematical resilience against snooping, intercept, or tampering attempts on unencrypted data lines.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default KeyExchangeDemo;
