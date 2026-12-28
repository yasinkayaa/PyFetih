import React, { useMemo, useState } from 'react';
import { Flag, Search } from 'lucide-react';
import { EMPIRE_COLORS, WORLD_COUNTRIES } from '../data/worldCountries';
import type { TerritoryDoc } from '../types/game';

interface CommanderSetupModalProps {
  defaultName: string;
  territories: Record<string, TerritoryDoc>;
  onSubmit: (data: { displayName: string; color: string; startingCountryId: string }) => Promise<void>;
}

export const CommanderSetupModal: React.FC<CommanderSetupModalProps> = ({
  defaultName,
  territories,
  onSubmit,
}) => {
  const unclaimedCountries = useMemo(
    () => WORLD_COUNTRIES.filter((c) => !territories[c.id]),
    [territories]
  );

  const defaultCountry = useMemo(() => {
    const tur = unclaimedCountries.find((c) => c.id === 'TUR');
    if (tur) return tur.id;
    return unclaimedCountries[0]?.id ?? 'TUR';
  }, [unclaimedCountries]);

  const [displayName, setDisplayName] = useState(defaultName.slice(0, 24) || 'Komutan');
  const [color, setColor] = useState<string>(EMPIRE_COLORS[0].hex);
  const [countryId, setCountryId] = useState<string>(defaultCountry);
  const [continentFilter, setContinentFilter] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const continents = ['Tümü', 'Avrupa', 'Asya', 'Kuzey Amerika', 'Güney Amerika', 'Afrika', 'Okyanusya'];

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return unclaimedCountries.filter((c) => {
      const matchesContinent = continentFilter === 'Tümü' || c.continent === continentFilter;
      const matchesSearch = !q || c.name.toLocaleLowerCase('tr').includes(q);
      return matchesContinent && matchesSearch;
    });
  }, [unclaimedCountries, continentFilter, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setErrorMsg('Komutan adı en az 2 karakter olmalıdır.');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onSubmit({
        displayName: trimmed,
        color,
        startingCountryId: countryId,
      });
    } catch {
      setErrorMsg('Kayıt sırasında bir hata oluştu. Lütfen tekrar dene.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="İmparatorluğunu Kur"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl bg-[#111C2D] border border-slate-700/80 rounded-xl shadow-2xl p-6 space-y-5 max-h-[92vh] overflow-y-auto"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 text-amber-400">
            <Flag className="w-5 h-5" />
            <h2 className="font-display text-2xl font-bold text-white">
              İmparatorluğunu Kur
            </h2>
          </div>
          <p className="text-sm text-slate-300">
            Dünyadaki {WORLD_COUNTRIES.length} ülkeden dilediğini başlangıç başkentin olarak seçip haritaya katıl.
          </p>
        </div>

        {/* Display Name */}
        <div className="space-y-1.5">
          <label htmlFor="commander-name" className="block text-sm font-medium text-slate-200">
            Takma Ad / Ekip Adı (Haritada Görünecek Ad)
          </label>
          <input
            id="commander-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={28}
            required
            placeholder="Örn: Python Kartalları"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#09121D] border border-slate-700 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Empire Color */}
        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-200">Sancak Rengi</span>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
            {EMPIRE_COLORS.map((swatch) => {
              const active = color === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  title={swatch.name}
                  onClick={() => setColor(swatch.hex)}
                  className={`h-10 rounded-lg border-2 transition-transform ${
                    active ? 'border-white scale-105' : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                  aria-label={swatch.name}
                />
              );
            })}
          </div>
        </div>

        {/* Starting Country Selection with Search + Continent Filter */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-200">
              Başlangıç Başkenti Seç ({unclaimedCountries.length} müsait ülke)
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ülke ara... (örn: Türkiye, İsviçre, Japonya)"
              className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-[#09121D] border border-slate-700 text-white placeholder:text-slate-500 text-xs focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {continents.map((cont) => (
              <button
                key={cont}
                type="button"
                onClick={() => setContinentFilter(cont)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  continentFilter === cont
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-[#09121D] text-slate-400 hover:text-white'
                }`}
              >
                {cont}
              </button>
            ))}
          </div>

          <div className="max-h-48 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 p-2 rounded-lg bg-[#09121D] border border-slate-800">
            {filteredCountries.length === 0 ? (
              <p className="col-span-full text-xs text-slate-400 py-4 text-center">
                Aramana uygun boş ülke bulunamadı.
              </p>
            ) : (
              filteredCountries.map((c) => {
                const selected = countryId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCountryId(c.id)}
                    className={`px-3 py-2 rounded-md text-left text-xs font-medium transition-colors truncate ${
                      selected
                        ? 'bg-amber-500/20 border border-amber-400 text-amber-200'
                        : 'bg-[#111C2D] border border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {submitting ? 'Başkent Kuruluyor...' : 'Haritaya Katıl ve Başkenti Kur'}
          </button>
        </div>
      </form>
    </div>
  );
};
