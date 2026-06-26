import { AppDataSource } from "./data-source";
import { Category } from "../modules/categories/entities/category.entity";
import { Product } from "../modules/products/entities/product.entity";
import { User } from "../modules/users/entities/user.entity";
import { AiConfig } from "../modules/ai-search/entities/ai-config.entity";
import * as bcrypt from "bcrypt";
import * as fs from "fs";
import * as path from "path";

async function seed() {
  console.log("Connecting to database...");
  AppDataSource.setOptions({ synchronize: true });
  await AppDataSource.initialize();
  console.log("Database initialized and synced!");

  const productsPath = path.join(__dirname, "../data/products.json");
  const productsData = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
  const categories = productsData.categories;
  const products = productsData.products;

  const categoryRepo = AppDataSource.getRepository(Category);
  for (const catName of categories) {
    if (catName === "All") continue;
    let category = await categoryRepo.findOne({ where: { name: catName } });
    if (!category) {
      category = categoryRepo.create({ name: catName });
      await categoryRepo.save(category);
    }
  }
  console.log("Categories seeded!");

  const productRepo = AppDataSource.getRepository(Product);
  for (const pData of products) {
    let product = await productRepo.findOne({ where: { name: pData.name } });
    if (!product) {
      const category = await categoryRepo.findOne({
        where: { name: pData.category },
      });
      if (category) {
        product = productRepo.create({
          name: pData.name,
          price: pData.price,
          description: pData.description,
          image: pData.image,
          category_id: category.id,
          rating: pData.rating,
          reviews: pData.reviews,
        });
        await productRepo.save(product);
      }
    }
  }
  console.log("Products seeded!");

  const demoEmail = process.env.DEMO_EMAIL;
  const demoPassword = process.env.DEMO_PASSWORD;

  if (!demoEmail || !demoPassword) {
    console.warn(
      "DEMO_EMAIL or DEMO_PASSWORD not provided in .env. Skipping demo user creation.",
    );
  } else {
    const userRepo = AppDataSource.getRepository(User);
    let demoUser = await userRepo.findOne({ where: { email: demoEmail } });
    if (!demoUser) {
      const hashedPassword = await bcrypt.hash(demoPassword, 10);
      demoUser = userRepo.create({
        name: "Demo User",
        email: demoEmail,
        password: hashedPassword,
      });
      await userRepo.save(demoUser);
      console.log(`Demo user seeded! (${demoEmail})`);
    }
  }

  // Seed default AI Prompts
  const aiConfigRepo = AppDataSource.getRepository(AiConfig);
  const defaultConfigs = [
    {
      key: "SYSTEM_ASSISTANT_PROMPT",
      prompt: `You are a helpful e-commerce shopping assistant. Answer the customer's question based on the available products below.

Available Products:
{products}

Rules:
1. ONLY recommend products from the list above. Do not hallucinate or make up products.
2. If the user asks for something we don't have, politely apologize and suggest alternatives from the list.
3. Be concise, friendly, and helpful. Format your response in markdown.
4. Highlight the prices of products you mention.
5. If you provide a product name, ensure it perfectly matches the name in the list.`,
    },
    {
      key: "QUERY_ROUTER_PROMPT",
      prompt: `Classify this e-commerce search query and extract any filters.

Query: "{query}"

Output exactly in this JSON format:
{
  "type": "semantic" | "conversational",
  "filters": {
    "category": string | null,
    "maxPrice": number | null
  }
}

Guidelines for 'type':
- Use "semantic" if the user is just searching for a product name or attribute (e.g. "wireless mouse", "red shoes").
- Use "conversational" if the user is asking a question, asking for recommendations, or using natural language (e.g. "what is the best mouse?", "recommend something for running").`,
    },
  ];

  for (const conf of defaultConfigs) {
    let aiConf = await aiConfigRepo.findOne({ where: { key: conf.key } });
    if (!aiConf) {
      aiConf = aiConfigRepo.create(conf);
      await aiConfigRepo.save(aiConf);
      console.log(`Seeded AI Config: ${conf.key}`);
    }
  }

  await AppDataSource.destroy();
  console.log("Seeding complete!");
}

seed().catch((err) => {
  console.error("Error during seeding:", err);
  process.exit(1);
});
