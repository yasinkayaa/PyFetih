import React from 'react';
import { Shield, Swords, Compass, MapPin } from 'lucide-react';
import { COUNTRY_BY_ID } from '../data/worldCountries';
import type { BattleDoc } from '../types/game';

interface BattleLogViewProps {
  battles: BattleDoc[];
  onLocateCountry: (countryId: string) => void;
}

const TYPE_TEXT: Record<BattleDoc['attackType'], string> = {
  claim: 'Tarafsız Fetih',
  neighbor: 'Komşu Saldırısı',
  distant: 'Uzak Sefer',
  fortify: 'Savunma Güçlendirme',
};

function formatTime(ts: BattleDoc['createdAt']): string {
  if (!ts) return 'Az önce';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return 'Az önce';
  return d.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const BattleLogView: React.FC<BattleLogViewProps> = ({
  battles,
  onLocateCountry,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-bold text-white">Savaş Günlüğü</h1>
        <p className="text-sm text-slate-400">
          Dünya haritasında gerçekleşen son Python fetihleri, uzak seferler ve savunma hamleleri.
        </p>
      </div>

      {battles.length === 0 ? (
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-10 text-center text-sm text-slate-400">
          Henüz kayıtlı bir fetih hareketi yok. Haritadan bir ülkeye tıklayarak ilk seferi başlatabilirsin.
        </div>
      ) : (
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl divide-y divide-slate-800/80">
          {battles.map((b) => {
            const countryName = COUNTRY_BY_ID[b.countryId]?.name ?? b.countryId;
            const Icon =
              b.attackType === 'fortify'
                ? Shield
                : b.attackType === 'distant'
                  ? Compass
                  : Swords;

            return (
              <div
                key={b.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 mt-1 shrink-0 ${
                      b.outcome === 'victory' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  />
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm text-slate-200 leading-snug">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-xs mr-1.5 align-middle"
                        style={{ backgroundColor: b.attackerColor }}
                      />
                      <span className="font-semibold text-white">{b.attackerName}</span>{' '}
                      {b.attackType === 'fortify' ? (
                        b.outcome === 'victory' ? (
                          <>
                            <span className="font-medium text-amber-300">{countryName}</span> savunmasını güçlendirdi.
                          </>
                        ) : (
                          <>
                            <span className="font-medium text-slate-300">{countryName}</span> savunma testinde başarısız oldu.
                          </>
                        )
                      ) : b.outcome === 'victory' ? (
                        <>
                          <span className="font-medium text-amber-300">{countryName}</span> topraklarını{' '}
                          <span className="text-slate-300">{b.defenderName}</span> elinden fethetti.
                        </>
                      ) : (
                        <>
                          <span className="font-medium text-slate-300">{countryName}</span> ({b.defenderName}) saldırısında püskürtüldü.
                        </>
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>{TYPE_TEXT[b.attackType]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {b.questionsCorrect}/{b.questionsTotal} doğru
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          b.outcome === 'victory' ? 'text-emerald-400' : 'text-rose-400'
                        }
                      >
                        {b.outcome === 'victory' ? 'Zafer' : 'Başarısız'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatTime(b.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLocateCountry(b.countryId)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Haritada Gör
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
