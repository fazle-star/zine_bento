import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Lock, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AuthSession } from '../../types/bento';
import { validateUsername } from '../../utils/bentoLogic';
import { BrandLogo } from '../common/BrandLogo';

interface ClaimPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultHandle: string;
  onClaim: (input: {
    username: string;
    email: string;
    password: string;
  }) => Promise<AuthSession>;
  onLogin: (input: {
    identifier: string;
    password: string;
    overwriteWithDraft?: boolean;
  }) => Promise<AuthSession>;
}

export function ClaimPublishModal({
  isOpen,
  onClose,
  defaultHandle,
  onClaim,
  onLogin,
}: ClaimPublishModalProps) {
  const [mode, setMode] = useState<'claim' | 'login'>('claim');
  const [username, setUsername] = useState(defaultHandle || '');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [overwriteWithDraft, setOverwriteWithDraft] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publishedSession, setPublishedSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setPublishedSession(null);
    setUsername((prev) => prev || defaultHandle);
  }, [isOpen, defaultHandle]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');

    if (!validateUsername(cleanUsername)) {
      setError('Username must be 3-20 chars (lowercase letters, numbers, _ or -).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const session = await onClaim({
        username: cleanUsername,
        email: email.trim().toLowerCase(),
        password,
      });
      setPublishedSession(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Claim failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim() || !password) {
      setError('Enter your username or email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const session = await onLogin({
        identifier: identifier.trim(),
        password,
        overwriteWithDraft,
      });
      setPublishedSession(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
    >
      <div className="w-full max-w-md rounded-[24px] bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] shadow-[6px_6px_0px_#141414] p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <BrandLogo variant="auth" tone="light" size="sm" className="mb-2" />
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#6D28D9]">
              <Sparkles className="w-4 h-4" />
              <span>Publish Your Corner</span>
            </div>
            <h2 id="claim-modal-title" className="text-2xl font-extrabold tracking-tight mt-0.5">
              {publishedSession ? 'Corner Published!' : 'Claim Username & Publish'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish modal"
            className="p-2 rounded-xl border-2 border-[#141414] bg-white hover:bg-[#D4FF33]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {publishedSession ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#D4FF33] border-2 border-[#141414] flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <div>
                <div className="text-sm font-extrabold">
                  @{publishedSession.username} is live!
                </div>
                <div className="text-xs font-bold opacity-80">
                  Your bento grid and zine stickers are now public.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to={publishedSession.publicUrl}
                onClick={onClose}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#141414] text-[#D4FF33] border-2 border-[#141414] text-sm font-extrabold hover:bg-[#262626]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View /@{publishedSession.username}</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-bold hover:bg-[#141414]/5"
              >
                Keep Editing
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#141414]/10 border border-[#141414]/20 mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('claim');
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-extrabold transition-colors ${
                  mode === 'claim'
                    ? 'bg-[#D4FF33] text-[#141414] border border-[#141414]'
                    : 'text-[#141414]/75 hover:text-[#141414]'
                }`}
              >
                Claim New Handle
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-extrabold transition-colors ${
                  mode === 'login'
                    ? 'bg-[#B469FF] text-[#141414] border border-[#141414]'
                    : 'text-[#141414]/75 hover:text-[#141414]'
                }`}
              >
                Sign In Existing
              </button>
            </div>

            {mode === 'claim' ? (
              <form onSubmit={handleClaimSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="claim-username" className="block text-xs font-extrabold uppercase mb-1">
                    Desired Username
                  </label>
                  <div className="flex items-center rounded-xl bg-white border-2 border-[#141414] overflow-hidden focus-within:ring-2 focus-within:ring-[#B469FF]">
                    <span className="pl-3.5 pr-1 text-sm font-extrabold text-[#141414]/60">
                      /@
                    </span>
                    <input
                      id="claim-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase())}
                      placeholder="kiran"
                      className="w-full py-2.5 pr-3.5 text-sm font-bold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="claim-email" className="block text-xs font-extrabold uppercase mb-1">
                    Email Address
                  </label>
                  <input
                    id="claim-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#B469FF]"
                  />
                </div>

                <div>
                  <label htmlFor="claim-password" className="block text-xs font-extrabold uppercase mb-1">
                    Password (min 8 chars)
                  </label>
                  <input
                    id="claim-password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#B469FF]"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-bold text-red-800 bg-red-100 border border-red-400 rounded-xl px-3 py-2"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] text-sm font-extrabold hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  <span>{submitting ? 'Publishing...' : 'Claim Handle & Go Live'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="login-identifier" className="block text-xs font-extrabold uppercase mb-1">
                    Username or Email
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="kiran or you@studio.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-extrabold uppercase mb-1">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overwriteWithDraft}
                    onChange={(e) => setOverwriteWithDraft(e.target.checked)}
                    className="w-4 h-4 accent-[#141414]"
                  />
                  <span>Publish my current canvas draft to this account</span>
                </label>

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-bold text-red-800 bg-red-100 border border-red-400 rounded-xl px-3 py-2"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#B469FF] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] text-sm font-extrabold hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform disabled:opacity-60"
                >
                  <span>{submitting ? 'Signing In...' : 'Sign In & Sync'}</span>
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
