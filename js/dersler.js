// Ders içerikleri. Yeni ders eklemek için bu dosyaya bir kayıt ekleyin.
// Karekod adresi: .../ders.html?k=<kimlik>   (bölüme doğrudan: &s=video|parcala|test|deney)
window.DERSLER = {
  dunya: {
    sinif: "4. Sınıf Fen Bilimleri",
    unite: "Yer Kabuğu ve Dünyamızın Hareketleri",
    baslik: "Dünyamızın Katmanları",
    simge: "🌍",
    renk: "#2f7de1",
    rehber: "dunya", // rehberli ders metinleri: js/rehber-dunya.js
    parcalaAd: "3B Dünya",
    deneyAd: "Gece-Gündüz",
    kitapSayfasi: "Sayfa 12",
    video: {
      // YouTube videosunun kimliğini yazın (ör. "dQw4w9WgXcQ") ya da mp4 dosya yolunu verin.
      youtube: "",
      mp4: "",
      ozet: "Dünyamız bir şeftaliye benzer: ince bir kabuk, kalın bir manto ve ortada sıcak bir çekirdek."
    },
    model: "dunya",
    oyunMesaji: "Dünyayı ortada sen kur! En içten başla, sıradaki parçaya dokun.",
    parcalar: {
      ic_cekirdek: { ad: "İç Çekirdek", ipucu: "Dünya'nın tam ortasındaki, en sıcak ve katı top.", aciklama: "Dünya'nın en ortasındaki katmandır. Çok sıcaktır ama büyük basınç yüzünden katı hâldedir. Demir ve nikelden oluşur." },
      dis_cekirdek: { ad: "Dış Çekirdek", ipucu: "Ortadaki topu saran, sıvı hâldeki sıcak metal katman.", aciklama: "İç çekirdeği saran katmandır. Erimiş, yani sıvı hâldeki demir ve nikelden oluşur." },
      manto: { ad: "Manto", ipucu: "Dünya'nın en kalın katmanı, ağır ağır akan sıcak kayalar.", aciklama: "Dünya'nın en kalın katmanıdır. İçindeki sıcak kayalar çok yavaş hareket eder. Volkanlardan çıkan lav buradan gelir." },
      kabuk: { ad: "Yer Kabuğu", ipucu: "Üzerinde yaşadığımız en dış ve en ince katman.", aciklama: "Üzerinde yaşadığımız katmandır. Karalar ve okyanus tabanları yer kabuğundadır. Dünya'nın en ince katmanıdır." }
    },
    deney: "gecegunduz",
    test: [
      { soru: "Üzerinde yaşadığımız katmanın adı nedir?", secenekler: ["Manto", "Yer kabuğu", "Çekirdek"], dogru: 1 },
      { soru: "Dünya'nın en kalın katmanı hangisidir?", secenekler: ["Manto", "Yer kabuğu", "İç çekirdek"], dogru: 0 },
      { soru: "Dış çekirdek hangi hâldedir?", secenekler: ["Katı", "Gaz", "Sıvı"], dogru: 2 },
      { soru: "Dünya kendi etrafındaki bir turunu ne kadar sürede tamamlar?", secenekler: ["1 gün (24 saat)", "1 hafta", "1 yıl"], dogru: 0 },
      { soru: "Gece ve gündüz neden oluşur?", secenekler: ["Güneş Dünya'nın etrafında döndüğü için", "Dünya kendi etrafında döndüğü için", "Ay Güneş'i kapattığı için"], dogru: 1 },
      { soru: "Volkandan çıkan lav hangi katmandan gelir?", secenekler: ["İç çekirdek", "Manto", "Okyanus"], dogru: 1 }
    ]
  },

  elektrik: {
    sinif: "4. Sınıf Fen Bilimleri",
    unite: "Basit Elektrik Devreleri",
    baslik: "Ampul Nasıl Yanar?",
    simge: "💡",
    renk: "#17324d",
    rehber: "elektrik", // rehberli ders metinleri: js/rehber-elektrik.js
    parcalaAd: "3B Ampul",
    deneyAd: "Atölye",
    kitapSayfasi: "Sayfa 48",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Bir ampulün yanması için pil, kablo ve ampulün kapalı bir yol oluşturması gerekir."
    },
    model: "ampul",
    oyunMesaji: "Ampulü ortada sen kur! Alttan başla, doğru parçaya dokun.",
    parcalar: {
      kontak: { ad: "Kontak Ucu", ipucu: "Ampulün en altındaki küçük metal nokta.", aciklama: "Ampulün en altındaki metal uçtur. Ampul devreye buradan ve vidalı kısmından bağlanır." },
      duy: { ad: "Vida (Duy Kısmı)", ipucu: "Ampulü yerine takmamızı sağlayan vidalı metal kısım.", aciklama: "Ampulü duya vidalamamızı sağlar. Metal olduğu için elektriği iletir." },
      teller: { ad: "Bağlantı Telleri", ipucu: "Elektriği yukarıdaki ince tele taşıyan iki çubuk.", aciklama: "Elektriği alt kısımdan flamana taşıyan iki ince teldir." },
      flaman: { ad: "Flaman (Telcik)", ipucu: "Isınınca parlayıp ışık veren kıvrımlı ince tel.", aciklama: "Çok ince ve kıvrımlı bir teldir. Üzerinden elektrik geçince ısınır ve parlayarak ışık verir." },
      fanus: { ad: "Cam Fanus", ipucu: "Hepsini dışarıdan koruyan saydam cam top.", aciklama: "Ampulün dışındaki cam kısımdır. Flamanı korur, ışığın dışarı çıkmasını sağlar." }
    },
    deney: "devre",
    test: [
      { soru: "Ampulün ışık veren kısmı hangisidir?", secenekler: ["Cam fanus", "Flaman", "Vida"], dogru: 1 },
      { soru: "Devrede anahtar açıksa ne olur?", secenekler: ["Ampul yanar", "Ampul yanmaz", "Pil biter"], dogru: 1 },
      { soru: "Basit bir elektrik devresinde enerji kaynağı hangisidir?", secenekler: ["Pil", "Ampul", "Kablo"], dogru: 0 },
      { soru: "Ampulü devreye bağlamak için içine taktığımız parça hangisidir?", secenekler: ["Anahtar", "Pil", "Duy"], dogru: 2 },
      { soru: "Ampul, elektrik enerjisini neye dönüştürür?", secenekler: ["Işığa ve ısıya", "Yalnızca sese", "Pile"], dogru: 0 },
      { soru: "Pilin iki ucunu doğrudan kabloyla bağlamak neden tehlikelidir?", secenekler: ["Ampul çok parlar", "Kısa devre olur, pil ısınır", "Hiçbir şey olmaz"], dogru: 1 }
    ]
  },

  cisimler: {
    sinif: "3. Sınıf Matematik",
    unite: "Geometrik Cisimler ve Şekiller",
    baslik: "Küpü Açalım, Katlayalım",
    simge: "🎲",
    renk: "#8e44c9",
    kitapSayfasi: "Sayfa 96",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Küp 6 eş kare yüzden oluşur. Küpü açınca yüzleri bir kâğıt üzerinde yan yana görürüz; buna küpün açınımı denir."
    },
    model: "kup",
    oyunMesaji: "Küpü ortada sen katla! Tabandan başla, ipucundaki yüze dokun.",
    parcalar: {
      alt: { ad: "Taban (1 nokta)", ipucu: "Üzerinde 1 nokta olan kare: küpün tabanı.", aciklama: "Küpün alt yüzüdür. Küpün bütün yüzleri gibi bir karedir." },
      on: { ad: "Ön yüz (2 nokta)", ipucu: "Üzerinde 2 nokta olan kare: küpün ön yüzü.", aciklama: "Küpün bize bakan yüzüdür. Karşısındaki arka yüzle aynı büyüklüktedir." },
      sag: { ad: "Sağ yüz (3 nokta)", ipucu: "Üzerinde 3 nokta olan kare: küpün sağ yanı.", aciklama: "Küpün sağ yan yüzüdür. Zarlarda karşılıklı yüzlerdeki noktaların toplamı 7'dir: 3 ile 4 karşı karşıyadır." },
      sol: { ad: "Sol yüz (4 nokta)", ipucu: "Üzerinde 4 nokta olan kare: küpün sol yanı.", aciklama: "Küpün sol yan yüzüdür. Sağ yüzün tam karşısındadır." },
      arka: { ad: "Arka yüz (5 nokta)", ipucu: "Üzerinde 5 nokta olan kare: küpün arka yüzü.", aciklama: "Küpün arkada kalan yüzüdür. Ön yüzün karşısındadır: 2 + 5 = 7." },
      ust: { ad: "Üst yüz (6 nokta)", ipucu: "Üzerinde 6 nokta olan kare: küpün kapağı.", aciklama: "Küpün üst yüzüdür. Tabanın karşısındadır: 1 + 6 = 7. Küpün 6 yüzü, 12 ayrıtı ve 8 köşesi vardır." }
    },
    deney: "yuvarlan",
    test: [
      { soru: "Küpün kaç yüzü vardır?", secenekler: ["4", "6", "8"], dogru: 1 },
      { soru: "Küpün yüzleri hangi şekildedir?", secenekler: ["Üçgen", "Daire", "Kare"], dogru: 2 },
      { soru: "Küpün kaç köşesi vardır?", secenekler: ["8", "6", "12"], dogru: 0 },
      { soru: "Hangisi kolayca yuvarlanır?", secenekler: ["Küp", "Küre", "Kare prizma"], dogru: 1 },
      { soru: "Konserve kutusu hangi geometrik cisme benzer?", secenekler: ["Silindir", "Küp", "Koni"], dogru: 0 },
      { soru: "Küpün kaç ayrıtı (kenarı) vardır?", secenekler: ["6", "8", "12"], dogru: 2 }
    ]
  },

  trafik: {
    sinif: "4. Sınıf Trafik Güvenliği",
    unite: "Trafikte Güvenli Yaya",
    baslik: "Işıklarda Güvenle Geçelim",
    simge: "🚦",
    renk: "#d63a2f",
    kitapSayfasi: "Sayfa 22",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Trafik ışıkları sürücülere ve yayalara ne zaman duracaklarını, ne zaman geçeceklerini söyler. Yaya ışığı yeşil yanınca önce sola, sonra sağa bakar, yaya geçidinden karşıya geçeriz."
    },
    model: "lamba",
    oyunMesaji: "Trafik lambasını ortada sen kur! Aşağıdan başla, ipucundaki parçaya dokun.",
    parcalar: {
      direk: { ad: "Direk", ipucu: "Lambayı yukarıda tutan uzun, gri çubuk.", aciklama: "Trafik lambasını yüksekte tutar. Böylece ışıklar uzaktan bile görülür." },
      govde: { ad: "Lamba Gövdesi", ipucu: "Üç lambanın içine yerleştiği siyah kutu.", aciklama: "Lambaları yağmurdan ve güneşten korur. Siyah renkli olması ışıkların daha iyi görünmesini sağlar." },
      yesil: { ad: "Yeşil Işık", ipucu: "En alttaki lamba: GEÇ demek.", aciklama: "Yeşil ışık yanınca sürücüler yola devam eder. Yaya ışığı yeşilken yayalar sola ve sağa bakarak geçer." },
      sari: { ad: "Sarı Işık", ipucu: "Ortadaki lamba: HAZIRLAN demek.", aciklama: "Sarı ışık, ışığın değişmek üzere olduğunu bildirir. Sürücüler yavaşlar ve durmaya hazırlanır." },
      kirmizi: { ad: "Kırmızı Işık", ipucu: "En üstteki lamba: DUR demek.", aciklama: "Kırmızı ışık yanınca araçlar durur. En önemli uyarı olduğu için en üsttedir; böylece herkes onu kolayca görür." }
    },
    deney: "karsiya",
    test: [
      { soru: "Kırmızı ışık ne anlama gelir?", secenekler: ["Geç", "Dur", "Hızlan"], dogru: 1 },
      { soru: "Sarı ışık ne anlama gelir?", secenekler: ["Hazırlan", "Koş", "Dur ve bekleme"], dogru: 0 },
      { soru: "Karşıya geçerken nereden geçmeliyiz?", secenekler: ["Arabaların arasından", "Yaya geçidinden", "Kavşağın ortasından"], dogru: 1 },
      { soru: "Yaya ışığı yeşil yandığında ilk ne yaparız?", secenekler: ["Hemen koşarız", "Önce sola, sonra sağa bakarız", "Telefonumuza bakarız"], dogru: 1 },
      { soru: "Yaya ışığı yanıp sönmeye başladıysa ne yaparız?", secenekler: ["Yeni geçişe başlamayız, bekleriz", "Hızla koşarak geçeriz", "Yolun ortasında dururuz"], dogru: 0 },
      { soru: "Trafik lambasında en üstteki ışık hangi renktir?", secenekler: ["Yeşil", "Sarı", "Kırmızı"], dogru: 2 }
    ]
  },

  miknatis: {
    sinif: "4. Sınıf Fen Bilimleri",
    unite: "Kuvvetin Etkileri",
    baslik: "Mıknatıs Neyi Çeker, Neden İter?",
    simge: "🧲",
    renk: "#c83232",
    rehber: "miknatis", // rehberli ders metinleri: js/rehber-miknatis.js
    parcalaAd: "3B Mıknatıs",
    deneyAd: "Mıknatıs Atölyesi",
    kitapSayfasi: "Sayfa 74",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Mıknatısın N ve S olmak üzere iki kutbu vardır. Zıt kutuplar birbirini çeker, aynı kutuplar iter; yalnızca demir, nikel ve kobalt içeren maddeleri çeker."
    },
    model: "miknatis",
    glb: "modeller/miknatis.glb",
    oyunMesaji: "Mıknatısı ortada sen kur! Kuzey kutbundan başla, ipucundaki parçaya dokun.",
    parcalar: {
      kuzey: { ad: "Kuzey Kutbu (N)", ipucu: "Kırmızı renkli, üzerinde N yazan mıknatıs ucu.", aciklama: "Mıknatısın Kuzey (North) kutbudur. Çekme ve itme gücü bu uçta çok yoğundur." },
      guney: { ad: "Güney Kutbu (S)", ipucu: "Mavi renkli, üzerinde S yazan diğer mıknatıs ucu.", aciklama: "Mıknatısın Güney (South) kutbudur. Zıt kutup olan N kutbunu çeker, başka bir S kutbunu iter." },
      alan: { ad: "Manyetik Alan", ipucu: "Mıknatısın etrafını saran görünmez etki halkaları.", aciklama: "Mıknatısın dokunmadan etki edebildiği bölgedir. Cisimler bu alana girince itme veya çekme kuvveti hisseder." },
      civi: { ad: "Demir Çivi", ipucu: "Mıknatısın ucuna hızla yapışan gri metal çivi.", aciklama: "Demirden yapıldığı için mıknatıs tarafından güçlüce çekilir." }
    },
    deney: "miknatis",
    test: [
      { soru: "Mıknatıs aşağıdaki maddelerden hangisini çeker?", secenekler: ["Tahta kaşık", "Demir çivi", "Plastik cetvel"], dogru: 1 },
      { soru: "Bakır tel metal olmasına rağmen mıknatıs onu çeker mi?", secenekler: ["Evet, tüm metalleri çeker", "Hayır, mıknatıs bakırı çekmez", "Yalnızca ısınınca çeker"], dogru: 1 },
      { soru: "İki mıknatısın N ve S kutupları yaklaştırılırsa ne olur?", secenekler: ["Birbirini çeker", "Birbirini iter", "Hareket etmez"], dogru: 0 },
      { soru: "İki mıknatısın S ve S kutupları yaklaştırılırsa ne olur?", secenekler: ["Birbirini çeker", "Birbirini iter", "Yapışır"], dogru: 1 },
      { soru: "Bir mıknatıs ikiye kırılırsa her parça nasıl olur?", secenekler: ["Tek kutuplu olur", "Hem N hem S kutuplu yeni bir mıknatıs olur", "Mıknatıslığını kaybeder"], dogru: 1 },
      { soru: "Aşağıdakilerden hangisinde mıknatıs bulunur?", secenekler: ["Pusula", "Silgi", "Cam bardak"], dogru: 0 }
    ]
  },

  gunes: {
    sinif: "5. Sınıf Fen Bilimleri",
    unite: "Gökyüzündeki Komşularımız ve Biz",
    baslik: "Güneş, Dünya ve Ay: Tutulmalar",
    simge: "🌑",
    renk: "#1d3557",
    rehber: "gunes", // rehberli ders metinleri: js/rehber-gunes.js
    parcalaAd: "3B Uzay & AR",
    deneyAd: "Tutulma Labı",
    kitapSayfasi: "Sayfa 16",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Güneş, Dünya ve Ay aynı doğrultuya geldiğinde Güneş ve Ay tutulmaları oluşur. 3B modelde ve Canlı AR'da gök cisimlerini yakından incele!"
    },
    model: "gunes_sistemi",
    glb: "modeller/gunes_sistemi.glb",
    oyunMesaji: "Güneş, Dünya ve Ay sistemini ortada sen kur! Merkezdeki yıldızla başla, ipucundaki parçaya dokun.",
    parcalar: {
      gunes: { ad: "Güneş", ipucu: "Sistemin merkezindeki dev, parlayan ısı ve ışık kaynağı yıldız.", aciklama: "Sistemimizin merkezindeki dev yıldızdır. Dünya'ya ısı ve ışık verir; çapı Dünya'dan yaklaşık 109 kat büyüktür." },
      yorunge: { ad: "Yörünge Halkaları", ipucu: "Dünya'nın ve Ay'ın uzayda izlediği mavi-altın dolanma yolları.", aciklama: "Dünya Güneş etrafında 365 gün 6 saatte, Ay ise Dünya etrafında yaklaşık 27,3 günde dolanır." },
      dunya: { ad: "Dünya", ipucu: "Üzerinde mavi okyanuslar, yeşil kıtalar ve beyaz bulutlar olan gezegenimiz.", aciklama: "Üzerinde yaşam bulunan gezegenimizdir. Kendi etrafında dönerek gece-gündüzü, Güneş etrafında dolanarak mevsimleri oluşturur." },
      ay: { ad: "Ay (Kraterli Uydu)", ipucu: "Üzeri meteor kraterleriyle kaplı, Dünya'nın etrafında dolanan gri uydu.", aciklama: "Dünya'nın tek doğal uydusudur. Kendi ışığı yoktur, Güneş ışığını yansıtır. Güneş ile Dünya arasına girince Güneş Tutulması olur." }
    },
    deney: "tutulma",
    test: [
      { soru: "Güneş Tutulması sırasında ortada hangi gök cismi bulunur?", secenekler: ["Dünya", "Ay", "Güneş"], dogru: 1 },
      { soru: "Ay Tutulması Ay'ın hangi evresinde gerçekleşir?", secenekler: ["Yeni Ay", "İlk Dördün", "Dolunay"], dogru: 2 },
      { soru: "Güneş Tutulması Ay'ın hangi evresinde gerçekleşir?", secenekler: ["Yeni Ay", "Dolunay", "Son Dördün"], dogru: 0 },
      { soru: "Ay neden geceleri parlak görünür?", secenekler: ["Kendi ışığını ürettiği için", "Güneş'ten aldığı ışığı yansıttığı için", "Atmosferi parladığı için"], dogru: 1 },
      { soru: "Güneş tutulmasına nasıl bakılmalıdır?", secenekler: ["Çıplak gözle", "Dürbünle", "Özel filtreli tutulma gözlüğüyle"], dogru: 2 },
      { soru: "Dünya'nın gölgesi Ay'ın üzerine düştüğünde hangi olay gerçekleşir?", secenekler: ["Ay Tutulması", "Güneş Tutulması", "Gelgit"], dogru: 0 }
    ]
  }
};
