import React from 'react';
import { Crown, MapPin } from 'lucide-react';
import {
  calculateLevel,
  COUNTRY_BY_ID,
  getRankTitle,
} from '../data/worldCountries';
import type { PlayerProfile, TerritoryDoc } from '../types/game';

interface LeaderboardViewProps {
  players: PlayerProfile[];
  territories: Record<string, TerritoryDoc>;
  currentUserId: string | null;
  onLocatePlayer: (countryId: string) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  players,
  territories,
  currentUserId,
  onLocatePlayer,
}) => {
  const territoryCountByOwner: Record<string, number> = {};
  const firstTerritoryByOwner: Record<string, string> = {};

  for (const t of Object.values(territories)) {
    territoryCountByOwner[t.ownerId] = (territoryCountByOwner[t.ownerId] ?? 0) + 1;
    if (!firstTerritoryByOwner[t.ownerId] || t.isCapital) {
      firstTerritoryByOwner[t.ownerId] = t.countryId;
    }
  }

  const ranked = [...players]
    .map((p) => {
      const liveCount = territoryCountByOwner[p.uid] ?? 0;
      return {
        ...p,
        liveTerritoryCount: liveCount,
        liveLevel: calculateLevel(liveCount),
        rankTitle: getRankTitle(liveCount),
        focusCountryId: firstTerritoryByOwner[p.uid] ?? p.capitalId,
      };
    })
    .sort((a, b) => {
      if (b.liveTerritoryCount !== a.liveTerritoryCount) {
        return b.liveTerritoryCount - a.liveTerritoryCount;
      }
      if (b.xp !== a.xp) return b.xp - a.xp;
      return b.wins - a.wins;
    });

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-bold text-white">Dünya Sıralaması</h1>
        <p className="text-sm text-slate-400">
          Kayıtlı tüm komutanlar sahip oldukları toprak sayısına ve seviyelerine göre anlık sıralanır.
        </p>
      </div>

      {ranked.length === 0 ? (
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-10 text-center text-sm text-slate-400">
          Henüz haritada kayıtlı komutan bulunmuyor.
        </div>
      ) : (
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="py-3.5 px-4 w-14">#</th>
                  <th className="py-3.5 px-4">Komutan</th>
                  <th className="py-3.5 px-4">Rütbe</th>
                  <th className="py-3.5 px-4 text-right">Toprak</th>
                  <th className="py-3.5 px-4 text-right">Seviye</th>
                  <th className="py-3.5 px-4 text-right">Galibiyet</th>
                  <th className="py-3.5 px-4 text-right">XP</th>
                  <th className="py-3.5 px-4 text-right">Harita</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {ranked.map((player, index) => {
                  const isMe = player.uid === currentUserId;
                  const capitalName = COUNTRY_BY_ID[player.focusCountryId]?.name ?? player.capitalId;
                  return (
                    <tr
                      key={player.uid}
                      className={`transition-colors ${
                        isMe ? 'bg-amber-500/8' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-400">
                        {index === 0 ? (
                          <Crown className="w-4 h-4 text-amber-400 inline" />
                        ) : (
                          index + 1
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3 h-3 rounded-xs shrink-0"
                            style={{ backgroundColor: player.color }}
                          />
                          <span className="font-semibold text-white">
                            {player.displayName}
                          </span>
                          {isMe && (
                            <span className="text-xs text-amber-400 font-medium">(Sen)</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{player.rankTitle}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-white">
                        {player.liveTerritoryCount}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-amber-400 font-semibold">
                        Lv.{player.liveLevel}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {player.wins}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-400">
                        {player.xp}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onLocatePlayer(player.focusCountryId)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          {capitalName}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
