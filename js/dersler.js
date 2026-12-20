// Ders içerikleri. Yeni ders eklemek için bu dosyaya bir kayıt ekleyin.
// Karekod adresi: .../ders.html?k=<kimlik>   (bölüme doğrudan: &s=video|parcala|test|deney)
window.DERSLER = {
  dunya: {
    sinif: "4. Sınıf Fen Bilimleri",
    kademe: "İlkokul",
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
    kademe: "İlkokul",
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
    kademe: "İlkokul",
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
    kademe: "İlkokul",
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
    kademe: "İlkokul",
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
    kademe: "Ortaokul",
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
  },

  robotik: {
    sinif: "5. Sınıf Bilişim Teknolojileri",
    kademe: "Ortaokul",
    unite: "Problem Çözme ve Algoritma",
    baslik: "Robotlar ve Kodlama: Robo-Dost",
    simge: "🤖",
    renk: "#0ea5e9",
    kitapSayfasi: "Sayfa 24",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Bir robot çevresini algılayıcılarıyla hisseder, işlemcisinde karar verir ve motorlarıyla hareket eder. 14 animasyonlu Robo-Dost'u 3B ve AR'da incele, kodlama labında ona komut ver!"
    },
    model: "robotik",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.2,
    karakterYonY: 0,
    oyunMesaji: "Robo-Dost'un 4 temel parçasını sırayla yerine tak! Algılayıcıdan başla, ipucundaki parçaya dokun.",
    parcalar: {
      algilayici: { ad: "Algılayıcı (Sensör)", ipucu: "Robotun başındaki mavi nokta: çevreyi gören ve duyan bölüm.", aciklama: "Sensörler robotun gözleri ve kulakları gibidir. Işık, mesafe ve engel bilgilerini toplayarak işlemciye gönderir." },
      islemci: { ad: "İşlemci (Beyin)", ipucu: "Göğüsteki sarı nokta: komutları ve algoritmaları çalıştıran merkez.", aciklama: "Yazdığımız kodları ve algoritmaları adım adım okur. Sensörden gelen veriye göre robotun ne yapacağına karar verir." },
      motor: { ad: "Motor (Hareket Birimi)", ipucu: "Koldaki yeşil nokta: eklemleri ve tekerlekleri hareket ettiren parça.", aciklama: "İşlemciden gelen elektrik sinyallerini harekete dönüştürür. Robotun kollarını sallamasını ve yürümesini sağlar." },
      batarya: { ad: "Batarya (Enerji Kaynağı)", ipucu: "Alt kısımdaki mor nokta: robota elektrik enerjisi veren depo.", aciklama: "Robotun çalışması için gereken elektrik enerjisini depolar. Şarj edilebilir bataryalar çevreye daha dosttur." }
    },
    deney: "robotik",
    test: [
      { soru: "Bir robotun çevresindeki engelleri fark etmesini sağlayan parça hangisidir?", secenekler: ["Sensör (Algılayıcı)", "Pil kapağı", "Hoparlör"], dogru: 0 },
      { soru: "Bir işi çözmek için izlenen sıralı ve net adımlara ne denir?", secenekler: ["Ekran", "Algoritma", "Kablo"], dogru: 1 },
      { soru: "Robotun komutları işleyip karar verdiği bölüm hangisidir?", secenekler: ["Tekerlek", "Cam", "İşlemci"], dogru: 2 },
      { soru: "Elektrik enerjisini harekete çevirerek kolların dönmesini sağlayan parça nedir?", secenekler: ["Motor", "Mikrofon", "Kasa"], dogru: 0 },
      { soru: "Bir komut listesinde aynı adımı tekrarlamak için ne kullanılır?", secenekler: ["Silgi", "Döngü", "Klasör"], dogru: 1 },
      { soru: "Robo-Dost'a '3 adım ileri git' dediğimizde komut sırası yanlış olursa ne olur?", secenekler: ["Hedefe farklı yerden ulaşır veya engele takılır", "Batarya kendi kendine dolar", "Hiçbir şey değişmez"], dogru: 0 }
    ]
  },

  canlilar: {
    sinif: "5. Sınıf Fen Bilimleri",
    kademe: "Ortaokul",
    unite: "Canlılar Dünyası ve Ekosistem",
    baslik: "Orman Ekosistemi: Tilki ve Besin Zinciri",
    simge: "🦊",
    renk: "#ea580c",
    kitapSayfasi: "Sayfa 62",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Doğadaki her canlının yaşamak için özel uyum özellikleri (adaptasyon) vardır. Gerçek 3B Tilki modelini incele, besin zincirini kur ve ekosistem dengesini keşfet!"
    },
    model: "canlilar",
    karakterGlb: "modeller/Fox.glb",
    karakterBoy: 1.9,
    karakterYonY: 0.45,
    oyunMesaji: "Orman tilkisinin 4 uyum özelliğini keşfet! Kulaklarından başla, sıradaki parçaya dokun.",
    parcalar: {
      kulak: { ad: "Keskin Kulaklar", ipucu: "Tilkinin başındaki turuncu nokta: en kısık sesi bile duyar.", aciklama: "Tilkinin büyük ve hareketli kulakları, kar altındaki küçük canlıların bile hareket sesini duymasını sağlar." },
      kurk: { ad: "Sıcak Kürk ve Kamuflaj", ipucu: "Gövdedeki sarı nokta: soğuktan korur ve doğaya uyum sağlar.", aciklama: "Kalın kürkü tilkiyi soğuk kış gecelerinde sıcak tutar. Rengi orman zeminine uyum sağlayarak gizlenmesine yardım eder." },
      kuyruk: { ad: "Denge Kuyruğu", ipucu: "Arkadaki yeşil nokta: koşarken denge sağlar ve sıcak tutar.", aciklama: "Tüylü uzun kuyruk, hızlı dönüşlerde denge sağlar. Tilki uyurken kuyruğunu burnunun üstüne sararak ısınır." },
      pence: { ad: "Hızlı Ayak ve Pençeler", ipucu: "Ayaktaki mavi nokta: hızlı ve sessiz yürümesini sağlar.", aciklama: "Güçlü bacakları ve yumuşak tabanlı patileri sayesinde ormanda sessizce ve hızla ilerler." }
    },
    deney: "canlilar",
    test: [
      { soru: "Bir besin zinciri her zaman hangi canlı grubuyla başlar?", secenekler: ["Etçiller", "Üreticiler (Yeşil bitkiler)", "Yırtıcı kuşlar"], dogru: 1 },
      { soru: "Tilkinin kalın kürkü ve büyük kulakları neye örnektir?", secenekler: ["Adaptasyon (Doğaya uyum)", "Kısa devre", "Mıknatıslanma"], dogru: 0 },
      { soru: "Güneş → Bitki → Tavşan → Tilki zincirinde tavşan ne tür canlıdır?", secenekler: ["Üretici", "Otçul tüketici", "Ayrıştırıcı"], dogru: 1 },
      { soru: "Ekosistemde bitkiler hızla azalırsa bu durumdan hangisi etkilenir?", secenekler: ["Yalnızca taşlar", "Besin zincirindeki tüm canlılar", "Hiçbir canlı"], dogru: 1 },
      { soru: "Tilkinin uzun ve tüylü kuyruğunun görevlerinden biri nedir?", secenekler: ["Denge sağlamak ve ısınmak", "Fotosentez yapmak", "Elektrik üretmek"], dogru: 0 },
      { soru: "Canlıların yaşamak için güneş ışığını doğrudan besine çeviren hangisidir?", secenekler: ["Tilki", "Tavşan", "Yeşil bitki"], dogru: 2 }
    ]
  },

  hareket: {
    sinif: "5. Sınıf Fen Bilimleri",
    kademe: "Ortaokul",
    unite: "Kuvvetin Ölçülmesi ve Sürtünme",
    baslik: "Destek, Hareket ve Kuvvet Labı",
    simge: "🏃",
    renk: "#059669",
    kitapSayfasi: "Sayfa 84",
    video: {
      youtube: "",
      mp4: "",
      ozet: "İskelet ve kaslarımız birlikte hareket etmemizi sağlar. İttiğimiz cisimlerin hızını ise uygulanan kuvvet ve zemin sürtünmesi belirler!"
    },
    model: "hareket",
    karakterGlb: "modeller/Soldier.glb",
    karakterBoy: 2.25,
    karakterYonY: Math.PI,
    oyunMesaji: "Kahramanımızın 4 hareket yapısını sırayla bul! Kafatasından başla, ipucundaki noktaya dokun.",
    parcalar: {
      kafatasi: { ad: "Kafatası", ipucu: "Baştaki kırmızı nokta: beyni koruyan sert kemik yapı.", aciklama: "Kafatası kemikleri beynimizi darbelere karşı korur ve oynamaz eklemlerle birbirine sıkıca bağlıdır." },
      omurga: { ad: "Omurga", ipucu: "Sırttaki mavi nokta: vücudu dik tutan ve omuriliği koruyan kemik sütun.", aciklama: "Üst üste dizilmiş omur kemiklerinden oluşur. Dik durmamızı sağlar ve yarı oynar eklemlerle eğilmemize izin verir." },
      eklem: { ad: "Eklem (Diz / Dirsek)", ipucu: "Bacaktaki sarı nokta: kemiklerin birleştiği hareket noktası.", aciklama: "Kemiklerin birleştiği yerdir. Diz ve dirsekteki oynar eklemler yürümemizi, eğilmemizi ve zıplamamızı sağlar." },
      kas: { ad: "İskelet Kası", ipucu: "Koldaki yeşil nokta: kasılıp gevşeyerek kemikleri hareket ettirir.", aciklama: "Kaslar kemiklere bağlıdır. Biri kasılırken karşıt kas gevşer; böylece kol ve bacaklarımız güçlü biçimde hareket eder." }
    },
    deney: "hareket",
    test: [
      { soru: "Aşağıdaki zeminlerden hangisinde sürtünme kuvveti en azdır?", secenekler: ["Buz pisti", "Kum", "Çakıl taşı"], dogru: 0 },
      { soru: "Kuvvetin büyüklüğü hangi araçla ölçülür?", secenekler: ["Termometre", "Dinamometre", "Kronometre"], dogru: 1 },
      { soru: "Bir cismin hareketine ters yönde etki ederek onu yavaşlatan kuvvet nedir?", secenekler: ["Sürtünme kuvveti", "Ses dalgası", "Işık gücü"], dogru: 0 },
      { soru: "Vücudumuzun dik durmasını sağlayan destek yapısı hangisidir?", secenekler: ["Omurga", "Saç", "Tırnak"], dogru: 0 },
      { soru: "Kol ve bacaklarımızda rahat hareket etmemizi sağlayan eklem türü hangisidir?", secenekler: ["Oynamaz eklem", "Oynar eklem", "Kilit eklem"], dogru: 1 },
      { soru: "Kuvvet birimi aşağıdakilerden hangisidir?", secenekler: ["Newton (N)", "Litre (L)", "Derece (°C)"], dogru: 0 }
    ]
  },

  okuloncesi: {
    sinif: "Okul Öncesi (4–6 Yaş)",
    kademe: "Okul Öncesi",
    unite: "Renkler, Hayvanlar ve Sayılar",
    baslik: "AR Balon Avı: Renkler & Sayılar",
    simge: "🎈",
    renk: "#ec4899",
    kitapSayfasi: "Oyun 1",
    oyunOncelikli: true,
    video: {
      youtube: "",
      mp4: "",
      ozet: "Kameranızı açın, çocuğunuz elini uzatıp havadaki renkli balonları, sevimli hayvanları ve altın yıldızları yakalasın! Sihirli ayna gibi çalışan 4–6 yaş oyunu hem el hareketiyle hem ekrana dokunarak oynanır."
    },
    model: "okuloncesi",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.2,
    karakterYonY: 0,
    oyunMesaji: "Robo-Dost'un renkli balonlarını sırayla yakalayalım! Kırmızıdan başla.",
    parcalar: {
      kirmizi: { ad: "Kırmızı Balon", ipucu: "Çilek ve elma gibi kıpkırmızı balon!", aciklama: "Bu kırmızı renk! Elma, çilek ve uğur böceği de kırmızıdır." },
      mavi: { ad: "Mavi Balon", ipucu: "Gökyüzü ve deniz gibi masmavi balon!", aciklama: "Bu mavi renk! Gökyüzü ve denizler mavidir." },
      sari: { ad: "Sarı Balon", ipucu: "Güneş ve muz gibi sapsarı balon!", aciklama: "Bu sarı renk! Güneş ve limon sarıdır." },
      yesil: { ad: "Yeşil Balon", ipucu: "Yaprak ve çimen gibi yemyeşil balon!", aciklama: "Bu yeşil renk! Ağaç yaprakları ve kurbağalar yeşildir." }
    },
    deney: "okuloncesi",
    test: [
      { soru: "🍎 Kırmızı olan meyve hangisidir?", secenekler: ["🍎 Elma", "🍌 Muz", "🫐 Yaban mersini"], dogru: 0 },
      { soru: "🐱 'Miyav miyav' diye ses çıkaran hayvan hangisidir?", secenekler: ["🐶 Köpek", "🐱 Kedi", "🐸 Kurbağa"], dogru: 1 },
      { soru: "Burada kaç tane yıldız var: ⭐ ⭐ ⭐ ?", secenekler: ["1", "2", "3"], dogru: 2 },
      { soru: "☀️ Gökyüzünde parlayan Güneş hangi renktedir?", secenekler: ["🟡 Sarı", "🔵 Mavi", "⚫ Siyah"], dogru: 0 },
      { soru: "🐸 Hangi hayvan yeşil renktedir ve zıplar?", secenekler: ["🦊 Tilki", "🐸 Kurbağa", "🐼 Panda"], dogru: 1 },
      { soru: "🏀 Basketbol topu hangi şekle benzer?", secenekler: ["🔺 Üçgen", "⬜ Kare", "⚪ Daire"], dogru: 2 }
    ]
  },

  safari: {
    sinif: "3. Sınıf Fen Bilimleri",
    kademe: "İlkokul",
    unite: "Canlılar Dünyasına Yolculuk",
    baslik: "AR Doğa Safari: Hayvanlar & Yaşam Alanları",
    simge: "🦜",
    renk: "#16a34a",
    kitapSayfasi: "Oyun 2",
    oyunOncelikli: true,
    oyunDugme: "🦜 AR Doğa Safari Oyununu Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Gerçek 3B animasyonlu Papağan, At, Flamingo ve Tilki odanda uçuyor ve koşuyor! Elini uzatıp her hayvanı doğru yaşam alanına ve yiyeceğine götür, finalde 4 hayvanı birden odanda izle!"
    },
    model: "safari",
    karakterGlb: "modeller/Horse.glb",
    karakterBoy: 2.05,
    karakterYonY: 0.55,
    oyunMesaji: "Dört nala koşan atın 4 bölümünü bul! Başından başla, ipucundaki noktaya dokun.",
    parcalar: {
      bas: { ad: "Keskin Göz ve Kulaklar", ipucu: "Atın başındaki sarı nokta: çevreyi geniş açıyla görür.", aciklama: "Atların gözleri başının yanlarındadır; böylece arkadan gelen tehlikeleri bile çok rahat fark edebilirler." },
      yele: { ad: "Yele ve Boyun", ipucu: "Boyun kısmındaki yeşil nokta: rüzgârda dalgalanan kıllar.", aciklama: "Atın yelesi boynunu soğuktan, güneşten ve sineklerden korur." },
      bacak: { ad: "Güçlü Bacaklar ve Toynak", ipucu: "Bacaktaki mavi nokta: hızla koşmasını sağlar.", aciklama: "Uzun ve güçlü bacakları ile sert toynakları sayesinde atlar çayırda çok hızlı ve uzun süre koşabilir." },
      kuyruk: { ad: "Denge Kuyruğu", ipucu: "Arkadaki pembe nokta: sinekleri kovar ve denge sağlar.", aciklama: "At kuyruğu hem sinekleri uzak tutar hem de hızlı dönüşlerde dengeye yardım eder." }
    },
    deney: "safari",
    test: [
      { soru: "🦜 Papağan hangi yaşam alanında yaşar ve meyve yer?", secenekler: ["🌴 Tropik Orman", "🧊 Kutup Buzulları", "🌋 Yanardağ"], dogru: 0 },
      { soru: "🐎 At nasıl beslenen bir canlıdır?", secenekler: ["Etçil", "Otçul", "Böcekçil"], dogru: 1 },
      { soru: "🦩 Uzun bacaklı flamingo genellikle nerede yaşar?", secenekler: ["Çöl ortasında", "Göl ve sulak alanlarda", "Buzul tepesinde"], dogru: 1 },
      { soru: "🦊 Tilki hangi özellik sayesinde soğuk kış gecelerinde ısınır?", secenekler: ["Yüzgeçleri sayesinde", "Kalın kürkü ve tüylü kuyruğuyla", "Kanatlarıyla"], dogru: 1 },
      { soru: "Hangi hayvan kanatlarını çırparak gökyüzünde uçar?", secenekler: ["At", "Tilki", "Papağan"], dogru: 2 },
      { soru: "Doğadaki tüm canlıların yaşamlarını sürdürdüğü doğal ortama ne denir?", secenekler: ["Yaşam alanı (Habitat)", "Kısa devre", "Mıknatıs"], dogru: 0 }
    ]
  },

  penalti: {
    sinif: "4. Sınıf Fen Bilimleri",
    kademe: "İlkokul",
    unite: "Kuvvet, Hız ve Yön",
    baslik: "AR Ayakla Penaltı: Kaleci Robo-Dost",
    simge: "⚽",
    renk: "#10b981",
    kitapSayfasi: "Oyun 3",
    oyunOncelikli: true,
    oyunDugme: "⚽ Ayakla Penaltı Oyununu Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Kamerayı aç, geri çekil ve ayağını ekrandaki 3B topa savur! Kaleci Robo-Dost şutunu yakalamaya çalışacak. Kamera olmadan parmağınla kaydırarak da şut çekebilirsin!"
    },
    model: "penalti",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.2,
    karakterYonY: 0,
    oyunMesaji: "Penaltı sahasındaki 4 noktayı sırayla bul! Kaleciden başla.",
    parcalar: {
      kaleci: { ad: "Kaleci Robo-Dost", ipucu: "Ortadaki mavi nokta: şutunu kurtarmaya çalışan karakter.", aciklama: "Kaleci, topun geldiği yönü tahmin ederek sağa veya sola atlayıp kuvvet uygulayarak topu durdurmaya çalışır." },
      kale: { ad: "Kale Direkleri ve File", ipucu: "Üstteki beyaz nokta: topun geçmeye çalıştığı hedef.", aciklama: "Top direklere çarparsa yön değiştirir (yansıma). File ise hızlı gelen topun kinetik enerjisini emerek yavaşlatır." },
      top: { ad: "Penaltı Topu", ipucu: "Alttaki sarı nokta: ayağınla kuvvet uyguladığın küre.", aciklama: "Ayağınla uyguladığın itme kuvveti duran topu hızlandırır. Ne kadar hızlı vurursan top o kadar uzağa gider." },
      vurus: { ad: "Vuruş Açısı ve Yönü", ipucu: "Sağdaki yeşil nokta: topun hangi köşeye gideceğini belirler.", aciklama: "Kuvvetin yönü topun gideceği köşeyi belirler. Sağ köşeye ya da sol köşeye nişan alarak kaleciyi şaşırtabilirsin!" }
    },
    deney: "penalti",
    test: [
      { soru: "Duran bir futbol topuna ayağımızla vurduğumuzda ne uygulamış oluruz?", secenekler: ["İtme kuvveti", "Çekme kuvveti", "Isı enerjisi"], dogru: 0 },
      { soru: "Topa daha güçlü vurursak topun hızı nasıl değişir?", secenekler: ["Azalır", "Artar", "Hiç değişmez"], dogru: 1 },
      { soru: "Kale direğine çarpan topun geri sekmesi hangi etkiye örnektir?", secenekler: ["Yön değiştirme", "Hâl değişimi", "Kısa devre"], dogru: 0 },
      { soru: "Kaleci topu yakaladığında hangi kuvvet etkisi gerçekleşir?", secenekler: ["Hızlandırma", "Durdurma", "Döndürme"], dogru: 1 },
      { soru: "Kale filesi hızlı gelen topu nasıl durdurur?", secenekler: ["Sürtünme ve esneme ile yavaşlatır", "Topu daha da hızlandırır", "Topu eritir"], dogru: 0 },
      { soru: "Kuvvetin büyüklüğü ve yönü değiştirilirse top ne yapar?", secenekler: ["Her zaman aynı yere gider", "Farklı hız ve yönde hareket eder", "Havada donar"], dogru: 1 }
    ]
  },

  basketbol: {
    sinif: "4. Sınıf Fen Bilimleri",
    kademe: "İlkokul",
    unite: "Yer Çekimi, Kuvvet ve Yörünge",
    baslik: "AR Basketbol: Potaya Şut",
    simge: "🏀",
    renk: "#f97316",
    kitapSayfasi: "Oyun 4",
    oyunOncelikli: true,
    oyunDugme: "🏀 AR Basketbol Oyununu Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Salonun ortasına 3B potayı koy, topu elinle tut ve yay çizdirerek potaya fırlat! Robo-Dost her baskette seninle dans ederek kutlayacak."
    },
    model: "basketbol",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.15,
    karakterYonY: 0,
    oyunMesaji: "Basketbol sahasındaki 4 noktayı bul! Pota tahtasından başla.",
    parcalar: {
      pota: { ad: "Pota Tahtası (Panya)", ipucu: "Üstteki beyaz nokta: topun çarpıp çembere yöneldiği yüzey.", aciklama: "Panya, yüksekten gelen topu yansıtarak çemberin içine doğru yönlendirir." },
      cember: { ad: "Çember ve File", ipucu: "Soldaki turuncu nokta: topun içinden geçtiği hedef halka.", aciklama: "Top çemberden geçtiğinde file sürtünme ve esneme ile topun hızını yavaşlatır." },
      top: { ad: "Basketbol Topu", ipucu: "Alttaki sarı nokta: esnek olduğu için yere çarpınca zıplayan top.", aciklama: "İçindeki sıkıştırılmış hava sayesinde top yere çarptığında enerjiyi koruyarak yukarı zıplar." },
      atis: { ad: "Parabolik Atış Yayı", ipucu: "Sağdaki mavi nokta: yer çekimi etkisiyle oluşan eğri yol.", aciklama: "Yukarı doğru fırlatılan top, yer çekimi yüzünden önce yavaşlar sonra aşağı inerek eğri (yay) çizer." }
    },
    deney: "basketbol",
    test: [
      { soru: "Yukarı fırlatılan basketbol topunun tekrar yere düşmesine hangi kuvvet sebep olur?", secenekler: ["Yer çekimi kuvveti", "Manyetik kuvvet", "Işık kuvveti"], dogru: 0 },
      { soru: "Basketbol topu havada ilerlerken nasıl bir yol (yörünge) izler?", secenekler: ["Dümdüz yukarı sonsuza gider", "Eğri bir yay (parabol) çizer", "Zikzak çizer"], dogru: 1 },
      { soru: "Top yere çarptığında tekrar yukarı zıplamasını sağlayan özellik nedir?", secenekler: ["Esneklik ve içindeki hava basıncı", "Rengi", "Ağırlığı olmaması"], dogru: 0 },
      { soru: "Topun panya tahtasına çarpıp çembere yönelmesi hangi harekete örnektir?", secenekler: ["Yön değiştirme", "Durdurma", "Erime"], dogru: 0 },
      { soru: "Basket olduktan sonra file topu nasıl etkiler?", secenekler: ["Daha da hızlandırır", "Sürtünme ile yavaşlatır", "Yukarı fırlatır"], dogru: 1 },
      { soru: "Daha uzaktan basket atmak için topa nasıl vurmalıyız?", secenekler: ["Daha büyük itme kuvvetiyle", "Daha küçük kuvvetle", "Hiç dokunmadan"], dogru: 0 }
    ]
  },

  ingilizce: {
    sinif: "3. Sınıf İngilizce",
    kademe: "İlkokul",
    unite: "Animals & Action Verbs (AR TPR)",
    baslik: "Canlı AR İngilizce: Dinle, Dokun & Yap!",
    simge: "🇬🇧",
    renk: "#2563eb",
    kitapSayfasi: "Oyun 5",
    oyunOncelikli: true,
    oyunDugme: "🇬🇧 Canlı AR İngilizce Oyununu Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "İngilizce kelimeleri gerçek 3B animasyonlu hayvanlarla ve sesli telaffuzla öğren! Kelimeyi dinle, doğru 3B kartı elinle seç; Wave ve Thumbs Up komutlarını kamerada uygula!"
    },
    model: "ingilizce",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.15,
    karakterYonY: 0,
    oyunMesaji: "4 İngilizce kelime noktasını keşfet! Parrot'tan başla.",
    parcalar: {
      parrot: { ad: "Parrot (Papağan)", ipucu: "Yeşil nokta: uçan renkli kuş (Parrot).", aciklama: "Parrot = Papağan. 'The parrot can fly!' (Papağan uçabilir!)" },
      fox: { ad: "Fox (Tilki)", ipucu: "Turuncu nokta: ormanda yaşayan tilki (Fox).", aciklama: "Fox = Tilki. 'The fox lives in the forest!' (Tilki ormanda yaşar!)" },
      horse: { ad: "Horse (At)", ipucu: "Mavi nokta: hızlı koşan at (Horse).", aciklama: "Horse = At. 'The horse can run fast!' (At hızlı koşabilir!)" },
      robot: { ad: "Robot (Robot)", ipucu: "Mor nokta: el sallayan dostumuz (Robot).", aciklama: "Robot = Robot. 'Wave your hand!' (Elini salla!)" }
    },
    deney: "ingilizce",
    test: [
      { soru: "'Parrot' kelimesinin Türkçe anlamı nedir?", secenekler: ["Papağan", "Kedi", "Balık"], dogru: 0 },
      { soru: "'Tilki' İngilizcede nasıl söylenir?", secenekler: ["Horse", "Fox", "Bird"], dogru: 1 },
      { soru: "'Wave your hand!' komutu ne demektir?", secenekler: ["Otur", "Elini salla", "Uyu"], dogru: 1 },
      { soru: "'Horse' hangi hayvandır?", secenekler: ["At", "Kurbağa", "Köpek"], dogru: 0 },
      { soru: "'Thumbs up!' ne zaman söylenir?", secenekler: ["Başparmak yukarı / Harika!", "Hoşça kal", "Sessiz ol"], dogru: 0 },
      { soru: "'The parrot can fly.' cümlesi ne anlatır?", secenekler: ["Papağan yüzebilir", "Papağan uçabilir", "Papağan uyuyor"], dogru: 1 }
    ]
  },

  matematik: {
    sinif: "2. Sınıf Matematik",
    kademe: "İlkokul",
    unite: "Sayılar, Toplama ve Eşit Paylaştırma",
    baslik: "AR Kovalara Taş Toplama Labı",
    simge: "🔢",
    renk: "#7c3aed",
    kitapSayfasi: "Oyun 6",
    oyunOncelikli: true,
    oyunDugme: "🔢 AR Kovalara Taş Toplamayı Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "3B renkli taşları elinle tutup kovalara at! Sayma, toplama (3+2), eşit paylaştırma (6÷2) ve eksik sayı bulma (4+?=7) görevlerini oynayarak öğren."
    },
    model: "matematik",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.1,
    karakterYonY: 0,
    oyunMesaji: "Matematiğin 4 temel sembolünü sırayla keşfet! Birlikten başla.",
    parcalar: {
      birlik: { ad: "Sayma ve Birlik", ipucu: "Mavi nokta: taşları tek tek sayma.", aciklama: "Her taş 1 birliği gösterir. Kovalara koydukça 1, 2, 3, 4 diye sayarız." },
      toplama: { ad: "Toplama (+)", ipucu: "Yeşil nokta: iki grubu bir araya getirme.", aciklama: "Kovadaki 3 taşın yanına 2 taş daha eklersek toplam 3 + 2 = 5 taş olur." },
      esitlik: { ad: "Eşit Paylaştırma", ipucu: "Sarı nokta: iki kovaya eşit sayıda taş koyma.", aciklama: "6 taşı 2 kovaya eşit dağıtırsak her kovada 3'er taş bulunur." },
      kova: { ad: "Hedef Kova", ipucu: "Turuncu nokta: taşları topladığımız 3B kap.", aciklama: "Taşları elinle tutup kovanın içine bıraktığında sayaç otomatik artar!" }
    },
    deney: "matematik",
    test: [
      { soru: "Mavi kovada 3 taş var. 2 taş daha atarsak kaç taş olur?", secenekler: ["4", "5", "6"], dogru: 1 },
      { soru: "6 taşı 2 kovaya eşit paylaştırırsak her kovada kaç taş olur?", secenekler: ["2", "3", "4"], dogru: 1 },
      { soru: "Kovada 4 taş var. 7 taş olması için kaç taş daha eklemeliyiz?", secenekler: ["2", "3", "5"], dogru: 1 },
      { soru: "Aşağıdakilerden hangisi toplama işlemidir?", secenekler: ["3 + 4 = 7", "7 - 3 = 4", "6 ÷ 2 = 3"], dogru: 0 },
      { soru: "5 + 0 işleminin sonucu kaçtır?", secenekler: ["0", "5", "6"], dogru: 1 },
      { soru: "İki kovada da 4'er taş varsa toplam kaç taş vardır?", secenekler: ["6", "8", "10"], dogru: 1 }
    ]
  },

  fen_bitki: {
    sinif: "4. Sınıf Fen Bilimleri",
    kademe: "İlkokul",
    unite: "Bitki Büyümesi ve Fotosentez",
    baslik: "AR Canlı Bitki & Fotosentez Labı",
    simge: "🔬",
    renk: "#059669",
    kitapSayfasi: "Oyun 7",
    oyunOncelikli: true,
    oyunDugme: "🔬 AR Bitki & Fotosentez Labını Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Tohumdan dev çiçeğe 3B canlı bitkiyi odanda büyüt! Güneş ışığı, su ve CO₂ vererek fotosentezi başlat ve yükselen 3B oksijen (O₂) kabarcıklarını izle!"
    },
    model: "fen_bitki",
    oyunMesaji: "Bitkiyi alttan üste doğru kur! Köklerden başla.",
    parcalar: {
      kok: { ad: "Kökler", ipucu: "Toprak altındaki kahverengi bölüm: su ve mineral emer.", aciklama: "Kökler bitkiyi toprağa bağlar ve topraktan su ile mineralleri emer." },
      govde: { ad: "Gövde", ipucu: "Yeşil dik çubuk: suyu yapraklara ve çiçeğe taşır.", aciklama: "Gövde bitkiyi dik tutar ve köklerin aldığı suyu yapraklara taşır." },
      yaprak: { ad: "Yapraklar (Fotosentez)", ipucu: "İki yana açılan yeşil yapraklar: besin ve O₂ üretir.", aciklama: "Yapraklar güneş ışığı, su ve karbondioksit (CO₂) kullanarak besin ve oksijen (O₂) üretir." },
      cicek: { ad: "Çiçek", ipucu: "Üstteki sarı taç yapraklı kısım: tohum oluşturur.", aciklama: "Bitkinin üreme organıdır; tozlaşmadan sonra yeni bitkiler için tohum oluşturur." }
    },
    deney: "fenbitki",
    test: [
      { soru: "Bitkilerin güneş ışığıyla kendi besinini üretmesine ne denir?", secenekler: ["Fotosentez", "Mıknatıslanma", "Sürtünme"], dogru: 0 },
      { soru: "Fotosentez sırasında bitkiler havaya hangi gazı verir?", secenekler: ["Karbondioksit (CO₂)", "Oksijen (O₂)", "Duman"], dogru: 1 },
      { soru: "Bitkinin topraktan su emen bölümü hangisidir?", secenekler: ["Çiçek", "Yaprak", "Kök"], dogru: 2 },
      { soru: "Fotosentez için aşağıdakilerden hangisi mutlaka gereklidir?", secenekler: ["Güneş ışığı", "Karanlık oda", "Plastik kap"], dogru: 0 },
      { soru: "Suyu köklerden yapraklara taşıyan kısım hangisidir?", secenekler: ["Gövde", "Taş", "Hava"], dogru: 0 },
      { soru: "Bir tohumun çimlenmesi için ilk olarak neye ihtiyaç vardır?", secenekler: ["Su ve uygun sıcaklık", "Yalnızca yüksek ses", "Buz"], dogru: 0 }
    ]
  },

  beden_spor: {
    sinif: "Beden Eğitimi (Tüm Sınıflar)",
    kademe: "Tüm Kademeler",
    unite: "Aktif Yaşam ve Hareket Eğitimi",
    baslik: "AR Spor Koçu: Robo-Dost ile Spor!",
    simge: "🤸",
    renk: "#e11d48",
    kitapSayfasi: "Oyun 8",
    oyunOncelikli: true,
    oyunDugme: "🤸 Robo-Dost ile Sporu Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Salonun ortasında AR Koç Robo-Dost seninle birlikte spor yapıyor! Kamerayı aç; kol kaldırma, squat (çömel-kalk), zıplama ve yerinde koşu hareketlerini yap, yapay zekâ tekrarlarını canlı saysın!"
    },
    model: "beden_spor",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.25,
    karakterYonY: 0,
    oyunMesaji: "Sporun 4 önemli aşamasını keşfet! Isınmadan başla.",
    parcalar: {
      isinma: { ad: "Isınma", ipucu: "Turuncu nokta: spordan önce kasları hazırlama.", aciklama: "Spordan önce 5 dakika ısınmak kalbimizi ve kaslarımızı hazırlar, sakatlanmayı önler." },
      denge: { ad: "Denge ve Koordinasyon", ipucu: "Mavi nokta: vücudu kontrollü hareket ettirme.", aciklama: "Zıplama ve squat hareketleri vücut dengemizi ve koordinasyonumuzu güçlendirir." },
      kas_gucu: { ad: "Kas Gücü ve Dayanıklılık", ipucu: "Yeşil nokta: kol ve bacak kaslarını geliştirme.", aciklama: "Düzenli egzersiz kol, bacak ve karın kaslarımızı güçlendirip enerjimizi artırır." },
      nefes: { ad: "Nefes ve Soğuma", ipucu: "Mor nokta: spordan sonra sakinleşip su içme.", aciklama: "Egzersiz sonunda derin nefes almak ve su içmek vücudun hızla toparlanmasını sağlar." }
    },
    deney: "bedenspor",
    test: [
      { soru: "Spora başlamadan önce neden ısınma hareketleri yapmalıyız?", secenekler: ["Sakatlanmaları önlemek ve kasları hazırlamak için", "Daha çok yorulmak için", "Hemen uyumak için"], dogru: 0 },
      { soru: "Egzersiz sırasında kalbimizin atış hızı nasıl değişir?", secenekler: ["Durur", "Hızlanır", "Hiç değişmez"], dogru: 1 },
      { soru: "Spor yaptıktan sonra vücudumuzun kaybettiği suyu nasıl geri alırız?", secenekler: ["Su içerek", "Şeker yiyerek", "Bekleyerek"], dogru: 0 },
      { soru: "Çömel-kalk (squat) hareketi en çok hangi kasları çalıştırır?", secenekler: ["Göz kasları", "Bacak ve kalça kasları", "Kulak kasları"], dogru: 1 },
      { soru: "Egzersiz sonunda nefesimizi düzenlemek için ne yapılır?", secenekler: ["Soğuma ve derin nefes alma", "Hızlı depar atma", "Nefes tutma"], dogru: 0 },
      { soru: "Düzenli spor yapmanın faydalarından biri hangisidir?", secenekler: ["Daha sağlıklı ve enerjik olmamızı sağlar", "Kemiklerimizi zayıflatır", "Uykumuzu bozar"], dogru: 0 }
    ]
  },

  ilkokul_su: {
    sinif: "3. Sınıf Fen Bilimleri",
    kademe: "İlkokul",
    unite: "Doğadaki Su Döngüsü",
    baslik: "Su Döngüsü: Buharlaşma ve Yağış",
    simge: "🌧️",
    renk: "#0284c7",
    kitapSayfasi: "Sayfa 72",
    oyunOncelikli: true,
    oyunDugme: "🌧️ AR Su Döngüsü Simülatörünü Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Güneş ışığıyla denizlerden yükselen su buharı gökyüzünde soğuyarak bulutları oluşturur ve yağmur ya da kar olarak yeryüzüne geri döner!"
    },
    model: "su_dongusu",
    oyunMesaji: "Su döngüsünü sırayla kur! Denizden başla.",
    parcalar: {
      deniz: { ad: "Deniz ve Göller", ipucu: "Alttaki mavi kütle: suyun toplandığı yer.", aciklama: "Yeryüzündeki suların büyük kısmı deniz ve okyanuslarda bulunur. Su döngüsü buradan başlar." },
      gunes_su: { ad: "Güneş Isısı", ipucu: "Soldaki sarı küre: suyu ısıtarak buharlaştırır.", aciklama: "Güneş ışığı suyu ısıtır. Isınan su sıvı hâlden gaz hâline geçerek yükselir (buharlaşma)." },
      bulut: { ad: "Bulut (Yoğuşma)", ipucu: "Üstteki beyaz kütle: yükselen buharın soğuyup biriktiği yer.", aciklama: "Yükselen su buharı soğuk hava ile karşılaşınca küçük su damlacıklarına dönüşür (yoğuşma)." },
      yagmur: { ad: "Yağmur ve Kar (Yağış)", ipucu: "Bulutun altındaki mavi damlalar: suyun yeryüzüne dönüşü.", aciklama: "Buluttaki damlacıklar ağırlaşınca yağmur olarak, hava çok soğuksa kar olarak yeryüzüne iner." }
    },
    deney: "sudongusu",
    test: [
      { soru: "Suyun Güneş ısısıyla sıvıdan gaza geçmesine ne denir?", secenekler: ["Buharlaşma", "Donma", "Erime"], dogru: 0 },
      { soru: "Yükselen su buharının soğuyup bulut oluşturmasına ne ad verilir?", secenekler: ["Yoğuşma", "Buharlaşma", "Çözünme"], dogru: 0 },
      { soru: "Hava sıcaklığı 0°C'nin altına düştüğünde bulutlardan ne yağar?", secenekler: ["Sıcak buhar", "Kar", "Kum"], dogru: 1 },
      { soru: "Su döngüsüne enerji veren temel kaynak hangisidir?", secenekler: ["Güneş", "Ay", "Taşlar"], dogru: 0 },
      { soru: "Yağmur damlaları yeryüzüne hangi kuvvetle düşer?", secenekler: ["Yer çekimi", "Manyetizma", "Işık"], dogru: 0 },
      { soru: "Su döngüsü neden hiç durmaz?", secenekler: ["Su sürekli hâl değiştirip yer değiştirdiği için", "Denizler donduğu için", "Güneş battığı için"], dogru: 0 }
    ]
  },

  ortaokul_dna: {
    sinif: "8. Sınıf Fen Bilimleri (LGS)",
    kademe: "Ortaokul",
    unite: "DNA ve Genetik Kod",
    baslik: "DNA Çift Sarmal & Eşleme Labı",
    simge: "🧬",
    renk: "#0d9488",
    kitapSayfasi: "Sayfa 38",
    oyunOncelikli: true,
    oyunDugme: "🧬 3B AR DNA Eşleme Labını Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "LGS'nin temel konusu DNA'yı 3B çift sarmalda parçala! A↔T ve G↔C nükleotit eşleştirme kurallarıyla canlı eşleme ve mutasyon onarımı yap."
    },
    model: "dna_sarmal",
    oyunMesaji: "DNA çift sarmalını kur! Fosfat omurgasından başla.",
    parcalar: {
      fosfat: { ad: "Fosfat Grubu (P)", ipucu: "Dış sarmaldaki turuncu küreler: DNA omurgasının dış kısmı.", aciklama: "Nükleotitin yapısındaki fosfat grubu deoksiriboz şekerle birlikte DNA'nın dış omurgasını oluşturur." },
      seker: { ad: "Deoksiriboz Şekeri (D)", ipucu: "Mavi kristaller: 5 karbonlu şeker molekülü.", aciklama: "DNA adını yapısındaki 5 karbonlu deoksiriboz şekerinden alır." },
      at_cifti: { ad: "A = T Baz Çifti", ipucu: "Yeşil-kırmızı basamaklar: ikili hidrojen bağıyla bağlanır.", aciklama: "Adenin (A) daima Timin (T) ile eşleşir ve aralarında 2 zayıf hidrojen bağı bulunur." },
      gc_cifti: { ad: "G ≡ C Baz Çifti", ipucu: "Sarı-mor basamaklar: üçlü hidrojen bağıyla bağlanır.", aciklama: "Guanin (G) daima Sitozin (C) ile eşleşir ve aralarında 3 zayıf hidrojen bağı bulunur." }
    },
    deney: "dna",
    test: [
      { soru: "DNA molekülünde Adenin (A) bazının karşısına hangisi gelir?", secenekler: ["Guanin (G)", "Timin (T)", "Sitozin (C)"], dogru: 1 },
      { soru: "DNA'nın temel yapı birimine ne ad verilir?", secenekler: ["Nükleotit", "Hücre duvarı", "Vitamin"], dogru: 0 },
      { soru: "Bir nükleotitin yapısında aşağıdakilerden hangisi bulunmaz?", secenekler: ["Fosfat", "Deoksiriboz şekeri", "Glikoz"], dogru: 2 },
      { soru: "Guanin (G) ve Sitozin (C) arasında kaç hidrojen bağı vardır?", secenekler: ["1", "2", "3"], dogru: 2 },
      { soru: "DNA'nın tek zincirindeki bir hata karşı zincir yardımıyla onarılabilir mi?", secenekler: ["Evet, baz eşleşme kuralıyla onarılır", "Hayır, asla onarılmaz", "Yalnızca karanlıkta"], dogru: 0 },
      { soru: "Kalıtsal birimlerin küçükten büyüğe doğru sıralaması hangisidir?", secenekler: ["Kromozom < DNA < Gen < Nükleotit", "Nükleotit < Gen < DNA < Kromozom", "DNA < Nükleotit < Kromozom < Gen"], dogru: 1 }
    ]
  },

  lise_atom: {
    sinif: "9. Sınıf Kimya (TYT)",
    kademe: "Lise",
    unite: "Atom ve Periyodik Sistem",
    baslik: "Bohr Atom Modeli & Foton Labı",
    simge: "⚛️",
    renk: "#4f46e5",
    kitapSayfasi: "Sayfa 54",
    oyunOncelikli: true,
    oyunDugme: "⚛️ 3B AR Bohr Atom Labını Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "TYT Kimya'nın kalbi: çekirdeğe proton ve nötron ekle, K/L/M enerji katmanlarına elektron yerleştir, atomu iyonlaştır ve foton göndererek uyarılma/ışıma olayını 3B gözlemle!"
    },
    model: "atom_bohr",
    oyunMesaji: "Bohr atom modelini oluştur! Merkezdeki protonlardan başla.",
    parcalar: {
      proton: { ad: "Proton (p⁺)", ipucu: "Kırmızı küreler: atom numarasını (Z) ve element kimliğini belirler.", aciklama: "Pozitif (+) yüklü taneciktir. Çekirdekte bulunur ve bir atomun hangi element olduğunu belirler." },
      notron: { ad: "Nötron (n⁰)", ipucu: "Gri küreler: yüksüz çekirdek taneciği.", aciklama: "Yüksüzdür (0). Protonlarla birlikte çekirdek kütlesini (kütle numarası A = p + n) oluşturur." },
      katman: { ad: "Enerji Katmanları (K, L, M)", ipucu: "Mavi halkalar: elektronların bulunduğu belirli enerji düzeyleri.", aciklama: "Bohr modelinde elektronlar çekirdek çevresinde 2, 8, 8... kapasiteli enerji katmanlarında bulunur." },
      elektron: { ad: "Elektron (e⁻)", ipucu: "Parlak turkuaz tanecikler: negatif (-) yüklü çok hafif parçacıklar.", aciklama: "Foton soğurarak üst katmana çıkar (uyarılma), geri dönerken foton (ışık) yayar (emisyon)." }
    },
    deney: "atom",
    test: [
      { soru: "Bir atomun element kimliğini (atom numarasını) hangi tanecik belirler?", secenekler: ["Proton sayısı (p⁺)", "Nötron sayısı (n⁰)", "Sadece elektron sayısı"], dogru: 0 },
      { soru: "Karbon-12 (¹²₆C) atomunun çekirdeğinde kaç nötron vardır?", secenekler: ["4", "6", "12"], dogru: 1 },
      { soru: "Bohr atom modeline göre ilk (K) katmanı en fazla kaç elektron alabilir?", secenekler: ["2", "6", "8"], dogru: 0 },
      { soru: "Bir atom dışarıdan enerji (foton) alıp elektronunu üst katmana çıkarırsa ne olur?", secenekler: ["Uyarılmış hâle geçer", "Yok olur", "Protonu artar"], dogru: 0 },
      { soru: "3 protonu ve 2 elektronu olan Lityum taneciğinin yükü nedir?", secenekler: ["-1", "0", "+1 (Katyon)"], dogru: 2 },
      { soru: "Elektron üst enerji düzeyinden temel hâle dönerken ne yayar?", secenekler: ["Foton (Işık)", "Proton", "Nötron"], dogru: 0 }
    ]
  },

  biyoloji_kalp: {
    sinif: "11. Sınıf Biyoloji (AYT)",
    kademe: "Lise",
    unite: "Dolaşım Sistemi ve Kalp",
    baslik: "3B Atan İnsan Kalbi & Kan Dolaşımı",
    simge: "🫀",
    renk: "#e11d48",
    kitapSayfasi: "Sayfa 104",
    oyunOncelikli: true,
    oyunDugme: "🫀 3B Atan Kalp AR Labını Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "İnsan kalbinin gerçek zamanlı güm-güm atışını 60, 110 ve 155 BPM hızlarda incele! Oksijence fakir (mavi) ve zengin (kırmızı) kan hücrelerinin dolaşımını AR'da canlı izle."
    },
    model: "kalp_3b",
    oyunMesaji: "Kalbin 4 ana bölümünü sırayla birleştir! Sağ kulakçıktan başla.",
    parcalar: {
      sag_kulakcik: { ad: "Sağ Kulakçık", ipucu: "Soldaki mavi odacık: kirli kanı vücuttan toplar.", aciklama: "Vücuttan gelen oksijence fakir (CO₂ bakımından zengin) kanı ana toplardamarlarla alır." },
      sol_kulakcik: { ad: "Sol Kulakçık", ipucu: "Sağdaki kırmızı odacık: akciğerden temiz kan alır.", aciklama: "Akciğer toplardamarlarıyla gelen oksijence zengin kanı toplar ve sol karıncığa gönderir." },
      karincik: { ad: "Karıncıklar (Alt Odacıklar)", ipucu: "Alttaki güçlü kaslı yapı: kanı pompalar.", aciklama: "Sağ karıncık kanı akciğerlere, kalın duvarlı sol karıncık ise tüm vücuda pompalar." },
      aort: { ad: "Aort Atardamarı", ipucu: "Üstteki büyük kırmızı yay: temiz kanı vücuda dağıtır.", aciklama: "İnsan vücudundaki en büyük atardamardır; oksijence zengin kanı organlara ulaştırır." }
    },
    deney: "kalp",
    test: [
      { soru: "Oksijence zengin kanı tüm vücuda pompalayan ana atardamar hangisidir?", secenekler: ["Aort", "Kapı toplardamarı", "Soluk borusu"], dogru: 0 },
      { soru: "Kalbin hangi tarafında oksijence fakir kan bulunur?", secenekler: ["Sağ tarafında", "Sol tarafında", "Aort içinde"], dogru: 0 },
      { soru: "Egzersiz yaparken kalp atım hızı (BPM) nasıl değişir?", secenekler: ["Azalır", "Artar", "Durur"], dogru: 1 },
      { soru: "Sol karıncık duvarı neden sağ karıncıktan daha kalındır?", secenekler: ["Kanı tüm vücuda pompalamak için", "Kanı yalnızca başa göndermek için", "Rengi daha koyu olduğu için"], dogru: 0 },
      { soru: "İnsan kalbi kaç odacıktan oluşur?", secenekler: ["2", "3", "4"], dogru: 2 },
      { soru: "Yetişkin bir insanın dinlenme hâlindeki normal nabzı yaklaşık kaçtır?", secenekler: ["20–30 BPM", "60–80 BPM", "180–200 BPM"], dogru: 1 }
    ]
  },

  muzik_piyano: {
    sinif: "Müzik & Ritim (İlkokul)",
    kademe: "İlkokul",
    unite: "Notalar, Ses Yüksekliği ve Melodi",
    baslik: "Havada El Hareketli AR Piyano",
    simge: "🎵",
    renk: "#9333ea",
    kitapSayfasi: "Oyun 9",
    oyunOncelikli: true,
    oyunDugme: "🎵 AR El Piyanosunu Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Havada süzülen 7 renkli 3B piyano tuşunu parmağınla çal! Serbest beste yap veya 'Do–Do–Sol–Sol–La–La–Sol' melodi görevini tamamla."
    },
    model: "piyano_3b",
    oyunMesaji: "Piyanonun temel notalarını sırayla yerleştir! Do notasından başla.",
    parcalar: {
      do_notasi: { ad: "Do Notası (C)", ipucu: "Kırmızı tuş: en kalın temel nota (262 Hz).", aciklama: "Müzik dizisinin ilk ve temel notasıdır; frekansı 261.6 Hz'dir." },
      mi_notasi: { ad: "Mi Notası (E)", ipucu: "Sarı tuş: Do–Mi–Sol akorunun parlak sesi.", aciklama: "Do ve Sol ile birlikte neşeli majör akorunu oluşturur (329.6 Hz)." },
      sol_notasi: { ad: "Sol Notası (G)", ipucu: "Mavi tuş: 5. nota (392 Hz).", aciklama: "Pek çok çocuk şarkısında güçlü bir tını verir." },
      ritim: { ad: "Ritim ve Frekans", ipucu: "Mor tuş: sağa gittikçe sesler incelir.", aciklama: "Frekans arttıkça sesin yüksekliği artar ve notalar daha ince duyulur." }
    },
    deney: "piyano",
    test: [
      { soru: "Temel müzik dizisi (gam) hangi notayla başlar?", secenekler: ["Do", "Sol", "Si"], dogru: 0 },
      { soru: "Piyanoda soldan sağa gittikçe sesler nasıl değişir?", secenekler: ["Kalınlaşır", "İncelir (tizleşir)", "Hiç değişmez"], dogru: 1 },
      { soru: "Do – Re – Mi – Fa – Sol – ? – Si sırasında eksik nota hangisidir?", secenekler: ["La", "Do", "Mi"], dogru: 0 },
      { soru: "Sesin inceliğini veya kalınlığını belirleyen fiziksel özellik nedir?", secenekler: ["Frekans", "Renk", "Ağırlık"], dogru: 0 },
      { soru: "Temel müzik dizisinde kaç nota vardır?", secenekler: ["5", "7", "10"], dogru: 1 },
      { soru: "Do – Mi – Sol notaları birlikte çalındığında ne oluşur?", secenekler: ["Sessizlik", "Majör akor (uyumlu ses)", "Gürültü"], dogru: 1 }
    ]
  },

  boks_spor: {
    sinif: "Beden Eğitimi · Kardiyo Spor",
    kademe: "Tüm Kademeler",
    unite: "Çift El Koordinasyon ve Kardiyo",
    baslik: "AR Boks Torbası: Çift El Sporu",
    simge: "🥊",
    renk: "#dc2626",
    kitapSayfasi: "Oyun 10",
    oyunOncelikli: true,
    oyunDugme: "🥊 Çift El AR Boks Antrenmanını Başlat",
    video: {
      youtube: "",
      mp4: "",
      ozet: "İki elini birden tanıyan yapay zekâ ile salon ortasındaki 3B boks torbasına yumruk at! Sol-sağ komboları tamamla, Koç Robo-Dost eşliğinde 3 raundluk kardiyo sporunu bitir!"
    },
    model: "boks_torbasi",
    karakterGlb: "modeller/RobotExpressive.glb",
    karakterBoy: 2.15,
    karakterYonY: 0,
    oyunMesaji: "Boks torbasının 4 bölümünü keşfet! Önce askı zincirinden başla.",
    parcalar: {
      zincir: { ad: "Askı Zinciri ve Kanca", ipucu: "Üstteki metal halkalar: torbanın salınım eksenini taşır.", aciklama: "Çelik zincir torbayı tavana bağlar ve her yumruktan sonra bir sarkaç gibi geri sallanmasını sağlar." },
      torba: { ad: "Ağır Boks Torbası", ipucu: "Ortadaki kırmızı-siyah silindir: darbeyi emen yumuşak gövde.", aciklama: "İçindeki yoğun dolgu sayesinde el eklemlerini korurken vuruş kuvvetini (itme) soğurur." },
      hedef_bolge: { ad: "Sarı Hedef Halkası", ipucu: "Torbanın önündeki parlak halka: nişan alma noktası.", aciklama: "Yumrukları tam hedef halkasına odaklamak el-göz koordinasyonunu ve dengeyi güçlendirir." },
      eldiven: { ad: "Koruyucu Boks Eldiveni", ipucu: "Sağdaki eldiven: çift el vuruş kontrolü.", aciklama: "Bilek ve parmak eklemlerini korur. Kamerada iki elin de ayrı ayrı mavi (SOL) ve kırmızı (SAĞ) eldiven olarak algılanır!" }
    },
    deney: "boks",
    test: [
      { soru: "Boks antrenmanı öncesinde ısınma yapmak neden önemlidir?", secenekler: ["Kasları hazırlamak ve sakatlanmayı önlemek için", "Daha hızlı yorulmak için", "Nabzı sıfıra indirmek için"], dogru: 0 },
      { soru: "Sol ve sağ eli sırayla kullanarak yumruk atmak hangi beceriyi geliştirir?", secenekler: ["Sadece uyku düzeni", "El-göz ve sağ-sol koordinasyonu", "Ezber gücü"], dogru: 1 },
      { soru: "Boks torbasına sol elimizle vurduğumuzda torba hangi yöne sallanır?", secenekler: ["Sağa doğru", "Yere doğru yapışır", "Hiç hareket etmez"], dogru: 0 },
      { soru: "Kardiyo egzersizi sırasında kalp atış hızımız (nabız) nasıl değişir?", secenekler: ["Durur", "Hızlanır ve vücuda daha çok oksijen taşır", "Hiç değişmez"], dogru: 1 },
      { soru: "Askı zincirine bağlı torbanın vurulduktan sonra gidip gelme hareketi neye benzer?", secenekler: ["Sarkaç hareketine", "Mıknatıs çekimine", "Buharlaşmaya"], dogru: 0 },
      { soru: "Antrenman bittikten sonra sağlığımız için ne yapmalıyız?", secenekler: ["Derin nefes alıp soğuma ve su içme", "Hemen ağır yemek yeme", "Hiç su içmeme"], dogru: 0 }
    ]
  }
};

// Kodsuz editörde (editor.html) oluşturulan yerel özel dersleri güvenli şekilde birleştir
if (typeof localStorage !== "undefined") {
  try {
    const ozel = JSON.parse(localStorage.getItem("kk_ozel_dersler") || "{}");
    if (ozel && typeof ozel === "object") {
      Object.assign(window.DERSLER, ozel);
    }
  } catch {}
}
