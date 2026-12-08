"use client";

import { useState } from "react";
import { ArrowDown, Heart, PlusCircle, Sparkles } from "lucide-react";

interface DressTheme {
  id: string;
  name: string;
  colorLabel: string;
  tagline: string;
  gradient: string;
  swatchColor: string;
  dressPrimary: string;
  dressSecondary: string;
  badgeBg: string;
  badgeText: string;
}

const DRESS_THEMES: DressTheme[] = [
  {
    id: "casual",
    name: "Casual Dress",
    colorLabel: "Krem Hangat",
    tagline: "Nyaman & effortless untuk aktivitas harian dan santai.",
    gradient:
      "linear-gradient(135deg, #FFFDF9 0%, #F8EBD9 52%, #EFE0CA 100%)",
    swatchColor: "#E8CFAF",
    dressPrimary: "#D9B38C",
    dressSecondary: "#F5E6D3",
    badgeBg: "#F7EBDD",
    badgeText: "#6E4726",
  },
  {
    id: "floral",
    name: "Floral Dress",
    colorLabel: "Pink Pastel",
    tagline: "Motif lembut yang manis, segar, dan penuh pesona feminin.",
    gradient:
      "linear-gradient(135deg, #FFF8FB 0%, #FCE0EC 52%, #F9C6DC 100%)",
    swatchColor: "#F48FB1",
    dressPrimary: "#E57399",
    dressSecondary: "#FCDCE8",
    badgeBg: "#FCE4EC",
    badgeText: "#880E4F",
  },
  {
    id: "maxi",
    name: "Maxi Dress",
    colorLabel: "Ungu Lavender",
    tagline: "Potongan panjang yang anggun dan flowy untuk setiap langkah.",
    gradient:
      "linear-gradient(135deg, #FAF7FF 0%, #E9DDFC 52%, #D7C2FA 100%)",
    swatchColor: "#B388EB",
    dressPrimary: "#9B6CE0",
    dressSecondary: "#E9DCFF",
    badgeBg: "#EDE7F6",
    badgeText: "#4A148C",
  },
  {
    id: "mini",
    name: "Mini Dress",
    colorLabel: "Merah Muda",
    tagline: "Ceria, chic, dan playful untuk brunch maupun hangout.",
    gradient:
      "linear-gradient(135deg, #FFF7F8 0%, #FFE0E6 52%, #FFC2CE 100%)",
    swatchColor: "#FB7185",
    dressPrimary: "#F45B7A",
    dressSecondary: "#FFD6DF",
    badgeBg: "#FFE4E9",
    badgeText: "#9F1239",
  },
  {
    id: "party",
    name: "Party Dress",
    colorLabel: "Marun Elegan",
    tagline: "Nuansa mewah dan berani untuk malam pesta yang berkesan.",
    gradient:
      "linear-gradient(135deg, #FDF4F6 0%, #F2D2DA 52%, #DFABB8 100%)",
    swatchColor: "#7A1C33",
    dressPrimary: "#7A1C33",
    dressSecondary: "#C46E84",
    badgeBg: "#F5DCE2",
    badgeText: "#5E1326",
  },
  {
    id: "elegant",
    name: "Elegant Dress",
    colorLabel: "Peach Lembut",
    tagline: "Sentuhan hangat nan berkelas untuk acara semi-formal & spesial.",
    gradient:
      "linear-gradient(135deg, #FFF9F5 0%, #FFE4D1 52%, #FCD0B4 100%)",
    swatchColor: "#FDBA8C",
    dressPrimary: "#E58D5E",
    dressSecondary: "#FFE3CF",
    badgeBg: "#FFEDE0",
    badgeText: "#8A3E1B",
  },
];

