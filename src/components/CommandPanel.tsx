import React, { useState } from 'react';
import {
  Compass,
  Crown,
  Edit3,
  Lock,
  Search,
  Shield,
  Swords,
  Volume2,
  VolumeX,
  Check,
  X,
} from 'lucide-react';
import {
  calculateLevel,
  COUNTRY_BY_ID,
  EMPIRE_COLORS,
  getRankTitle,
  WORLD_COUNTRIES,
} from '../data/worldCountries';
import type { AttackType, PlayerProfile, TerritoryDoc } from '../types/game';
import { soundFx } from '../utils/sound';

interface CommandPanelProps {
  currentPlayer: PlayerProfile;
  players: PlayerProfile[];
  territories: Record<string, TerritoryDoc>;
  selectedCountryId: string | null;
  neighborTargetIds: Set<string>;
  onSelectCountry: (countryId: string) => void;
  onLaunchBattle: (countryId: string, attackType: AttackType) => void;
  onUpdateProfile: (displayName: string, color: string) => Promise<void>;
}

export const CommandPanel: React.FC<CommandPanelProps> = ({
  currentPlayer,
  players,
  territories,
  selectedCountryId,
  neighborTargetIds,
  onSelectCountry,
  onLaunchBattle,
  onUpdateProfile,
}) => {
  const [muted, setMuted] = useState(soundFx.isMuted());
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(currentPlayer.displayName);
  const [draftColor, setDraftColor] = useState(currentPlayer.color);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [countrySearch, setCountrySearch] = useState('');

  const takenColorsByOthers: Record<string, string> = {};
  for (const p of players) {
    if (p.uid !== currentPlayer.uid) {
      takenColorsByOthers[p.color.trim().toUpperCase()] = p.displayName;
    }
  }

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    soundFx.setMuted(next);
  };

  // Compute live territory counts from Master Source of Truth (territories map)
  const countByOwner: Record<string, number> = {};
  const capitalByOwner: Record<string, string> = {};
  for (const t of Object.values(territories)) {
    countByOwner[t.ownerId] = (countByOwner[t.ownerId] ?? 0) + 1;
    if (!capitalByOwner[t.ownerId] || t.isCapital) {
      capitalByOwner[t.ownerId] = t.countryId;
    }
  }

  const myTerritoryCount = countByOwner[currentPlayer.uid] ?? 0;
  const myLevel = calculateLevel(myTerritoryCount);
  const myRank = getRankTitle(myTerritoryCount);

  const selectedCountry = selectedCountryId ? COUNTRY_BY_ID[selectedCountryId] : null;
  const selectedTerritory = selectedCountryId ? territories[selectedCountryId] : undefined;
  const isSelectedMine = selectedTerritory?.ownerId === currentPlayer.uid;
  const isSelectedNeighbor = Boolean(
    selectedCountryId && !isSelectedMine && neighborTargetIds.has(selectedCountryId)
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draftName.trim().length < 2) {
      setProfileError('Takma ad / ekip adı en az 2 karakter olmalıdır.');
      return;
    }
    if (takenColorsByOthers[draftColor.toUpperCase()]) {
      setProfileError('Bu renk başka bir ekip tarafından kullanılıyor.');
      return;
    }
    setProfileError(null);
    setSavingProfile(true);
    try {
      await onUpdateProfile(draftName.trim(), draftColor.toUpperCase());
      setEditingProfile(false);
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Profil güncellenemedi.';
      const cleaned = raw
        .replace(/^\[CONVEX[^\]]*\]\s*/i, '')
        .replace(/^Uncaught Error:\s*/i, '')
        .split('\n')[0];
      setProfileError(cleaned || 'Profil güncellenemedi.');
    } finally {
      setSavingProfile(false);
    }
  };

  const sortedPlayers = [...players]
    .map((p) => ({
      ...p,
      liveCount: countByOwner[p.uid] ?? 0,
      focusCountry: capitalByOwner[p.uid] ?? p.capitalId,
    }))
    .sort((a, b) => b.liveCount - a.liveCount || b.xp - a.xp);

  // Determine exact battle CTA for selected country
  let actionLabel = '';
  let actionType: AttackType | null = null;
  let actionSubtext = '';
  let ActionIcon = Swords;

  if (selectedCountry) {
    if (!selectedTerritory) {
      actionType = 'claim';
      actionLabel = 'Bölgeyi Fethet (1 Soru)';
      actionSubtext = 'Tarafsız bölge · 1 kolay Python sorusu';
      ActionIcon = Compass;
    } else if (isSelectedMine) {
      if (selectedTerritory.defenseLevel < 3) {
        actionType = 'fortify';
        actionLabel = `Savunmayı Güçlendir (Sv.${selectedTerritory.defenseLevel + 1})`;
        actionSubtext = '1 Python sorusu çözerek ekstra kale savunması ekle';
        ActionIcon = Shield;
      } else {
        actionType = null;
        actionLabel = 'Maksimum Savunma (Sv.3)';
        actionSubtext = 'Bu toprak en üst savunma seviyesinde';
        ActionIcon = Shield;
      }
    } else if (isSelectedNeighbor) {
      const qCount = 1 + selectedTerritory.defenseLevel;
      actionType = 'neighbor';
      actionLabel = `Komşu Saldırısı (${qCount} Soru)`;
      actionSubtext = `Sınır komşusu · Savunma Sv.${selectedTerritory.defenseLevel}`;
      ActionIcon = Swords;
    } else {
      const qCount = 2 + selectedTerritory.defenseLevel;
      actionType = 'distant';
      actionLabel = `Uzak Sefer Başlat (${qCount} Soru)`;
      actionSubtext = `Komşu değil · Kıtalararası sefer + Savunma Sv.${selectedTerritory.defenseLevel}`;
      ActionIcon = Compass;
    }
  }

  return (
    <aside className="w-full lg:w-[360px] xl:w-[380px] shrink-0 bg-[#111C2D] border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col overflow-y-auto">
      {/* Section 1: Commander Empire Summary */}
      <div className="p-5 border-b border-slate-800 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-xs shrink-0"
                style={{ backgroundColor: currentPlayer.color }}
              />
              <h2 className="font-display text-lg font-bold text-white truncate">
                {currentPlayer.displayName}
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {myRank} · Seviye {myLevel}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDraftName(currentPlayer.displayName);
                setDraftColor(currentPlayer.color);
                setProfileError(null);
                setEditingProfile((v) => !v);
              }}
              aria-label="Komutan profilini düzenle"
              className="w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
              className="w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Inline Profile Editor */}
        {editingProfile && (
          <form onSubmit={handleSaveProfile} className="space-y-3 pt-2 border-t border-slate-800">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={28}
              className="w-full px-3 py-1.5 rounded-md bg-[#09121D] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
            />
            <div className="grid grid-cols-8 gap-1.5 p-2 rounded-md bg-[#09121D] border border-slate-800">
              {EMPIRE_COLORS.map((c) => {
                const ownerName = takenColorsByOthers[c.hex.toUpperCase()];
                const isTaken = Boolean(ownerName);
                const active = !isTaken && draftColor.toUpperCase() === c.hex.toUpperCase();
                return (
                  <button
                    key={c.hex}
                    type="button"
                    disabled={isTaken}
                    title={isTaken ? `${c.name} — ${ownerName} kullanıyor` : c.name}
                    onClick={() => {
                      if (!isTaken) {
                        setDraftColor(c.hex);
                        setProfileError(null);
                      }
                    }}
                    aria-label={isTaken ? `${c.name} (alınmış)` : c.name}
                    className={`h-6 rounded-xs border-2 flex items-center justify-center transition-all ${
                      isTaken
                        ? 'border-transparent opacity-25 cursor-not-allowed'
                        : active
                          ? 'border-white scale-105 cursor-pointer'
                          : 'border-transparent hover:scale-105 cursor-pointer'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {isTaken ? (
                      <Lock className="w-3 h-3 text-slate-950/90" />
                    ) : active ? (
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
            {profileError && <p className="text-xs text-rose-400">{profileError}</p>}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {savingProfile ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProfile(false);
                  setProfileError(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-slate-800 text-slate-300 text-xs font-medium hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Vazgeç
              </button>
            </div>
          </form>
        )}

        {/* Key Numeric Stats (tabular-nums, unboxed grid) */}
        <div className="grid grid-cols-3 gap-3 pt-1">
          <div>
            <div className="text-xs text-slate-400">Toprak</div>
            <div className="font-mono tabular-nums text-lg font-semibold text-white">
              {myTerritoryCount}
              <span className="text-xs font-normal text-slate-500">/{WORLD_COUNTRIES.length}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Seviye</div>
            <div className="font-mono tabular-nums text-lg font-semibold text-amber-400">
              Lv.{myLevel}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Galibiyet / Seri</div>
            <div className="font-mono tabular-nums text-lg font-semibold text-emerald-400">
              {currentPlayer.wins}
              <span className="text-xs font-normal text-slate-400"> · {currentPlayer.streak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Selected Territory Action Panel */}
      <div className="p-5 border-b border-slate-800 space-y-4">
        {/* Quick Country Finder */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={countrySearch}
            onChange={(e) => setCountrySearch(e.target.value)}
            placeholder="Haritada ülke ara..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0B1420] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
          {countrySearch.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 z-30 max-h-44 overflow-y-auto bg-[#0F1A2A] border border-slate-700 rounded-lg shadow-xl divide-y divide-slate-800/70">
              {WORLD_COUNTRIES.filter((c) =>
                c.name.toLocaleLowerCase('tr').includes(countrySearch.trim().toLocaleLowerCase('tr'))
              )
                .slice(0, 8)
                .map((c) => {
                  const owner = territories[c.id];
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        onSelectCountry(c.id);
                        setCountrySearch('');
                      }}
                      className="w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-slate-800/70 transition-colors"
                    >
                      <span className="text-slate-100 font-medium truncate">{c.name}</span>
                      <span className="text-slate-400 shrink-0 truncate max-w-[110px]">
                        {owner ? owner.ownerName : 'Tarafsız'}
                      </span>
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        {selectedCountry ? (
          <>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-white truncate">
                  {selectedCountry.name}
                </h3>
                <span className="text-xs text-slate-400 shrink-0">
                  {selectedCountry.continent}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                {selectedTerritory ? (
                  <>
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: selectedTerritory.ownerColor }}
                    />
                    <span className="font-medium text-slate-100 truncate">
                      {selectedTerritory.ownerName}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      Lv.{calculateLevel(countByOwner[selectedTerritory.ownerId] ?? 1)}
                    </span>
                    {selectedTerritory.isCapital && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="text-amber-400 font-medium">Başkent</span>
                      </>
                    )}
                  </>
                ) : (
                  <span className="text-slate-400">Tarafsız Bölge · Henüz sahipsiz</span>
                )}
              </div>
            </div>

            {/* Defense & Status Info */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-[#0B1420] border border-slate-800/90 rounded-lg p-3">
              <div>
                <div className="text-slate-400">Savunma</div>
                <div className="font-mono tabular-nums font-semibold text-slate-100 mt-0.5">
                  Seviye {selectedTerritory?.defenseLevel ?? 1} / 3
                </div>
              </div>
              <div>
                <div className="text-slate-400">Stratejik Konum</div>
                <div className="font-medium text-slate-100 mt-0.5">
                  {isSelectedMine
                    ? 'Senin Toprağın'
                    : isSelectedNeighbor
                      ? 'Komşu Hedef'
                      : !selectedTerritory
                        ? 'Fethe Açık'
                        : 'Uzak Hedef'}
                </div>
              </div>
            </div>

            {/* Primary Action Button */}
            <div className="space-y-1.5">
              <button
                type="button"
                disabled={!actionType}
                onClick={() => actionType && onLaunchBattle(selectedCountry.id, actionType)}
                className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                  actionType
                    ? isSelectedMine
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                }`}
              >
                <ActionIcon className="w-4 h-4 shrink-0" />
                <span>{actionLabel}</span>
              </button>
              <p className="text-xs text-slate-400">{actionSubtext}</p>
            </div>

            {/* Clickable Neighbor Quick-Jump Links */}
            <div className="space-y-1.5">
              <div className="text-xs text-slate-400">
                Komşu Sınırlar ({selectedCountry.neighbors.length})
              </div>
              <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs">
                {selectedCountry.neighbors.map((nId) => {
                  const nCountry = COUNTRY_BY_ID[nId];
                  if (!nCountry) return null;
                  const nOwner = territories[nId];
                  return (
                    <button
                      key={nId}
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        onSelectCountry(nId);
                      }}
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-amber-300 underline-offset-2 hover:underline transition-colors"
                    >
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{ backgroundColor: nOwner?.ownerColor ?? '#334155' }}
                      />
                      {nCountry.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="py-4 space-y-1.5">
            <h3 className="font-display text-base font-semibold text-white">
              Haritadan Bir Ülke Seç
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Komşu ülkeleri altın kenarlıklardan tanıyabilirsin. İstersen dünyanın herhangi bir yerindeki uzak bir ülkeye de tıklayıp sefer başlatabilirsin.
            </p>
          </div>
        )}
      </div>

      {/* Section 3: Registered Players Live Roster */}
      <div className="p-5 flex-1 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">
            Haritadaki Komutanlar ({sortedPlayers.length})
          </h3>
        </div>

        <div className="divide-y divide-slate-800/70">
          {sortedPlayers.map((p, idx) => {
            const isMe = p.uid === currentPlayer.uid;
            return (
              <button
                key={p.uid}
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  onSelectCountry(p.focusCountry);
                }}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-800/35 px-2 -mx-2 rounded-md transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="text-sm text-slate-200 font-medium truncate">
                    {p.displayName}
                    {isMe ? ' (Sen)' : ''}
                  </span>
                  {idx === 0 && p.liveCount > 0 && (
                    <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-2 font-mono tabular-nums text-xs shrink-0">
                  <span className="text-slate-300">{p.liveCount} top.</span>
                  <span className="text-amber-400 font-semibold">
                    Lv.{calculateLevel(p.liveCount)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
