import { Quote, Star } from "lucide-react";

interface Testimonial {
  name: string;
  role: string;
  dress: string;
  comment: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Nadia Putri",
    role: "Pelanggan dari Bandung",
    dress: "Floral Maxi Dress",
    comment:
      "Bahannya adem banget dan jatuhnya cantik saat dipakai acara garden party. Jahitannya rapi dan warnanya persis seperti di katalog!",
  },
  {
    name: "Siti Rahmawati",
    role: "Pelanggan dari Jakarta",
    dress: "Party Dress Marun",
    comment:
      "Suka sekali dengan warna marunnya yang elegan! Harganya terjangkau Rp150.000 tapi terlihat mewah seperti butik premium.",
  },
  {
    name: "Aulia Maharani",
    role: "Pelanggan dari Yogyakarta",
    dress: "Casual Dress Krem",
    comment:
      "Potongannya nyaman dipakai seharian untuk ngantor maupun hangout. Pelayanannya ramah dan pengiriman juga cepat sampai.",
  },
];

export default function ReviewSection() {
  return (
    <section
      id="review"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-full bg-rose-50 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#7A1C33] uppercase">
          Testimoni Pembeli
        </span>
        <h2 className="mt-3 font-serif text-3xl font-bold text-[#441120] sm:text-4xl">
          Review Pelanggan Women&apos;s Dress Store
        </h2>
        <p className="mt-2.5 text-sm text-[#6B4A54] sm:text-base">
          Cerita manis dari para pelanggan yang telah mempercayakan penampilan
          spesialnya bersama koleksi kami.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((item) => (
          <article
            key={item.name}
            className="flex flex-col justify-between rounded-3xl border border-rose-100 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <div
                  className="flex items-center gap-1 text-amber-400"
                  aria-label="Rating 5 dari 5 bintang"
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <Quote className="h-5 w-5 text-rose-200" />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#4A2530]">
                &ldquo;{item.comment}&rdquo;
              </p>
            </div>

            <div className="mt-6 border-t border-rose-50 pt-4">
              <p className="font-serif text-base font-bold text-[#441120]">
                {item.name}
              </p>
              <p className="text-xs text-[#8A6872]">
                {item.role} • {item.dress}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
