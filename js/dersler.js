// Ders içerikleri. Yeni ders eklemek için bu dosyaya bir kayıt ekleyin.
// Karekod adresi: .../ders.html?k=<kimlik>   (bölüme doğrudan: &s=video|parcala|test|deney)
window.DERSLER = {
  dunya: {
    sinif: "4. Sınıf Fen Bilimleri",
    unite: "Yer Kabuğu ve Dünyamızın Hareketleri",
    baslik: "Dünyamızın Katmanları",
    simge: "🌍",
    renk: "#2f7de1",
    kitapSayfasi: "Sayfa 12",
    video: {
      // YouTube videosunun kimliğini yazın (ör. "dQw4w9WgXcQ") ya da mp4 dosya yolunu verin.
      youtube: "",
      mp4: "",
      ozet: "Dünyamız bir şeftaliye benzer: ince bir kabuk, kalın bir manto ve ortada sıcak bir çekirdek."
    },
    model: "dunya",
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
    renk: "#f2a516",
    kitapSayfasi: "Sayfa 48",
    video: {
      youtube: "",
      mp4: "",
      ozet: "Bir ampulün yanması için pil, kablo ve ampulün kapalı bir yol oluşturması gerekir."
    },
    model: "ampul",
    parcalar: {
      kontak: { ad: "Kontak Ucu", ipucu: "Ampulün en altındaki küçük metal nokta.", aciklama: "Ampulün en altındaki metal uçtur. Elektrik ampule buradan girer." },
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
      { soru: "Hangisi elektriği iletir?", secenekler: ["Plastik cetvel", "Tahta kalem", "Metal kaşık"], dogru: 2 },
      { soru: "Pil sayısını artırırsak ampul nasıl yanar?", secenekler: ["Daha parlak", "Daha sönük", "Hiç yanmaz"], dogru: 0 },
      { soru: "Pilin iki ucunu doğrudan kabloyla bağlamak neden tehlikelidir?", secenekler: ["Ampul çok parlar", "Kısa devre olur, pil ısınır", "Hiçbir şey olmaz"], dogru: 1 }
    ]
  }
};
