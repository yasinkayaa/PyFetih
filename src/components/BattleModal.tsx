import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Shield, Swords, X, XCircle, Clock, Compass } from 'lucide-react';
import { COUNTRY_BY_ID } from '../data/worldCountries';
import { selectBattleQuestions, type PythonQuestion } from '../data/pythonQuestions';
import type { ActiveBattleSession } from '../types/game';
import { soundFx } from '../utils/sound';

interface BattleModalProps {
  session: ActiveBattleSession;
  onComplete: (result: {
    outcome: 'victory' | 'defeat';
    questionsCorrect: number;
    questionsTotal: number;
  }) => Promise<void>;
  onCancel: () => void;
}

const QUESTION_SECONDS = 25;

const ATTACK_LABELS = {
  claim: {
    title: 'Tarafsız Bölge Fethi',
    subtitle: 'Doğru cevap vererek bu ülkeyi imparatorluğuna kat.',
    icon: Compass,
  },
  neighbor: {
    title: 'Komşu Toprağa Saldırı',
    subtitle: 'Sınırındaki bu ülkeyi almak için tüm Python sorularını doğru çöz.',
    icon: Swords,
  },
  distant: {
    title: 'Uzak Sefer Saldırısı',
    subtitle: 'Kıtalararası sefer! Komşu olmayan bu toprağı fethetmek için tüm soruları aş.',
    icon: Compass,
  },
  fortify: {
    title: 'Kale Savunması Güçlendirme',
    subtitle: 'Doğru yanıt vererek savunma seviyesini artır; rakiplerin işi zorlaşsın.',
    icon: Shield,
  },
} as const;

