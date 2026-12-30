import type { Dictionary } from ".";

/** Every word the site shows or a screen reader announces, in Malay. */
export const ms: Dictionary = {
  language: { name: "Bahasa Melayu", code: "BM" },
  site: {
    name: "Nama perkhidmatan",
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
    included: "Apa yang disertakan",
  },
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
  },
  dashboard: {
    title: "Papan pemuka",
    description:
      "Lihat permohonan yang diterima oleh perkhidmatan ini, mengikut status.",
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
  home: {
    title: "Perkhidmatan kerajaan baharu anda bermula di sini",
    description:
      "Halaman ini mengisi tempat halaman anda sendiri. Tukar teksnya, kemudian bina perkhidmatan anda di sekelilingnya.",
    action: "Lihat apa yang disertakan",
    included: {
      title: "Apa yang disertakan",
      frame: {
        title: "Bingkai halaman",
        text: "Setiap halaman bermula dengan pautan langkau, Masthead dan Navbar, dan berakhir dengan Footer.",
      },
      text: {
        title: "Teks di satu tempat",
        text: "Semua perkataan di laman ini datang daripada satu kamus bagi setiap bahasa, dan alamat menentukan bahasa sesuatu halaman.",
      },
      tests: {
        title: "Ujian yang disertakan",
        text: "Satu arahan menyemak kebolehcapaian, penggunaan papan kekunci dan skrin kecil pada setiap halaman.",
      },
    },
  },
};
