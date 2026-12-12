import React, { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle2, ArrowLeft, BookOpen, Clock, User, Building2, KeyRound } from 'lucide-react';

interface PassVerificationPageProps {
  onBack: () => void;
}

interface VerifyResponse {
  valid: boolean;
  status: string;
  memberId: string;
  name: string;
  role: string;
  department: string;
  email?: string;
  issuedAt: string;
  validThru: string;
  activeLoans: number;
  signature: string;
  signatureVerified?: boolean;
  accessLevel: string;
  verifiedAt: string;
}

export const PassVerificationPage: React.FC<PassVerificationPageProps> = ({ onBack }) => {
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'LIB-STU-2024-8841';
    const role = params.get('role') || '';
    const name = params.get('name') || '';
    const department = params.get('department') || '';
    const sig = params.get('sig') || '';

    const qs = new URLSearchParams({ role, name, department, sig }).toString();
    fetch(`/api/passes/verify/${encodeURIComponent(id)}?${qs}`)
      .then(r => r.json())
      .then(data => setResult(data))
      .catch(() =>
        setResult({
          valid: false,
          status: 'VERIFICATION SERVER UNREACHABLE',
          memberId: id,
          name: name || 'Unknown',
          role: role || 'student',
          department: department || 'Unknown',
          issuedAt: '-',
          validThru: '-',
          activeLoans: 0,
          signature: sig || '-',
          accessLevel: 'None',
          verifiedAt: new Date().toISOString(),
        })
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white text-black border-2 border-black shadow-2xl overflow-hidden">
        {/* Status Banner */}
        <div
          className={`p-6 text-white flex items-center justify-between ${
            loading
              ? 'bg-slate-800'
              : result?.valid
              ? 'bg-gradient-to-r from-emerald-600 to-teal-700'
              : 'bg-gradient-to-r from-rose-600 to-red-700'
          }`}
        >
          <div className="flex items-center gap-3">
            {loading ? (
              <Clock className="w-8 h-8 animate-spin" />
            ) : result?.valid ? (
              <ShieldCheck className="w-9 h-9" />
            ) : (
              <ShieldAlert className="w-9 h-9" />
            )}
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-85">
                SmartLib AI Cryptographic Pass Scanner
              </p>
              <h1 className="text-xl font-black tracking-tight">
                {loading
                  ? 'Verifying Digital Pass...'
                  : result?.valid
                  ? 'PASS VERIFIED — ACCESS GRANTED'
                  : 'INVALID OR TAMPERED PASS'}
              </h1>
            </div>
          </div>
        </div>

        {/* Verified Body */}
        {!loading && result && (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black">
              <div>
                <span className="text-[10px] font-black uppercase text-neutral-500 block">
                  Cardholder
                </span>
                <h2 className="text-xl font-black">{result.name}</h2>
                <p className="text-xs font-mono font-bold text-indigo-700 mt-0.5">
                  {result.memberId}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-black text-white text-xs font-black uppercase">
                {result.role}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-black/20 bg-white">
                <span className="text-[10px] font-bold uppercase text-neutral-500 flex items-center gap-1">
                  <Building2 className="w-3 h-3" /> Division
                </span>
                <p className="font-black mt-1">{result.department}</p>
              </div>
              <div className="p-3 rounded-xl border border-black/20 bg-white">
                <span className="text-[10px] font-bold uppercase text-neutral-500 flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> Active Loans
                </span>
                <p className="font-black mt-1">{result.activeLoans} Books</p>
              </div>
              <div className="p-3 rounded-xl border border-black/20 bg-white">
                <span className="text-[10px] font-bold uppercase text-neutral-500 flex items-center gap-1">
                  <User className="w-3 h-3" /> Valid Thru
                </span>
                <p className="font-mono font-black mt-1">{result.validThru}</p>
              </div>
              <div className="p-3 rounded-xl border border-black/20 bg-white">
                <span className="text-[10px] font-bold uppercase text-neutral-500 flex items-center gap-1">
                  <KeyRound className="w-3 h-3" /> SHA-256 Signature
                </span>
                <p className="font-mono font-black text-emerald-700 mt-1">{result.signature}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Access Privileges: {result.accessLevel}</span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-black/10 text-[11px] text-neutral-500">
              <span>Verified: {new Date(result.verifiedAt).toLocaleString()}</span>
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2 rounded-xl bg-black text-white font-black text-xs flex items-center gap-1.5 hover:bg-neutral-800 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Library
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