export const BattleModal: React.FC<BattleModalProps> = ({
  session,
  onComplete,
  onCancel,
}) => {
  const questions: PythonQuestion[] = useMemo(
    () => selectBattleQuestions(session.attackType, session.defenseLevel),
    [session.attackType, session.defenseLevel]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [phase, setPhase] = useState<'answering' | 'feedback' | 'summary'>('answering');
  const [finalOutcome, setFinalOutcome] = useState<'victory' | 'defeat' | null>(null);
  const [saving, setSaving] = useState(false);

  const currentQuestion = questions[currentIndex];
  const country = COUNTRY_BY_ID[session.countryId];
  const meta = ATTACK_LABELS[session.attackType];
  const HeaderIcon = meta.icon;

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (phase !== 'answering' || !currentQuestion) return;
      setSelectedOption(optionIndex);
      setPhase('feedback');

      const isCorrect = optionIndex === currentQuestion.correctIndex;
      if (isCorrect) {
        setCorrectCount((prev) => prev + 1);
        soundFx.playCorrect();
      } else {
        soundFx.playWrong();
      }
    },
    [phase, currentQuestion]
  );

  // Countdown timer
  useEffect(() => {
    if (phase !== 'answering') return;
    if (secondsLeft <= 0) {
      setSelectedOption(-1);
      setPhase('feedback');
      soundFx.playWrong();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, secondsLeft]);

  // Keyboard shortcuts 1-4
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'answering') return;
      if (e.key === '1') handleSelectOption(0);
      if (e.key === '2') handleSelectOption(1);
      if (e.key === '3') handleSelectOption(2);
      if (e.key === '4') handleSelectOption(3);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleSelectOption]);

  const handleNextStep = async () => {
    if (!currentQuestion) return;
    const wasCorrect = selectedOption === currentQuestion.correctIndex;

    if (!wasCorrect) {
      setFinalOutcome('defeat');
      setPhase('summary');
      setSaving(true);
      try {
        await onComplete({
          outcome: 'defeat',
          questionsCorrect: correctCount,
          questionsTotal: questions.length,
        });
      } finally {
        setSaving(false);
      }
      return;
    }

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setSecondsLeft(QUESTION_SECONDS);
      setPhase('answering');
      return;
    }

    // All questions answered correctly -> Victory!
    soundFx.playVictory();
    setFinalOutcome('victory');
    setPhase('summary');
    setSaving(true);
    try {
      await onComplete({
        outcome: 'victory',
        questionsCorrect: questions.length,
        questionsTotal: questions.length,
      });
    } finally {
      setSaving(false);
    }
  };

  const optionLetters = ['A', 'B', 'C', 'D'] as const;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
    >
      <div className="w-full max-w-2xl bg-[#111C2D] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden">
        {/* Top Battle Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <HeaderIcon className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-white truncate">
                {country?.name ?? session.countryId} · {meta.title}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Savunan: {session.defenderName} · Savunma Sv.{session.defenseLevel}
              </p>
            </div>
          </div>
          {phase !== 'summary' && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Savaşı iptal et"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Summary View */}
        {phase === 'summary' ? (
          <div className="p-8 text-center space-y-5 animate-conquest">
            {finalOutcome === 'victory' ? (
              <>
                <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-bold text-white">
                    {session.attackType === 'fortify'
                      ? `${country?.name} Savunması Güçlendirildi`
                      : `${country?.name} Fethedildi`}
                  </h3>
                  <p className="text-sm text-slate-300 max-w-md mx-auto">
                    {questions.length} Python sorusunun tamamını doğru yanıtladın.
                    {session.attackType !== 'fortify'
                      ? ' Harita güncellendi ve imparatorluk seviyen yükseldi.'
                      : ' Bölgen artık rakiplere karşı ekstra bir Python sorusu ile korunuyor.'}
                  </p>
                </div>
              </>
            ) : (
              <>
                <XCircle className="w-14 h-14 text-rose-400 mx-auto" />
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Saldırı Püskürtüldü
                  </h3>
                  <p className="text-sm text-slate-300 max-w-md mx-auto">
                    {country?.name} topraklarını almak için tüm soruları doğru çözmen gerekiyordu ({correctCount}/{questions.length} doğru). Yeni sorularla tekrar saldırabilirsin.
                  </p>
                </div>
              </>
            )}

            <div className="pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={onCancel}
                className="px-6 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {saving ? 'Harita Güncelleniyor...' : 'Haritaya Dön'}
              </button>
            </div>
          </div>
        ) : (
          currentQuestion && (
            <div className="p-6 space-y-5">
              {/* Question progress + timer bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="text-slate-200 font-semibold">
                      Soru {currentIndex + 1} / {questions.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentQuestion.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{currentQuestion.difficulty}</span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 font-mono tabular-nums font-medium ${
                      secondsLeft <= 6 ? 'text-rose-400' : 'text-slate-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{secondsLeft} sn</span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      secondsLeft <= 6 ? 'bg-rose-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${(secondsLeft / QUESTION_SECONDS) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question Text */}
              <div className="space-y-3">
                <p className="text-base font-medium text-white leading-relaxed">
                  {currentQuestion.question}
                </p>
                {currentQuestion.code && (
                  <pre className="bg-[#09121D] border border-slate-800 rounded-lg p-4 overflow-x-auto text-sm font-mono text-amber-200 leading-relaxed">
                    <code>{currentQuestion.code}</code>
                  </pre>
                )}
              </div>

              {/* 4 Answer Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((option, idx) => {
                  const isCorrectOpt = idx === currentQuestion.correctIndex;
                  const isChosen = selectedOption === idx;

                  let stateClasses =
                    'bg-[#16243A] border-slate-700/80 text-slate-100 hover:border-amber-400/70 hover:bg-[#1B2D47]';

                  if (phase === 'feedback') {
                    if (isCorrectOpt) {
                      stateClasses = 'bg-emerald-950/70 border-emerald-500 text-emerald-100';
                    } else if (isChosen && !isCorrectOpt) {
                      stateClasses = 'bg-rose-950/70 border-rose-500 text-rose-100';
                    } else {
                      stateClasses = 'bg-[#121D2E] border-slate-800 text-slate-500 opacity-65';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={phase !== 'answering'}
                      onClick={() => handleSelectOption(idx)}
                      className={`min-h-[52px] px-4 py-3 rounded-lg border text-left flex items-center gap-3 transition-colors ${stateClasses}`}
                    >
                      <span className="w-7 h-7 rounded-md bg-slate-900/80 border border-slate-700 flex items-center justify-center font-mono text-xs font-semibold shrink-0">
                        {optionLetters[idx]}
                      </span>
                      <span className="font-mono text-sm leading-snug break-words">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback & Explanation */}
              {phase === 'feedback' && (
                <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p
                      className={`text-sm font-semibold ${
                        selectedOption === currentQuestion.correctIndex
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {selectedOption === currentQuestion.correctIndex
                        ? 'Doğru cevap!'
                        : selectedOption === -1
                          ? 'Süre doldu!'
                          : 'Yanlış cevap!'}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    {selectedOption !== currentQuestion.correctIndex
                      ? 'Sonucu Gör'
                      : currentIndex + 1 < questions.length
                        ? 'Sonraki Soru'
                        : 'Fethi Tamamla'}
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
};
