import React, { useEffect, useRef, useState } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { X, Mail, Phone, ShieldCheck, AlertCircle } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { BRAND_ASSETS } from '../lib/constants';
import { useAuth } from '../context/AuthContext';

type AuthTab = 'google' | 'email' | 'phone';

function friendlyAuthError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('auth/operation-not-allowed')) {
    return 'This sign-in method is not yet enabled in Firebase Console → Authentication → Sign-in method. Google sign-in works immediately.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'Sign-in window was closed before completing.';
  }
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
    return 'Invalid email or password. Please check and try again.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Switch to Sign In.';
  }
  if (msg.includes('auth/weak-password')) {
    return 'Please choose a stronger password (at least 6 characters).';
  }
  if (msg.includes('auth/invalid-phone-number')) {
    return 'Enter a valid phone number including country code (e.g. +2348021002780).';
  }
  if (msg.includes('auth/invalid-verification-code')) {
    return 'That verification code did not match. Please double-check your SMS.';
  }
  return msg.replace(/^Firebase:\s*/i, '').slice(0, 180);
}

export function AuthModal() {
  const { authModalOpen, authModalReason, closeAuthModal } = useAuth();
  const [tab, setTab] = useState<AuthTab>('google');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('+234');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (!authModalOpen) {
      setError('');
      setNotice('');
      setConfirmation(null);
      setOtp('');
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    }
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  const handleGoogle = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
      closeAuthModal();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (emailMode === 'signin') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        closeAuthModal();
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await sendEmailVerification(cred.user);
        setNotice('Account created. A verification link was sent to your email address.');
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (!recaptchaContainerRef.current) {
        throw new Error('Verification widget unavailable. Please reload and retry.');
      }
      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
          size: 'normal',
        });
      }
      const result = await signInWithPhoneNumber(auth, phone.trim(), recaptchaVerifierRef.current);
      setConfirmation(result);
      setNotice('SMS verification code sent. Enter the 6-digit code below.');
    } catch (err) {
      setError(friendlyAuthError(err));
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setBusy(true);
    setError('');
    try {
      await confirmation.confirm(otp.trim());
      closeAuthModal();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#12101a]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enh-auth-title"
    >
      <div className="w-full max-w-md bg-white rounded-xl border border-[#e9e6ef] overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-[#e9e6ef]">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_ASSETS.logo}
              alt="Exam Nest Hub"
              className="w-10 h-10 rounded-full object-cover border border-[#e3d7f0]"
            />
            <div>
              <h2 id="enh-auth-title" className="text-lg font-bold text-[#12101a]">
                Sign in to Exam Nest Hub
              </h2>
              <p className="text-xs text-[#5a5468]">
                {authModalReason || 'Access protected study materials or the admin dashboard.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign-in dialog"
            className="p-1.5 text-[#5a5468] hover:text-[#12101a] rounded-lg hover:bg-[#f8f7fa]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Interactive segmented method selector */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#f8f7fa] rounded-lg border border-[#e9e6ef]">
            <button
              type="button"
              onClick={() => { setTab('google'); setError(''); setNotice(''); }}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'google' ? 'bg-white text-[#4b1d7a] shadow-xs' : 'text-[#5a5468] hover:text-[#12101a]'
              }`}
            >
              Google
            </button>
            <button
              type="button"
              onClick={() => { setTab('email'); setError(''); setNotice(''); }}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'email' ? 'bg-white text-[#4b1d7a] shadow-xs' : 'text-[#5a5468] hover:text-[#12101a]'
              }`}
            >
              Email
            </button>
            <button
              type="button"
              onClick={() => { setTab('phone'); setError(''); setNotice(''); }}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'phone' ? 'bg-white text-[#4b1d7a] shadow-xs' : 'text-[#5a5468] hover:text-[#12101a]'
              }`}
            >
              Phone
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#f5f1fa] border border-[#e3d7f0] text-xs text-[#351159] leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {tab === 'google' && (
            <div className="space-y-4">
              <p className="text-sm text-[#5a5468] leading-relaxed">
                Recommended for students and administrators. Instant verification with your Google account.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="w-full py-3 px-4 rounded-lg bg-[#4b1d7a] hover:bg-[#351159] text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {busy ? 'Signing in...' : 'Continue with Google'}
              </button>
            </div>
          )}

          {tab === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#12101a] mb-1">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8a8299] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#e9e6ef] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/25 focus:border-[#4b1d7a]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#12101a] mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2.5 text-sm border border-[#e9e6ef] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/25 focus:border-[#4b1d7a]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 rounded-lg bg-[#4b1d7a] hover:bg-[#351159] text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {busy ? 'Please wait...' : emailMode === 'signin' ? 'Sign In with Email' : 'Create Account'}
              </button>
              <button
                type="button"
                onClick={() => setEmailMode(emailMode === 'signin' ? 'signup' : 'signin')}
                className="w-full text-xs text-[#4b1d7a] hover:underline font-medium"
              >
                {emailMode === 'signin' ? 'New student? Create an account' : 'Already registered? Sign in'}
              </button>
            </form>
          )}

          {tab === 'phone' && (
            <div className="space-y-3.5">
              {!confirmation ? (
                <form onSubmit={handleSendOtp} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#12101a] mb-1">
                      Phone number (with country code)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#8a8299] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+2348021002780"
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#e9e6ef] rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/25 focus:border-[#4b1d7a]"
                      />
                    </div>
                  </div>
                  <div ref={recaptchaContainerRef} className="overflow-x-auto" />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#4b1d7a] hover:bg-[#351159] text-white text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    {busy ? 'Sending code...' : 'Send Verification Code'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#12101a] mb-1">6-digit SMS code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full px-3 py-2.5 text-sm border border-[#e9e6ef] rounded-lg tabular-nums tracking-widest focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/25 focus:border-[#4b1d7a]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#4b1d7a] hover:bg-[#351159] text-white text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    {busy ? 'Verifying...' : 'Verify & Sign In'}
                  </button>
                </form>
              )}
              <p className="text-[11px] text-[#5a5468] leading-relaxed">
                Note: Admin dashboard access requires a verified Google or Email account assigned to one of the 5 admin seats.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
