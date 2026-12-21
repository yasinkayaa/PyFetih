# PyFetih — Python Dünya Fethi

Dünya haritası üzerinde Python programlama soruları çözerek komşu ve uzak toprakları fethettiğin çok oyunculu strateji oyunu. **Convex (Ücretsiz)** ve **Vercel (Ücretsiz)** üzerinde çalışacak şekilde yapılandırılmıştır.

## Ücretsiz Yayınlama Adımları (Convex + GitHub + Vercel)

### 1. Convex Kurulumu (Ücretsiz)
1. [convex.dev](https://www.convex.dev) üzerinden ücretsiz hesap aç.
2. Yerelde ilk kurulum ve şema senkronizasyonu için:
   ```bash
   npm install
   npx convex dev
   ```
   Bu komut Convex projeni oluşturur, `convex/` içindeki şema ve fonksiyonları otomatik yükler ve `.env.local` içine `VITE_CONVEX_URL` değerini yazar.

### 2. GitHub & Vercel Yayınlama (Ücretsiz)
1. Projeyi kendi GitHub repona yükle.
2. [vercel.com](https://vercel.com) hesabında **Add New > Project** deyip GitHub reponu seç.
3. Convex Dashboard > **Settings > Deploy Key** sayfasından bir **Production Deploy Key** oluştur.
4. Vercel **Environment Variables** bölümüne şu değişkeni ekle:
   - `CONVEX_DEPLOY_KEY` = *(Convex Production Deploy Key)*
5. Vercel **Build Command** ayarını şu şekilde güncelle:
   ```bash
   npx convex deploy --cmd 'npm run build'
   ```
   *(Convex, build sırasında `VITE_CONVEX_URL` değerini otomatik enjekte eder ve arka uç fonksiyonlarını canlıya alır.)*
6. **Deploy** butonuna tıkla. Oyunun gerçek zamanlı veritabanıyla ücretsiz olarak yayına alınır!

## Yerel Geliştirme

```bash
npm install
npx convex dev
# İkinci bir terminalde:
npm run dev
```
