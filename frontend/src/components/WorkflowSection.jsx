import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Key, Lock, Unlock, Send, FileText, FileCheck, ShieldCheck, 
  PenTool, CheckCircle2, Play, Pause, RotateCcw, Shield, Layers, Binary, ArrowRight
} from 'lucide-react';

const stepsData = [
  {
    id: 1,
    title: "Lawyer",
    label: "Lawyer",
    subtitle: "Creates confidential legal document.",
    icon: User,
    color: "from-blue-500 to-indigo-600"
  },
  {
    id: 2,
    title: "Generate RSA-4096 Keys",
    label: "Generate RSA-4096 Keys",
    subtitle: "Creates a secure public and private key pair.",
    icon: Key,
    color: "from-cyan-500 to-blue-600"
  },
  {
    id: 3,
    title: "Exchange Public Keys",
    label: "Exchange Public Keys",
    subtitle: "Public key travels to recipient; private key remains locked.",
    icon: Key,
    color: "from-blue-600 to-sky-400"
  },
  {
    id: 4,
    title: "AES-256 Encryption",
    label: "AES-256 Encryption",
    subtitle: "File transforms into encrypted binary blocks wrapped with session key.",
    icon: Lock,
    color: "from-indigo-500 to-purple-600"
  },
  {
    id: 5,
    title: "Secure Transfer",
    label: "Secure Transfer",
    subtitle: "Data packets move along protected network lines.",
    icon: Send,
    color: "from-sky-500 to-blue-500"
  },
  {
    id: 6,
    title: "Decrypt File",
    label: "Decrypt File",
    subtitle: "Recipient private key unlocks encrypted packet.",
    icon: Unlock,
    color: "from-blue-500 to-teal-400"
  },
  {
    id: 7,
    title: "Verify Digital Signature",
    label: "Verify Digital Signature",
    subtitle: "Integrity Verified & Authenticity Confirmed via RSA-PSS.",
    icon: PenTool,
    color: "from-emerald-500 to-teal-500"
  }
];

