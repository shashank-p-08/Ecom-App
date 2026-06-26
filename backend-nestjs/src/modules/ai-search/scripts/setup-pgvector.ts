/**
 * Setup pgvector extension and create the vector column + index.
 *
 * Run this AFTER TypeORM synchronize has created the product_embeddings table:
 *   npx ts-node src/modules/ai-search/scripts/setup-pgvector.ts
 */
import * as dotenv from "dotenv";
import { Client } from "pg";

dotenv.config();

async function setupPgVector() {
  const client = new Client({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "1234",
    database: process.env.DB_NAME || "ecom_db",
  });

  try {
    await client.connect();
    console.log("✅ Connected to database");

    // 1. Enable pgvector extension
    await client.query("CREATE EXTENSION IF NOT EXISTS vector;");
    console.log("✅ pgvector extension enabled");

    // 2. Check if the embedding column exists and its type
    const columnCheck = await client.query(`
      SELECT data_type 
      FROM information_schema.columns 
      WHERE table_name = 'product_embeddings' 
        AND column_name = 'embedding';
    `);

    if (columnCheck.rows.length === 0) {
      console.log(
        "⚠️  Table product_embeddings or column embedding not found.",
      );
      console.log(
        "   Start the NestJS server once to let TypeORM create the table,",
      );
      console.log("   then re-run this script.");
      return;
    }

    // 3. Alter the column to vector type if it's still text
    if (columnCheck.rows[0].data_type === "text") {
      const dimensions =
        Number(process.env.AI_SEARCH_EMBEDDING_DIMENSIONS) || 768;

      // Clear any existing text data to allow type change
      await client.query(
        `UPDATE product_embeddings SET embedding = NULL WHERE embedding IS NOT NULL;`,
      );

      await client.query(
        `ALTER TABLE product_embeddings ALTER COLUMN embedding TYPE vector(${dimensions}) USING embedding::vector(${dimensions});`,
      );
      console.log(`✅ Column embedding converted to vector(${dimensions})`);
    } else {
      console.log("ℹ️  Column embedding is already a vector type");
    }

    // 4. Create the vector similarity index
    // Using ivfflat for fast approximate nearest neighbor search
    // lists = ceil(sqrt(num_rows)) — for small datasets, use a small number
    await client.query(`
      DROP INDEX IF EXISTS idx_product_embeddings_vector;
    `);
    await client.query(`
      CREATE INDEX idx_product_embeddings_vector 
      ON product_embeddings 
      USING ivfflat (embedding vector_cosine_ops) 
      WITH (lists = 10);
    `);
    console.log("✅ IVFFlat cosine similarity index created");

    console.log("\n🎉 pgvector setup complete!");
  } catch (error) {
    console.error("❌ Setup failed:", error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

setupPgVector();
