import { NextResponse } from "next/server";
import { deleteProduct, updateProduct } from "@/lib/db";
import { validateProductPayload } from "@/lib/product-validation";

export const dynamic = "force-dynamic";

function parseProductId(rawId: string): number | null {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parseProductId(rawId);

    if (!id) {
      return NextResponse.json(
        { error: "ID produk tidak valid." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const validation = validateProductPayload(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const updated = await updateProduct(id, validation.data);

    if (!updated) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        product: updated,
        message: "Produk berhasil diperbarui.",
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memperbarui produk.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parseProductId(rawId);

    if (!id) {
      return NextResponse.json(
        { error: "ID produk tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteProduct(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Produk berhasil dihapus." },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus produk.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
