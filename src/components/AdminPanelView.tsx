import React, { useMemo, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  RotateCcw,
  Search,
  Shield,
  Swords,
  Trash2,
  Users,
} from 'lucide-react';
import { convexApi } from '../convexClient';
import { WORLD_COUNTRIES } from '../data/worldCountries';

interface AdminPanelViewProps {
  sessionToken: string;
  currentUid: string;
}

function cleanConvexError(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'İşlem tamamlanamadı.';
  return (
    raw
      .replace(/^\[CONVEX[^\]]*\]\s*/i, '')
      .replace(/^Uncaught Error:\s*/i, '')
      .split('\n')[0] || 'İşlem tamamlanamadı.'
  );
}

function formatDate(ts: number): string {
  if (!ts) return '—';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '—';
  }
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  sessionToken,
  currentUid,
}) => {
  const overview = useQuery(convexApi.admin.getOverview, { sessionToken });
  const deleteUserMutation = useMutation(convexApi.admin.deleteUser);
  const resetWorldMutation = useMutation(convexApi.admin.resetWorld);

  const [search, setSearch] = useState('');
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [confirmResetMode, setConfirmResetMode] = useState<'map' | 'all' | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const filteredUsers = useMemo(() => {
    const users = overview?.users ?? [];
    const q = search.trim().toLocaleLowerCase('tr');
    if (!q) return users;
    return users.filter((u) => {
      const emailMatch = u.email.toLocaleLowerCase('tr').includes(q);
      const nickMatch = u.nickname.toLocaleLowerCase('tr').includes(q);
      const membersMatch = u.memberNames.toLocaleLowerCase('tr').includes(q);
      const nameMatch = (u.displayName ?? '').toLocaleLowerCase('tr').includes(q);
      return emailMatch || nickMatch || membersMatch || nameMatch;
    });
  }, [overview?.users, search]);

  const handleDeleteUser = async (targetUid: string) => {
    setBusyKey(`delete:${targetUid}`);
    setFeedback(null);
    try {
      const res = await deleteUserMutation({ sessionToken, targetUid });
      setConfirmDeleteUid(null);
      setFeedback({
        type: 'success',
        message: `${res.deletedLabel} hesabı silindi (${res.freedTerritories} ülke tarafsız hale getirildi).`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: cleanConvexError(err),
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleResetWorld = async (deleteNonAdminUsers: boolean) => {
    setBusyKey(deleteNonAdminUsers ? 'reset:all' : 'reset:map');
    setFeedback(null);
    try {
      const res = await resetWorldMutation({ sessionToken, deleteNonAdminUsers });
      setConfirmResetMode(null);
      setFeedback({
        type: 'success',
        message: deleteNonAdminUsers
          ? `Temizlik tamamlandı: ${res.deletedUsers} kullanıcı hesabı, ${res.clearedPlayers} komutan, ${res.clearedTerritories} ülke ve ${res.clearedBattles} savaş kaydı silindi.`
          : `Harita sıfırlandı: ${res.clearedTerritories} ülke, ${res.clearedPlayers} komutan profili ve ${res.clearedBattles} savaş kaydı temizlendi.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: cleanConvexError(err),
      });
    } finally {
      setBusyKey(null);
    }
  };

  if (overview === undefined) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12 flex items-center justify-center">
        <div className="text-center space-y-2">
          <Shield className="w-6 h-6 text-amber-400 mx-auto" />
          <p className="text-sm text-slate-300">Yönetim verileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold tracking-wide">
            <Shield className="w-4 h-4" />
            Yönetici Paneli
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Kullanıcılar ve Dünya Sıfırlama
          </h1>
          <p className="text-sm text-slate-400">
            Kayıtlı oyuncuları yönet, tek tek hesap sil veya yeni bir sezon için haritayı temizle.
          </p>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 flex items-start gap-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
              : 'bg-rose-950/40 border-rose-800/80 text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          )}
          <span className="flex-1">{feedback.message}</span>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            Kayıtlı Hesap
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {overview.stats.totalUsers}
          </div>
        </div>
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            Aktif Komutan
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {overview.stats.totalCommanders}
          </div>
        </div>
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            Fethedilen Ülke
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {overview.stats.totalTerritories}
            <span className="text-sm font-normal text-slate-500">
              {' '}
              / {WORLD_COUNTRIES.length}
            </span>
          </div>
        </div>
        <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Swords className="w-3.5 h-3.5 text-amber-400" />
            Savaş Kaydı
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {overview.stats.totalBattles}
          </div>
        </div>
      </div>

      {/* Registered Users Table */}
      <section className="bg-[#111C2D] border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">Kayıtlı Kullanıcılar</h2>
            <p className="text-xs text-slate-400">
              Bir kullanıcı silindiğinde oturumu kapanır, komutan profili ve sahip olduğu tüm ülkeler haritadan kaldırılır.
            </p>
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="İsim, ekip adı veya e-posta ara..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#09121D] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">
            Eşleşen kullanıcı bulunamadı.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filteredUsers.map((user) => {
              const isSelf = user.uid === currentUid;
              const isConfirming = confirmDeleteUid === user.uid;
              const isDeleting = busyKey === `delete:${user.uid}`;
              const primaryLabel =
                user.displayName || user.nickname || user.email || 'İsimsiz Hesap';

              return (
                <div
                  key={user.uid}
                  className="px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
                >
                  <div className="min-w-0 flex items-start sm:items-center gap-3">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0 mt-1 sm:mt-0 border border-white/20"
                      style={{ backgroundColor: user.color ?? '#475569' }}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white truncate">
                          {primaryLabel}
                        </span>
                        {user.isAdmin && (
                          <span className="text-[11px] font-semibold text-amber-400">
                            · Yönetici
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-[11px] text-slate-400">(Sen)</span>
                        )}
                      </div>
                      {user.memberNames && (
                        <div className="text-xs text-slate-300 truncate">
                          İsimler: {user.memberNames}
                        </div>
                      )}
                      <div className="text-xs text-slate-500 truncate">
                        {[
                          user.nickname && user.nickname !== primaryLabel
                            ? `Takma ad: ${user.nickname}`
                            : null,
                          user.email || null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Takma ad ile kayıtlı'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 shrink-0">
                    <div className="flex items-center gap-4 text-xs text-slate-400 tabular-nums">
                      <span>
                        <strong className="text-slate-200">{user.territoryCount}</strong> ülke
                      </span>
                      <span>
                        Sv. <strong className="text-slate-200">{user.level}</strong>
                      </span>
                      <span>
                        <strong className="text-emerald-400">{user.wins}G</strong> /{' '}
                        <strong className="text-rose-400">{user.losses}M</strong>
                      </span>
                      <span className="hidden sm:inline text-slate-500">
                        {formatDate(user.createdAt)}
                      </span>
                    </div>

                    <div className="shrink-0">
                      {isSelf || user.isAdmin ? (
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          Korunan hesap
                        </span>
                      ) : isConfirming ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDeleteUser(user.uid)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {isDeleting ? 'Siliniyor...' : 'Evet, Sil'}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteUid(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            İptal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => {
                            setConfirmDeleteUid(user.uid);
                            setConfirmResetMode(null);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-rose-300 hover:bg-rose-950/60 hover:border-rose-800 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Sil
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bulk Reset Actions */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">Toplu Sıfırlama İşlemleri</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Reset Map & Battles Only */}
          <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
                <RotateCcw className="w-4 h-4" />
                Haritayı ve Savaşları Sıfırla
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tüm ülkeleri tarafsız yapar, komutan profillerini ve savaş günlüğünü temizler. Kayıtlı e-posta hesapları silinmez; herkes yeniden başlangıç ülkesi seçerek yeni sezona başlar.
              </p>
            </div>

            {confirmResetMode === 'map' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => handleResetWorld(false)}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {busyKey === 'reset:map' ? 'Sıfırlanıyor...' : 'Haritayı Sıfırla'}
                </button>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => setConfirmResetMode(null)}
                  className="px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Vazgeç
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => {
                    setConfirmResetMode('map');
                    setConfirmDeleteUid(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-amber-300 border border-slate-700 text-xs font-semibold hover:bg-slate-700 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Yeni Sezon Başlat
                </button>
              </div>
            )}
          </div>

          {/* Wipe All Non-Admin Accounts */}
          <div className="bg-[#111C2D] border border-rose-900/50 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-rose-400 text-sm font-semibold">
                <AlertTriangle className="w-4 h-4" />
                Yönetici Hariç Tüm Hesapları Sil
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Senin yönetici hesabın dışındaki tüm kayıtlı kullanıcıları, aktif oturumları, komutan profillerini, fethedilen ülkeleri ve savaş günlüğünü kalıcı olarak siler.
              </p>
            </div>

            {confirmResetMode === 'all' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => handleResetWorld(true)}
                  className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {busyKey === 'reset:all' ? 'Temizleniyor...' : 'Evet, Hepsini Sil'}
                </button>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => setConfirmResetMode(null)}
                  className="px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Vazgeç
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => {
                    setConfirmResetMode('all');
                    setConfirmDeleteUid(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-800/80 bg-rose-950/40 text-rose-300 text-xs font-semibold hover:bg-rose-950/80 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Tüm Oyuncuları Temizle
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
