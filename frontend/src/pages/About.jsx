import React from 'react';
import { Shield, ShieldCheck, Lock, Cpu, Check, HelpCircle } from 'lucide-react';

const About = () => {
  const specs = [
    {
      title: "RSA-4096",
      type: "Asymmetric Cryptography",
      details: [
        "Key strength: 4096-bit length (highly resistant, NIST compliant)",
        "OAEP Padding with SHA-256 (prevents chosen ciphertext attacks)",
        "PSS Padding with SHA-256 for signing (randomized signature salt)",
        "Mathematically based on prime factorization difficulty"
      ],
      icon: Cpu,
      color: "text-sky-400",
      bg: "bg-sky-500/10 border-sky-500/20"
    },
    {
      title: "AES-256-GCM",
      type: "Symmetric Cryptography",
      details: [
        "Key strength: 256-bit AES session key (industry standard)",
        "Galois Counter Mode (GCM) for authenticated encryption",
        "Generates 16-byte authentication tags (verifies integrity)",
        "Unique 12-byte initialization vector (nonce) per operation"
      ],
      icon: Lock,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20"
    },
    {
      title: "SHA-256",
      type: "Cryptographic Hash Function",
      details: [
        "Generates a static 256-bit (32-byte) message digest",
        "Collision resistant and fully one-way function",
        "Computes document fingerprint prior to signing",
        "Avalanche effect: minor modifications yield different hashes"
      ],
      icon: ShieldCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20"
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div>
        <h1 className="text-xl font-semibold text-slate-100 mb-1">Cryptographic Specifications</h1>
        <p className="text-xs text-slate-400 font-normal">
          An overview of the mathematical parameters and ciphers securing client-lawyer communications.
        </p>
      </div>

      {/* Cryptography Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {specs.map((spec, i) => {
          const Icon = spec.icon;
          return (
            <div key={i} className="soc-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`${spec.bg} p-2.5 rounded-xl border`}>
                    <Icon className={`w-5 h-5 ${spec.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-slate-100">{spec.title}</h3>
                    <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">{spec.type}</span>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-slate-400">
                  {spec.details.map((detail, idx) => (
                    <li key={idx} className="flex gap-2 items-start">
                      <Check className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Padding Standards Info */}
      <div className="soc-card p-6 md:p-8 space-y-6 hover:transform-none">
        <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
          <Shield className="w-4 h-4 text-sky-400" /> Padding & Mode Standards
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-400 leading-relaxed">
          <div>
            <h3 className="font-semibold text-slate-100 mb-1.5">OAEP (Optimal Asymmetric Encryption Padding)</h3>
            <p>
              The system employs RSA-OAEP for encrypting the AES key. OAEP uses asymmetric padding that introduces randomness. This mathematically makes the cipher semantically secure, protecting against Chosen Ciphertext Attacks (CCA).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 mb-1.5">PSS (Probabilistic Signature Scheme)</h3>
            <p>
              Unlike legacy PKCS#1 v1.5 padding which is deterministic, RSA-PSS introduces random salt into the signing process. Even if the same file is signed multiple times, the output signature block differs, enhancing protection against forgery.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 mb-1.5">Why ECB Mode is Prohibited</h3>
            <p>
              Electronic Codebook (ECB) mode encrypts identical plaintext blocks into identical ciphertext blocks. This leaks structural patterns in the data (e.g. the ECB Penguin). We employ Galois Counter Mode (GCM), a stream-based mode that XORs cipher blocks with incrementing counters, ensuring identical blocks yield unique outputs.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 mb-1.5">Galois Counter Mode (GCM) Authentication</h3>
            <p>
              AES-GCM is an Authenticated Encryption with Associated Data (AEAD) mode. It appends a 16-byte authentication tag that is verified upon decryption. If any bit of the encrypted payload is tampered with, decryption fails, ensuring integrity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
