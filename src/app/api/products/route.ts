import { NextResponse } from "next/server";
import { createProduct, getProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await getProducts();
    return NextResponse.json(
      {
        products,
        total: products.length,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mengambil data produk.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const rawPrice = Number(body.price);

    if (!name) {
      return NextResponse.json(
        { error: "Nama produk wajib diisi." },
        { status: 400 }
      );
    }

    if (name.length > 255) {
      return NextResponse.json(
        { error: "Nama produk maksimal 255 karakter." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      return NextResponse.json(
        { error: "Harga produk harus berupa angka lebih dari 0." },
        { status: 400 }
      );
    }

    const product = await createProduct({
      name,
      price: Math.round(rawPrice),
      description:
        description || "Koleksi dress wanita elegan dari Women's Dress Store.",
    });

    return NextResponse.json(
      {
        product,
        message: "Produk berhasil disimpan ke database.",
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan produk baru.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
