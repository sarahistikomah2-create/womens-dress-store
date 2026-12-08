import { NextResponse } from "next/server";
import { createProduct, getProducts } from "@/lib/db";
import { validateProductPayload } from "@/lib/product-validation";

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
    const body = (await request.json()) as Record<string, unknown>;
    const validation = validateProductPayload(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const product = await createProduct(validation.data);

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
