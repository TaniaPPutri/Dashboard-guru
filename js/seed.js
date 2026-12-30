/* Data awal — contoh yang bisa Ibu ganti/hapus kapan saja. */
(function(){
const n6a=["Aisyah Nur Fadhilah","Ahmad Raihan Pratama","Alif Fauzan Ramadhan","Anindya Putri Maharani","Arkana Zhafran Alfarizi","Azka Syakira Humaira","Bagas Dwi Nugroho","Chelsea Amanda Putri","Daffa Alfarizqi Hakim","Dinda Ayu Lestari","Fahri Abdurrahman","Farah Nabila Zahra","Gilang Ramadhani","Hafizh Maulana Yusuf","Indira Salsabila","Keisha Naira Azzahra","Luthfi Arkan Pradipta","Maheswari Kirana Dewi","Muhammad Ilham Saputra","Naufal Rizky Ardiansyah","Nayla Khairunnisa","Oktaviano Reza Pratama","Putri Salwa Ramadhani","Rafif Abimanyu","Raisa Alya Khansa","Satria Bagus Wicaksono","Shakila Permata Hati","Tegar Wisnu Saputra","Vania Aulia Rahma","Zidan Arkana Mahendra"];
const n6b=["Adzkia Shafa Kamila","Afifah Nur Rahmadani","Akbar Dwi Saputra","Alvaro Zhafir Pratama","Anisa Fitri Ramadhani","Aqila Hasna Nabila","Bima Satria Nugraha","Calista Ayunda Putri","Dafa Maulana Ibrahim","Dian Permata Sari","Elang Samudra Jaya","Fatimah Az-Zahra","Ghaisan Alfath Ramadhan","Hanania Zaskia Putri","Ibrahim Khalil Mustafa","Jihan Aulia Rahmawati","Kenzie Arsakha Putra","Lintang Cahya Purnama","Mikaila Shanum Azzahra","Nabil Hafidz Arrasyid","Nadhira Khansa Mecca","Omar Faruq Hidayat","Prilly Anindita Sari","Qiandra Alif Syahputra","Raditya Bagas Pranaja","Salma Nur Khalisah","Syifa Aulia Ramadhani","Taufiq Hidayatullah","Wulan Dwi Anggraeni","Yusuf Abdillah Rizqi"];
const P=["L","L","L","P","L","P","L","P","L","P","L","P","L","L","P","P","L","P","L","L","P","L","P","L","P","L","P","L","P","L"];
const lv=["Mahir","Cakap","Berkembang"];
function murid(){
  const out=[]; let i=0;
  [["6A",n6a],["6B",n6b]].forEach(([kls,arr])=>arr.forEach((nama,k)=>{
    i++;
    out.push({ id:'m'+i, nis:'2627'+String(i).padStart(3,'0'), nama, kelas:kls,
      jk: kls==='6A'?P[k]:P[(k+7)%30],
      wali:'', hp:'', alamat:'', catatan:'',
      awal:{ 'Bahasa Indonesia': lv[(k*3)%3], 'Bahasa Inggris': lv[(k*5+1)%3], 'IPAS': lv[(k*7+2)%3] },
      gaya: ['Visual','Auditori','Kinestetik'][(k*4)%3]
    });
  }));
  return out;
}
const MAPEL=['Bahasa Indonesia','Bahasa Inggris','IPAS'];
const jadwal=[
  {hari:'Senin', jam:'07.30–08.40', kelas:'6A', mapel:'Bahasa Indonesia', jp:2, ruang:'R. 6A'},
  {hari:'Senin', jam:'09.00–10.10', kelas:'6B', mapel:'Bahasa Indonesia', jp:2, ruang:'R. 6B'},
  {hari:'Selasa',jam:'07.30–08.40', kelas:'6A', mapel:'IPAS', jp:2, ruang:'R. 6A'},
  {hari:'Selasa',jam:'09.00–10.10', kelas:'6B', mapel:'IPAS', jp:2, ruang:'R. 6B'},
  {hari:'Rabu',  jam:'07.30–08.40', kelas:'6B', mapel:'Bahasa Indonesia', jp:2, ruang:'R. 6B'},
  {hari:'Rabu',  jam:'09.00–10.10', kelas:'6A', mapel:'Bahasa Indonesia', jp:2, ruang:'R. 6A'},
  {hari:'Kamis', jam:'07.30–08.40', kelas:'6B', mapel:'IPAS', jp:2, ruang:'R. 6B'},
  {hari:'Kamis', jam:'09.00–10.10', kelas:'6A', mapel:'IPAS', jp:2, ruang:'R. 6A'},
  {hari:'Jumat', jam:'07.30–08.40', kelas:'6A', mapel:'Bahasa Inggris', jp:2, ruang:'R. 6A'},
  {hari:'Jumat', jam:'09.00–10.10', kelas:'6B', mapel:'Bahasa Inggris', jp:2, ruang:'R. 6B'}
].map((j,i)=>Object.assign({id:'j'+(i+1)},j));

const tp=[
  {mapel:'Bahasa Indonesia',kode:'BI-6.1',tujuan:'Menyimpulkan gagasan pokok dan pendukung teks informatif.',dimensi:'Penalaran Kritis',jp:8},
  {mapel:'Bahasa Indonesia',kode:'BI-6.2',tujuan:'Menulis teks eksposisi berisi pendapat disertai alasan dan bukti.',dimensi:'Komunikasi',jp:10},
  {mapel:'Bahasa Indonesia',kode:'BI-6.3',tujuan:'Menyampaikan pendapat secara santun dalam diskusi kelas.',dimensi:'Kolaborasi',jp:6},
  {mapel:'Bahasa Indonesia',kode:'BI-6.4',tujuan:'Menyunting ejaan dan tanda baca pada tulisan sendiri dan teman.',dimensi:'Kemandirian',jp:6},
  {mapel:'Bahasa Inggris',kode:'BIG-6.1',tujuan:'Menggunakan simple past tense untuk menceritakan pengalaman.',dimensi:'Komunikasi',jp:6},
  {mapel:'Bahasa Inggris',kode:'BIG-6.2',tujuan:'Memahami instruksi lisan sederhana di kelas (classroom language).',dimensi:'Penalaran Kritis',jp:4},
  {mapel:'Bahasa Inggris',kode:'BIG-6.3',tujuan:'Menulis deskripsi singkat tentang tempat dan kegiatan sehari-hari.',dimensi:'Kreativitas',jp:6},
  {mapel:'IPAS',kode:'IPAS-6.1',tujuan:'Menjelaskan hubungan gaya dan gerak pada pesawat sederhana.',dimensi:'Penalaran Kritis',jp:8},
  {mapel:'IPAS',kode:'IPAS-6.2',tujuan:'Merancang percobaan sederhana rangkaian listrik seri dan paralel.',dimensi:'Kreativitas',jp:10},
  {mapel:'IPAS',kode:'IPAS-6.3',tujuan:'Menganalisis dampak kegiatan manusia terhadap lingkungan sekitar.',dimensi:'Kewargaan',jp:8},
  {mapel:'IPAS',kode:'IPAS-6.4',tujuan:'Menyajikan data hasil pengamatan dalam bentuk tabel dan grafik.',dimensi:'Penalaran Kritis',jp:6}
].map((t,i)=>Object.assign({id:'tp'+(i+1),fase:'C',kelas:'6',status:'Aktif'},t));

const ide=[
  {judul:'Gallery Walk Pendapat',mapel:'Bahasa Indonesia',model:'Deep Learning',isi:'Murid menempel pendapat di dinding, berkeliling memberi komentar dengan sticky note, lalu merevisi tulisannya.'},
  {judul:'Debat Mini Dua Kubu',mapel:'Bahasa Indonesia',model:'PjBL',isi:'Topik dekat keseharian murid; tiap kubu menyusun 3 alasan + 1 bukti. Ditutup refleksi: pendapat siapa yang berubah?'},
  {judul:'Mystery Box Pesawat Sederhana',mapel:'IPAS',model:'STEM',isi:'Tiap kelompok membuka kotak berisi benda, menebak jenis pesawat sederhana, menguji, lalu mempresentasikan.'},
  {judul:'Rangkaian Lampu Kelas',mapel:'IPAS',model:'PjBL',isi:'Proyek 3 pertemuan: rancang–uji–pamerkan rangkaian seri/paralel dengan bahan bekas.'},
  {judul:'Unplugged Algoritma Pagi',mapel:'IPAS',model:'Computational Thinking',isi:'Murid menuliskan langkah rutinitas pagi sebagai algoritma, lalu mencari langkah yang bisa diringkas (abstraksi).'},
  {judul:'Picture Prompt Speaking',mapel:'Bahasa Inggris',model:'Deep Learning',isi:'Satu gambar, tiga pertanyaan bertingkat: what do you see → what is happening → what might happen next.'},
  {judul:'Error Hunt',mapel:'Bahasa Inggris',model:'Computational Thinking',isi:'Murid memburu kesalahan tata bahasa pada teks yang sengaja salah, lalu membuat "aturan" sendiri.'},
  {judul:'Jurnal Refleksi 3-2-1',mapel:'Semua',model:'Deep Learning',isi:'3 hal baru, 2 hal yang masih membingungkan, 1 pertanyaan untuk guru. Dipakai sebagai asesmen formatif.'}
].map((x,i)=>Object.assign({id:'ide'+(i+1)},x));

const soal=[
  {mapel:'Bahasa Indonesia',bentuk:'Pilihan Ganda',level:'C2',topik:'Gagasan pokok',butir:'Bacalah paragraf berikut. Gagasan pokok paragraf tersebut adalah …',kunci:'B',skor:1},
  {mapel:'Bahasa Indonesia',bentuk:'Uraian',level:'C4',topik:'Teks eksposisi',butir:'Tuliskan pendapatmu tentang penggunaan gawai di sekolah, lengkapi dengan dua alasan dan satu bukti.',kunci:'Rubrik: pendapat jelas (2), alasan logis (4), bukti relevan (4).',skor:10},
  {mapel:'Bahasa Indonesia',bentuk:'Isian',level:'C3',topik:'Ejaan',butir:'Perbaiki penulisan kalimat berikut sesuai PUEBI: "ibu pergi ke pasar senin kemarin."',kunci:'Ibu pergi ke pasar Senin kemarin.',skor:2},
  {mapel:'IPAS',bentuk:'Pilihan Ganda',level:'C3',topik:'Pesawat sederhana',butir:'Alat berikut yang bekerja dengan prinsip tuas jenis pertama adalah …',kunci:'A',skor:1},
  {mapel:'IPAS',bentuk:'Uraian',level:'C4',topik:'Listrik',butir:'Mengapa lampu pada rangkaian paralel tetap menyala saat satu lampu dilepas? Jelaskan.',kunci:'Rubrik: menyebut jalur arus terpisah (5), contoh penerapan (5).',skor:10},
  {mapel:'IPAS',bentuk:'Uraian',level:'C5',topik:'Lingkungan',butir:'Rancang satu usulan untuk mengurangi sampah plastik di sekolahmu dan jelaskan dampaknya.',kunci:'Rubrik: usulan konkret (4), alasan ilmiah (3), dampak (3).',skor:10},
  {mapel:'Bahasa Inggris',bentuk:'Pilihan Ganda',level:'C2',topik:'Simple past',butir:'Yesterday I ___ to the library with my friends.',kunci:'went',skor:1},
  {mapel:'Bahasa Inggris',bentuk:'Uraian',level:'C3',topik:'Descriptive',butir:'Write 4 sentences describing your classroom.',kunci:'Rubrik: 4 kalimat (4), kosakata tepat (3), struktur (3).',skor:10}
].map((s,i)=>Object.assign({id:'s'+(i+1),kelas:'6'},s));

const guru=[
  {nama:'Tania (saya)',mapel:'B. Indonesia / B. Inggris / IPAS',kelas:'6A, 6B'},
  {nama:'Bu Rahma',mapel:'Guru Kelas 1',kelas:'1A'},
  {nama:'Pak Hadi',mapel:'Guru Kelas 2',kelas:'2A'},
  {nama:'Bu Lina',mapel:'Guru Kelas 3',kelas:'3A'},
  {nama:'Bu Sari',mapel:'Guru Kelas 4',kelas:'4A'},
  {nama:'Pak Yusuf',mapel:'Guru Kelas 5',kelas:'5A'},
  {nama:'Bu Dewi',mapel:'PAI',kelas:'1–6'},
  {nama:'Pak Andi',mapel:'PJOK',kelas:'1–6'}
].map((g,i)=>Object.assign({id:'g'+(i+1),
  perangkat:{ rpm:[90,70,100,60,85,75,95,50][i], atp:[100,80,100,70,90,80,100,60][i], jurnal:[95,65,98,55,88,72,92,45][i], asesmen:[90,60,95,50,80,70,88,40][i] },
  kompetensi:{ Pedagogik:[90,70,85,62,80,74,88,58][i], Profesional:[88,72,90,65,82,76,86,60][i], Kepribadian:[92,85,90,80,88,84,90,78][i], Sosial:[90,82,88,78,86,80,88,76][i], 'Literasi Digital':[85,60,80,55,75,65,70,50][i] }
},g));

const pustaka=[
  {judul:'RPM — Teks Eksposisi: Pendapatku Didengar',jenis:'Modul Ajar',mapel:'Bahasa Indonesia',fase:'C',kelas:'6',topik:'Teks eksposisi',tautan:'',tag:'deep learning, menulis'},
  {judul:'LKPD Gagasan Pokok & Pendukung',jenis:'LKPD',mapel:'Bahasa Indonesia',fase:'C',kelas:'6',topik:'Membaca',tautan:'',tag:'literasi'},
  {judul:'PPT Rangkaian Listrik Seri & Paralel',jenis:'PPT',mapel:'IPAS',fase:'C',kelas:'6',topik:'Listrik',tautan:'',tag:'stem'},
  {judul:'Video Demonstrasi Pesawat Sederhana',jenis:'Video',mapel:'IPAS',fase:'C',kelas:'6',topik:'Gaya & gerak',tautan:'',tag:'demonstrasi'},
  {judul:'Kartu Kata Simple Past',jenis:'Media Manipulatif',mapel:'Bahasa Inggris',fase:'C',kelas:'6',topik:'Tenses',tautan:'',tag:'kartu'},
  {judul:'Permainan "Tebak Gagasan"',jenis:'Permainan Edukatif',mapel:'Bahasa Indonesia',fase:'C',kelas:'6',topik:'Membaca',tautan:'',tag:'ice breaking'},
  {judul:'Template Jurnal Mengajar Harian',jenis:'Template Administrasi',mapel:'Semua',fase:'—',kelas:'—',topik:'Administrasi',tautan:'',tag:'administrasi'},
  {judul:'Artikel: Deep Learning dalam Kurikulum Nasional',jenis:'Artikel/Jurnal',mapel:'Semua',fase:'—',kelas:'—',topik:'Kurikulum',tautan:'',tag:'bacaan'}
].map((p,i)=>Object.assign({id:'p'+(i+1),dibuat:'2027-01-05'},p));

const prompts=[
  {judul:'Susun RPM satu topik',kategori:'Perencanaan',isi:'Buatkan Rencana Pembelajaran Mendalam (RPM) untuk kelas 6 mata pelajaran {MAPEL}, topik {TOPIK}, alokasi {JP} JP. Susun dengan kerangka: (1) Dimensi Profil Lulusan yang disasar, (2) Tujuan pembelajaran, (3) Praktik pedagogis, (4) Tahap MEMAHAMI–MENGAPLIKASI–MEREFLEKSI dengan langkah konkret dan perkiraan waktu, (5) Asesmen formatif & sumatif, (6) Diferensiasi untuk murid mahir/cakap/berkembang. Bahasa Indonesia, praktis untuk guru SD, maksimal 1 halaman.'},
  {judul:'Soal HOTS bertingkat',kategori:'Asesmen',isi:'Buat 5 soal HOTS (level C4–C6) untuk kelas 6 mapel {MAPEL} topik {TOPIK}. Sertakan stimulus kontekstual dekat keseharian anak Indonesia, kunci jawaban, dan rubrik penskoran. Hindari soal hafalan.'},
  {judul:'LKPD 1 lembar',kategori:'Perangkat',isi:'Buat LKPD satu lembar untuk kelas 6 mapel {MAPEL} topik {TOPIK}. Struktur: tujuan, alat/bahan, langkah kegiatan (maksimal 5), tabel pengamatan, 3 pertanyaan pemandu, dan kotak refleksi. Bahasa ramah anak.'},
  {judul:'Rubrik penilaian',kategori:'Asesmen',isi:'Buat rubrik penilaian 4 level (Mahir, Cakap, Berkembang, Awal) untuk tugas {TUGAS} kelas 6. Maksimal 4 kriteria, deskriptor konkret dan bisa diamati, lengkap dengan konversi skor.'},
  {judul:'Deskripsi rapor otomatis',kategori:'Pelaporan',isi:'Tuliskan deskripsi capaian rapor untuk murid bernama {NAMA}, mapel {MAPEL}, nilai akhir {NILAI}, kekuatan {KUAT}, yang perlu dikuatkan {LEMAH}. Gaya apresiatif, 2–3 kalimat, hindari label negatif.'},
  {judul:'Ide diferensiasi',kategori:'Perencanaan',isi:'Berikan rencana diferensiasi konten, proses, dan produk untuk topik {TOPIK} kelas 6, untuk tiga kelompok kesiapan (mahir, cakap, berkembang). Sertakan satu contoh tugas yang berbeda untuk tiap kelompok.'},
  {judul:'Laporan kegiatan sekolah',kategori:'Manajemen',isi:'Susun laporan kegiatan {KEGIATAN} tanggal {TANGGAL}. Struktur: latar belakang, tujuan, pelaksanaan, hasil, kendala, rekomendasi tindak lanjut. Gaya formal sekolah, ringkas.'},
  {judul:'Evaluasi keterlaksanaan kurikulum',kategori:'Kurikulum',isi:'Dari data berikut {DATA}, buat analisis keterlaksanaan kurikulum semester ini: capaian, 3 temuan utama, akar masalah, dan 3 rekomendasi tindak lanjut yang realistis untuk SD.'}
].map((p,i)=>Object.assign({id:'pr'+(i+1)},p));

function nilaiContoh(){
  // contoh nilai agar grafik langsung hidup — bisa dihapus lewat tombol Cadangkan › Kembalikan ke data contoh
  const base={Mahir:88,Cakap:73,Berkembang:58};
  const asesmen=[
    {jenis:'Formatif',judul:'Tugas 1',tanggal:'2027-01-14'},
    {jenis:'Formatif',judul:'Latihan 2',tanggal:'2027-01-28'},
    {jenis:'Sumatif', judul:'Sumatif Lingkup Materi 1',tanggal:'2027-02-04'}
  ];
  const out=[]; let n=0;
  murid().forEach((m,i)=>MAPEL.forEach((mp,j)=>asesmen.forEach((a,k)=>{
    const lv=(m.awal||{})[mp]||'Cakap';
    const goyang=((i*7+j*13+k*29)%25)-12;           // sebaran di sekitar nilai dasar
    const skor=Math.max(42,Math.min(99,base[lv]+goyang+(a.jenis==='Sumatif'?-2:1)));
    n++; out.push({id:'nl'+n,muridId:m.id,mapel:mp,jenis:a.jenis,judul:a.judul,skor,tanggal:a.tanggal});
  })));
  return out;
}

window.SEED={
  profil:{ nama:'Bu Tania', sekolah:'SDIT Ulil Albab Kamal', peran:'Guru Kelas 6 & Koordinator Kurikulum', emoji:'👩‍🏫', mapel:MAPEL, kelas:['6A','6B'] },
  mapel:MAPEL, kelasList:['6A','6B'],
  murid:murid(), jadwal, tp, ide, soal, guru, pustaka, prompts,
  todos:[
    {id:'t1',teks:'Menyusun RPM Bahasa Indonesia KD teks eksposisi',due:'2027-01-08',prio:'Tinggi',skala:'Mingguan',selesai:false},
    {id:'t2',teks:'Input nilai formatif IPAS 6A',due:'2027-01-07',prio:'Sedang',skala:'Harian',selesai:false},
    {id:'t3',teks:'Rekap jurnal mengajar guru bulan Desember',due:'2027-01-10',prio:'Tinggi',skala:'Mingguan',selesai:false},
    {id:'t4',teks:'Cetak daftar hadir semester genap',due:'2027-01-06',prio:'Rendah',skala:'Harian',selesai:true},
    {id:'t5',teks:'Siapkan bahan rapat koordinasi kurikulum',due:'2027-01-09',prio:'Tinggi',skala:'Mingguan',selesai:false}
  ],
  deadlines:[
    {id:'d1',judul:'Setor perangkat ajar semester genap',tanggal:'2027-01-12',jenis:'Perangkat',status:'Proses'},
    {id:'d2',judul:'Upload Prota & Promes ke drive sekolah',tanggal:'2027-01-15',jenis:'Kurikulum',status:'Belum'},
    {id:'d3',judul:'Rekap KKTP semester 1 ke kepala sekolah',tanggal:'2027-01-20',jenis:'Asesmen',status:'Belum'},
    {id:'d4',judul:'Laporan supervisi akademik triwulan',tanggal:'2027-02-05',jenis:'Supervisi',status:'Belum'}
  ],
  rapat:[
    {id:'r1',judul:'Rapat awal semester genap',tanggal:'2027-01-05',jam:'13.00',tempat:'Ruang Guru'},
    {id:'r2',judul:'Koordinasi kurikulum bulanan',tanggal:'2027-01-09',jam:'10.00',tempat:'Ruang Kepala Sekolah'},
    {id:'r3',judul:'Komunitas belajar: asesmen formatif',tanggal:'2027-01-16',jam:'13.30',tempat:'Lab Komputer'}
  ],
  notes:[
    {id:'n1',teks:'Ide: pajang tulisan murid di dinding literasi tiap Jumat.',warna:'lemon',waktu:'2027-01-04T07:10'},
    {id:'n2',teks:'Minta Pak Andi jadwal lapangan untuk outing class.',warna:'mint',waktu:'2027-01-04T09:40'}
  ],
  supervisi:[
    {id:'sv1',guruId:'g2',tanggal:'2027-01-14',fokus:'Pengelolaan kelas awal',status:'Terjadwal',catatan:''},
    {id:'sv2',guruId:'g4',tanggal:'2027-01-21',fokus:'Asesmen formatif',status:'Terjadwal',catatan:''},
    {id:'sv3',guruId:'g8',tanggal:'2027-02-04',fokus:'Variasi metode',status:'Terjadwal',catatan:''}
  ],
  program:[
    {id:'pg1',nama:'Pesta Siaga / BPI Goes to Nature',tanggal:'2027-01-08',selesaiTgl:'2027-01-08',pj:'Pak Andi',panitia:'Pak Andi, Bu Lina, Bu Sari',status:'Proses',progres:60,rundown:[{jam:'07.00',acara:'Kumpul & presensi'},{jam:'08.00',acara:'Perjalanan'},{jam:'09.00',acara:'Kegiatan inti'},{jam:'13.00',acara:'Pulang'}],evaluasi:''},
    {id:'pg2',nama:'Pondok Ramadhan',tanggal:'2027-03-01',selesaiTgl:'2027-03-03',pj:'Bu Dewi',panitia:'Bu Dewi, Pak Yusuf',status:'Belum',progres:10,rundown:[],evaluasi:''},
    {id:'pg3',nama:'Outing Class Fase A–B',tanggal:'2027-04-17',selesaiTgl:'2027-04-17',pj:'Bu Rahma',panitia:'Bu Rahma, Pak Hadi',status:'Belum',progres:0,rundown:[],evaluasi:''},
    {id:'pg4',nama:'Wisuda & Pentas Seni',tanggal:'2027-06-05',selesaiTgl:'2027-06-05',pj:'Bu Tania',panitia:'Semua guru',status:'Belum',progres:0,rundown:[],evaluasi:''}
  ],
  komunitas:[
    {id:'kb1',judul:'Komunitas Belajar: Asesmen Formatif yang Ringan',tanggal:'2027-01-16',jam:'13.30',pemateri:'Bu Tania',jenis:'Komunitas Belajar'},
    {id:'kb2',judul:'IHT Penyusunan RPM Pembelajaran Mendalam',tanggal:'2027-02-13',jam:'08.00',pemateri:'Narasumber Dinas',jenis:'IHT'},
    {id:'kb3',judul:'Workshop Media Ajar Digital',tanggal:'2027-03-20',jam:'08.00',pemateri:'Pak Yusuf',jenis:'Workshop'}
  ],
  praktikBaik:[
    {id:'pb1',judul:'Dinding Literasi Kelas 6',guruId:'g1',tanggal:'2026-11-10',ringkas:'Papan tulis kecil dari kalender bekas di tiap meja membuat semua murid menulis pendapat, bukan hanya yang berani bicara.'}
  ],
  refleksi:[], observasi:[], rtl:[],
  perilaku:[], perkembangan:[], komunikasi:[], dokumentasi:[], kelompok:[],
  presensi:{}, nilai:nilaiContoh(), jurnal:[], diferensiasi:[], rpm:[], analisisSoal:[],
  kktp:{'Bahasa Indonesia':70,'Bahasa Inggris':68,'IPAS':70},
  rapor:{ literasi:{nilai:1.92,target:2.10}, numerasi:{nilai:1.78,target:2.00}, karakter:{nilai:2.15,target:2.25}, iklimKeamanan:{nilai:2.30,target:2.40}, iklimInklusivitas:{nilai:2.05,target:2.20} },
  periodeLalu:{ label:'Semester 1', rata:{'Bahasa Indonesia':76,'Bahasa Inggris':72,'IPAS':74}, hadir:94 },
  evaluasiKur:[]
};
})();
