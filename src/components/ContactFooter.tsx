import { Clock, Instagram, Mail, MapPin, Phone } from "lucide-react";

export default function ContactFooter() {
  return (
    <footer
      id="kontak"
      className="bg-[#5E1629] text-[#FDF6EE]"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <h2 className="font-serif text-2xl font-bold text-[#FFF8F0]">
              Women&apos;s Dress Store
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#F5DFD6]">
              Butik UMKM dress wanita modern yang menghadirkan pilihan busana
              feminin, lembut, dan nyaman untuk menemani setiap momen indah
              Anda.
            </p>
          </div>

          {/* Alamat & Jam Operasional */}
          <div className="space-y-4 md:col-span-4">
            <h3 className="text-xs font-bold tracking-wider text-[#F3C6B6] uppercase">
              Alamat &amp; Jam Operasional
            </h3>
            <div className="flex items-start gap-3 text-sm text-[#FDF6EE]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F3C6B6]" />
              <span>
                Jl. Anggrek Elegan No. 24, Kec. Coblong, Kota Bandung, Jawa
                Barat 40132
              </span>
            </div>
            <div className="flex items-start gap-3 text-sm text-[#FDF6EE]">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F3C6B6]" />
              <span>Senin – Minggu: 09.00 – 21.00 WIB</span>
            </div>
          </div>

          {/* Kontak & Media Sosial */}
          <div className="space-y-4 md:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-[#F3C6B6] uppercase">
              Kontak &amp; Media Sosial
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FDF6EE]">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F3C6B6]" />
                <span>+62 895-4105-65270 (WhatsApp)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 shrink-0 text-[#F3C6B6]" />
                <span>@womensdress.store</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#F3C6B6]" />
                <span>halo@womensdressstore.id</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Footer Attribution */}
        <div className="mt-12 border-t border-white/15 pt-6 text-center text-xs text-[#F5DFD6] sm:text-sm">
          <p>
            Dibuat oleh Sarah Istikomah, NIM 241011700614 | No. HP
            0895410565270 — Tugas Cloud Computing, di-deploy di Vercel
          </p>
        </div>
      </div>
    </footer>
  );
}
