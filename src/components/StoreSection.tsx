"use client";

import { useState, useMemo, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  ImagePlus,
  Loader2,
  Package,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { Product } from "@/lib/db";

interface StoreSectionProps {
  initialProducts: Product[];
  initialError?: string | null;
}

// SVG placeholder lokal ringan tanpa butuh URL eksternal
const DEFAULT_DRESS_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
      <rect width="400" height="500" fill="#FDF2F5"/>
      <path d="M165 130 L235 130 L255 175 L230 190 L245 370 L155 370 L170 190 L145 175 Z" fill="#E8B4C4"/>
      <path d="M175 130 Q200 155 225 130" fill="none" stroke="#7A1C33" stroke-width="5"/>
      <text x="200" y="420" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#7A1C33">Women's Dress Store</text>
    </svg>
  `);

const CATEGORIES = [
  "Semua Dress",
  "Casual Dress",
  "Evening Gown",
  "Batik & Kebaya",
  "Floral & Summer",
  "Pesta",
] as const;

const BADGE_STYLES: Record<string, string> = {
  "New Arrival": "bg-white/95 text-[#2F1B22] border border-rose-100",
  "Best Seller": "bg-[#FFFBEB] text-[#92400E] border border-amber-200",
  Premium: "bg-[#FDF2F8] text-[#9D174D] border border-pink-200",
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Mengompres foto yang dipilih pengguna via canvas (maks. sisi 800px, JPEG 82%)
 * agar foto kamera HP berukuran besar tetap ringan disimpan di PostgreSQL.
 */
async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File harus berupa gambar (JPG, PNG, WEBP, dll.).");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran file gambar maksimal 10 MB.");
  }

  // Untuk SVG kecil, baca langsung tanpa rasterisasi canvas
  if (file.type === "image/svg+xml") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Gagal membaca file gambar."));
      };
      reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
      reader.readAsDataURL(file);
    });
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Gagal membaca file gambar."));
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDimension = 800;
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function getProductMeta(product: Product, index: number) {
 const anyProduct = product as unknown as Record<string, unknown>;
  const imageData =
    typeof anyProduct.image_url === "string" && anyProduct.image_url.trim()
      ? anyProduct.image_url.trim()
      : typeof anyProduct.image === "string" && anyProduct.image.trim()
      ? anyProduct.image.trim()
      : DEFAULT_DRESS_IMAGE;

  const category =
    typeof anyProduct.category === "string" && anyProduct.category.trim()
      ? anyProduct.category.trim()
      : CATEGORIES[(index % (CATEGORIES.length - 1)) + 1];

  const stock =
    typeof anyProduct.stock === "number" ? anyProduct.stock : 12 + (index % 7);

  const size =
    typeof anyProduct.size === "string" && anyProduct.size.trim()
      ? anyProduct.size.trim()
      : "Size S, M, L";

  const rating =
    typeof anyProduct.rating === "number"
      ? anyProduct.rating.toFixed(1)
      : (4.7 + ((index * 3) % 4) * 0.1).toFixed(1);

  const reviewCount =
    typeof anyProduct.review_count === "number"
      ? anyProduct.review_count
      : 19 + ((index * 11) % 28);

  const badge =
    typeof anyProduct.badge === "string" && anyProduct.badge.trim()
      ? anyProduct.badge.trim()
      : index === 0
      ? "New Arrival"
      : index === 1
      ? "Best Seller"
      : index === 2
      ? "Premium"
      : null;

  return { imageData, category, stock, size, rating, reviewCount, badge };
}

export default function StoreSection({
  initialProducts,
  initialError = null,
}: StoreSectionProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [dbError, setDbError] = useState<string | null>(initialError);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter & pencarian
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua Dress");
  const [sortBy, setSortBy] = useState<"terbaru" | "termurah" | "termahal">(
    "terbaru"
  );

  // Modal Detail / Edit
  const [detailProduct, setDetailProduct] = useState<{
    product: Product;
    meta: ReturnType<typeof getProductMeta>;
  } | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCategory, setEditCategory] = useState<string>("Casual Dress");
  const [editImageData, setEditImageData] = useState<string>("");
  const [editImageName, setEditImageName] = useState<string>("");
  const [editDescription, setEditDescription] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Form Tambah Produk (pakai file gambar tanpa URL)
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<string>("Casual Dress");
  const [imageFileData, setImageFileData] = useState<string>("");
  const [imageFileName, setImageFileName] = useState<string>("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleImageFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubmitMessage(null);
    try {
      const compressed = await compressImageFile(file);
      setImageFileData(compressed);
      setImageFileName(file.name);
    } catch (error) {
      setSubmitMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Gagal memproses file gambar.",
      });
    } finally {
      e.target.value = "";
    }
  }

  async function handleEditImageFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setEditError(null);
    try {
      const compressed = await compressImageFile(file);
      setEditImageData(compressed);
      setEditImageName(file.name);
    } catch (error) {
      setEditError(
        error instanceof Error
          ? error.message
          : "Gagal memproses file gambar."
      );
    } finally {
      e.target.value = "";
    }
  }

  function clearSelectedImage() {
    setImageFileData("");
    setImageFileName("");
  }

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products
      .map((product, index) => ({
        product,
        index,
        meta: getProductMeta(product, index),
      }))
      .filter(({ product, meta }) => {
        const matchesCategory =
          selectedCategory === "Semua Dress" ||
          meta.category.toLowerCase() === selectedCategory.toLowerCase();

        const matchesQuery =
          !query ||
          product.name.toLowerCase().includes(query) ||
          meta.category.toLowerCase().includes(query) ||
          String(product.id).toLowerCase().includes(query) ||
          (product.description ?? "").toLowerCase().includes(query);

        return matchesCategory && matchesQuery;
      });

    if (sortBy === "termurah") {
      list.sort((a, b) => a.product.price - b.product.price);
    } else if (sortBy === "termahal") {
      list.sort((a, b) => b.product.price - a.product.price);
    }

    return list;
  }, [products, searchQuery, selectedCategory, sortBy]);

  async function refreshProducts() {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/products", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal memuat ulang katalog produk.");
      }
      setProducts(data.products ?? []);
      setDbError(null);
    } catch (error) {
      setDbError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memuat data."
      );
    } finally {
      setIsRefreshing(false);
    }
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setEditName(product.name);
    setEditPrice(String(product.price));
    setEditCategory(product.category || "Casual Dress");
    setEditImageData(
      product.image_url && product.image_url !== DEFAULT_DRESS_IMAGE
        ? product.image_url
        : ""
    );
    setEditImageName(product.image_url ? "Foto saat ini" : "");
    setEditDescription(product.description ?? "");
    setEditError(null);
  }

  async function handleSaveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingProduct) return;

    const parsedPrice = Number(editPrice);
    if (!editName.trim()) {
      setEditError("Nama produk wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setEditError("Harga produk harus lebih dari Rp0.");
      return;
    }

    setEditError(null);
    setIsSavingEdit(true);
    try {
      const response = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          price: Math.round(parsedPrice),
          category: editCategory,
          image_url: editImageData || null,
          description: editDescription.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal memperbarui produk.");
      }

      if (data.product) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === editingProduct.id ? data.product : item
          )
        );
      }
      router.refresh();
      setEditingProduct(null);
    } catch (error) {
      setEditError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memperbarui produk."
      );
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitMessage(null);

    const parsedPrice = Number(price);
    if (!name.trim()) {
      setSubmitMessage({
        type: "error",
        text: "Mohon isi nama produk terlebih dahulu.",
      });
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setSubmitMessage({
        type: "error",
        text: "Mohon masukkan harga yang valid (lebih dari Rp0).",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        price: Math.round(parsedPrice),
        description: description.trim(),
        category,
        image_url: imageFileData || null,
      };

      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal menyimpan produk.");
      }

      if (data.product) {
        setProducts((prev) => [data.product, ...prev]);
      } else {
        await refreshProducts();
      }

      setName("");
      setPrice("");
      setCategory("Casual Dress");
      setImageFileData("");
      setImageFileName("");
      setDescription("");
      setDbError(null);
      setSubmitMessage({
        type: "success",
        text: "Produk baru berhasil disimpan ke PostgreSQL dan ditampilkan di katalog!",
      });
      router.refresh();
    } catch (error) {
      setSubmitMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat menyimpan produk.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {/* SECTION KATALOG PRODUK */}
      <section
        id="produk"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        {/* Header Katalog */}
        <div className="flex flex-col justify-between gap-4 border-b border-rose-100 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#7A1C33] uppercase">
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Katalog Produk</span>
            </span>
            <h2 className="mt-2.5 font-serif text-3xl font-bold text-[#441120] sm:text-4xl">
              Koleksi Dress Terbaru
            </h2>
            <p className="mt-1.5 text-sm text-[#6B4A54] sm:text-base">
              Seluruh produk di bawah ini terhubung langsung ke database
              PostgreSQL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-[#5E1629] shadow-2xs">
              <Package className="h-4 w-4 text-[#7A1C33]" />
              <span>Total Produk: {products.length}</span>
            </div>
            <button
              type="button"
              onClick={refreshProducts}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-[#5E1629] transition hover:bg-rose-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Muat Ulang</span>
            </button>
            <a
              href="#tambah-produk"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1C33] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#5E1326]"
            >
              <span>+ Tambah Produk</span>
            </a>
          </div>
        </div>

        {/* Bar Pencarian, Filter Kategori & Urutan */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-rose-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari dress, kategori, atau SKU..."
              className="w-full rounded-xl border border-rose-200/90 bg-white py-2.5 pr-4 pl-10 text-sm text-[#2F1B22] placeholder:text-rose-300 focus:border-[#7A1C33] focus:ring-2 focus:ring-[#7A1C33]/15 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-[#7A1C33] text-white shadow-xs"
                      : "border border-rose-200/80 bg-white text-[#5E1629] hover:bg-rose-50"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <label htmlFor="sort-products" className="sr-only">
              Urutkan produk
            </label>
            <select
              id="sort-products"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "terbaru" | "termurah" | "termahal"
                )
              }
              className="rounded-xl border border-rose-200/90 bg-white px-3.5 py-2.5 text-sm font-medium text-[#441120] focus:border-[#7A1C33] focus:outline-none"
            >
              <option value="terbaru">Urutkan: Terbaru</option>
              <option value="termurah">Harga: Terendah</option>
              <option value="termahal">Harga: Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Pesan Error Database */}
        {dbError && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">
                Database belum terhubung atau gagal diakses
              </p>
              <p className="mt-0.5 text-amber-800">{dbError}</p>
            </div>
          </div>
        )}

        {/* Grid Katalog Produk */}
        {filteredProducts.length === 0 && !dbError ? (
          <div className="mt-10 rounded-3xl border border-dashed border-rose-200 bg-rose-50/40 px-6 py-12 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-rose-400" />
            <p className="mt-3 font-serif text-xl font-semibold text-[#441120]">
              {products.length === 0
                ? "Belum ada produk di katalog"
                : "Tidak ada dress yang cocok dengan filter"}
            </p>
            <p className="mt-1 text-sm text-[#6B4A54]">
              {products.length === 0
                ? "Silakan tambahkan dress baru melalui formulir di bawah."
                : "Coba ubah kata kunci pencarian atau pilih kategori lain."}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map(({ product, meta }) => (
              <article
                key={product.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-rose-900/10"
              >
                <div>
                  {/* Foto Produk + Badge */}
                  <div className="relative h-64 w-full overflow-hidden bg-rose-50/60">
                    <img
                      src={meta.imageData}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    {meta.badge && (
                      <span
                        className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-semibold shadow-2xs ${
                          BADGE_STYLES[meta.badge] ??
                          "bg-white/95 text-[#441120] border border-rose-100"
                        }`}
                      >
                        {meta.badge}
                      </span>
                    )}
                  </div>

                  {/* Detail Produk */}
                  <div className="p-4">
                    <h3 className="line-clamp-2 min-h-[3.25rem] font-serif text-lg leading-snug font-bold text-[#2F1B22] group-hover:text-[#7A1C33]">
                      {product.name}
                    </h3>

                    <p className="mt-1.5 text-base font-bold text-[#2F1B22]">
                      {formatRupiah(product.price)}
                    </p>

                    <p className="mt-1 text-xs font-medium text-[#6B4A54]">
                      Stok: {meta.stock} • {meta.size}
                    </p>

                    <div className="mt-1.5 flex items-center gap-1 text-xs text-[#6B4A54]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-[#2F1B22]">
                        {meta.rating}
                      </span>
                      <span>({meta.reviewCount} review)</span>
                    </div>
                  </div>
                </div>

                {/* Tombol Aksi Edit & Lihat */}
                <div className="grid grid-cols-2 gap-2 px-4 pt-1 pb-4">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-[#441120] transition hover:bg-rose-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailProduct({ product, meta })}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-[#441120] transition hover:bg-rose-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Lihat</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SECTION FORMULIR TAMBAH PRODUK */}
      <section
        id="tambah-produk"
        className="border-y border-rose-100 bg-gradient-to-b from-[#FDF5F0] to-[#FFFBF7] py-16"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-md shadow-rose-900/5 sm:p-10">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#7A1C33] uppercase">
                <PlusCircle className="h-3.5 w-3.5" />
                <span>Tambah Produk Baru</span>
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#441120] sm:text-3xl">
                Tambahkan Koleksi Dress ke Katalog
              </h2>
              <p className="mt-2 text-sm text-[#6B4A54]">
                Isi detail dress dan pilih foto dari perangkatmu untuk
                menyimpannya ke katalog.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-name"
                    className="mb-1.5 block text-sm font-semibold text-[#441120]"
                  >
                    Nama Produk
                  </label>
                  <input
                    id="product-name"
                    type="text"
                    required
                    maxLength={255}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Aurora Velvet Midi Dress"
                    className="w-full rounded-xl border border-rose-200 bg-[#FFFDFB] px-4 py-3 text-sm text-[#2F1B22] placeholder:text-rose-300 focus:border-[#7A1C33] focus:ring-2 focus:ring-[#7A1C33]/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="product-price"
                    className="mb-1.5 block text-sm font-semibold text-[#441120]"
                  >
                    Harga (Rp)
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    required
                    min={1000}
                    step={500}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="459000"
                    className="w-full rounded-xl border border-rose-200 bg-[#FFFDFB] px-4 py-3 text-sm text-[#2F1B22] placeholder:text-rose-300 focus:border-[#7A1C33] focus:ring-2 focus:ring-[#7A1C33]/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="product-category"
                  className="mb-1.5 block text-sm font-semibold text-[#441120]"
                >
                  Kategori Dress
                </label>
                <select
                  id="product-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-rose-200 bg-[#FFFDFB] px-4 py-3 text-sm text-[#2F1B22] focus:border-[#7A1C33] focus:ring-2 focus:ring-[#7A1C33]/15 focus:outline-none"
                >
                  {CATEGORIES.filter((c) => c !== "Semua Dress").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Input Pilih File Gambar Tanpa URL */}
              <div>
                <label
                  htmlFor="product-image-file"
                  className="mb-1.5 block text-sm font-semibold text-[#441120]"
                >
                  Foto Produk (Pilih dari Perangkat)
                </label>

                {imageFileData ? (
                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-[#FFFDFB] p-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img
                        src={imageFileData}
                        alt="Preview foto dress"
                        className="h-16 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#2F1B22]">
                          {imageFileName}
                        </p>
                        <p className="text-xs text-[#6B4A54]">
                          Siap ditampilkan di katalog
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="product-image-file"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-rose-300 bg-[#FFFDFB] px-4 py-6 text-center transition hover:bg-rose-50/50"
                  >
                    <ImagePlus className="h-7 w-7 text-[#7A1C33]" />
                    <span className="mt-2 text-sm font-semibold text-[#441120]">
                      Klik untuk pilih foto dress
                    </span>
                    <span className="mt-0.5 text-xs text-[#6B4A54]">
                      JPG, PNG, atau WEBP (maks. 10 MB, otomatis dioptimalkan)
                    </span>
                    <input
                      id="product-image-file"
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div>
                <label
                  htmlFor="product-description"
                  className="mb-1.5 block text-sm font-semibold text-[#441120]"
                >
                  Deskripsi
                </label>
                <textarea
                  id="product-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tuliskan keterangan bahan, model, dan momen yang cocok untuk dress ini..."
                  className="w-full rounded-xl border border-rose-200 bg-[#FFFDFB] px-4 py-3 text-sm text-[#2F1B22] placeholder:text-rose-300 focus:border-[#7A1C33] focus:ring-2 focus:ring-[#7A1C33]/15 focus:outline-none"
                />
              </div>

              {submitMessage && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                    submitMessage.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-rose-200 bg-rose-50 text-rose-900"
                  }`}
                >
                  {submitMessage.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <span>{submitMessage.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7A1C33] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-rose-900/15 transition hover:bg-[#5E1326] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan Produk...</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" />
                    <span>Simpan Produk</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* MODAL LIHAT DETAIL */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setDetailProduct(null)}
              aria-label="Tutup detail"
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#441120] shadow-xs hover:bg-rose-50"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="h-72 w-full bg-rose-50">
              <img
                src={detailProduct.meta.imageData}
                alt={detailProduct.product.name}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="p-6">
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-[#7A1C33]">
                {detailProduct.meta.category}
              </span>
              <h3 className="mt-2.5 font-serif text-2xl font-bold text-[#2F1B22]">
                {detailProduct.product.name}
              </h3>
              <p className="mt-1.5 text-lg font-bold text-[#7A1C33]">
                {formatRupiah(detailProduct.product.price)}
              </p>
              <p className="mt-2 text-xs text-[#6B4A54]">
                Stok: {detailProduct.meta.stock} • {detailProduct.meta.size} • ★{" "}
                {detailProduct.meta.rating} ({detailProduct.meta.reviewCount}{" "}
                review)
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#6B4A54]">
                {detailProduct.product.description ||
                  "Koleksi dress wanita yang anggun dan nyaman untuk berbagai momen."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT PRODUK */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-rose-100 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#441120]">
                Edit Produk &amp; Foto
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Tutup modal edit"
                className="rounded-full p-1.5 text-[#6B4A54] hover:bg-rose-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              {/* Foto Produk di Modal Edit */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#441120]">
                  Foto Produk
                </label>
                {editImageData ? (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-[#FFFDFB] p-2.5">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img
                        src={editImageData}
                        alt="Preview foto edit"
                        className="h-16 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#2F1B22]">
                          {editImageName || "Foto terpilih"}
                        </p>
                        <label
                          htmlFor="edit-product-image-file"
                          className="mt-0.5 inline-block cursor-pointer text-xs font-semibold text-[#7A1C33] hover:underline"
                        >
                          Ganti foto
                        </label>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditImageData("");
                        setEditImageName("");
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                    <input
                      id="edit-product-image-file"
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageFileChange}
                      className="sr-only"
                    />
                  </div>
                ) : (
                  <label
                    htmlFor="edit-product-image-file"
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-rose-300 bg-[#FFFDFB] px-4 py-4 text-center transition hover:bg-rose-50/50"
                  >
                    <ImagePlus className="h-5 w-5 text-[#7A1C33]" />
                    <span className="text-xs font-semibold text-[#441120]">
                      Pilih foto dari perangkat (JPG, PNG, WEBP)
                    </span>
                    <input
                      id="edit-product-image-file"
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageFileChange}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#441120]">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm text-[#2F1B22] focus:border-[#7A1C33] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#441120]">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm text-[#2F1B22] focus:border-[#7A1C33] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#441120]">
                    Kategori
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm text-[#2F1B22] focus:border-[#7A1C33] focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== "Semua Dress").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#441120]">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm text-[#2F1B22] focus:border-[#7A1C33] focus:outline-none"
                />
              </div>

              {editError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-[#5E1629] hover:bg-rose-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1C33] px-5 py-2 text-xs font-semibold text-white hover:bg-[#5E1326] disabled:opacity-60"
                >
                  {isSavingEdit && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}