import { useState } from 'react';
import { Eye, GraduationCap, KeyRound, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { CAMPUS_IMAGES } from '../data/defaultData';
import { signInWithGoogle, logOut } from '../lib/firebase';
import { verifyAndBindPortalCredential } from '../services/collegeService';
import type { UserAccount } from '../types/college';

interface PortalLoginProps {
  firebaseUid: string | null;
  firebaseEmail: string | null;
  firebaseDisplayName: string | null;
  onAuthenticated: (account: UserAccount) => void;
  onExploreAsGuest: () => void;
}

export function PortalLogin({
  firebaseUid,
  firebaseEmail,
  firebaseDisplayName,
  onAuthenticated,
  onExploreAsGuest,
}: PortalLoginProps) {
  const [tab, setTab] = useState<'student' | 'staff'>('student');
  const [nameInput, setNameInput] = useState('');
  const [identifierInput, setIdentifierInput] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCredentialLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUid || !firebaseEmail) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const account = await verifyAndBindPortalCredential({
        uid: firebaseUid,
        email: firebaseEmail,
        credType: tab,
        nameInput,
        identifierInput,
        passcodeInput,
      });
      onAuthenticated(account);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Credential verification failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-concordia-canvas min-h-[78vh] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white/95 shadow-xl shadow-orange-950/10 backdrop-blur-sm">
        {/* Upper 65% Crisp White Authentication Area */}
        <div className="p-6 sm:p-10">
          <div className="text-center">
            <img
              src={CAMPUS_IMAGES.logo}
              alt="Concordia College Sahiwal"
              className="mx-auto h-12 w-auto object-contain"
            />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D94E1F]">
              Concordia College Sahiwal
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold text-[#111827] sm:text-3xl">
              Admin Dashboard &amp; Portal
            </h1>
            <p className="mt-2 text-sm text-[#4B5563]">
              Classrooms are strictly reserved for registered Students (verified by Full Name + Student ID/Roll No) and College Staff/Admins. Sign in once with Google to apply for admissions or unlock your assigned portal.
            </p>
          </div>

          {errorMsg && (
            <div className="mt-6 rounded-lg border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          {!firebaseUid ? (
            <div className="mt-8 space-y-4">
              <div className="rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-5 text-sm text-[#374151]">
                <p className="font-semibold text-[#111827]">Step 1 of 2 — Sign In Once with Google</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
                  Sign in with Google once to apply for admissions or proceed to Step 2. Only registered Students (with their exact Name &amp; Student ID) and Staff/Admins can enter classes.
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#D94E1F] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B83B14] disabled:opacity-60"
              >
                <ShieldCheck className="h-5 w-5" />
                {busy ? 'Opening Google Sign-In...' : 'Sign In with Google'}
              </button>
            </div>
          ) : (
            <div className="mt-8">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-4 py-3 text-xs">
                <div className="min-w-0">
                  <p className="text-[#6B7280]">Verified Google Account</p>
                  <p className="truncate font-semibold text-[#111827]">
                    {firebaseDisplayName || firebaseEmail} ({firebaseEmail})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => logOut()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#EAE3DA] bg-white px-2.5 py-1.5 text-xs font-medium text-[#374151] hover:border-[#D94E1F] hover:text-[#D94E1F] whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Switch Google
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab('student');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-2 rounded-md py-2.5 text-xs font-semibold transition-colors ${
                    tab === 'student'
                      ? 'bg-[#D94E1F] text-white shadow-sm'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  Student Class Entry
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('staff');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-2 rounded-md py-2.5 text-xs font-semibold transition-colors ${
                    tab === 'staff'
                      ? 'bg-[#D94E1F] text-white shadow-sm'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  <UserCheck className="h-4 w-4" />
                  Teacher / Staff / Admin
                </button>
              </div>

              <form onSubmit={handleCredentialLink} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {tab === 'student' ? 'Student Registered Full Name *' : 'Teacher / Staff Registered Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={tab === 'student' ? 'e.g., Hamza Tariq' : 'e.g., Mr. Imtiaz'}
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {tab === 'student' ? 'Student ID / Roll Number *' : 'Special Staff / Admin ID *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={identifierInput}
                    onChange={(e) => setIdentifierInput(e.target.value)}
                    placeholder={tab === 'student' ? 'e.g., SWL-101' : 'e.g., ADM-101, INC-101'}
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {tab === 'student' ? 'Student Passcode *' : 'Staff Password *'}
                  </label>
                  <input
                    type="password"
                    required
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter portal password"
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#D94E1F] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B83B14] disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  {busy ? 'Verifying Credentials...' : tab === 'student' ? 'Enter Assigned Class' : 'Unlock Staff / Admin Portal'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Lower 35% Burnt Orange Guest Preview Strip */}
        <div className="bg-concordia-orange-luxury px-6 py-5 text-white sm:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-orange-100">
                Visiting Campus?
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                Explore as Guest (Public Website Only · No Class Access)
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreAsGuest}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#B83B14] shadow-sm transition-colors hover:bg-orange-50 whitespace-nowrap shrink-0"
            >
              <Eye className="h-4 w-4" />
              Explore as Guest
            </button>
          </div>
          <p className="mt-4 border-t border-white/20 pt-3 text-center text-[11px] font-semibold tracking-wider text-orange-100">
            Powered by Zelqavi Web Studio
          </p>
        </div>
      </div>
    </div>
  );
}
