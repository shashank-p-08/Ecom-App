"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const data_source_1 = require("../src/database/data-source");
const category_entity_1 = require("../src/modules/categories/entities/category.entity");
const product_entity_1 = require("../src/modules/products/entities/product.entity");
const user_entity_1 = require("../src/modules/users/entities/user.entity");
const products_1 = require("../src/data/products");
const bcrypt = require("bcrypt");
async function seed() {
    console.log('Connecting to database...');
    data_source_1.AppDataSource.setOptions({ synchronize: true });
    await data_source_1.AppDataSource.initialize();
    console.log('Database initialized and synced!');
    const categoryRepo = data_source_1.AppDataSource.getRepository(category_entity_1.Category);
    for (const catName of products_1.categories) {
        if (catName === 'All')
            continue;
        let category = await categoryRepo.findOne({ where: { name: catName } });
        if (!category) {
            category = categoryRepo.create({ name: catName });
            await categoryRepo.save(category);
        }
    }
    console.log('Categories seeded!');
    const productRepo = data_source_1.AppDataSource.getRepository(product_entity_1.Product);
    for (const pData of products_1.products) {
        let product = await productRepo.findOne({ where: { name: pData.name } });
        if (!product) {
            const category = await categoryRepo.findOne({ where: { name: pData.category } });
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
    console.log('Products seeded!');
    const userRepo = data_source_1.AppDataSource.getRepository(user_entity_1.User);
    let demoUser = await userRepo.findOne({ where: { email: 'demo@example.com' } });
    if (!demoUser) {
        const hashedPassword = await bcrypt.hash('password123', 10);
        demoUser = userRepo.create({
            name: 'Demo User',
            email: 'demo@example.com',
            password: hashedPassword,
        });
        await userRepo.save(demoUser);
        console.log('Demo user seeded! (demo@example.com / password123)');
    }
    await data_source_1.AppDataSource.destroy();
    console.log('Seeding complete!');
}
seed().catch((err) => {
    console.error('Error during seeding:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map