import type { Dictionary } from ".";

/** Every word the site shows or a screen reader announces, in Malay. */
export const ms: Dictionary = {
  language: { name: "Bahasa Melayu", code: "BM" },
  site: {
    name: "Permit Contoh",
    agency: "Nama agensi",
  },
  skipLink: "Langkau ke kandungan utama",
  masthead: {
    title: "Portal Rasmi Kerajaan Malaysia",
    trigger: "Kenal pasti begini",
    domain: {
      title: "Laman web rasmi kerajaan berakhir dengan .gov.my",
      text: "Jika pautan tidak berakhir dengan .gov.my, keluar dari laman web dengan segera walaupun ia kelihatan serupa.",
    },
    https: {
      title: "Laman web yang selamat menggunakan HTTPS",
      text: "Cari kunci atau https:// sebagai langkah berjaga-jaga tambahan. Jika tidak ada, jangan kongsi sebarang maklumat sensitif.",
    },
  },
  navbar: {
    navigation: "Utama",
    menu: "Menu",
    home: "Laman utama",
  },
  breadcrumb: "Laluan halaman",
  theme: { light: "Tema: terang", dark: "Tema: gelap" },
  footer: {
    links: "Pautan pantas",
    copyright: "Hak Cipta Terpelihara",
  },
  notFound: {
    title: "Halaman tidak dijumpai",
    description:
      "Tiada halaman di alamat ini. Alamat itu mungkin tersalah taip, atau halaman itu mungkin telah dipindahkan.",
    action: "Pergi ke laman utama",
  },
  login: {
    title: "Log masuk",
    description:
      "Masukkan alamat e-mel dan kata laluan anda untuk membuka papan pemuka.",
    email: {
      label: "Alamat e-mel",
      errors: {
        missing: "Masukkan alamat e-mel anda",
        malformed:
          "Masukkan alamat e-mel dalam format yang betul, seperti nama@example.com",
      },
    },
    password: {
      label: "Kata laluan",
      errors: { missing: "Masukkan kata laluan anda" },
    },
    action: "Log masuk",
    noAccount: "Baru di sini?",
    register: "Daftar akaun",
  },
  register: {
    title: "Daftar akaun",
    description:
      "Gunakan akaun anda untuk menghantar permohonan dan mengikutinya.",
    name: {
      label: "Nama penuh",
      errors: { missing: "Masukkan nama penuh anda" },
    },
    password: {
      label: "Kata laluan",
      hint: "Sekurang-kurangnya 12 aksara",
      show: "Tunjukkan kata laluan",
      hide: "Sembunyikan kata laluan",
      errors: {
        missing: "Masukkan kata laluan",
        short: "Masukkan kata laluan dengan sekurang-kurangnya 12 aksara",
      },
    },
    terms: {
      label: "Saya bersetuju dengan terma penggunaan",
      link: "Baca terma penggunaan (dibuka dalam tab baharu)",
      errors: {
        missing: "Anda perlu bersetuju dengan terma penggunaan untuk mendaftar",
      },
    },
    action: "Daftar",
    hasAccount: "Sudah mempunyai akaun?",
    signIn: "Log masuk",
    code: {
      title: "Semak e-mel anda",
      description: "Masukkan kod 6 digit yang kami hantar ke {email}.",
      notice: {
        title: "Ini hanya contoh, jadi tiada e-mel dihantar",
        text: "Masukkan mana-mana 6 digit untuk meneruskan. Tiada akaun dicipta.",
      },
      label: "Kod",
      errors: {
        missing: "Masukkan kod daripada e-mel itu",
        malformed: "Masukkan kesemua 6 digit kod itu",
      },
      action: "Sahkan",
      changeEmail: "Guna alamat e-mel lain",
    },
  },
  terms: {
    title: "Terma penggunaan",
    description:
      "Terma ini hanya contoh. Gantikannya dengan terma yang diluluskan oleh agensi anda.",
    sections: [
      {
        title: "Menggunakan perkhidmatan ini",
        text: "Nyatakan siapa yang boleh menggunakan perkhidmatan ini, dan untuk tujuan apa.",
      },
      {
        title: "Akaun anda",
        text: "Nyatakan cara pengguna perlu menjaga keselamatan akaun mereka, dan bila anda boleh menutupnya.",
      },
      {
        title: "Maklumat anda",
        text: "Nyatakan maklumat yang dikumpul dan sebabnya, dan sertakan pautan ke notis privasi anda.",
      },
    ],
  },
  apply: {
    title: "Mohon permit",
    description:
      "Jawab soalan tentang permit anda, semak jawapan anda dan hantarkannya.",
    memory:
      "Jawab semua soalan sekali gus. Jika anda memuat semula atau meninggalkan halaman ini, jawapan anda akan hilang.",
    steps: {
      name: "Langkah permohonan anda",
      progress: "Langkah {step} daripada {steps}",
      completed: "Selesai",
      applicant: "Tentang anda",
      activity: "Aktiviti",
      documents: "Dokumen",
      review: "Semak jawapan anda",
    },
    fields: {
      name: "Nama penuh",
      email: "Alamat e-mel",
      kind: "Permit ini untuk siapa?",
      organisation: "Nama organisasi",
      activity: "Jenis aktiviti",
      place: "Negeri atau Wilayah Persekutuan",
      start: "Hari pertama",
      end: "Hari terakhir",
      description: "Apa yang akan berlangsung",
      plan: "Pelan tempat",
      notes: "Maklumat lain (pilihan)",
    },
    hints: {
      email: "Kami menghantar keputusan ke alamat ini",
      description:
        "Nyatakan perkara yang akan dilakukan di sana, dan jangkaan bilangan orang",
      plan: "Tunjukkan pintu masuk, pentas atau gerai, dan tempat orang akan berdiri.",
      planTypes: "PDF, JPG atau PNG, sehingga 4 MB",
      notes: "Jangan sertakan nombor kad pengenalan",
    },
    kinds: {
      self: { label: "Diri saya", hint: "Anda menganjurkan aktiviti ini" },
      organisation: {
        label: "Organisasi",
        hint: "Seperti syarikat, sekolah atau persatuan",
      },
    },
    activities: {
      event: "Acara",
      filming: "Penggambaran",
      market: "Pasar atau gerai",
      exhibition: "Pameran",
    },
    menus: {
      choose: "Pilih",
      search: "Cari",
      noResults: "Tiada hasil",
    },
    count: {
      left: "Baki aksara: {count}",
      over: "Aksara melebihi had: {count}",
    },
    files: { choose: "Pilih fail", remove: "Buang fail" },
    errors: {
      name: { missing: "Masukkan nama penuh anda" },
      email: {
        missing: "Masukkan alamat e-mel anda",
        malformed:
          "Masukkan alamat e-mel dalam format yang betul, seperti nama@example.com",
      },
      kind: { missing: "Pilih permit ini untuk siapa" },
      organisation: { missing: "Masukkan nama organisasi" },
      activity: { missing: "Pilih jenis aktiviti" },
      place: { missing: "Pilih negeri atau Wilayah Persekutuan" },
      start: {
        missing: "Masukkan hari pertama",
        past: "Masukkan hari pertama yang bermula hari ini atau selepasnya",
      },
      end: {
        missing: "Masukkan hari terakhir",
        early: "Masukkan hari terakhir yang bukan sebelum hari pertama",
      },
      description: {
        missing: "Nyatakan apa yang akan berlangsung",
        long: "Pendekkan kepada 200 aksara atau kurang",
      },
      plan: {
        missing: "Pilih pelan tempat",
        type: "Pilih fail PDF, JPG atau PNG",
        size: "Pilih fail bersaiz 4 MB atau kurang",
      },
    },
    next: "Teruskan",
    back: "Kembali",
    change: "Ubah",
    notGiven: "Tidak diberikan",
    send: "Hantar permohonan",
    sending: "Sedang menghantar…",
    failed: {
      title: "Permohonan anda tidak dihantar",
      text: "Semak sambungan anda, kemudian hantar semula. Jawapan anda masih ada di sini.",
    },
    sent: {
      title: "Permohonan dihantar",
      reference: "Nombor rujukan anda:",
      notice: {
        title: "Ini hanya contoh, jadi tiada apa-apa dihantar atau disimpan",
        text: "Semua orang mendapat nombor rujukan ini, dan tiada sesiapa menyemak permohonan itu.",
      },
      next: {
        title: "Langkah seterusnya",
        text: "Pegawai akan menyemak permohonan anda. Log masuk semula untuk melihat keputusannya.",
      },
      dashboard: "Pergi ke papan pemuka",
    },
  },
  dashboard: {
    title: "Papan pemuka",
    description:
      "Lihat permohonan yang diterima oleh perkhidmatan ini, mengikut status.",
    apply: "Permohonan baharu",
    signOut: "Log keluar",
    totals: "Jumlah mengikut status",
    applications: "Permohonan",
    found: "Permohonan ditemui: {matches}. Halaman {page} daripada {pages}.",
    noMatches: "Tiada permohonan yang sepadan",
    notice: {
      title:
        "Amaran: data contoh, pada halaman yang terbuka kepada sesiapa sahaja",
      text: "Semua permohonan ini rekaan semata-mata. Sesiapa sahaja boleh membuka halaman ini sehingga anda menambah pengesahan pengguna, jadi jangan paparkan rekod sebenar di sini sebelum itu.",
    },
    all: "Semua",
    pagination: {
      name: "Halaman permohonan",
      previous: "Halaman sebelumnya",
      next: "Halaman seterusnya",
      page: "Halaman {page}",
      more: "Halaman lain",
    },
    statuses: {
      new: "Baharu",
      "in-review": "Dalam semakan",
      approved: "Diluluskan",
      rejected: "Ditolak",
      withdrawn: "Ditarik balik",
    },
    columns: {
      reference: "Rujukan",
      applicant: "Pemohon",
      submitted: "Tarikh dihantar",
      status: "Status",
    },
  },
  application: {
    title: "Permohonan {reference}",
    description:
      "Lihat maklumat permohonan ini, dan perkara yang masih perlu dilakukan.",
    back: "Kembali ke papan pemuka",
    details: "Butiran",
    tasks: {
      title: "Sebelum keputusan",
      details: {
        title: "Semak butiran",
        hint: "Butiran tidak boleh diubah selepas semakan bermula",
      },
      terms: { title: "Baca terma penggunaan" },
      decision: {
        title: "Dapatkan keputusan",
        hint: "Pegawai membuat keputusan selepas semakan tamat",
      },
      completed: "Selesai",
      incomplete: "Belum selesai",
      notYet: "Belum boleh dimulakan",
    },
    withdraw: {
      action: "Tarik balik permohonan",
      title: "Tarik balik permohonan ini?",
      description:
        "Tiada sesiapa akan menyemak {reference}. Untuk mendapatkan permit, anda perlu memohon semula.",
      cancel: "Kekalkan",
      confirm: "Tarik balik",
      done: {
        title: "Permintaan diterima",
        description: "Ini hanya contoh, jadi status permohonan itu kekal sama.",
      },
      failed: {
        title: "Permohonan itu tidak ditarik balik",
        description: "Semak sambungan anda, kemudian cuba lagi.",
      },
    },
  },
  toasts: {
    region: "Pemberitahuan ({hotkey})",
    message: "Pemberitahuan",
    close: "Tutup",
  },
  home: {
    hero: {
      description:
        "Mohon permit dalam talian, dan ikuti permohonan anda sehingga ia diputuskan.",
      action: "Mulakan permohonan anda",
    },
    highlights: {
      title: "Apa yang boleh anda lakukan",
      apply: {
        title: "Mohon pada bila-bila masa",
        text: "Hantar permohonan anda dalam talian, siang atau malam, tanpa perlu ke pejabat.",
      },
      follow: {
        title: "Ikuti permohonan anda",
        text: "Lihat sama ada ia baharu, dalam semakan atau telah diputuskan.",
      },
      language: {
        title: "Guna bahasa anda",
        text: "Tukar antara bahasa Inggeris dan bahasa Melayu di mana-mana halaman.",
      },
    },
    howItWorks: {
      title: "Cara memohon",
      signIn: {
        title: "Log masuk",
        text: "Gunakan alamat e-mel dan kata laluan anda.",
      },
      send: {
        title: "Hantar permohonan anda",
        text: "Jawab soalan tentang permit anda, semak jawapan anda dan hantarkannya.",
      },
      decision: {
        title: "Dapatkan keputusan",
        text: "Pegawai akan menyemak permohonan anda. Log masuk semula untuk melihat keputusannya.",
      },
    },
  },
};
