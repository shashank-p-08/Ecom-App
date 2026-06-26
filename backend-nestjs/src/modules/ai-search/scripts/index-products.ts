/**
 * Index all products by generating embeddings and storing in product_embeddings.
 *
 * Run after setup-pgvector.ts has been executed:
 *   npx ts-node src/modules/ai-search/scripts/index-products.ts
 */
import * as dotenv from "dotenv";
import { Client } from "pg";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const EMBEDDING_MODEL =
  process.env.AI_SEARCH_EMBEDDING_MODEL || "text-embedding-004";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

function buildEmbeddingText(product: {
  name: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
}): string {
  const parts = [
    product.name,
    product.description,
    `Category: ${product.category}`,
    `Price: ₹${product.price}`,
  ];
  if (product.rating) parts.push(`Rating: ${product.rating}/5`);
  if (product.reviews) parts.push(`${product.reviews} reviews`);
  return parts.join(". ");
}

async function embedText(
  genAI: GoogleGenerativeAI,
  text: string,
): Promise<number[]> {
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  const result = await model.embedContent(text);
  return result.embedding.values.slice(0, 768);
}

async function indexProducts() {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "your-gemini-api-key-here") {
    console.error("❌ GEMINI_API_KEY is not set in .env");
    console.error("   Get a free API key at https://aistudio.google.com");
    process.exit(1);
  }

  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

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

    // Fetch all products with their categories
    const productsResult = await client.query(`
      SELECT p.id, p.name, p.description, p.price, p.rating, p.reviews, c.name as category
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.id;
    `);

    const products = productsResult.rows;
    console.log(`📦 Found ${products.length} products to index\n`);

    if (products.length === 0) {
      console.log("⚠️  No products found. Run the seed script first.");
      return;
    }

    let indexed = 0;
    let skipped = 0;

    for (const product of products) {
      // Check if embedding already exists
      const existing = await client.query(
        "SELECT id FROM product_embeddings WHERE product_id = $1",
        [product.id],
      );

      const embeddingText = buildEmbeddingText({
        name: product.name,
        description: product.description || "",
        category: product.category || "Uncategorized",
        price: product.price,
        rating: product.rating || 0,
        reviews: product.reviews || 0,
      });

      try {
        console.log(`  🔄 Embedding: "${product.name}"...`);
        const embedding = await embedText(genAI, embeddingText);
        const embeddingStr = `[${embedding.join(",")}]`;

        if (existing.rows.length > 0) {
          // Update existing
          await client.query(
            `UPDATE product_embeddings 
             SET embedding = $1::vector, embedding_text = $2, updated_at = NOW() 
             WHERE product_id = $3`,
            [embeddingStr, embeddingText, product.id],
          );
        } else {
          // Insert new
          await client.query(
            `INSERT INTO product_embeddings (product_id, embedding, embedding_text, created_at, updated_at) 
             VALUES ($1, $2::vector, $3, NOW(), NOW())`,
            [product.id, embeddingStr, embeddingText],
          );
        }

        indexed++;
        console.log(
          `  ✅ Indexed: "${product.name}" (${embedding.length} dimensions)`,
        );

        // Rate limit: small delay between API calls
        await new Promise((resolve) => setTimeout(resolve, 300));
      } catch (error) {
        console.error(
          `  ❌ Failed to embed "${product.name}": ${error.message}`,
        );
        skipped++;
      }
    }

    console.log(`\n🎉 Indexing complete!`);
    console.log(`   ✅ Indexed: ${indexed}`);
    console.log(`   ⏭️  Skipped: ${skipped}`);
    console.log(`   📦 Total products: ${products.length}`);
  } catch (error) {
    console.error("❌ Indexing failed:", error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

indexProducts();
