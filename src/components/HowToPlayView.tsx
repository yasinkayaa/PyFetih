import React from 'react';
import { Compass, Shield, Swords, TrendingUp } from 'lucide-react';

interface HowToPlayViewProps {
  onStartPlaying: () => void;
}

export const HowToPlayView: React.FC<HowToPlayViewProps> = ({ onStartPlaying }) => {
  const rules = [
    {
      icon: Swords,
      title: '01. Komşu Topraklara Saldırı',
      body: 'Haritada kendi topraklarına kara sınırı veya deniz rotası ile komşu olan ülkeler altın çerçeveyle vurgulanır. Komşu bir oyuncunun toprağını almak için 2 Python sorusunu art arda doğru yanıtlamalısın.',
    },
    {
      icon: Compass,
      title: '02. Uzak Sefer (Komşu Olmayan Topraklar)',
      body: 'Yalnızca sınır komşularınla kısıtlı değilsin. Dünyanın herhangi bir kıtasındaki bir ülkeye Uzak Sefer başlatabilirsin. Kıtalararası mesafe nedeniyle 3 Python sorusu (kolay, orta ve zor) çözmen gerekir.',
    },
    {
      icon: TrendingUp,
      title: '03. Toprak Sayısına Göre Seviye & Rütbe',
      body: 'Fethettiğin her yeni ülke imparatorluk seviyeni anlık olarak artırır. Acemi Kodlayıcı olarak başlayıp Sözdizimi Kaşifi, Döngü Komutanı, Algoritma Hükümdarı ve Dünya Fatihi rütbelerine yükselebilirsin.',
    },
    {
      icon: Shield,
      title: '04. Kale Savunması Güçlendirme',
      body: 'Kendi topraklarından birine tıklayıp Python sorusu çözerek savunma seviyesini 3. kademeye kadar çıkarabilirsin. Her ekstra savunma seviyesi, sana saldıran rakibin +1 soru daha bilmesini gerektirir.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-white">Nasıl Oynanır?</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          PyFetih, klasik Bil ve Fethet stratejisini Python programlama bilgisiyle birleştirir. Haritada kayıtlı her oyuncunun kendi rengi ve başkenti bulunur; yeni katılan komutanlar haritada anlık olarak belirir.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rules.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-[#111C2D] border border-slate-800 rounded-xl p-6 space-y-3"
            >
              <Icon className="w-5 h-5 text-amber-400" />
              <h2 className="font-display text-lg font-semibold text-white">{item.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{item.body}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-[#111C2D] border border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-semibold text-white">Dünya Haritasına Hazır mısın?</h3>
          <p className="text-xs text-slate-400">
            Tarafsız bir ülkeyi 1 kolay Python sorusuyla hemen fethederek imparatorluğunu genişletmeye başla.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartPlaying}
          className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
        >
          Haritaya Dön
        </button>
      </div>
    </div>
  );
};
