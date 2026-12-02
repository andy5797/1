import { Course, SessionData, StudentProfile } from '../types/lms';

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  nama: 'Nadia Kusuma Putri',
  nim: '049821573',
  programStudi: 'S1 Manajemen',
  fakultas: 'Fakultas Ekonomi dan Bisnis (FEB)',
  semester: '2026/2027 Ganjil (Masa 2026.2)',
  upbjj: 'UPBJJ-UT Jakarta',
};

const SESSION_PERIODS = [
  '28 Sep – 11 Okt 2026',
  '05 Okt – 18 Okt 2026',
  '12 Okt – 25 Okt 2026',
  '19 Okt – 01 Nov 2026',
  '26 Okt – 08 Nov 2026',
  '02 Nov – 15 Nov 2026',
  '09 Nov – 22 Nov 2026',
  '16 Nov – 29 Nov 2026',
];

interface TopicSeed {
  title: string;
  summary: string;
  keyPoints: string[];
  discussionPrompt: string;
  taskTitle?: string;
  taskInstructions?: string[];
  quizQuestions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

function buildSessionsFromSeeds(
  courseCode: string,
  courseName: string,
  tutorName: string,
  seeds: TopicSeed[],
  preFillCount = 0
): SessionData[] {
  return seeds.map((seed, idx) => {
    const sessionNumber = idx + 1;
    const isPreFilled = sessionNumber <= preFillCount;
    const hasTask = sessionNumber === 3 || sessionNumber === 5 || sessionNumber === 7;
    const taskNumber = sessionNumber === 3 ? 1 : sessionNumber === 5 ? 2 : 3;

    const task = hasTask
      ? {
          taskNumber: taskNumber as 1 | 2 | 3,
          title: seed.taskTitle || `Tugas Tutorial ${taskNumber}: Analisis Kasus ${courseName}`,
          instructions: seed.taskInstructions || [
            `Uraikan konsep utama yang dipelajari pada Sesi ${sessionNumber - 1} dan Sesi ${sessionNumber} secara sistematis.`,
            'Sertakan contoh penerapan nyata di lingkungan organisasi atau masyarakat Indonesia.',
            'Cantumkan sumber rujukan dari BMP UT maupun literatur ilmiah yang relevan.',
          ],
          deadline: `Minggu, ${sessionNumber === 3 ? '25 Okt' : sessionNumber === 5 ? '08 Nov' : '22 Nov'} 2026 · 23:59 WIB`,
          maxFileSizeMb: 5,
          status: 'belum' as const,
          answerText: '',
          fileName: null,
          fileSizeLabel: null,
          submittedAt: null,
          score: null,
        }
      : null;

    return {
      sessionNumber,
      title: seed.title,
      period: SESSION_PERIODS[idx] || 'Semester Berjalan',
      learningObjectives: [
        `Memahami konsep dasar dan landasan teori pada materi ${seed.title.toLowerCase()}.`,
        `Menganalisis studi kasus yang relevan dengan topik Sesi ${sessionNumber} pada mata kuliah ${courseName}.`,
        'Menyusun argumentasi akademis dengan merujuk pada Buku Materi Pokok (BMP).',
      ],
      initiationMaterial: {
        title: `Materi Inisiasi ${sessionNumber}: ${seed.title}`,
        bmpModule: `${courseCode} / Modul ${sessionNumber}`,
        summary: seed.summary,
        keyPoints: seed.keyPoints,
        readDone: isPreFilled,
      },
      attendance: {
        status: isPreFilled ? 'hadir' : 'belum',
        note: isPreFilled ? 'Sudah membaca inisiasi dan modul BMP.' : '',
        submittedAt: isPreFilled ? `${5 + idx} Okt 2026, 09:${12 + idx * 7} WIB` : null,
      },
      discussion: {
        prompt: seed.discussionPrompt,
        rubricHint:
          'Gunakan bahasa Indonesia baku, hindari salin-tempel langsung dari sumber lain, dan cantumkan minimal 1 rujukan BMP atau jurnal ilmiah.',
        status: isPreFilled ? 'terkirim' : 'belum',
        draftText: '',
        draftRef: '',
        submittedReplies: isPreFilled
          ? [
              {
                id: `${courseCode}-s${sessionNumber}-self-1`,
                author: DEFAULT_STUDENT_PROFILE.nama,
                role: 'Mahasiswa',
                content: `Berdasarkan pemahaman saya pada ${courseCode} Modul ${sessionNumber}, konsep "${seed.title}" menekankan pentingnya keterkaitan antara teori dan praktik lapangan. Penerapannya dapat dilihat dari bagaimana organisasi merumuskan langkah sistematis agar tujuan tercapai secara efektif dan efisien.`,
                references: `BMP ${courseCode} Modul ${sessionNumber}, Universitas Terbuka.`,
                submittedAt: `${6 + idx} Okt 2026, 19:24 WIB`,
              },
            ]
          : [],
        peerPosts: [
          {
            id: `${courseCode}-s${sessionNumber}-tutor`,
            author: tutorName,
            role: 'Tutor',
            content: `Selamat datang di Forum Diskusi Sesi ${sessionNumber}. Silakan sampaikan analisis Anda secara argumentatif dengan merujuk pada BMP ${courseCode} Modul ${sessionNumber} serta sertakan contoh konkret.`,
            submittedAt: `${1 + idx} Okt 2026, 08:00 WIB`,
          },
          {
            id: `${courseCode}-s${sessionNumber}-peer-1`,
            author: 'Rizky Ramadhan',
            role: 'Mahasiswa',
            content: `Izin menanggapi diskusi sesi ${sessionNumber}. Menurut kajian dalam modul BMP, pendekatan konseptual harus disesuaikan dengan konteks operasional di lapangan agar hasilnya terukur.`,
            references: `BMP ${courseCode} Edisi 2, Hal. ${sessionNumber * 12 + 4}.`,
            submittedAt: `${3 + idx} Okt 2026, 14:18 WIB`,
          },
        ],
      },
      task,
      quiz: {
        title: `Tes Formatif Sesi ${sessionNumber}`,
        questions: seed.quizQuestions.map((q, qIdx) => ({
          id: `${courseCode}-s${sessionNumber}-q${qIdx + 1}`,
          ...q,
        })),
        answers: isPreFilled
          ? seed.quizQuestions.reduce<Record<string, number>>((acc, q, qIdx) => {
              acc[`${courseCode}-s${sessionNumber}-q${qIdx + 1}`] = q.correctIndex;
              return acc;
            }, {})
          : {},
        submitted: isPreFilled,
        score: isPreFilled ? 100 : null,
        submittedAt: isPreFilled ? `${7 + idx} Okt 2026, 20:10 WIB` : null,
      },
    };
  });
}

const EKMA_SEEDS: TopicSeed[] = [
  {
    title: 'Konsep Dasar Manajemen dan Organisasi',
    summary:
      'Membahas pengertian manajemen sebagai proses perencanaan, pengorganisasian, pengarahan, dan pengendalian sumber daya organisasi untuk mencapai sasaran secara efektif dan efisien.',
    keyPoints: [
      'Fungsi manajemen (POAC): Planning, Organizing, Actuating, Controlling',
      'Tingkatan manajer: Lini pertama, menengah, dan puncak',
      'Keterampilan manajerial: Teknis, manusiawi, dan konseptual',
    ],
    discussionPrompt:
      'Jelaskan perbedaan antara efektivitas dan efisiensi dalam praktik manajemen modern, lalu berikan satu contoh nyata dari organisasi atau perusahaan yang Anda ketahui!',
    quizQuestions: [
      {
        question: 'Melakukan pekerjaan yang tepat guna mencapai tujuan organisasi disebut sebagai konsep...',
        options: ['Efisiensi', 'Efektivitas', 'Produktivitas', 'Rasionalitas'],
        correctIndex: 1,
        explanation: 'Efektivitas berfokus pada pencapaian sasaran atau melakukan pekerjaan yang tepat (doing the right things).',
      },
      {
        question: 'Keterampilan yang paling dominan dibutuhkan oleh manajer tingkat puncak adalah...',
        options: ['Keterampilan teknis', 'Keterampilan klerikal', 'Keterampilan konseptual', 'Keterampilan mekanik'],
        correctIndex: 2,
        explanation: 'Manajer puncak membutuhkan keterampilan konseptual untuk melihat organisasi secara menyeluruh dan merumuskan strategi jangka panjang.',
      },
      {
        question: 'Siapa tokoh yang merumuskan 14 prinsip manajemen klasik dalam teori administrasi?',
        options: ['Frederick W. Taylor', 'Henri Fayol', 'Max Weber', 'Elton Mayo'],
        correctIndex: 1,
        explanation: 'Henri Fayol merumuskan 14 prinsip manajemen termasuk pembagian kerja, wewenang, dan kesatuan komando.',
      },
    ],
  },
  {
    title: 'Lingkungan Organisasi dan Tanggung Jawab Sosial',
    summary:
      'Menguraikan lingkungan eksternal langsung dan tidak langsung yang memengaruhi keputusan manajerial, serta etika bisnis dan Corporate Social Responsibility (CSR).',
    keyPoints: [
      'Lingkungan tugas (pelanggan, pemasok, pesaing, regulator)',
      'Lingkungan umum (ekonomi, teknologi, demografi, sosial budaya)',
      'Etika manajerial dan prinsip tanggung jawab sosial perusahaan',
    ],
    discussionPrompt:
      'Bagaimana perubahan teknologi digital sebagai bagian dari lingkungan umum memengaruhi model bisnis UMKM di Indonesia? Jelaskan dengan pendekatan analisis lingkungan eksternal.',
    quizQuestions: [
      {
        question: 'Pemasok, pelanggan, dan pesaing merupakan bagian dari...',
        options: ['Lingkungan internal', 'Lingkungan tugas (mikro)', 'Lingkungan makro', 'Struktur organisasi'],
        correctIndex: 1,
        explanation: 'Lingkungan tugas adalah elemen eksternal yang berinteraksi langsung dengan operasional organisasi sehari-hari.',
      },
      {
        question: 'Program pelestarian lingkungan oleh perusahaan di luar kewajiban hukum termasuk wujud...',
        options: ['Efisiensi biaya', 'Tanggung jawab sosial perusahaan', 'Monopoli pasar', 'Sentralisasi wewenang'],
        correctIndex: 1,
        explanation: 'CSR mencerminkan komitmen sukarela organisasi untuk berkontribusi pada keberlanjutan sosial dan lingkungan.',
      },
      {
        question: 'Budaya organisasi yang kuat ditandai oleh...',
        options: ['Banyaknya aturan tertulis saja', 'Nilai inti yang dipahami dan dianut luas oleh anggota', 'Struktur gaji yang seragam', 'Ketiadaan persaingan internal'],
        correctIndex: 1,
        explanation: 'Budaya organisasi yang kuat terbentuk ketika nilai-nilai bersama diinternalisasi secara konsisten oleh seluruh anggota.',
      },
    ],
  },
  {
    title: 'Perencanaan Strategis dan Pengambilan Keputusan',
    summary:
      'Mengkaji proses penetapan tujuan organisasi, penyusunan strategi tingkat korporasi dan bisnis, serta model rasional pengambilan keputusan manajerial.',
    keyPoints: [
      'Hirarki perencanaan: Visi, Misi, Tujuan, Strategi, dan Rencana Operasional',
      'Analisis SWOT untuk memetakan kekuatan, kelemahan, peluang, dan ancaman',
      'Tahapan pengambilan keputusan rasional dan bias kognitif',
    ],
    discussionPrompt:
      'Mengapa manajer perlu membedakan antara keputusan terprogram (programmed) dan tidak terprogram (non-programmed)? Berikan ilustrasi penerapannya pada situasi krisis.',
    taskTitle: 'Tugas 1: Analisis Perencanaan Strategis & Pengambilan Keputusan UMKM',
    taskInstructions: [
      'Pilih satu unit usaha lokal (UMKM atau perusahaan jasa/ritel) di sekitar Anda.',
      'Susun analisis SWOT sederhana (minimal 2 poin per elemen) berdasarkan kondisi usaha tersebut.',
      'Rekomendasikan 2 keputusan strategis yang dapat diambil oleh pengelola untuk 1 tahun ke depan beserta alasan teoritisnya (merujuk Modul 3 EKMA4116).',
    ],
    quizQuestions: [
      {
        question: 'Keputusan rutin yang memiliki prosedur baku untuk menanganinya disebut...',
        options: ['Keputusan strategis', 'Keputusan terprogram', 'Keputusan intuitif', 'Keputusan darurat'],
        correctIndex: 1,
        explanation: 'Keputusan terprogram bersifat berulang dan dapat ditangani melalui kebijakan, aturan, atau SOP.',
      },
      {
        question: 'Dalam analisis SWOT, faktor eksternal yang menguntungkan bagi organisasi disebut...',
        options: ['Strengths', 'Weaknesses', 'Opportunities', 'Threats'],
        correctIndex: 2,
        explanation: 'Opportunities (peluang) merupakan kondisi eksternal yang dapat dimanfaatkan untuk pertumbuhan organisasi.',
      },
      {
        question: 'Langkah pertama dalam proses pengambilan keputusan rasional adalah...',
        options: ['Memilih alternatif terbaik', 'Identifikasi masalah', 'Evaluasi hasil', 'Implementasi keputusan'],
        correctIndex: 1,
        explanation: 'Pengambilan keputusan selalu diawali dengan mengenali dan mendefinisikan masalah secara akurat.',
      },
    ],
  },
  {
    title: 'Pengorganisasian dan Desain Struktur Organisasi',
    summary:
      'Menjelaskan cara membagi tugas, mengelompokkan pekerjaan (departementalisasi), rentang kendali, wewenang, serta sentralisasi vs desentralisasi.',
    keyPoints: [
      'Departementalisasi fungsional, produk, geografis, dan matriks',
      'Rentang kendali (span of control) dan rantai komando',
      'Pendelegasian wewenang dan akuntabilitas',
    ],
    discussionPrompt:
      'Dalam kondisi perusahaan yang bergerak cepat seperti perusahaan rintisan teknologi, struktur organisasi mana yang lebih tepat: mekanistik atau organik? Jelaskan alasannya.',
    quizQuestions: [
      {
        question: 'Jumlah bawahan yang dapat diawasi secara efektif oleh seorang manajer disebut...',
        options: ['Rantai komando', 'Rentang kendali', 'Sentralisasi', 'Formalisasi'],
        correctIndex: 1,
        explanation: 'Rentang kendali (span of control) menentukan berapa banyak bawahan langsung yang melapor kepada satu manajer.',
      },
      {
        question: 'Struktur organisasi yang menggabungkan departemen fungsional dan proyek disebut struktur...',
        options: ['Lini sederhana', 'Matriks', 'Divisional tunggal', 'Birokrasi kaku'],
        correctIndex: 1,
        explanation: 'Struktur matriks memadukan jalur pelaporan fungsional dan proyek/produk secara bersamaan.',
      },
      {
        question: 'Jika kewenangan pengambilan keputusan terkonsentrasi pada manajemen puncak, organisasi bersifat...',
        options: ['Desentralisasi', 'Sentralisasi', 'Otonom', 'Organik'],
        correctIndex: 1,
        explanation: 'Sentralisasi berarti otoritas keputusan utama tetap berada di tingkat pimpinan atas.',
      },
    ],
  },
  {
    title: 'Motivasi Kerja dan Kepemimpinan',
    summary:
      'Membahas teori motivasi klasik hingga kontemporer (Maslow, Herzberg, McClelland) serta gaya kepemimpinan transaksional dan transformasional.',
    keyPoints: [
      'Hirarki kebutuhan Maslow dan Teori Dua Faktor Herzberg',
      'Kepemimpinan situasional dan transformasional',
      'Membangun keterlibatan dan kepuasan kerja tim',
    ],
    discussionPrompt:
      'Menurut Teori Dua Faktor Herzberg, mengapa kenaikan gaji saja belum tentu menciptakan kepuasan kerja jangka panjang bagi karyawan?',
    taskTitle: 'Tugas 2: Studi Kasus Desain Struktur Organisasi dan Motivasi Tim',
    taskInstructions: [
      'Jelaskan permasalahan motivasi yang sering muncul pada tim kerja jarak jauh (remote/hybrid).',
      'Kaitkan analisis Anda dengan minimal dua teori motivasi pada Modul 5 EKMA4116.',
      'Rancang 3 langkah konkret yang dapat dilakukan manajer untuk menjaga kinerja tim tetap tinggi.',
    ],
    quizQuestions: [
      {
        question: 'Dalam teori Herzberg, kondisi kerja dan kebijakan perusahaan termasuk kelompok...',
        options: ['Faktor motivator', 'Faktor higiene (hygiene factors)', 'Aktualisasi diri', 'Kebutuhan prestasi'],
        correctIndex: 1,
        explanation: 'Faktor higiene mencegah ketidakpuasan, tetapi tidak otomatis menghasilkan motivasi tinggi.',
      },
      {
        question: 'Pemimpin yang menginspirasi pengikut untuk melampaui kepentingan pribadi demi visi bersama disebut...',
        options: ['Kepemimpinan otokratis', 'Kepemimpinan transformasional', 'Kepemimpinan laissez-faire', 'Kepemimpinan pasif'],
        correctIndex: 1,
        explanation: 'Pemimpin transformasional mendorong perubahan positif melalui visi, keteladanan, dan pemberdayaan.',
      },
      {
        question: 'Teori kebutuhan McClelland mencakup kebutuhan akan prestasi, kekuasaan, dan...',
        options: ['Keamanan', 'Afiliasi', 'Kompensasi', 'Istirahat'],
        correctIndex: 1,
        explanation: 'Tiga kebutuhan McClelland adalah nAch (prestasi), nPow (kekuasaan), dan nAff (afiliasi).',
      },
    ],
  },
  {
    title: 'Komunikasi Organisasi dan Kerja Sama Tim',
    summary:
      'Mengulas proses komunikasi efektif dalam organisasi, saluran formal dan informal, hambatan komunikasi, serta dinamika perkembangan kelompok kerja.',
    keyPoints: [
      'Arah komunikasi: ke bawah, ke atas, horizontal, dan diagonal',
      'Hambatan semantik, persepsi selektif, dan beban informasi berlebih',
      'Tahapan perkembangan tim: Forming, Storming, Norming, Performing',
    ],
    discussionPrompt:
      'Bagaimana cara seorang manajer mengatasi miskomunikasi lintas departemen akibat perbedaan istilah teknis atau ego sektoral?',
    quizQuestions: [
      {
        question: 'Tahap ketika anggota tim mulai merumuskan aturan main dan membangun kohesivitas adalah...',
        options: ['Forming', 'Storming', 'Norming', 'Adjourning'],
        correctIndex: 2,
        explanation: 'Pada tahap Norming, norma tim terbentuk dan rasa kebersamaan mulai stabil.',
      },
      {
        question: 'Komunikasi antara manajer pemasaran dan manajer produksi pada level sejajar disebut komunikasi...',
        options: ['Vertikal ke atas', 'Horizontal', 'Eksternal', 'Non-formal'],
        correctIndex: 1,
        explanation: 'Komunikasi horizontal terjadi antarposisi pada tingkat hirarki yang setara.',
      },
      {
        question: 'Salah satu cara paling efektif memastikan pesan dipahami sesuai maksud pengirim adalah...',
        options: ['Menghindari umpan balik', 'Menggunakan umpan balik aktif (active feedback)', 'Memperbanyak memo satu arah', 'Menggunakan jargon teknis'],
        correctIndex: 1,
        explanation: 'Umpan balik memverifikasi bahwa pesan diterima dan ditafsirkan secara akurat oleh penerima.',
      },
    ],
  },
  {
    title: 'Pengendalian Manajemen dan Pengukuran Kinerja',
    summary:
      'Menjelaskan proses pengendalian (menetapkan standar, mengukur kinerja, membandingkan, dan tindakan korektif) serta instrumen seperti Balanced Scorecard.',
    keyPoints: [
      'Pengendalian umpan maju (feedforward), berbarengan (concurrent), dan umpan balik (feedback)',
      'Empat perspektif Balanced Scorecard',
      'Pengendalian anggaran dan mutu operasional',
    ],
    discussionPrompt:
      'Mengapa pengendalian umpan maju (feedforward control) dianggap lebih hemat biaya dibandingkan pengendalian umpan balik?',
    taskTitle: 'Tugas 3: Rancangan Indikator Pengendalian Kinerja (Balanced Scorecard)',
    taskInstructions: [
      'Buat rancangan indikator kinerja utama (KPI) untuk sebuah organisasi layanan publik atau bisnis ritel.',
      'Lengkapi minimal 1 indikator untuk masing-masing dari 4 perspektif Balanced Scorecard (Keuangan, Pelanggan, Proses Internal, Pembelajaran & Pertumbuhan).',
      'Jelaskan mekanisme tindak lanjut apabila realisasi tidak mencapai target yang ditetapkan.',
    ],
    quizQuestions: [
      {
        question: 'Pemeriksaan bahan baku sebelum proses produksi dimulai merupakan contoh pengendalian...',
        options: ['Umpan balik (feedback)', 'Umpan maju (feedforward)', 'Korektif akhir', 'Pasca-penjualan'],
        correctIndex: 1,
        explanation: 'Feedforward control mengantisipasi penyimpangan sebelum aktivitas berlangsung.',
      },
      {
        question: 'Balanced Scorecard menilai kinerja organisasi tidak hanya dari aspek keuangan, tetapi juga...',
        options: ['Pelanggan, proses internal, dan pembelajaran & pertumbuhan', 'Jumlah cabang saja', 'Harga saham harian saja', 'Jumlah karyawan tetap'],
        correctIndex: 0,
        explanation: 'Balanced Scorecard menyeimbangkan ukuran finansial dan non-finansial secara komprehensif.',
      },
      {
        question: 'Langkah terakhir dalam siklus dasar pengendalian adalah...',
        options: ['Menentukan visi', 'Melakukan tindakan korektif bila terjadi penyimpangan', 'Merekrut manajer baru', 'Menghapus standar'],
        correctIndex: 1,
        explanation: 'Jika terdapat deviasi signifikan antara kinerja aktual dan standar, manajer mengambil tindakan korektif.',
      },
    ],
  },
  {
    title: 'Inovasi, Manajemen Perubahan, dan Kewirausahaan',
    summary:
      'Merangkum pengelolaan perubahan organisasional menurut Kurt Lewin, resistensi terhadap perubahan, dan peran inovasi dalam keunggulan bersaing berkelanjutan.',
    keyPoints: [
      'Model perubahan Kurt Lewin: Unfreezing, Changing, Refreezing',
      'Penyebab resistensi perubahan dan strategi mengatasinya',
      'Kewirausahaan korporat (intrapreneurship) dan inovasi berkelanjutan',
    ],
    discussionPrompt:
      'Sebagai penutup mata kuliah Manajemen, menurut Anda tantangan terbesar apa yang dihadapi manajer dalam mendorong budaya inovasi di organisasi tradisional?',
    quizQuestions: [
      {
        question: 'Tahap mencairkan kebiasaan lama agar organisasi siap menerima perubahan dalam model Lewin disebut...',
        options: ['Refreezing', 'Unfreezing', 'Transforming', 'Benchmarking'],
        correctIndex: 1,
        explanation: 'Unfreezing mempersiapkan individu dan sistem untuk meninggalkan pola lama menuju perubahan.',
      },
      {
        question: 'Upaya menumbuhkan semangat kewirausahaan di dalam organisasi yang sudah mapan disebut...',
        options: ['Outplacement', 'Intrapreneurship', 'Franchising', 'Downsizing'],
        correctIndex: 1,
        explanation: 'Intrapreneurship memberi ruang bagi karyawan untuk berinovasi layaknya wirausahawan di dalam perusahaan.',
      },
      {
        question: 'Salah satu cara mengurangi resistensi karyawan terhadap sistem kerja baru adalah...',
        options: ['Mengumumkan mendadak tanpa sosialisasi', 'Melibatkan karyawan dalam proses perencanaan perubahan', 'Menghilangkan pelatihan', 'Mengabaikan keluhan tim'],
        correctIndex: 1,
        explanation: 'Partisipasi dan komunikasi terbuka meningkatkan rasa memiliki dan menurunkan penolakan.',
      },
    ],
  },
];

function createGenericSeeds(courseName: string): TopicSeed[] {
  const topics = [
    `Pengantar dan Ruang Lingkup ${courseName}`,
    `Kerangka Konseptual dan Landasan Teori ${courseName}`,
    `Metodologi Analisis dan Studi Pendekatan`,
    `Struktur, Proses, dan Dinamika Penerapan`,
    `Studi Kasus Kontemporer di Indonesia`,
    `Evaluasi Kritis dan Pemecahan Masalah`,
    `Integrasi Lintas Bidang dan Pengembangan`,
    `Sintesis Materi dan Refleksi Akhir`,
  ];

  return topics.map((title, idx) => ({
    title,
    summary: `Ringkasan materi Sesi ${idx + 1} pada mata kuliah ${courseName}. Sesi ini membahas ${title.toLowerCase()} secara sistematis sesuai capaian pembelajaran Buku Materi Pokok (BMP) Universitas Terbuka.`,
    keyPoints: [
      `Konsep inti ${title.toLowerCase()} pada Modul ${idx + 1}`,
      `Keterkaitan teori dengan praktik nyata di masyarakat dan dunia kerja`,
      `Indikator pemahaman untuk persiapan diskusi, tugas, dan UAS`,
    ],
    discussionPrompt: `Berdasarkan bahan ajar Sesi ${idx + 1} (${title}), kemukakan analisis Anda mengenai tantangan utama penerapannya di Indonesia dan sertakan minimal satu rujukan akademik.`,
    taskTitle:
      idx === 2 || idx === 4 || idx === 6
        ? `Tugas Tutorial ${idx === 2 ? 1 : idx === 4 ? 2 : 3}: Kajian ${title}`
        : undefined,
    quizQuestions: [
      {
        question: `Fokus utama pembahasan pada Sesi ${idx + 1} mata kuliah ${courseName} adalah...`,
        options: [
          title,
          'Pengarsipan administratif semata',
          'Materi di luar kurikulum BMP',
          'Aspek teknis yang tidak terkait teori',
        ],
        correctIndex: 0,
        explanation: `Sesi ${idx + 1} secara spesifik dirancang untuk menguasai kompetensi pada topik ${title}.`,
      },
      {
        question: 'Sumber belajar primer yang wajib dirujuk mahasiswa dalam Tutorial Online UT adalah...',
        options: [
          'Blog pribadi tanpa referensi',
          'Buku Materi Pokok (BMP) / Ruang Baca Virtual UT',
          'Komentar media sosial',
          'Catatan tidak terverifikasi',
        ],
        correctIndex: 1,
        explanation: 'BMP UT menjadi rujukan utama penyusunan jawaban diskusi dan tugas tutorial.',
      },
      {
        question: 'Untuk memperoleh nilai optimal pada forum diskusi UT, tanggapan mahasiswa sebaiknya...',
        options: [
          'Menyalin jawaban teman',
          'Singkat tanpa argumentasi',
          'Argumentatif, orisinal, dan menyertakan sumber referensi',
          'Dikirim setelah sesi berakhir',
        ],
        correctIndex: 2,
        explanation: 'Orisinalitas, ketepatan konsep, dan kejelasan rujukan menjadi kriteria utama penilaian Tuton.',
      },
    ],
  }));
}

export function createCourseObject(params: {
  code: string;
  name: string;
  sks: number;
  classGroup: string;
  tutorName: string;
}): Course {
  const code = params.code.trim().toUpperCase();
  const id = `${code.toLowerCase()}-${Date.now()}`;
  return {
    id,
    code,
    name: params.name.trim(),
    sks: params.sks,
    classGroup: params.classGroup.trim() || 'Kelas 101',
    tutorName: params.tutorName.trim() || 'Tim Tutor UT',
    activeSession: 1,
    sessions: buildSessionsFromSeeds(
      code,
      params.name.trim(),
      params.tutorName.trim() || 'Tim Tutor UT',
      createGenericSeeds(params.name.trim()),
      0
    ),
  };
}

export const INITIAL_COURSES: Course[] = [
  {
    id: 'ekma4116',
    code: 'EKMA4116',
    name: 'Manajemen',
    sks: 4,
    classGroup: 'Kelas 104',
    tutorName: 'Dr. Hendra Wijaya, M.M.',
    activeSession: 3,
    sessions: buildSessionsFromSeeds(
      'EKMA4116',
      'Manajemen',
      'Dr. Hendra Wijaya, M.M.',
      EKMA_SEEDS,
      2
    ),
  },
  {
    id: 'isip4110',
    code: 'ISIP4110',
    name: 'Pengantar Sosiologi',
    sks: 3,
    classGroup: 'Kelas 218',
    tutorName: 'Dra. Ratna Sari Dewi, M.Si.',
    activeSession: 2,
    sessions: buildSessionsFromSeeds(
      'ISIP4110',
      'Pengantar Sosiologi',
      'Dra. Ratna Sari Dewi, M.Si.',
      createGenericSeeds('Pengantar Sosiologi'),
      1
    ),
  },
  {
    id: 'mkwu4108',
    code: 'MKWU4108',
    name: 'Bahasa Indonesia',
    sks: 3,
    classGroup: 'Kelas 312',
    tutorName: 'Budi Santoso, M.Pd.',
    activeSession: 1,
    sessions: buildSessionsFromSeeds(
      'MKWU4108',
      'Bahasa Indonesia',
      'Budi Santoso, M.Pd.',
      createGenericSeeds('Bahasa Indonesia'),
      0
    ),
  },
  {
    id: 'msim4203',
    code: 'MSIM4203',
    name: 'Algoritma dan Pemrograman',
    sks: 3,
    classGroup: 'Kelas 109',
    tutorName: 'Ir. Dimas Pratama, M.Kom.',
    activeSession: 1,
    sessions: buildSessionsFromSeeds(
      'MSIM4203',
      'Algoritma dan Pemrograman',
      'Ir. Dimas Pratama, M.Kom.',
      createGenericSeeds('Algoritma dan Pemrograman'),
      0
    ),
  },
];
