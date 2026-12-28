import React, { useEffect, useRef, useState } from 'react';
import { useMutation } from 'convex/react';
import { AlertCircle, LogIn, UserPlus } from 'lucide-react';
import { convexApi, type AuthSessionResult } from '../convexClient';

interface ConnectedAuthPanelProps {
  onAuthenticated: (session: AuthSessionResult) => void;
  requestedMode?: 'signin' | 'signup';
  focusSignal?: number;
}

interface ConvexSetupNoticeProps {
  highlightSignal?: number;
}

export const ConvexSetupNotice: React.FC<ConvexSetupNoticeProps> = ({ highlightSignal = 0 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (highlightSignal <= 0) return;
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlighted(true);
    const timer = window.setTimeout(() => setHighlighted(false), 1400);
    return () => window.clearTimeout(timer);
  }, [highlightSignal]);

  return (
    <div
      ref={containerRef}
      className={`bg-[#111C2D] border rounded-xl p-5 space-y-2.5 transition-all duration-300 ${
        highlighted ? 'border-amber-400 ring-2 ring-amber-400/40' : 'border-slate-800'
      }`}
    >
      <div className="flex items-start gap-2.5 text-amber-400">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold text-white">Convex Bağlantısı Bekleniyor</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Canlı çok oyunculu haritayı başlatmak için ortam ayarlarına{' '}
            <code className="font-mono text-amber-300">VITE_CONVEX_URL</code> ekle, yerelde{' '}
            <code className="font-mono text-amber-300">npx convex dev</code> çalıştır veya Vercel üzerinde{' '}
            <code className="font-mono text-amber-300">CONVEX_DEPLOY_KEY</code> ile yayınla.
          </p>
          {highlightSignal > 0 && (
            <p className="text-xs text-amber-300 font-medium">
              Hesap oluşturma ve giriş ekranı, Convex bağlantı adresi etkinleştirildiğinde otomatik olarak burada açılır.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const AuthPanel: React.FC<ConnectedAuthPanelProps> = ({
  onAuthenticated,
  requestedMode,
  focusSignal = 0,
}) => {
  const signInMutation = useMutation(convexApi.auth.signIn);
  const signUpMutation = useMutation(convexApi.auth.signUp);

  const containerRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (focusSignal <= 0) return;
    if (requestedMode) {
      setMode(requestedMode);
      setErrorMsg(null);
    }
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlighted(true);
    const rafId = window.requestAnimationFrame(() => {
      emailInputRef.current?.focus({ preventScroll: true });
    });
    const timer = window.setTimeout(() => setHighlighted(false), 1200);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
    };
  }, [focusSignal, requestedMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 6) {
      setErrorMsg('Geçerli bir e-posta ve en az 6 karakterli şifre gir.');
      return;
    }

    setLoading(true);
    try {
      const result =
        mode === 'signup'
          ? await signUpMutation({ email: trimmedEmail, password })
          : await signInMutation({ email: trimmedEmail, password });
      onAuthenticated(result);
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'İşlem tamamlanamadı.';
      // Extract clean Turkish message if wrapped by ConvexError
      const cleaned = raw.replace(/^\[CONVEX[^\]]*\]\s*/i, '').replace(/^Uncaught Error:\s*/i, '').split('\n')[0];
      setErrorMsg(cleaned || 'E-posta veya şifre hatalı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`bg-[#111C2D] border rounded-xl p-5 space-y-4 transition-all duration-300 ${
        highlighted ? 'border-amber-400 ring-2 ring-amber-400/40' : 'border-slate-800'
      }`}
    >
      <div className="flex items-center gap-1 p-1 bg-[#09121D] rounded-lg">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setErrorMsg(null);
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            mode === 'signin'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Giriş Yap
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setErrorMsg(null);
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            mode === 'signup'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Yeni Kayıt
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
            E-posta
          </label>
          <input
            ref={emailInputRef}
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@eposta.com"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#09121D] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
            Şifre
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="En az 6 karakter"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#09121D] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          {mode === 'signup' ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
          {loading
            ? 'İşleniyor...'
            : mode === 'signup'
              ? 'Hesap Oluştur ve Katıl'
              : 'Haritaya Giriş Yap'}
        </button>
      </form>
    </div>
  );
};
