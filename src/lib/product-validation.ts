export interface ValidatedProductPayload {
  name: string;
  price: number;
  description: string;
  category: string | null;
  image_url: string | null;
}

const MAX_IMAGE_LENGTH = 3_000_000;

export function validateProductPayload(body: Record<string, unknown>):
  | { ok: true; data: ValidatedProductPayload }
  | { ok: false; error: string } {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const category =
    typeof body.category === "string" ? body.category.trim() : "";
  const rawImage =
    typeof body.image_url === "string" ? body.image_url.trim() : "";
  const rawPrice = Number(body.price);

  if (!name) {
    return { ok: false, error: "Nama produk wajib diisi." };
  }

  if (name.length > 255) {
    return { ok: false, error: "Nama produk maksimal 255 karakter." };
  }

  if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
    return {
      ok: false,
      error: "Harga produk harus berupa angka lebih dari 0.",
    };
  }

  if (category.length > 100) {
    return { ok: false, error: "Kategori maksimal 100 karakter." };
  }

  let imageUrl: string | null = null;
  if (rawImage) {
    const isValidImage =
      rawImage.startsWith("data:image/") ||
      rawImage.startsWith("http://") ||
      rawImage.startsWith("https://") ||
      rawImage.startsWith("/");

    if (!isValidImage) {
      return {
        ok: false,
        error: "Format foto produk tidak valid.",
      };
    }

    if (rawImage.length > MAX_IMAGE_LENGTH) {
      return {
        ok: false,
        error: "Ukuran foto terlalu besar. Silakan pilih gambar yang lebih kecil.",
      };
    }

    imageUrl = rawImage;
  }

  return {
    ok: true,
    data: {
      name,
      price: Math.round(rawPrice),
      description:
        description || "Koleksi dress wanita elegan dari Women's Dress Store.",
      category: category || null,
      image_url: imageUrl,
    },
  };
}
