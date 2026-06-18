import { PlantData } from "./types";

export const FEATURED_PLANTS: PlantData[] = [
  {
    name: "Monstera Deliciosa",
    scientificName: "Monstera deliciosa",
    family: "Araceae",
    description: "Terkenal dengan lubang daun alami (fenestrasi) yang unik, tanaman merambat hutan tropis ikonik ini menghadirkan estetika yang tegas dan berani ke dalam desain interior modern.",
    careGuide: {
      watering: "Siram setiap 1-2 minggu sekali, biarkan tanah mengering di antara penyiraman. Lakukan penyiraman lebih sering jika diletakkan di area bercahaya terang.",
      light: "Tumbuh subur dalam cahaya matahari tidak langsung yang terang hingga sedang. Hindari sinar matahari langsung secara terus-menerus yang dapat membakar daun.",
      humidity: "Sangat menyukai kelembapan tinggi (di atas 60%), tetapi beradaptasi dengan baik di lingkungan dalam ruangan biasa. Suka jika daunnya dilap atau disemprot air secara berkala.",
      soilType: "Campuran pot berbasis gambut yang kaya nutrisi dan memiliki drainase baik dengan campuran perlit atau kulit kayu anggrek agar media tidak memadat.",
      difficulty: "Mudah ke Sedang",
      safety: "Beracun untuk kucing dan anjing (mengandung kristal kalsium oksalat yang menyebabkan iritasi mulut dan pembengkakan)."
    },
    pestsAndIssues: [
      {
        pestName: "Tungau Laba-laba (Spider Mites)",
        symptoms: "Jaring putih halus di bagian bawah daun, disertai bintik-bintik kuning kecil pada permukaan daun.",
        remedy: "Lap daun dengan larutan minyak nimba (neem oil) encer atau semprotan sabun insektisida organik. Tingkatkan kelembapan untuk mengusir tungau.",
        chemicalRemedy: "Semprot dengan mitisida komersial sesuai petunjuk kemasan jika penanganan organik alami kurang efektif."
      },
      {
        pestName: "Busuk Akar (Akibat Penyiraman Berlebih)",
        symptoms: "Daun bagian bawah menguning, batang di dekat permukaan tanah menjadi lembek/busuk, berbau tidak sedap, dan daun layu meskipun tanah basah.",
        remedy: "Segera bongkar pot (repotting). Potong akar yang busuk dan berwarna gelap dengan gunting steril. Ganti media tanam dengan campuran berpori tinggi.",
        chemicalRemedy: "Siram media tanam dengan larutan fungisida tembaga setelah memotong akar yang busuk untuk menghentikan penyebaran jamur."
      }
    ]
  },
  {
    name: "Lili Perdamaian (Peace Lily)",
    scientificName: "Spathiphyllum wallisii",
    family: "Araceae",
    description: "Tanaman hijau elegan yang menyukai kelembapan, terkenal dengan bunganya yang berwarna putih bersih mirip sekop. Sangat unik karena akan layu secara dramatis untuk menunjukkan bahwa dia haus.",
    careGuide: {
      watering: "Jaga tanah tetap lembap secara konsisten, tetapi tidak tergenang air. Siram ketika 2 cm tanah teratas terasa kering atau saat tanaman mulai sedikit layu.",
      light: "Tumbuh subur dalam cahaya tidak langsung rendah hingga sedang. Sinar matahari musim panas langsung akan membakar daun hijau gelap dan menghambat mekarnya bunga.",
      humidity: "Sangat menyukai kelembapan tinggi. Gunakan pelembap udara (humidifier) atau letakkan pot di atas nampan berisi batu kerikil dan air untuk menghindari ujung daun mengering cokelat.",
      soilType: "Tanah pot yang kaya nutrisi dan memiliki aerasi baik, tinggi kandungan gambut (peat moss) untuk menjaga kelembapan secara merata.",
      difficulty: "Mudah",
      safety: "Beracun untuk hewan peliharaan (dapat menyebabkan rasa terbakar parah, air liur berlebih, dan pembengkakan di mulut dan tenggorokan bila dikunyah)."
    },
    pestsAndIssues: [
      {
        pestName: "Agas Jamur (Fungus Gnats)",
        symptoms: "Lalat hitam kecil dan mengganggu beterbangan di sekitar permukaan tanah atau hinggap di bunga putih.",
        remedy: "Biarkan 5 cm tanah teratas mengering sepenuhnya di antara jadwal penyiraman. Pasang perangkap lengket berwarna kuning di permukaan tanah.",
        chemicalRemedy: "Gunakan butiran sistemik atau cairan Bacillus thuringiensis israelensis (BTI) untuk membasmi larva dalam tanah."
      },
      {
        pestName: "Ujung Daun Terbakar (Kelebihan Garam/Mineral)",
        symptoms: "Ujung daun mengering dan berwarna cokelat gelap secara progresif di sepanjang helai daun, dan tanaman jarang berbunga.",
        remedy: "Bilas tanah sepenuhnya dengan air suling atau air hujan untuk menghilangkan penumpukan kandungan garam pupuk dan fluorida air keran.",
        chemicalRemedy: "Bukan disebabkan hama biologis. Batasi pupuk kimia sintetis; beralihlah ke pupuk organik cair berbahan rumput laut yang lebih lembut."
      }
    ]
  },
  {
    name: "Lidah Mertua (Snake Plant)",
    scientificName: "Sansevieria trifasciata",
    family: "Asparagaceae",
    description: "Dikenal dengan daunnya yang kaku dan tumbuh tegak vertikal. Sangat tangguh, toleran terhadap kelalaian perawatan, dan bertindak sebagai pembersih udara dan penghasil oksigen yang sangat baik.",
    careGuide: {
      watering: "Sangat sedikit. Biarkan seluruh media tanam mengering sepenuhnya sebelum menyiram kembali—biasanya setiap 3 hingga 4 minggu sekali tergantung suhu ruangan.",
      light: "Sangat adaptif. Tumbuh maksimal dalam cahaya terang tersaring, tetapi bertahan hidup dengan sangat baik di sudut gelap atau kantor dengan cahaya minim.",
      humidity: "Tidak sensitif. Menyukai lingkungan yang kering dan kelembapan rendah. Sangat rentan terhadap busuk akar di ruang yang pengap tanpa sirkulasi udara.",
      soilType: "Media tanam berpasir yang mengalirkan air dengan sangat cepat, seperti campuran sukulen atau kaktus. Pastikan pot memiliki lubang drainase.",
      difficulty: "Sangat Mudah",
      safety: "Sedikit beracun bagi hewan peliharaan (mengandung saponin yang menyebabkan gangguan pencernaan ringan dan air liur berlebih)."
    },
    pestsAndIssues: [
      {
        pestName: "Kutu Putih (Mealybugs)",
        symptoms: "Bercak putih kecil seperti kapas yang bersarang di sela-sela pangkal pertemuan daun.",
        remedy: "Tutulkan kapas yang dicelupkan ke dalam alkohol gosok (isopropil 70%) langsung pada kutu untuk melarutkan lapisan lilin pelindung tubuhnya secara instan.",
        chemicalRemedy: "Semprot dengan insektisida sistemik agar racun diserap tanaman untuk membunuh kutu yang bersembunyi di bagian terdalam pangkal daun."
      },
      {
        pestName: "Bercak Daun Jamur (Fungal Leaf Spot)",
        symptoms: "Muncul bercak lingkaran cokelat yang cekung dan lunak pada daun tegak vertikal, yang secara bertahap menghitam.",
        remedy: "Potong bagian daun yang terinfeksi di pangkalnya menggunakan pisau steril. Segera kurangi kelembapan dan jaga agar permukaan daun tetap kering.",
        chemicalRemedy: "Semprotkan seluruh tanaman dengan fungisida berbahan dasar tembaga atau belerang spektrum luas."
      }
    ]
  }
];

export const COMMON_SYMPTOMS = [
  "Daun menguning (bawah atau tersebar)",
  "Ujung atau tepi daun cokelat dan kering (garing)",
  "Daun layu/terkulai meskipun tanah basah",
  "Bercak putih seperti kapas di bawah daun atau batang",
  "Jaring laba-laba halus dan lengket di sela daun",
  "Bercak cokelat/hitam membusuk dan cekung pada daun",
  "Lalat hitam kecil (agas) beterbangan di sekitar tanah",
  "Pertumbuhan kerdil dan daun pucat hijau muda",
  "Daun menggulung atau mengerut tidak normal"
];
