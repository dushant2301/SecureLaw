import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Key, Lock, Unlock, FileSignature, CheckCircle, Activity, 
  ShieldCheck, ChevronRight, ClipboardList, ShieldAlert, Cpu, 
  Radio, Clock, Server, FileText, Check, XCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import WorkflowSection from '../components/WorkflowSection';

const Home = () => {
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    const savedLogs = localStorage.getItem('securelaw_audit_logs');
    if (savedLogs) {
      setAuditLogs(JSON.parse(savedLogs));
    } else {
      const defaultLogs = [
        { id: 1, action: "RSA Key Generation", user: "Lawyer (Dushant)", details: "RSA-4096 Keypair created", timestamp: "Just now", status: "Active" },
        { id: 2, action: "Signature Verification", user: "Client (System)", details: "Verified contract_v2.pdf.sig", timestamp: "10 mins ago", status: "Active" },
        { id: 3, action: "Hybrid Decryption", user: "Client (System)", details: "Decrypted client_intake.docx.bin", timestamp: "1 hour ago", status: "Active" },
        { id: 4, action: "Digital Signature", user: "Lawyer (Dushant)", details: "Signed settlement_agreement.pdf", timestamp: "2 hours ago", status: "Active" },
      ];
      localStorage.setItem('securelaw_audit_logs', JSON.stringify(defaultLogs));
      setAuditLogs(defaultLogs);
    }
  }, []);

  const securityAlgorithms = [
    { name: 'RSA-4096', status: 'ACTIVE', type: 'Asymmetric Keypair', icon: Key, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10', border: 'border-blue-200 dark:border-blue-500/30' },
    { name: 'AES-256-GCM', status: 'ACTIVE', type: 'Authenticated Encryption', icon: Lock, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/30' },
    { name: 'SHA-256', status: 'ACTIVE', type: 'Digest Hashing', icon: Cpu, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/30' },
    { name: 'Digital Signature', status: 'ACTIVE', type: 'RSA-PSS Padding', icon: FileSignature, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-500/10', border: 'border-purple-200 dark:border-purple-500/30' },
    { name: 'Zero Retention', status: 'ENABLED', type: 'In-Memory Volatile Storage', icon: ShieldAlert, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-500/10', border: 'border-orange-200 dark:border-orange-500/30' },
    { name: 'Secure Session', status: 'ACTIVE', type: 'End-to-End Encryption', icon: Radio, color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-500/10', border: 'border-cyan-200 dark:border-cyan-500/30' },
  ];

  const actions = [
    {
      title: 'Generate Keys',
      desc: 'Create secure RSA-4096 public and private key pairs to establish cryptographic identity.',
      path: '/generate-keys',
      icon: Key,
      btnLabel: 'Generate Keys',
      color: 'text-sky-600 dark:text-sky-400',
      bg: 'bg-sky-50 dark:bg-sky-500/10',
    },
    {
      title: 'Send File',
      desc: 'Guided wizard to digitally sign and symmetrically encrypt files for a specific receiver.',
      path: '/send',
      icon: Lock,
      btnLabel: 'Send File',
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-500/10',
    },
    {
      title: 'Receive File',
      desc: 'Guided wizard to decrypt a secure package and verify its mathematical signature.',
      path: '/receive',
      icon: Unlock,
      btnLabel: 'Receive File',
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    },
    {
      title: 'Key Exchange',
      desc: 'View an interactive step-by-step visual demonstration of the legal key exchange process.',
      path: '/key-exchange-demo',
      icon: Activity,
      btnLabel: 'View Demo',
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50 dark:bg-purple-500/10',
    },
  ];

  const liveActivitySteps = [
    { text: "RSA-4096 Keys Loaded", status: "completed", icon: Key },
    { text: "Document Selected", status: "completed", icon: FileText },
    { text: "SHA-256 Digest Created", status: "completed", icon: Cpu },
    { text: "RSA-PSS Signature Generated", status: "completed", icon: FileSignature },
    { text: "AES-256 Session Key Generated", status: "completed", icon: Lock },
    { text: "File Encrypted", status: "current", icon: Lock },
    { text: "AES Session Key Wrapped", status: "pending", icon: Key },
    { text: "Secure Package Ready", status: "pending", icon: ShieldCheck },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-300 pb-10">
      
      {/* Premium Hero Card */}
      <div className="soc-card p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-16 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mb-16"></div>
        
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-[#111D32] border border-emerald-200 dark:border-blue-900/50 text-[11px] font-semibold text-emerald-700 dark:text-sky-400 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            SOC Active Defense Engine Online
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
            Welcome back, <span className="text-blue-600 dark:text-blue-400">Dushant</span> 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium max-w-lg leading-relaxed">
            Securely exchange confidential files with confidence. Your workspace is currently utilizing military-grade hybrid encryption.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/send" className="btn-primary !h-11 !rounded-xl px-6 text-sm">
              Send Secure File
            </Link>
            <Link to="/generate-keys" className="h-11 px-6 rounded-xl text-sm font-semibold flex items-center justify-center bg-white dark:bg-[#0B172A] border border-slate-200 dark:border-[#1E293B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#111D32] transition-colors shadow-sm">
              Generate Keys
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Content Heavy) */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Security Overview Grid */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">Active Security Protocols</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {securityAlgorithms.map((algo, i) => {
                const Icon = algo.icon;
                return (
                  <div key={i} className={`soc-card p-5 border-l-4 ${algo.border} flex flex-col justify-between h-[120px]`}>
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${algo.bg} border border-slate-100 dark:border-transparent`}>
                        <Icon className={`w-5 h-5 ${algo.color}`} />
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ECFDF3] text-[#027A48] dark:bg-emerald-950/60 dark:text-emerald-400 shadow-sm border border-emerald-100 dark:border-emerald-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#027A48] dark:bg-emerald-400"></span>
                        {algo.status}
                      </span>
                    </div>
                    <div className="mt-4">
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{algo.name}</p>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">{algo.type}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">What would you like to do?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {actions.map((act, i) => {
                const Icon = act.icon;
                return (
                  <div key={i} className="soc-card p-6 flex flex-col justify-between h-[200px] group">
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${act.bg} border border-slate-100 dark:border-transparent`}>
                          <Icon className={`w-5 h-5 ${act.color}`} />
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm group-hover:text-blue-600 transition-colors">{act.title}</h3>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{act.desc}</p>
                    </div>
                    
                    <Link
                      to={act.path}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors mt-4"
                    >
                      {act.btnLabel} <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <WorkflowSection />
          
          {/* Audit Log */}
          <div id="audit-log-section" className="soc-card p-8 min-h-[300px] scroll-mt-20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-500" /> Workspace Activity Log
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1E293B] text-slate-400 font-semibold pb-3">
                    <th className="pb-3 font-semibold">Action</th>
                    <th className="pb-3 font-semibold">Operator</th>
                    <th className="pb-3 font-semibold">Target</th>
                    <th className="pb-3 font-semibold">Time</th>
                    <th className="pb-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E293B]/60">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-[#0B172A]/50 transition-colors group">
                      <td className="py-4 font-semibold text-slate-800 dark:text-slate-100">{log.action}</td>
                      <td className="py-4 text-slate-500 dark:text-slate-400 font-medium">{log.user}</td>
                      <td className="py-4 text-slate-500 dark:text-slate-400 font-mono text-xs">{log.details}</td>
                      <td className="py-4 text-slate-400 dark:text-slate-500 font-medium">{log.timestamp}</td>
                      <td className="py-4 text-right">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ECFDF3] text-[#027A48] dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/30">
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Column: Live Security Activity */}
        <div className="lg:col-span-1 space-y-6">
          <div className="soc-card p-6 h-full min-h-[600px]">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" /> Live Security Activity
            </h3>
            
            <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-4 space-y-8 mt-8">
              {liveActivitySteps.map((step, idx) => {
                const isCompleted = step.status === 'completed';
                const isCurrent = step.status === 'current';
                
                let iconColor = "text-slate-300 dark:text-slate-600";
                let bgColor = "bg-white dark:bg-[#111D32]";
                let borderColor = "border-slate-200 dark:border-slate-700";
                
                if (isCompleted) {
                  iconColor = "text-[#027A48] dark:text-emerald-400";
                  bgColor = "bg-[#ECFDF3] dark:bg-emerald-950";
                  borderColor = "border-[#027A48] dark:border-emerald-500";
                } else if (isCurrent) {
                  iconColor = "text-blue-600 dark:text-blue-400";
                  bgColor = "bg-blue-50 dark:bg-blue-900";
                  borderColor = "border-blue-500";
                }

                return (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.15 }}
                    className="relative pl-8"
                  >
                    {/* Timeline Node */}
                    <div className={`absolute -left-[17px] top-0 w-8 h-8 rounded-full flex items-center justify-center border-2 ${bgColor} ${borderColor} shadow-sm z-10`}>
                      {isCompleted ? (
                        <Check className="w-4 h-4 text-[#027A48] dark:text-emerald-400" />
                      ) : (
                        <step.icon className={`w-4 h-4 ${iconColor}`} />
                      )}
                    </div>
                    
                    {/* Content */}
                    <div>
                      <p className={`text-sm font-bold ${isCompleted || isCurrent ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'}`}>
                        {step.text}
                      </p>
                      {isCurrent && (
                        <p className="text-xs font-medium text-blue-500 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span> Processing in-memory...
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            
            <div className="mt-10 p-4 bg-slate-50 dark:bg-[#0B172A] rounded-xl border border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                This panel simulates live background operations. In a real workflow, cryptographic tasks execute securely on your local device.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
