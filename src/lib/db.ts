import { Pool } from "pg";

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string | null;
  category: string | null;
  image_url: string | null;
  created_at: string;
}

export interface NewProductInput {
  name: string;
  price: number;
  description: string;
  category?: string | null;
  image_url?: string | null;
}

export interface UpdateProductInput {
  name: string;
  price: number;
  description: string;
  category?: string | null;
  image_url?: string | null;
}

const INITIAL_PRODUCTS: NewProductInput[] = [
  {
    name: "Floral Maxi Dress",
    price: 150000,
    category: "Floral & Summer",
    description:
      "Dress panjang bermotif bunga lembut dengan bahan sifon ringan yang jatuh anggun, cocok untuk acara santai maupun garden party.",
  },
  {
    name: "Casual Dress",
    price: 150000,
    category: "Casual Dress",
    description:
      "Dress kasual bernuansa krem hangat dari katun rayon adem, nyaman dipakai seharian untuk hangout atau aktivitas harian.",
  },
  {
    name: "Elegant Dress",
    price: 150000,
    category: "Evening Gown",
    description:
      "Siluet A-line modern berwarna peach lembut dengan detail lipit halus di pinggang untuk tampilan rapi dan berkelas.",
  },
  {
    name: "Mini Dress",
    price: 150000,
    category: "Casual Dress",
    description:
      "Mini dress manis bernuansa merah muda dengan potongan feminin dan kerah manis, pas untuk kencan atau brunch akhir pekan.",
  },
  {
    name: "Party Dress",
    price: 150000,
    category: "Pesta",
    description:
      "Dress pesta warna marun mewah berbahan satin lembut yang memberi kesan glamor dan percaya diri di malam spesial.",
  },
  {
    name: "Summer Dress",
    price: 150000,
    category: "Floral & Summer",
    description:
      "Dress musim panas yang sejuk dan breathable dengan potongan flowy, ideal untuk liburan pantai maupun jalan sore.",
  },
];

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
  dbInitPromise?: Promise<void> | null;
};

function getConnectionString(): string {
  const connectionString =
    process.env.DATABASE_URL || process.env.POSTGRES_URL;

  if (!connectionString) {
    throw new Error(
      "Environment variable DATABASE_URL atau POSTGRES_URL belum diatur."
    );
  }

  return connectionString;
}

function shouldUseSsl(connectionString: string): boolean {
  if (connectionString.includes("sslmode=disable")) {
    return false;
  }
  if (
    connectionString.includes("sslmode=require") ||
    connectionString.includes("neon.tech") ||
    connectionString.includes("supabase")
  ) {
    return true;
  }
  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");
  return !isLocal && process.env.NODE_ENV === "production";
}

export function getPool(): Pool {
  if (!globalForDb.pgPool) {
    const connectionString = getConnectionString();
    globalForDb.pgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: shouldUseSsl(connectionString)
        ? { rejectUnauthorized: false }
        : undefined,
    });
  }
  return globalForDb.pgPool;
}

/**
 * Memastikan tabel `products` tersedia (termasuk migrasi kolom `category` & `image_url`)
 * dan terisi 6 data awal jika masih kosong.
 */
export async function ensureProductsTable(): Promise<void> {
  if (!globalForDb.dbInitPromise) {
    globalForDb.dbInitPromise = (async () => {
      const pool = getPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          price INTEGER NOT NULL,
          description TEXT,
          category VARCHAR(100),
          image_url TEXT,
          created_at TIMESTAMP DEFAULT NOW()
        );
      `);

      // Migrasi otomatis untuk database yang sudah dibuat sebelumnya
      await pool.query(`
        ALTER TABLE products
        ADD COLUMN IF NOT EXISTS category VARCHAR(100);
      `);
      await pool.query(`
        ALTER TABLE products
        ADD COLUMN IF NOT EXISTS image_url TEXT;
      `);

      const countResult = await pool.query<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM products;"
      );
      const total = countResult.rows[0]?.count ?? 0;

      if (total === 0) {
        const values: unknown[] = [];
        const placeholders = INITIAL_PRODUCTS.map((item, idx) => {
          const offset = idx * 4;
          values.push(
            item.name,
            item.price,
            item.description,
            item.category ?? null
          );
          return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`;
        }).join(", ");

        await pool.query(
          `INSERT INTO products (name, price, description, category) VALUES ${placeholders};`,
          values
        );
      }
    })().catch((error) => {
      // Reset agar request berikutnya dapat mencoba ulang jika koneksi sempat gagal
      globalForDb.dbInitPromise = null;
      throw error;
    });
  }

  return globalForDb.dbInitPromise;
}

interface ProductRow {
  id: number;
  name: string;
  price: number;
  description: string | null;
  category: string | null;
  image_url: string | null;
  created_at: Date | string;
}

function serializeProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    description: row.description,
    category: row.category ?? null,
    image_url: row.image_url ?? null,
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export async function getProducts(): Promise<Product[]> {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `SELECT id, name, price, description, category, image_url, created_at
     FROM products
     ORDER BY created_at DESC, id DESC;`
  );
  return result.rows.map(serializeProduct);
}

export async function createProduct(input: NewProductInput): Promise<Product> {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `INSERT INTO products (name, price, description, category, image_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, price, description, category, image_url, created_at;`,
    [
      input.name.trim(),
      Math.round(input.price),
      input.description.trim(),
      input.category?.trim() || null,
      input.image_url?.trim() || null,
    ]
  );
  return serializeProduct(result.rows[0]);
}

export async function updateProduct(
  id: number,
  input: UpdateProductInput
): Promise<Product | null> {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `UPDATE products
     SET name = $1,
         price = $2,
         description = $3,
         category = $4,
         image_url = $5
     WHERE id = $6
     RETURNING id, name, price, description, category, image_url, created_at;`,
    [
      input.name.trim(),
      Math.round(input.price),
      input.description.trim(),
      input.category?.trim() || null,
      input.image_url?.trim() || null,
      id,
    ]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return serializeProduct(result.rows[0]);
}

export async function deleteProduct(id: number): Promise<boolean> {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query("DELETE FROM products WHERE id = $1;", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function checkDatabaseHealth(): Promise<void> {
  const pool = getPool();
  await pool.query("SELECT 1;");
}