const WorkflowSection = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Auto-advance loop when playing
  useEffect(() => {
    let timer;
    if (isPlaying) {
      timer = setInterval(() => {
        setActiveStep((prev) => (prev + 1) % (stepsData.length + 1));
      }, 3500);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="my-12 rounded-3xl bg-[#090D16] border border-blue-900/40 p-6 md:p-10 shadow-2xl relative overflow-hidden text-white font-sans">
      {/* Background Ambient Glow & Mesh Nodes */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(37,99,235,0.15),rgba(255,255,255,0))]" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />

      {/* Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/60 border border-blue-500/30 text-blue-400 text-xs font-semibold mb-4 backdrop-blur-md">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>Interactive Cryptographic Protocol</span>
        </div>
        
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-white mb-3">
          Secure Document Exchange Workflow
        </h2>
        <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
          Follow every step of the cryptographic process that keeps legal documents confidential, authentic, and tamper-proof.
        </p>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-3 mt-5">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900/40 border border-blue-500/30 hover:bg-blue-800/50 text-blue-300 text-xs font-medium transition-all"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause Auto-Play' : 'Auto Play Simulation'}</span>
          </button>
          <button
            onClick={() => { setActiveStep(0); setIsPlaying(false); }}
            className="p-1.5 rounded-xl bg-gray-800/60 border border-gray-700 hover:bg-gray-700 text-gray-400 hover:text-white transition-all"
            title="Reset Simulation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Interactive Flow Grid */}
      <div className="relative z-10">
        
        {/* Desktop & Tablet Horizontal Steps Timeline */}
        <div className="hidden lg:flex items-center justify-between gap-2 relative mb-12 px-4">
          {/* Animated Connecting Line */}
          <div className="absolute top-1/2 left-8 right-8 -translate-y-1/2 h-0.5 bg-gray-800 z-0">
            <motion.div 
              className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400 shadow-[0_0_12px_rgba(59,130,246,0.8)]"
              initial={{ width: '0%' }}
              animate={{ width: `${(Math.min(activeStep, stepsData.length - 1) / (stepsData.length - 1)) * 100}%` }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            />
          </div>

          {/* Individual Step Nodes */}
          {stepsData.map((step, idx) => {
            const isCompleted = activeStep > idx;
            const isCurrent = activeStep === idx;
            const Icon = step.icon;

            return (
              <div 
                key={step.id} 
                onClick={() => { setActiveStep(idx); setIsPlaying(false); }}
                className="relative z-10 flex flex-col items-center cursor-pointer group"
              >
                <motion.div 
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
                    isCurrent 
                      ? 'bg-blue-600 border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.6)] text-white scale-110' 
                      : isCompleted 
                        ? 'bg-blue-950/80 border-blue-500/50 text-blue-400' 
                        : 'bg-[#0E1526] border-gray-800 text-gray-500 group-hover:border-gray-700'
                  }`}
                  whileHover={{ scale: 1.08 }}
                >
                  <Icon className="w-5 h-5" />
                </motion.div>
                
                <span className={`text-[11px] font-semibold mt-2.5 text-center max-w-[90px] transition-colors ${
                  isCurrent ? 'text-blue-400 font-bold' : isCompleted ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>

        {/* Mobile Vertical Steps Timeline */}
        <div className="lg:hidden flex flex-col gap-3 mb-8">
          {stepsData.map((step, idx) => {
            const isCurrent = activeStep === idx;
            const isCompleted = activeStep > idx;
            const Icon = step.icon;
            return (
              <div 
                key={step.id}
                onClick={() => { setActiveStep(idx); setIsPlaying(false); }}
                className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
                  isCurrent 
                    ? 'bg-blue-950/50 border-blue-500/50 text-white shadow-lg' 
                    : isCompleted 
                      ? 'bg-[#0E1526] border-blue-900/30 text-gray-300' 
                      : 'bg-[#0B101D] border-gray-800/80 text-gray-500'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isCurrent ? 'bg-blue-600 text-white' : 'bg-blue-950/60 text-blue-400'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-white truncate">{step.label}</h4>
                  <p className="text-[10px] text-gray-400 truncate">{step.subtitle}</p>
                </div>
                {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
            );
          })}
        </div>

        {/* Active Stage Display Panel */}
        <div className="relative min-h-[320px] rounded-2xl bg-[#0C1222]/80 border border-blue-900/40 p-6 md:p-8 backdrop-blur-md">
          <AnimatePresence mode="wait">
            {activeStep < stepsData.length ? (
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
              >
                {/* Left Side: Step Info */}
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-950/60 border border-blue-500/30 text-blue-400 text-xs font-bold font-mono">
                    <span>STEP {activeStep + 1} OF 7</span>
                  </div>
                  
                  <h3 className="text-xl md:text-2xl font-bold text-white">
                    {stepsData[activeStep].label}
                  </h3>
                  
                  <p className="text-xs md:text-sm text-gray-300 leading-relaxed">
                    {stepsData[activeStep].subtitle}
                  </p>

                  {/* Stage Badges & Extra Features */}
                  <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
                    {activeStep === 0 && (
                      <span className="px-2.5 py-1 rounded-md bg-blue-900/30 border border-blue-500/20 text-blue-300">
                        📄 Drafts Confidential Legal Agreement.pdf
                      </span>
                    )}
                    {activeStep === 1 && (
                      <>
                        <span className="px-2.5 py-1 rounded-md bg-cyan-900/30 border border-cyan-500/20 text-cyan-300">
                          🔑 RSA Public Key (4096-bit)
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-amber-900/30 border border-amber-500/20 text-amber-300">
                          🔒 RSA Private Key (Secret)
                        </span>
                      </>
                    )}
                    {activeStep === 2 && (
                      <span className="px-2.5 py-1 rounded-md bg-sky-900/30 border border-sky-500/20 text-sky-300">
                        🔄 Public Keys Exchanged over TLS
                      </span>
                    )}
                    {activeStep === 3 && (
                      <span className="px-2.5 py-1 rounded-md bg-indigo-900/30 border border-indigo-500/20 text-indigo-300">
                        🛡️ AES-256-GCM + RSA-OAEP Padding
                      </span>
                    )}
                    {activeStep === 4 && (
                      <span className="px-2.5 py-1 rounded-md bg-blue-900/30 border border-blue-500/20 text-blue-300">
                        🌐 Encrypted Binary Packet Stream
                      </span>
                    )}
                    {activeStep === 5 && (
                      <span className="px-2.5 py-1 rounded-md bg-teal-900/30 border border-teal-500/20 text-teal-300">
                        🔓 Recipient Private Key Unwraps Payload
                      </span>
                    )}
                    {activeStep === 6 && (
                      <>
                        <span className="px-2.5 py-1 rounded-md bg-emerald-900/30 border border-emerald-500/20 text-emerald-300">
                          ✓ Integrity Verified
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-emerald-900/30 border border-emerald-500/20 text-emerald-300">
                          ✓ Authenticity Confirmed (RSA-PSS)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right Side: Visual Motion Interactive Graphic */}
                <div className="relative h-56 rounded-2xl bg-[#070B14] border border-blue-900/30 p-4 flex items-center justify-center overflow-hidden shadow-inner">
                  
                  {/* Step 1 Visual: Lawyer Document */}
                  {activeStep === 0 && (
                    <motion.div 
                      className="flex flex-col items-center gap-3 text-center"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                        <FileText className="w-8 h-8" />
                      </div>
                      <span className="text-xs font-semibold text-white">Agreement.pdf</span>
                      <span className="text-[10px] text-gray-400">Created by Lawyer</span>
                    </motion.div>
                  )}

                  {/* Step 2 Visual: Key Splitting */}
                  {activeStep === 1 && (
                    <div className="flex items-center gap-6">
                      <motion.div 
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="flex flex-col items-center gap-2 p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl"
                      >
                        <Key className="w-6 h-6 text-cyan-400" />
                        <span className="text-[10px] font-bold text-cyan-300">Public Key</span>
                      </motion.div>
                      <motion.div 
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="flex flex-col items-center gap-2 p-3 bg-amber-950/40 border border-amber-500/30 rounded-xl"
                      >
                        <Lock className="w-6 h-6 text-amber-400" />
                        <span className="text-[10px] font-bold text-amber-300">Private Key</span>
                      </motion.div>
                    </div>
                  )}

                  {/* Step 3 Visual: Public Key Traveling */}
                  {activeStep === 2 && (
                    <div className="w-full flex items-center justify-between px-6">
                      <div className="text-center">
                        <User className="w-8 h-8 text-blue-400 mx-auto mb-1" />
                        <span className="text-[10px] text-gray-400">Lawyer</span>
                      </div>
                      <motion.div 
                        className="p-2 bg-blue-600/30 border border-blue-400 rounded-xl text-blue-300"
                        animate={{ x: [ -40, 40, -40 ] }}
                        transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                      >
                        <Key className="w-5 h-5" />
                      </motion.div>
                      <div className="text-center">
                        <User className="w-8 h-8 text-teal-400 mx-auto mb-1" />
                        <span className="text-[10px] text-gray-400">Client</span>
                      </div>
                    </div>
                  )}

                  {/* Step 4 Visual: AES Encryption Transformation */}
                  {activeStep === 3 && (
                    <motion.div 
                      className="flex items-center gap-4"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <FileText className="w-8 h-8 text-gray-500" />
                      <ArrowRight className="w-4 h-4 text-blue-400 animate-pulse" />
                      <div className="p-3 bg-indigo-950/60 border border-indigo-500/40 rounded-xl flex items-center gap-2">
                        <Binary className="w-6 h-6 text-indigo-400 animate-spin" />
                        <span className="text-[11px] font-mono text-indigo-300">encrypted_file.bin</span>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 5 Visual: Secure Network Transfer */}
                  {activeStep === 4 && (
                    <div className="w-full relative flex items-center justify-center">
                      <motion.div 
                        className="flex items-center gap-2 p-2.5 bg-sky-950/60 border border-sky-500/40 rounded-xl"
                        animate={{ x: [-80, 80, -80] }}
                        transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                      >
                        <Send className="w-5 h-5 text-sky-400" />
                        <span className="text-[10px] font-mono text-sky-300">packet.zip</span>
                      </motion.div>
                    </div>
                  )}

                  {/* Step 6 Visual: Decrypting File */}
                  {activeStep === 5 && (
                    <motion.div 
                      className="flex flex-col items-center gap-3"
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                    >
                      <div className="p-3 bg-teal-950/60 border border-teal-500/40 rounded-2xl text-teal-300 flex items-center gap-2">
                        <Unlock className="w-6 h-6 text-teal-400" />
                        <span className="text-xs font-semibold">Decrypted Document</span>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 7 Visual: Digital Signature Verification */}
                  {activeStep === 6 && (
                    <motion.div 
                      className="flex flex-col items-center gap-2 text-center"
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                    >
                      <div className="w-14 h-14 rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <span className="text-xs font-bold text-emerald-400">Authenticity Confirmed</span>
                    </motion.div>
                  )}

                </div>
              </motion.div>
            ) : (
              /* Final Completion Stage Banner */
              <motion.div
                key="final-banner"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center text-center py-6 space-y-4"
              >
                <motion.div 
                  className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center text-white shadow-[0_0_30px_rgba(59,130,246,0.5)]"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Shield className="w-9 h-9" />
                </motion.div>

                <h3 className="text-xl md:text-2xl font-bold text-white">
                  Document Successfully Protected
                </h3>

                <p className="text-xs text-gray-400 max-w-md">
                  The complete cryptographic cycle is complete. Confidentiality, Integrity, and Authenticity are verified.
                </p>

                {/* Protection Badges */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="px-3 py-1 rounded-full bg-blue-950/60 border border-blue-500/30 text-blue-400 text-xs font-semibold">
                    RSA-4096
                  </span>
                  <span className="px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-400 text-xs font-semibold">
                    AES-256-GCM
                  </span>
                  <span className="px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
                    SHA-256
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                    Digital Signature
                  </span>
                  <span className="px-3 py-1 rounded-full bg-teal-950/60 border border-teal-500/30 text-teal-400 text-xs font-semibold">
                    Secure
                  </span>
                </div>

                <button
                  onClick={() => { setActiveStep(0); setIsPlaying(true); }}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all shadow-md"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay Simulation
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

export default WorkflowSection;