export default function HeroSection() {
  const [selectedTheme, setSelectedTheme] = useState<DressTheme>(
    DRESS_THEMES[1]
  );

  return (
    <section
      id="home"
      style={{ backgroundImage: selectedTheme.gradient }}
      className="relative overflow-hidden border-b border-rose-100/80 transition-all duration-700"
    >
      {/* Dekorasi lembut latar belakang */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Kolom Kiri: Copy & Pemilih Tema */}
        <div className="lg:col-span-7">
          <div
            style={{
              backgroundColor: selectedTheme.badgeBg,
              color: selectedTheme.badgeText,
            }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/70 px-4 py-1.5 text-xs font-semibold tracking-wide shadow-sm transition-colors duration-500"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              Koleksi Pilihan: {selectedTheme.name} ({selectedTheme.colorLabel})
            </span>
          </div>

          <h1 className="font-serif text-3xl leading-tight font-bold text-[#441120] sm:text-4xl lg:text-5xl">
            Temukan Dress Cantik untuk Setiap Momen!
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5C3642] sm:text-lg">
            Koleksi dress wanita pilihan dengan desain elegan, potongan
            feminin, serta bahan yang adem dan nyaman dipakai sepanjang hari —
            mulai dari acara kasual santai hingga pesta spesial.
          </p>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#produk"
              className="inline-flex items-center gap-2 rounded-full bg-[#7A1C33] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-rose-900/15 transition hover:bg-[#5E1326] active:scale-[0.99]"
            >
              <span>Lihat Koleksi</span>
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href="#tambah-produk"
              className="inline-flex items-center gap-2 rounded-full border border-[#7A1C33]/25 bg-white/80 px-6 py-3.5 text-sm font-semibold text-[#6B1D2F] backdrop-blur-sm transition hover:bg-white"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Tambah Koleksi</span>
            </a>
          </div>

          {/* Pemilih Varian Model Dress Interaktif */}
          <div className="mt-9 rounded-2xl border border-white/80 bg-white/65 p-4 shadow-sm backdrop-blur-md sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-[#6B1D2F] uppercase">
                Pilih Tema Warna Model Dress
              </span>
              <span className="text-xs text-[#6B4A54]">
                Klik varian untuk ubah suasana warna
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DRESS_THEMES.map((theme) => {
                const isActive = theme.id === selectedTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedTheme(theme)}
                    aria-pressed={isActive}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? "border-[#7A1C33] bg-white text-[#441120] shadow-sm ring-2 ring-[#7A1C33]/20"
                        : "border-white/80 bg-white/60 text-[#5C3642] hover:bg-white"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: theme.swatchColor }}
                      className="h-4 w-4 shrink-0 rounded-full border border-black/10 shadow-inner"
                    />
                    <span className="truncate">{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Kartu Preview Dress Dinamis */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-sm rounded-3xl border border-white/90 bg-white/75 p-6 shadow-xl shadow-rose-900/10 backdrop-blur-md transition-all duration-500 sm:p-8">
            <div className="mb-4 flex items-center justify-between">
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-[#7A1C33]">
                Preview Varian
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-[#7A1C33]">
                <Heart className="h-4 w-4 fill-current" />
              </span>
            </div>

            {/* Ilustrasi Dress SVG yang berubah warna mengikuti tema */}
            <div className="flex items-center justify-center rounded-2xl bg-gradient-to-b from-white to-rose-50/60 py-6">
              <svg
                viewBox="0 0 220 260"
                className="h-56 w-48 drop-shadow-md transition-all duration-500"
                aria-hidden="true"
              >
                {/* Tali & Bodice */}
                <path
                  d="M84 36 L88 76 L132 76 L136 36"
                  fill="none"
                  stroke={selectedTheme.dressPrimary}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M78 62 C88 54, 102 68, 110 68 C118 68, 132 54, 142 62 L134 108 L86 108 Z"
                  fill={selectedTheme.dressPrimary}
                />
                {/* Pita Pinggang */}
                <rect
                  x="83"
                  y="104"
                  width="54"
                  height="9"
                  rx="4.5"
                  fill={selectedTheme.dressSecondary}
                  stroke={selectedTheme.dressPrimary}
                  strokeWidth="1.5"
                />
                {/* Rok Flowy */}
                <path
                  d="M84 113 C62 152, 42 195, 36 232 C68 242, 152 242, 184 232 C178 195, 158 152, 136 113 Z"
                  fill={selectedTheme.dressPrimary}
                />
                {/* Aksen lipatan rok */}
                <path
                  d="M100 115 C92 160, 80 198, 74 234"
                  fill="none"
                  stroke={selectedTheme.dressSecondary}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                <path
                  d="M120 115 C128 160, 140 198, 146 234"
                  fill="none"
                  stroke={selectedTheme.dressSecondary}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </svg>
            </div>

            <div className="mt-5 text-center">
              <h2 className="font-serif text-2xl font-bold text-[#441120]">
                {selectedTheme.name}
              </h2>
              <p className="mt-1 text-xs font-semibold tracking-wider text-rose-500 uppercase">
                Nuansa {selectedTheme.colorLabel}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5C3642]">
                {selectedTheme.tagline}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
