# ⚡ LIQHUNTER PRO: NIHAI GERÇEK ZAMANLI TİCARET TERMİNALİ GÖREV PLANI

Bu belge, kullanıcının "simülasyon yasak, mock veri yasak, basitleştirme yasak" direktifleri doğrultusunda, gerçek Binance Futures verileriyle çalışan, profesyonel matematiksel analizler içeren ve "dopamin tetikleyici" bir UI sunan nihai versiyonun yol haritasıdır.

## 🚨 KRİTİK KURALLAR (İHLAL EDİLEMEZ)
1.  **ASLA** `Math.random()` kullanılmayacak. Her sayı Binance'den gelecek.
2.  **ASLA** `// ...` veya `// rest of code` şeklinde kod kısaltması yapılmayacak.
3.  **ASLA** placeholder (yer tutucu) bileşen kullanılmayacak.
4.  İndikatörler (RSI, EMA, ATR, VWAP) **gerçek matematiksel formüllerle** hesaplanacak.
5.  Başlangıçta **REST API** ile geçmiş veriler (Historical Klines) çekilip indikatörler "ısıtılacak" (warm-up), sonra WebSocket ile canlı verilerle güncellenecek.

---

## 🛠️ FAZ 1: MATEMATİK VE VERİ ÇEKİRDEĞİ (BACKEND MANTIĞI)

### 1.1. Gelişmiş Matematik Kütüphanesi (`src/services/math.ts`)
*   [ ] **EMA (Exponential Moving Average):** Recursive hesaplama.
*   [ ] **RSI (Relative Strength Index):** Wilder's Smoothing yöntemi ile.
*   [ ] **ATR (Average True Range):** Volatilite ölçümü için.
*   [ ] **VWAP (Volume Weighted Average Price):** Kümülatif hacim ağırlıklı fiyat.
*   [ ] **Standard Deviation & Bollinger Bands:** Volatilite patlamalarını tespit için.
*   [ ] **Linear Regression Slope:** Trendin açısını ve gücünü ölçmek için.

### 1.2. Profesyonel Binance Bağlantı Yöneticisi (`src/services/binance.ts`)
*   [ ] **Historical Data Fetcher:** Uygulama açılışında son 500 mumu REST API'den çekip indikatörleri başlatan fonksiyon.
*   [ ] **Robust WebSocket Manager:**
    *   `aggTrade` (Anlık tikler - Flow ve CVD için).
    *   `kline_1m` & `kline_15m` (Mum kapanışları ve formasyonlar için).
    *   `depth5` (Orderbook duvarları ve imbalance için).
    *   `!forceOrder@arr` (Gerçek zamanlı likidasyonlar).
*   [ ] **Connection Health:** Ping/Pong mekanizması ve otomatik reconnect (üstel bekleme süreli).

### 1.3. Veri İşleme Hattı (Pipeline)
*   [ ] **Order Flow Engine:** Alıcı/Satıcı baskısını (Delta) hesaplayan ve kümülatif delta (CVD) tutan motor.
*   [ ] **Liquidation Aggregator:** Gelen likidasyonları fiyat seviyelerine göre kümeleyen (Cluster) ve "Kaskad" tespiti yapan mantık.

---

## 🧠 FAZ 2: STRATEJİ VE SİNYAL MOTORU (`src/services/engine.ts`)

### 2.1. Strateji Uygulamaları (Tam Matematiksel)
*   [ ] **EMA Cross + Trend:** `EMA50 > EMA200` VE `Fiyat > VWAP` kontrolü.
*   [ ] **RSI Reversal:** `RSI < 30` bölgesinden `RSI > 33`'e dönüş (veya tam tersi).
*   [ ] **Orderbook Imbalance:** Bid/Ask oranının 2.5x üzerine çıkması.
*   [ ] **Liquidation Cascade:** Son 1 dakikada X dolar üzeri likidasyon ve ters yönde fiyat hareketi (Reversal).
*   [ ] **Whale Watcher:** Tek seferde $100k+ işlem yapanları takip eden algoritma.

### 2.2. Akıllı Pozisyon Yönetimi (`SmartTPSL`)
*   [ ] **ATR Tabanlı Dinamik SL/TP:** Sabit yüzde yerine volatiliteye göre (örn: `Entry - 2 * ATR`).
*   [ ] **Likidasyon Seviyesi Hedefleme:** TP noktasını bilinen likidasyon kümelerinin hemen önüne koyma.

### 2.3. Piramit Sistemi (Pyramid Engine)
*   [ ] **Tier Hesaplama:** Hacme göre (Fish, Dolphin, Shark, Whale, Mega) sınıflandırma.
*   [ ] **Impact Score:** Büyük işlemin fiyata etkisini (slippage) ölçen algoritma.

---

## 🎨 FAZ 3: DOPAMİN ODAKLI UI VE MOBİL TASARIM

### 3.1. Mobil Optimizasyon ve Hata Düzeltmeleri
*   [ ] **Safe Area Fix:** iOS "Home Indicator" ve "Notch" için `padding-bottom` ve `padding-top` ayarları.
*   [ ] **Overlap Fix:** Bottom Navigation'ın içeriği kapatmasını engelleyen `pb-24` (padding-bottom) stratejisi.
*   [ ] **Touch Targets:** Tüm butonların parmakla (min 44px) basılabilir olması.

### 3.2. "Canlı" Görselleştirmeler
*   [ ] **Scalp Gauge (Tachometer):** Sadece CSS değil, anlık veriyle titreyen ibre.
*   [ ] **Heatmap (Canvas):** DOM elemanları yerine HTML5 Canvas ile çizilen, binlerce veriyi kasmadan gösteren yoğunluk haritası.
*   [ ] **Neon/Cyberpunk Estetiği:** `box-shadow`, `text-shadow` ve gradient border'lar ile "Living Terminal" hissi.
*   [ ] **Scanlines & Glitch:** Arka planda hafif CRT monitör efekti.

### 3.3. Bildirim Sistemi
*   [ ] **Audio Synthesis:** Sinyal geldiğinde tarayıcının `AudioContext` API'si ile dinamik ses üretimi (basit `beep` değil, frekans modülasyonlu uyarılar).

---

## 🚀 FAZ 4: ENTEGRASYON VE BAŞLATMA
*   [ ] `App.tsx` ve `useMarketData`'nın yeni servislere bağlanması.
*   [ ] Tüm bileşenlerin gerçek veriyle test edilmesi.
*   [ ] Performans optimizasyonu (React.memo, useRef kullanımı).
