import { Pool } from "pg";

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string | null;
  created_at: string;
}

export interface NewProductInput {
  name: string;
  price: number;
  description: string;
}

const INITIAL_PRODUCTS: NewProductInput[] = [
  {
    name: "Floral Maxi Dress",
    price: 150000,
    description:
      "Dress panjang bermotif bunga lembut dengan bahan sifon ringan yang jatuh anggun, cocok untuk acara santai maupun garden party.",
  },
  {
    name: "Casual Dress",
    price: 150000,
    description:
      "Dress kasual bernuansa krem hangat dari katun rayon adem, nyaman dipakai seharian untuk hangout atau aktivitas harian.",
  },
  {
    name: "Elegant Dress",
    price: 150000,
    description:
      "Siluet A-line modern berwarna peach lembut dengan detail lipit halus di pinggang untuk tampilan rapi dan berkelas.",
  },
  {
    name: "Mini Dress",
    price: 150000,
    description:
      "Mini dress manis bernuansa merah muda dengan potongan feminin dan kerah manis, pas untuk kencan atau brunch akhir pekan.",
  },
  {
    name: "Party Dress",
    price: 150000,
    description:
      "Dress pesta warna marun mewah berbahan satin lembut yang memberi kesan glamor dan percaya diri di malam spesial.",
  },
  {
    name: "Summer Dress",
    price: 150000,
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
 * Memastikan tabel `products` tersedia dan terisi 6 data awal jika masih kosong.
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
          created_at TIMESTAMP DEFAULT NOW()
        );
      `);

      const countResult = await pool.query<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM products;"
      );
      const total = countResult.rows[0]?.count ?? 0;

      if (total === 0) {
        const values: unknown[] = [];
        const placeholders = INITIAL_PRODUCTS.map((item, idx) => {
          const offset = idx * 3;
          values.push(item.name, item.price, item.description);
          return `($${offset + 1}, $${offset + 2}, $${offset + 3})`;
        }).join(", ");

        await pool.query(
          `INSERT INTO products (name, price, description) VALUES ${placeholders};`,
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
  created_at: Date | string;
}

function serializeProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    description: row.description,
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
    `SELECT id, name, price, description, created_at
     FROM products
     ORDER BY created_at DESC, id DESC;`
  );
  return result.rows.map(serializeProduct);
}

export async function createProduct(input: NewProductInput): Promise<Product> {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `INSERT INTO products (name, price, description)
     VALUES ($1, $2, $3)
     RETURNING id, name, price, description, created_at;`,
    [input.name.trim(), Math.round(input.price), input.description.trim()]
  );
  return serializeProduct(result.rows[0]);
}

export async function checkDatabaseHealth(): Promise<void> {
  const pool = getPool();
  await pool.query("SELECT 1;");
}
