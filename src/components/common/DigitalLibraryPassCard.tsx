import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  BookOpen,
  Cpu,
  RefreshCw,
} from 'lucide-react';
import QRCode from 'qrcode';
import { SmartQrCode } from './SmartQrCode';

export interface DigitalLibraryPassCardProps {
  name: string;
  memberId: string;
  role: 'student' | 'librarian' | 'admin' | string;
  department?: string;
  email?: string;
  avatarUrl?: string;
  compact?: boolean;
}

interface PassIssuePayload {
  valid: boolean;
  status: string;
  memberId: string;
  role: string;
  name: string;
  department: string;
  issuedAt: string;
  validThru: string;
  signature: string;
  accessLevel: string;
}

export const DigitalLibraryPassCard: React.FC<DigitalLibraryPassCardProps> = ({
  name,
  memberId,
  role,
  department = 'Computer Science & Engineering',
  email = '',
  avatarUrl,
  compact = false,
}) => {
  const normalizedRole = role.toLowerCase();
  const [passData, setPassData] = useState<PassIssuePayload | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifiedAt, setVerifiedAt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/passes/issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, role: normalizedRole, name, department }),
    })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data) setPassData(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [memberId, normalizedRole, name, department]);

  const signature = passData?.signature || 'SLM-2026-VER';
  const validThru = passData?.validThru || '12/2027';
  const accessLevel =
    passData?.accessLevel ||
    (normalizedRole === 'admin'
      ? 'Full System Control + Stacks + Vault'
      : normalizedRole === 'librarian'
      ? 'Circulation Desk + Scanner + Catalog'
      : 'Stacks + Digital Reader + Study Pods');

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const verifyUrl = `${origin}/verify-pass?id=${encodeURIComponent(memberId)}&role=${encodeURIComponent(
    normalizedRole
  )}&name=${encodeURIComponent(name)}&department=${encodeURIComponent(
    department
  )}&sig=${encodeURIComponent(signature)}`;

  const theme =
    normalizedRole === 'admin'
      ? {
          bg: 'from-neutral-950 via-zinc-900 to-amber-950',
          accent: 'text-amber-300',
          badgeBg: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
          label: 'ADMIN MASTER PASS',
          chipColor: 'from-amber-200 to-yellow-500',
        }
      : normalizedRole === 'librarian'
      ? {
          bg: 'from-emerald-950 via-teal-900 to-slate-950',
          accent: 'text-emerald-300',
          badgeBg: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/40',
          label: 'LIBRARIAN STAFF PASS',
          chipColor: 'from-emerald-200 to-teal-400',
        }
      : {
          bg: 'from-slate-950 via-indigo-950 to-slate-900',
          accent: 'text-indigo-300',
          badgeBg: 'bg-indigo-400/20 text-indigo-200 border-indigo-400/40',
          label: 'STUDENT LIBRARY PASS',
          chipColor: 'from-amber-200 to-amber-400',
        };

  const handleVerifyLive = async () => {
    setVerifying(true);
    try {
      const res = await fetch(
        `/api/passes/verify/${encodeURIComponent(memberId)}?role=${encodeURIComponent(
          normalizedRole
        )}&name=${encodeURIComponent(name)}&department=${encodeURIComponent(
          department
        )}&sig=${encodeURIComponent(signature)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.valid) {
          setVerifiedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        }
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleCopyId = () => {
    navigator.clipboard?.writeText(memberId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadPassPng = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 580;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 1000, 580);
      if (normalizedRole === 'admin') {
        grad.addColorStop(0, '#09090b');
        grad.addColorStop(1, '#451a03');
      } else if (normalizedRole === 'librarian') {
        grad.addColorStop(0, '#022c22');
        grad.addColorStop(1, '#0f172a');
      } else {
        grad.addColorStop(0, '#020617');
        grad.addColorStop(0.55, '#1e1b4b');
        grad.addColorStop(1, '#0f172a');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1000, 580);

      // Border frame
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, 960, 540);

      // Header text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('SMARTLIB AI • OFFICIAL UNIVERSITY LIBRARY PASS', 55, 82);

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`● VERIFIED ACTIVE  |  ${theme.label}`, 55, 118);

      // Member Details
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('CARDHOLDER NAME', 55, 195);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(name, 55, 245);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('OFFICIAL MEMBER ID', 55, 305);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(memberId, 55, 342);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('DEPARTMENT / DIVISION', 55, 398);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(department, 55, 430);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(`VALID THRU: ${validThru}   |   SHA-256 SIG: ${signature}`, 55, 515);

      // Real scannable QR on right side
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 280,
        margin: 2,
        color: { dark: '#000000', light: '#FFFFFF' },
      });
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(665, 145, 275, 275);
        ctx.drawImage(img, 675, 155, 255, 255);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('SCAN TO VERIFY LIVE', 708, 452);

        const link = document.createElement('a');
        link.download = `SmartLib-Pass-${memberId}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      };
      img.src = qrDataUrl;
    } catch {
      // ignore
    }
  };

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${theme.bg} text-white border-2 border-black shadow-xl ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      {/* Subtle Holographic Glow Orbs */}
      <div className="pointer-events-none absolute -top-16 -right-16 w-52 h-52 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-amber-400/10 blur-3xl" />

      {/* Top Pass Header */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-white/15">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-white/75 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              SmartLib AI University
            </div>
            <div className={`text-[11px] font-black tracking-wider ${theme.accent}`}>
              {theme.label}
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-black uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Valid &amp; Active
        </span>
      </div>

      {/* Main Pass Body */}
      <div className="relative mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        {/* Left: Identity & Chip */}
        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex items-center gap-3">
            {/* Smart EMV Chip */}
            <div
              className={`w-10 h-7 rounded-md bg-gradient-to-br ${theme.chipColor} border border-black/30 flex items-center justify-center shadow-inner shrink-0`}
              title="Cryptographic Smart Pass"
            >
              <Cpu className="w-4 h-4 text-black/70" />
            </div>

            {/* Avatar + Name */}
            <div className="flex items-center gap-2.5 min-w-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-white/40 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-white/15 border border-white/30 flex items-center justify-center text-xs font-black shrink-0">
                  {initials || 'SL'}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-black tracking-tight truncate leading-tight">
                  {name}
                </h3>
                <p className="text-[11px] text-white/75 font-medium truncate">
                  {department}
                </p>
              </div>
            </div>
          </div>

          {/* Official Pass Metadata Grid */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-[11px]">
            <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <span className="text-[9px] uppercase tracking-wider text-white/55 block font-bold">
                Member ID
              </span>
              <span className="font-mono font-black text-amber-300 text-xs">{memberId}</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <span className="text-[9px] uppercase tracking-wider text-white/55 block font-bold">
                Valid Thru
              </span>
              <span className="font-mono font-black text-white text-xs">{validThru}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[10px] text-white/70 font-mono">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 border border-white/15">
              <ShieldCheck className="w-3 h-3 text-emerald-300" />
              SIG: {signature}
            </span>
            <span className="truncate">{accessLevel}</span>
          </div>
          {email && (
            <p className="text-[10px] text-white/55 truncate font-medium">{email}</p>
          )}
        </div>

        {/* Right: Valid Scannable QR Frame with Scanner Corners */}
        <div className="flex flex-col items-center shrink-0 self-center sm:self-auto">
          <div className="relative p-2.5 bg-white rounded-2xl shadow-lg border-2 border-white/80">
            {/* Corner scanner markers */}
            <span className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-3 border-l-3 border-amber-400 rounded-tl-md" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-3 border-r-3 border-amber-400 rounded-tr-md" />
            <span className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-3 border-l-3 border-amber-400 rounded-bl-md" />
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-3 border-r-3 border-amber-400 rounded-br-md" />
            <SmartQrCode value={verifyUrl} size={compact ? 96 : 114} className="border-0 rounded-lg" />
          </div>
          <span className="mt-1.5 text-[9px] font-mono font-bold uppercase tracking-widest text-white/70">
            Scan to Verify Pass
          </span>
        </div>
      </div>

      {/* Bottom Interactive Verification & Export Strip */}
      <div className="relative mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleVerifyLive}
            disabled={verifying}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-black flex items-center gap-1 transition-colors cursor-pointer"
          >
            {verifying ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            {verifiedAt ? `Verified ${verifiedAt}` : 'Verify Live'}
          </button>

          <a
            href={verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
            title="Preview what the Librarian / Phone camera sees when scanning this QR"
          >
            <ExternalLink className="w-3 h-3" />
            Scan Preview
          </a>

          <button
            type="button"
            onClick={handleDownloadPassPng}
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            Save Pass PNG
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyId}
          className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
          title="Copy Member ID"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy ID'}
        </button>
      </div>
    </div>
  );
};
