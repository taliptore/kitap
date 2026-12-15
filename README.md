# Kitabım Canlanıyor: karekodlu ders etkinlikleri

Kitaptaki karekod okutulunca telefonun tarayıcısında ilgili ders açılır. Uygulama indirmeye gerek yoktur.
Her derste 4 bölüm var:

| Bölüm | Ne yapar |
|---|---|
| 🎬 İzle | Dersin videosu (YouTube veya mp4) |
| 🧩 Parçala | 3B model: kaydırıcıyla parçala, parçaya dokunup adını dinle, birleştirme oyunu, **AR ile masaya yerleştir** |
| ⭐ Test | Sesli okunan sorular, yıldızlı sonuç |
| 🧪 Deney | Sanal deney ortamı ve görevler |

Örnek dersler:
- `dunya`: 4. sınıf Fen, Dünyamızın Katmanları + gece-gündüz deneyi
- `elektrik`: 4. sınıf Fen, Ampul Nasıl Yanar? + elektrik devresi, iletken/yalıtkan deneyi
- `cisimler`: 3. sınıf Matematik, Küpü Açalım Katlayalım (küp ↔ açınım) + yuvarlanma/kayma deneyi
- `trafik`: 4. sınıf Trafik Güvenliği, Işıklarda Güvenle Geçelim (3B trafik lambası) + yaya geçidi simülasyonu

İlerleme (yıldız, rozet) çocuğun telefonunda saklanır. Hesap ve kişisel veri yoktur.

## Dosyalar
- `js/dersler.js`: **tüm içerik burada**: başlık, video, parça açıklamaları, test soruları
- `js/modeller.js`: 3B modeller
- `js/deney-*.js`: sanal deneyler
- `karekod.html`: karekod üretici (PNG indir / yazdır)

## Yeni ders eklemek
1. `js/dersler.js` içine yeni bir kayıt ekleyin (örnekleri kopyalayın).
2. 3B model için `js/modeller.js` içine bir model yazın ya da var olanı kullanın.
3. Deney için `js/deney-<ad>.js` dosyası ekleyin ve derste `deney: "<ad>"` yazın.

## Video eklemek
`dersler.js` içinde `video.youtube` alanına YouTube video kimliğini yazın
(ör. `https://youtu.be/AbC123xyz` için `"AbC123xyz"`). Video "Liste dışı" olabilir.

## Yayınlamak (ücretsiz, GitHub Pages)
1. github.com'da yeni bir **herkese açık** depo açın (ör. `kitap`).
2. Bu klasördeki tüm dosyaları depoya yükleyin ("Add file → Upload files").
3. Settings → Pages → Branch: `main`, klasör `/ (root)` → Save.
4. Birkaç dakika sonra site şu adreste açılır: `https://<kullanıcı-adınız>.github.io/kitap/`
5. `https://<kullanıcı-adınız>.github.io/kitap/karekod.html` sayfasını açın, karekodları indirip kitaba koyun.

Karekodlar `ders.html?k=dunya` gibi sabit adreslere gider. İçeriği sonradan değiştirseniz de
basılı karekodlar çalışmaya devam eder.

> AR için site **https** üzerinden açılmalıdır (GitHub Pages bunu sağlar).
> Android'de Chrome + Google Play Hizmetleri (AR), iPhone'da Safari gerekir. AR desteklemeyen
> telefonlarda model ekranda 3B olarak gösterilir.

## Bilgisayarda denemek
```powershell
python -m http.server 8080 --directory D:\clode\karekod-kitap
```
Sonra tarayıcıda `http://localhost:8080` adresini açın.

## Rehberli ders (örnek: elektrik)

`ders.html?k=elektrik` altı adımlı rehberli dersi açar: Soru, Tahmin, Deney, Açıklama, Uygula, Çıkış.
Eski `&s=video` bağlantısı da aynı derse gider. Öğretmen sayfası: `ogretmen.html?k=elektrik`.

- Bütün metinler ve sorular: `js/rehber-elektrik.js`
- Akış kodu: `js/rehber.js`, devre çizimi: `js/devre-gorsel.js`, görünüm: `css/rehber.css`
- Derste `rehber: "elektrik"` alanı (`js/dersler.js`) rehberli dersi açar.
- Gerçek ses eklemek için açıklama metinlerini okuyup `ses/` klasörüne kaydedin, sonra ilgili sahneye `ses: "ses/elektrik-1.mp3"` yazın. Ses yoksa telefonun kendi sesi kullanılır.
- Çocuğun ilerlemesi yalnızca kendi telefonunda saklanır. Ders bittikten 3 gün sonra üç soruluk tekrar çıkar.
- Dosya değiştirince HTML dosyalarındaki ve ogretmen.html içindeki `?v=` sayısını artırın (app.js bu sayıyı yüklediği dosyalara aktarır); telefonlar eski sürümü göstermesin.
