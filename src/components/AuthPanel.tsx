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
  const memberNamesInputRef = useRef<HTMLInputElement>(null);
  const identifierInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [memberNames, setMemberNames] = useState('');
  const [nickname, setNickname] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (focusSignal <= 0) return;
    const nextMode = requestedMode ?? mode;
    if (requestedMode) {
      setMode(requestedMode);
      setErrorMsg(null);
    }
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlighted(true);
    const rafId = window.requestAnimationFrame(() => {
      if (nextMode === 'signup') {
        memberNamesInputRef.current?.focus({ preventScroll: true });
      } else {
        identifierInputRef.current?.focus({ preventScroll: true });
      }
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

    if (mode === 'signup') {
      const cleanedNames = memberNames.trim();
      const cleanedNickname = nickname.trim();
      if (cleanedNames.length < 2) {
        setErrorMsg('Lütfen ad soyad (birden fazla kişiyseniz isimleri) gir.');
        return;
      }
      if (cleanedNickname.length < 2) {
        setErrorMsg('Takma ad / ekip adı en az 2 karakter olmalıdır.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Şifre en az 6 karakter olmalıdır.');
        return;
      }

      setLoading(true);
      try {
        const result = await signUpMutation({
          memberNames: cleanedNames,
          nickname: cleanedNickname,
          password,
        });
        onAuthenticated(result);
      } catch (err) {
        const raw = err instanceof Error ? err.message : 'Kayıt tamamlanamadı.';
        const cleaned = raw
          .replace(/^\[CONVEX[^\]]*\]\s*/i, '')
          .replace(/^Uncaught Error:\s*/i, '')
          .split('\n')[0];
        setErrorMsg(cleaned || 'Kayıt sırasında bir hata oluştu.');
      } finally {
        setLoading(false);
      }
      return;
    }

    const trimmedId = identifier.trim();
    if (!trimmedId || password.length < 6) {
      setErrorMsg('Takma ad / ekip adı ve en az 6 karakterli şifre gir.');
      return;
    }

    setLoading(true);
    try {
      const result = await signInMutation({ identifier: trimmedId, password });
      onAuthenticated(result);
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Giriş tamamlanamadı.';
      const cleaned = raw
        .replace(/^\[CONVEX[^\]]*\]\s*/i, '')
        .replace(/^Uncaught Error:\s*/i, '')
        .split('\n')[0];
      setErrorMsg(cleaned || 'Takma ad / ekip adı veya şifre hatalı.');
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
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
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
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'signup'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Yeni Kayıt
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'signup' ? (
          <>
            <div className="space-y-1">
              <label htmlFor="auth-member-names" className="block text-xs font-medium text-slate-300">
                İsim / İsimler
              </label>
              <input
                ref={memberNamesInputRef}
                id="auth-member-names"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
                value={memberNames}
                onChange={(e) => setMemberNames(e.target.value)}
                placeholder="Örn: Ali Yılmaz veya Ali Yılmaz, Ayşe Kaya"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09121D] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <p className="text-[11px] text-slate-400">
                Birden fazla kişiyseniz tüm isimleri virgülle yazabilirsiniz.
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="auth-nickname" className="block text-xs font-medium text-slate-300">
                Takma Ad (Ekip Adı)
              </label>
              <input
                id="auth-nickname"
                type="text"
                autoComplete="username"
                required
                minLength={2}
                maxLength={32}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Örn: Python Kartalları"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09121D] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </>
        ) : (
          <div className="space-y-1">
            <label htmlFor="auth-identifier" className="block text-xs font-medium text-slate-300">
              Takma Ad (Ekip Adı)
            </label>
            <input
              ref={identifierInputRef}
              id="auth-identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Takma adın (veya yönetici e-postası)"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#09121D] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        )}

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
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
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
