import { useMemo, useState } from 'react';
import { ConvexProvider, useMutation, useQuery } from 'convex/react';
import { Globe, LogIn, LogOut, Shield, Swords, TrendingUp } from 'lucide-react';
import {
  convexApi,
  convexClient,
  isConvexConfigured,
  type AuthSessionResult,
} from './convexClient';
import { COUNTRY_BY_ID, WORLD_COUNTRIES } from './data/worldCountries';
import type { ActiveBattleSession, AttackType } from './types/game';
import { WorldMapCanvas } from './components/WorldMapCanvas';
import { CommandPanel } from './components/CommandPanel';
import { BattleModal } from './components/BattleModal';
import { CommanderSetupModal } from './components/CommanderSetupModal';
import { LeaderboardView } from './components/LeaderboardView';
import { BattleLogView } from './components/BattleLogView';
import { HowToPlayView } from './components/HowToPlayView';
import { AuthPanel, ConvexSetupNotice } from './components/AuthPanel';
import { AdminPanelView } from './components/AdminPanelView';

type ActiveTab = 'map' | 'leaderboard' | 'log' | 'rules' | 'admin';

function UnconfiguredShell() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>('TUR');
  const [noticeSignal, setNoticeSignal] = useState(0);

  const handleJoinClick = () => {
    setActiveTab('map');
    setNoticeSignal((n) => n + 1);
  };

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#0B1420] text-slate-100">
      <header className="h-15 shrink-0 px-6 border-b border-slate-800/90 bg-[#0D1726] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className="font-display text-xl font-bold tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
        >
          PyFetih
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {(
            [
              { id: 'map', label: 'Harita' },
              { id: 'rules', label: 'Nasıl Oynanır' },
            ] as const
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-white border-amber-400'
                    : 'text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleJoinClick}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            Oyuna Katıl
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {activeTab === 'rules' ? (
          <HowToPlayView onStartPlaying={handleJoinClick} />
        ) : (
          <div className="max-w-7xl mx-auto px-6 py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-amber-400 tracking-wide">
                  Çok Oyunculu Python Strateji Atlası
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
                  Python bilginle dünya haritasını fethet.
                </h1>
                <p className="text-base text-slate-300 leading-relaxed">
                  Başlangıç başkentini seçerek haritaya katıl. Komşu ülkelere saldır, uzak kıtalara sefer düzenle ve fethettiğin her toprakla seviyeni yükselt.
                </p>
              </div>

              <ConvexSetupNotice highlightSignal={noticeSignal} />

              <div className="pt-4 border-t border-slate-800/90 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
                <div className="space-y-1">
                  <Globe className="w-4 h-4 text-amber-400" />
                  <div className="font-semibold text-white">
                    {WORLD_COUNTRIES.length} Ülke · Canlı Harita
                  </div>
                  <p className="text-slate-400">Tüm kayıtlı oyuncular anlık görünür.</p>
                </div>
                <div className="space-y-1">
                  <Swords className="w-4 h-4 text-amber-400" />
                  <div className="font-semibold text-white">Komşu & Uzak Sefer</div>
                  <p className="text-slate-400">Sınırdan veya kıtalararası saldır.</p>
                </div>
                <div className="space-y-1">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  <div className="font-semibold text-white">Seviye & Kale Savunması</div>
                  <p className="text-slate-400">Toprak aldıkça rütben yükselir.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl overflow-hidden border border-slate-800 h-[420px] lg:h-[540px]">
              <WorldMapCanvas
                territories={{}}
                currentUserId={null}
                selectedCountryId={selectedCountryId}
                neighborTargetIds={new Set()}
                onSelectCountry={setSelectedCountryId}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function ConnectedApp() {
  // Keep session token strictly in React memory (never localStorage/sessionStorage)
  const [session, setSession] = useState<AuthSessionResult | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>('TUR');
  const [activeBattle, setActiveBattle] = useState<ActiveBattleSession | null>(null);
  const [authFocusSignal, setAuthFocusSignal] = useState(0);
  const [authRequestedMode, setAuthRequestedMode] = useState<'signin' | 'signup'>('signup');

  const handleJoinClick = () => {
    setActiveTab('map');
    setAuthRequestedMode('signup');
    setAuthFocusSignal((n) => n + 1);
  };

  const signOutMutation = useMutation(convexApi.auth.signOut);
  const registerCommanderMutation = useMutation(convexApi.game.registerCommander);
  const resolveBattleMutation = useMutation(convexApi.game.resolveBattle);
  const updateProfileMutation = useMutation(convexApi.game.updateCommanderProfile);

  // Reactive real-time Convex query — automatically updates all connected clients
  const world = useQuery(
    convexApi.game.getWorldSnapshot,
    session ? { sessionToken: session.sessionToken } : 'skip'
  );

  const players = world?.players ?? [];
  const territories = world?.territories ?? {};
  const battles = world?.battles ?? [];
  const isAdmin = Boolean(world?.isAdmin ?? session?.isAdmin);
  const dataLoaded = Boolean(session && world !== undefined);
  const uid = session?.uid ?? null;

  const currentPlayer = useMemo(
    () => (uid ? players.find((p) => p.uid === uid) ?? null : null),
    [players, uid]
  );

  const myTerritories = useMemo(
    () => (uid ? Object.values(territories).filter((t) => t.ownerId === uid) : []),
    [territories, uid]
  );

  const neighborTargetIds = useMemo(() => {
    const set = new Set<string>();
    for (const owned of myTerritories) {
      const country = COUNTRY_BY_ID[owned.countryId];
      if (!country) continue;
      for (const nId of country.neighbors) {
        if (territories[nId]?.ownerId !== uid) {
          set.add(nId);
        }
      }
    }
    return set;
  }, [myTerritories, territories, uid]);

  const handleSignOut = async () => {
    const currentToken = session?.sessionToken;
    setSession(null);
    setActiveBattle(null);
    setActiveTab('map');
    if (currentToken) {
      try {
        await signOutMutation({ sessionToken: currentToken });
      } catch {
        // Ignore sign-out network error after clearing client session
      }
    }
  };

  const handleRegisterCommander = async (data: {
    displayName: string;
    color: string;
    startingCountryId: string;
  }) => {
    if (!session) return;
    await registerCommanderMutation({
      sessionToken: session.sessionToken,
      displayName: data.displayName,
      color: data.color,
      startingCountryId: data.startingCountryId,
    });
    setSelectedCountryId(data.startingCountryId);
  };

  const handleLaunchBattle = (countryId: string, attackType: AttackType) => {
    if (!currentPlayer) return;
    const existing = territories[countryId] ?? null;
    setActiveBattle({
      countryId,
      attackType,
      defenderId: existing?.ownerId ?? 'neutral',
      defenderName: existing?.ownerName ?? 'Tarafsız Bölge',
      defenderColor: existing?.ownerColor,
      defenseLevel: existing?.defenseLevel ?? 1,
      existingTerritory: existing,
    });
  };

  const handleCompleteBattle = async (result: {
    outcome: 'victory' | 'defeat';
    questionsCorrect: number;
    questionsTotal: number;
  }) => {
    if (!activeBattle || !session) return;
    await resolveBattleMutation({
      sessionToken: session.sessionToken,
      countryId: activeBattle.countryId,
      attackType: activeBattle.attackType,
      outcome: result.outcome,
      questionsCorrect: result.questionsCorrect,
      questionsTotal: result.questionsTotal,
    });
  };

  const handleUpdateProfile = async (displayName: string, color: string) => {
    if (!session) return;
    await updateProfileMutation({
      sessionToken: session.sessionToken,
      displayName,
      color,
    });
  };

  const handleLocateOnMap = (countryId: string) => {
    setSelectedCountryId(countryId);
    setActiveTab('map');
  };

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#0B1420] text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="h-15 shrink-0 px-6 border-b border-slate-800/90 bg-[#0D1726] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className="font-display text-xl font-bold tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
        >
          PyFetih
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {(session
            ? ([
                { id: 'map', label: 'Harita' },
                { id: 'leaderboard', label: 'Sıralama' },
                { id: 'log', label: 'Savaş Günlüğü' },
                { id: 'rules', label: 'Nasıl Oynanır' },
                ...(isAdmin ? [{ id: 'admin' as const, label: 'Yönetim' }] : []),
              ] as const)
            : ([
                { id: 'map', label: 'Harita' },
                { id: 'rules', label: 'Nasıl Oynanır' },
              ] as const)
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-white border-amber-400'
                    : 'text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          {session ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Çıkış Yap
            </button>
          ) : (
            <button
              type="button"
              onClick={handleJoinClick}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Oyuna Katıl
            </button>
          )}
        </div>
      </header>

      {/* Mobile Compact Navigation */}
      <nav className="flex md:hidden items-center justify-around border-b border-slate-800 bg-[#0D1726] px-2 py-2 text-xs font-medium shrink-0">
        {(session
          ? ([
              { id: 'map', label: 'Harita' },
              { id: 'leaderboard', label: 'Sıralama' },
              { id: 'log', label: 'Günlük' },
              { id: 'rules', label: 'Kurallar' },
              ...(isAdmin ? [{ id: 'admin' as const, label: 'Yönetim' }] : []),
            ] as const)
          : ([
              { id: 'map', label: 'Harita' },
              { id: 'rules', label: 'Nasıl Oynanır' },
            ] as const)
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-2 py-1 whitespace-nowrap ${
              activeTab === item.id ? 'text-amber-400 font-semibold' : 'text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      {!session ? (
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'rules' ? (
            <HowToPlayView onStartPlaying={handleJoinClick} />
          ) : (
            <div className="max-w-7xl mx-auto px-6 py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-amber-400 tracking-wide">
                    Çok Oyunculu Python Strateji Atlası
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
                    Python bilginle dünya haritasını fethet.
                  </h1>
                  <p className="text-base text-slate-300 leading-relaxed">
                    Başlangıç başkentini seçerek haritaya katıl. Komşu ülkelere saldır, uzak kıtalara sefer düzenle ve fethettiğin her toprakla seviyeni yükselt.
                  </p>
                </div>

                <AuthPanel
                  onAuthenticated={setSession}
                  requestedMode={authRequestedMode}
                  focusSignal={authFocusSignal}
                />

                <div className="pt-4 border-t border-slate-800/90 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
                  <div className="space-y-1">
                    <Globe className="w-4 h-4 text-amber-400" />
                    <div className="font-semibold text-white">
                      {WORLD_COUNTRIES.length} Ülke · Canlı Harita
                    </div>
                    <p className="text-slate-400">Tüm kayıtlı oyuncular anlık görünür.</p>
                  </div>
                  <div className="space-y-1">
                    <Swords className="w-4 h-4 text-amber-400" />
                    <div className="font-semibold text-white">Komşu & Uzak Sefer</div>
                    <p className="text-slate-400">Sınırdan veya kıtalararası saldır.</p>
                  </div>
                  <div className="space-y-1">
                    <TrendingUp className="w-4 h-4 text-amber-400" />
                    <div className="font-semibold text-white">Seviye & Kale Savunması</div>
                    <p className="text-slate-400">Toprak aldıkça rütben yükselir.</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-xl overflow-hidden border border-slate-800 h-[420px] lg:h-[540px]">
                <WorldMapCanvas
                  territories={{}}
                  currentUserId={null}
                  selectedCountryId={selectedCountryId}
                  neighborTargetIds={new Set()}
                  onSelectCountry={setSelectedCountryId}
                />
              </div>
            </div>
          )}
        </main>
      ) : !dataLoaded ? (
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-2">
            <Shield className="w-6 h-6 text-amber-400 mx-auto" />
            <p className="text-sm text-slate-300">Dünya haritası ve komutanlar yükleniyor...</p>
          </div>
        </main>
      ) : (
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {activeTab === 'map' && (
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
              <div className="flex-1 min-h-[380px] lg:min-h-0">
                <WorldMapCanvas
                  territories={territories}
                  currentUserId={uid}
                  selectedCountryId={selectedCountryId}
                  neighborTargetIds={neighborTargetIds}
                  onSelectCountry={setSelectedCountryId}
                />
              </div>
              {currentPlayer && (
                <CommandPanel
                  currentPlayer={currentPlayer}
                  players={players}
                  territories={territories}
                  selectedCountryId={selectedCountryId}
                  neighborTargetIds={neighborTargetIds}
                  onSelectCountry={setSelectedCountryId}
                  onLaunchBattle={handleLaunchBattle}
                  onUpdateProfile={handleUpdateProfile}
                />
              )}
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="flex-1 overflow-y-auto">
              <LeaderboardView
                players={players}
                territories={territories}
                currentUserId={uid}
                onLocatePlayer={handleLocateOnMap}
              />
            </div>
          )}

          {activeTab === 'log' && (
            <div className="flex-1 overflow-y-auto">
              <BattleLogView battles={battles} onLocateCountry={handleLocateOnMap} />
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="flex-1 overflow-y-auto">
              <HowToPlayView onStartPlaying={() => setActiveTab('map')} />
            </div>
          )}

          {activeTab === 'admin' && isAdmin && session && uid && (
            <div className="flex-1 overflow-y-auto">
              <AdminPanelView sessionToken={session.sessionToken} currentUid={uid} />
            </div>
          )}
        </main>
      )}

      {/* First-Time Commander Onboarding Modal */}
      {session && dataLoaded && !currentPlayer && activeTab !== 'admin' && (
        <CommanderSetupModal
          defaultName={session.defaultName}
          players={players}
          territories={territories}
          onSubmit={handleRegisterCommander}
        />
      )}

      {/* Python Quiz Battle Modal */}
      {activeBattle && (
        <BattleModal
          session={activeBattle}
          onComplete={handleCompleteBattle}
          onCancel={() => setActiveBattle(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  if (!isConvexConfigured || !convexClient) {
    return <UnconfiguredShell />;
  }

  return (
    <ConvexProvider client={convexClient}>
      <ConnectedApp />
    </ConvexProvider>
  );
}
