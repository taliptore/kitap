// "Ampul Nasıl Yanar?" rehberli dersinin bütün metinleri. Kod: rehber.js
const TEK = [["P+", "A2"]];
const TAM = [["P+", "A2"], ["A1", "P-"]];
const ANAHTARLI = [["P+", "S2"], ["S1", "A2"], ["A1", "P-"]];

export default {
  sureDk: 12,
  adimlar: ["Soru", "Tahmin", "Deney", "Açıklama", "Uygula", "Çıkış"],

  soru: {
    baslik: "Lamba neden yanmıyor?",
    metin: "Ela ile Can bir lamba kurdu. Pil dolu, ampul sağlam, kablo da takılı. Ama lamba yanmıyor.",
    alt: "Devreye iyi bak. Bugün bu lambayı sen yakacaksın.",
    devre: { kablolar: TEK }
  },

  tahmin: {
    baslik: "Sence ne yapmalılar?",
    metin: "Deneyden önce bir tahmin seç. Yanılmak sorun değil, birazdan kendin deneyeceksin.",
    secenekler: [
      { id: "guc", yazi: "Daha güçlü pil takmalılar.", yanit: "Başta daha güçlü pil gerektiğini düşünmüştün. Ama yol yarımken pil ne kadar güçlü olursa olsun akım geçmez." },
      { id: "kablo", yazi: "Pilin boş ucunu da ampule bağlamalılar.", yanit: "Tahminin doğruydu. Pilin iki ucu da ampule bağlanınca yol tamamlandı." },
      { id: "uc", yazi: "Kabloyu pilin öbür ucuna takmalılar.", yanit: "Başta kabloyu öbür uca takmayı düşünmüştün. Ama hangi uca takarsan tak, tek kabloyla yol yarım kalır." },
      { id: "bilmem", yazi: "Emin değilim.", yanit: "Başta emin değildin. Artık nedenini biliyorsun: yol tamamlanmadan akım geçmez." }
    ]
  },

  deney: {
    baslik: "Fikrini dene",
    metin: "Kablo takmak için iki uca sırayla dokun. Kabloyu çıkarmak için kablonun üstüne dokun.",
    baslangic: TEK,
    ipuclari: [
      "Pilin kaç ucu var? Kaçı kullanılıyor?",
      "Pilin eksi ucu boşta. Duyun da boş bir ucu var.",
      "Önce pilin eksi ucuna, sonra duyun sol ucuna dokun."
    ],
    kanit: {
      soru: "Lamba yandı! Yanmayan devreyle yanan devre arasında ne değişti?",
      secenekler: [
        { yazi: "Kablo sayısı arttı. İki kablo olunca lamba hep yanar.", yanit: "Bunu sınayabilirsin: iki kabloyu da pilin aynı ucuna bağla. Kablo sayısı yine iki olur. Lamba yanıyor mu?" },
        { yazi: "Pilin bir ucundan çıkıp ampulden geçen yol, pilin öbür ucuna ulaştı.", dogru: true, yanit: "Evet. Önemli olan kablo sayısı değil, yolun tamamlanması. Buna kapalı devre denir." },
        { yazi: "Pil güçlendi.", yanit: "Pil aynı pil. Değişen şey bağlantılar. Devredeki kabloları izleyip tekrar seç." }
      ]
    },
    anahtar: {
      baslik: "Bir de anahtar ekleyelim",
      metin: "Kablolar tamam ama lamba yine yanmıyor. Anahtara dokun ve ne olduğunu izle. Sonra bir daha dokun.",
      devre: { kablolar: ANAHTARLI, anahtarVar: true },
      sonuc: "Anahtar kapalıyken uçları birbirine değer, yol tamamlanır ve lamba yanar. Anahtar açıkken yol kesilir. Evde “ışığı kapat” deriz ama o sırada anahtar aslında açık duruma geçer."
    }
  },

  // Sahnelere kayıtlı ses eklemek için: ses: "ses/elektrik-1.mp3"
  aciklama: {
    baslik: "Az önce ne oldu?",
    not: "Sarı noktalar, akımı anlatmak için çizildi. Gerçekte akımı gözümüzle göremeyiz.",
    sahneler: [
      { metin: "Pil, devreye elektrik enerjisi sağlar. İki ucu vardır: artı ve eksi.", devre: { kablolar: [], isaret: [200, 235, 90, 34] }, ses: "ses/elektrik-1.mp3" },
      { metin: "Tek kablo varken yol yarım kalır. Yarım yolda akım geçmez, lamba yanmaz.", devre: { kablolar: TEK, isaret: [130, 235, 24] }, ses: "ses/elektrik-2.mp3" },
      { metin: "İkinci kablo takılınca yol tamamlanır. Akım ampulden geçer ve pile geri döner.", devre: { kablolar: TAM }, ses: "ses/elektrik-3.mp3" },
      { metin: "Akım ampulde bitmez, devrenin her yerinde aynı anda dolaşır. Ampul, elektrik enerjisini ışığa ve ısıya dönüştürür.", devre: { kablolar: TAM }, ses: "ses/elektrik-4.mp3" },
      { metin: "Anahtar bu yolu açıp kapatır. Anahtar açıkken yol kesilir ve akım her yerde birden durur.", devre: { kablolar: ANAHTARLI, anahtarVar: true, isaret: [352, 156, 22, 48] }, ses: "ses/elektrik-5.mp3" }
    ]
  },

  uygula: [
    {
      tur: "devre", soru: "Bu dört devreden hangisinin lambası yanar?",
      secenekler: [
        { devre: { kablolar: TEK }, yanit: "Burada tek kablo var. Akımın pile dönecek yolu yok.", sahne: 1 },
        { devre: { kablolar: [["P+", "A2"], ["P+", "A1"]] }, yanit: "İki kablo var ama ikisi de pilin artı ucunda. Eksi uç boşta kaldığı için yol tamamlanmıyor.", sahne: 2 },
        { devre: { kablolar: TAM }, dogru: true, yanit: "Doğru. Yol pilin artı ucundan çıkıyor, ampulden geçip eksi uca dönüyor." },
        { devre: { kablolar: ANAHTARLI, anahtarVar: true }, yanit: "Kablolar tamam ama anahtarın kolu havada. Yol orada kesiliyor.", sahne: 4 }
      ]
    },
    {
      tur: "yazi", soru: "Bu lambayı yakmak için ne yapmalı?", devre: { kablolar: ANAHTARLI, anahtarVar: true },
      cozum: { anahtarKapali: true },
      secenekler: [
        { yazi: "Anahtarı açmalı.", yanit: "Bu kelime herkesi şaşırtır. Evde “ışığı aç” deriz ama devrede açık anahtar, kesik yol demektir.", sahne: 4 },
        { yazi: "Anahtarı kapatmalı.", dogru: true, yanit: "Doğru. Anahtar kapanınca uçları birleşir ve yol tamamlanır." },
        { yazi: "Pili ters çevirmeli.", yanit: "Pilin yönü değişse de anahtardaki boşluk kalır. Önce yolu tamamlamak gerekir.", sahne: 4 }
      ]
    },
    {
      tur: "parca", soru: "Pil yeni, ampul sağlam, anahtar kapalı. Lamba yine de yanmıyor. Sorunlu yere dokun.",
      devre: { kablolar: ANAHTARLI, anahtarVar: true, anahtarKapali: true, kopuk: 2 }, cozum: { kopuk: -1 }, dogru: "kablo2",
      dogruYanit: "Buldun! Kablo kopmuş, yol orada kesiliyor. Sağlam bir kablo takınca lamba yandı.",
      yanitlar: {
        pil: "Pil yeni, sorun onda değil. Artı uçtan başla ve yolu parmağınla izle.",
        ampul: "Ampul sağlam. Pile dönen yolu parmağınla izle.",
        anahtar: "Anahtarın kolu iki uca da değiyor, yani kapalı. Yolun kalanına bak.",
        kablo: "Bu kablo sağlam. Öbür kabloları da izle."
      }
    }
  ],

  // Aynı üç soru, öğretmen sayfasındaki ders öncesi ölçümde de kullanılır.
  cikis: {
    sorular: [
      { soru: "Ampulün yanması için hangisi gerekir?", secenekler: ["Pilin bir ucundan ampule giden tek kablo", "Pilin iki ucunu ampulden geçerek birleştiren kesintisiz yol", "Pilin artı ucuna bağlı iki kablo"], dogru: 1, konu: "Yolun tamamlanması", adim: 3, sahne: 2 },
      { soru: "Lamba yanıyor. Anahtarı açık duruma getirirsek ne olur?", secenekler: ["Yol kesilir, lamba söner", "Lamba yanmaya devam eder", "Lamba daha parlak yanar"], dogru: 0, konu: "Anahtarın görevi", adim: 3, sahne: 4 },
      { soru: "Devrede pilin görevi nedir?", secenekler: ["Yolu açıp kapatmak", "Işık vermek", "Elektrik enerjisi sağlamak"], dogru: 2, konu: "Pilin görevi", adim: 3, sahne: 0 }
    ],
    yaz: "Lambanın yanması için ………… gerekir, çünkü …………"
  },

  tekrar: [
    { soru: "Yanan bir lambanın ampulünü duydan çıkardın. Devreye ne olur?", secenekler: ["Yol kesilir, akım durur", "Akım ampulsüz dolaşmaya devam eder", "Pil hemen biter"], dogru: 0 },
    { soru: "Kabloyu pilin yalnızca eksi ucuna ve ampule bağladın. Lamba yanar mı?", secenekler: ["Evet, eksi uç yeter", "Hayır, yol tamamlanmadı", "Evet, ama sönük yanar"], dogru: 1 },
    { soru: "Duvardaki düğmeye bastın, oda karardı. Devredeki anahtar şimdi nasıl?", secenekler: ["Kapalı, yol tamam", "Açık, yol kesik", "Bozuk"], dogru: 1 }
  ],

  ogretmen: {
    kazanim: {
      kod: "FB.4.6.1", metin: "Basit bir elektrik devresi kurmaya ilişkin bilimsel olarak sorgulayabilme",
      unite: "4. sınıf, 6. ünite: Elektrik ve Enerji Kaynakları",
      kaynak: "https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/364",
      not: "Türkiye Yüzyılı Maarif Modeli öğretim programı. Ders, bu çıktının b, ç ve d maddelerine dayanır: devre modeli kurma, verileri yorumlama, çalışmayan devreye kanıta dayalı çözüm üretme."
    },
    sureler: ["1 dk", "1 dk", "4 dk", "2 dk", "2 dk", "2 dk"],
    ogretmenNotu: [
      "Cevabı söylemeyin. “Ne görüyorsun?” diye sorun.",
      "Tahminleri tahtada sayın. Doğru olanı henüz açıklamayın.",
      "Takılan öğrenciye önce ipucu düğmesini gösterin. Kabloyu siz takmayın.",
      "Animasyonu durdurup “Akım şimdi nerede?” diye sorun.",
      "Yanlış seçen öğrenciden yolu parmağıyla izlemesini isteyin.",
      "Cümleleri kitaba yazdırın, iki üç öğrenciye okutun."
    ],
    yanilgilar: [
      ["Tek kablo yeter.", "İkinci uca dokunmadan lambayı yakmayı denetin. Deney adımında tek kablolu her durum kaydedilir."],
      ["İki kablo varsa lamba yanar.", "İki kabloyu da pilin aynı ucuna bağlatın."],
      ["Akım ampulde biter.", "Açıklama adımında noktaların pile döndüğünü gösterin."],
      ["Anahtar açıksa lamba yanar.", "Günlük dildeki “ışığı aç” ile devredeki “açık anahtar” farkını konuşun."]
    ],
    sorular: ["Lamba yanmıyorsa önce nereye bakarsın? Neden?", "Ampulü duydan çıkarırsak yol hâlâ tamam mıdır?", "Anahtarı ampulün öbür yanına taksak sonuç değişir mi?"],
    malzeme: "1,5 V pil, bu pile uygun küçük ampul, duy, anahtar ve üç kablo.",
    guvenlik: "Prizle kesinlikle deney yapılmaz. Pilin iki ucu kabloyla doğrudan birleştirilmez; kablo ve pil ısınır."
  }
};
