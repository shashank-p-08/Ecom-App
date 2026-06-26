export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  rating?: number;
  reviews?: number;
}

export const products: Product[] = [
  // Electronics (12 products)
  { id: 1, name: 'Wireless Headphones', price: 2499, category: 'Electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', description: 'Premium wireless headphones with noise cancellation and 30-hour battery life.', rating: 4.5, reviews: 128 },
  { id: 2, name: 'Smart Watch', price: 3999, category: 'Electronics', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', description: 'Advanced smartwatch with health tracking, GPS, and water resistance.', rating: 4.3, reviews: 89 },
  { id: 6, name: 'Laptop Stand', price: 899, category: 'Electronics', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400', description: 'Ergonomic aluminum laptop stand for better posture and cooling.', rating: 4.2, reviews: 56 },
  { id: 9, name: 'Bluetooth Speaker', price: 1999, category: 'Electronics', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400', description: 'Portable Bluetooth speaker with 360° sound and waterproof design.', rating: 4.4, reviews: 234 },
  { id: 14, name: 'Wireless Mouse', price: 699, category: 'Electronics', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400', description: 'Ergonomic wireless mouse with precision tracking and long battery life.', rating: 4.1, reviews: 78 },
  { id: 18, name: 'Kindle E-Reader', price: 9999, category: 'Electronics', image: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=400', description: 'E-reader with glare-free display and weeks of battery life.', rating: 4.6, reviews: 312 },
  { id: 21, name: 'Wireless Earbuds', price: 1499, category: 'Electronics', image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400', description: 'True wireless earbuds with active noise cancellation and premium sound.', rating: 4.3, reviews: 167 },
  { id: 22, name: 'USB-C Hub', price: 1299, category: 'Electronics', image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400', description: 'Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader.', rating: 4.0, reviews: 45 },
  { id: 23, name: 'Power Bank', price: 999, category: 'Electronics', image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400', description: '20000mAh power bank with fast charging and dual USB ports.', rating: 4.4, reviews: 189 },
  { id: 24, name: 'Webcam HD', price: 1799, category: 'Electronics', image: 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400', description: '1080p HD webcam with auto-focus and built-in microphone.', rating: 4.2, reviews: 98 },
  { id: 25, name: 'Mechanical Keyboard', price: 3499, category: 'Electronics', image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400', description: 'RGB mechanical keyboard with Cherry MX switches and aluminum frame.', rating: 4.5, reviews: 156 },
  { id: 26, name: 'Gaming Mouse', price: 1599, category: 'Electronics', image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400', description: 'High-precision gaming mouse with customizable RGB lighting.', rating: 4.3, reviews: 87 },

  // Clothing (12 products)
  { id: 3, name: 'Cotton T-Shirt', price: 499, category: 'Clothing', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', description: 'Comfortable 100% cotton t-shirt, perfect for everyday wear.', rating: 4.2, reviews: 67 },
  { id: 10, name: 'Denim Jacket', price: 2499, category: 'Clothing', image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400', description: 'Classic denim jacket with a modern fit and premium quality.', rating: 4.4, reviews: 123 },
  { id: 13, name: 'Backpack', price: 1299, category: 'Clothing', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', description: 'Durable backpack with laptop compartment and multiple pockets.', rating: 4.3, reviews: 89 },
  { id: 15, name: 'Sunglasses', price: 1499, category: 'Clothing', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400', description: 'Polarized sunglasses with UV protection and stylish frame.', rating: 4.1, reviews: 45 },
  { id: 19, name: 'Sneakers', price: 3999, category: 'Clothing', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', description: 'Comfortable sneakers with memory foam insole and breathable upper.', rating: 4.5, reviews: 267 },
  { id: 27, name: 'Hoodie', price: 999, category: 'Clothing', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400', description: 'Premium cotton blend hoodie with kangaroo pocket.', rating: 4.3, reviews: 134 },
  { id: 28, name: 'Cargo Pants', price: 1299, category: 'Clothing', image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400', description: 'Multi-pocket cargo pants with comfortable fit.', rating: 4.0, reviews: 56 },
  { id: 29, name: 'Wool Sweater', price: 1499, category: 'Clothing', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400', description: 'Soft merino wool sweater perfect for cold weather.', rating: 4.4, reviews: 78 },
  { id: 30, name: 'Baseball Cap', price: 399, category: 'Clothing', image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400', description: 'Classic adjustable baseball cap in various colors.', rating: 3.9, reviews: 34 },
  { id: 31, name: 'Leather Belt', price: 699, category: 'Clothing', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', description: 'Genuine leather belt with brushed metal buckle.', rating: 4.2, reviews: 67 },
  { id: 32, name: 'Chinos', price: 1199, category: 'Clothing', image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400', description: 'Slim fit chinos suitable for casual and formal wear.', rating: 4.1, reviews: 45 },
  { id: 33, name: 'Winter Gloves', price: 599, category: 'Clothing', image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400', description: 'Insulated winter gloves with touchscreen compatibility.', rating: 4.0, reviews: 23 },

  // Home (12 products)
  { id: 5, name: 'Desk Lamp', price: 899, category: 'Home', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', description: 'Modern LED desk lamp with adjustable brightness and color temperature.', rating: 4.3, reviews: 89 },
  { id: 11, name: 'Coffee Maker', price: 3499, category: 'Home', image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400', description: 'Programmable coffee maker with thermal carafe and auto shut-off.', rating: 4.5, reviews: 156 },
  { id: 16, name: 'Plant Pot', price: 399, category: 'Home', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400', description: 'Ceramic plant pot with drainage hole, perfect for indoor plants.', rating: 4.2, reviews: 45 },
  { id: 20, name: 'Wall Clock', price: 799, category: 'Home', image: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400', description: 'Modern wall clock with silent sweep movement and minimalist design.', rating: 4.1, reviews: 67 },
  { id: 34, name: 'Throw Blanket', price: 999, category: 'Home', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', description: 'Soft fleece throw blanket perfect for cozy evenings.', rating: 4.4, reviews: 123 },
  { id: 35, name: 'Pillow Set', price: 799, category: 'Home', image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400', description: 'Set of 2 memory foam pillows with hypoallergenic covers.', rating: 4.3, reviews: 89 },
  { id: 36, name: 'Table Lamp', price: 699, category: 'Home', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', description: 'Elegant table lamp with fabric shade and warm light.', rating: 4.2, reviews: 56 },
  { id: 37, name: 'Storage Basket', price: 299, category: 'Home', image: 'https://images.unsplash.com/photo-1556910103-1c02745a30bf?w=400', description: 'Woven storage basket for organizing household items.', rating: 4.0, reviews: 34 },
  { id: 38, name: 'Mirror', price: 1499, category: 'Home', image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=400', description: 'Round wall mirror with minimalist frame.', rating: 4.3, reviews: 78 },
  { id: 39, name: 'Cushion Cover', price: 249, category: 'Home', image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400', description: 'Decorative cushion cover with modern geometric pattern.', rating: 4.1, reviews: 45 },
  { id: 40, name: 'Wall Art', price: 1999, category: 'Home', image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400', description: 'Abstract canvas wall art ready to hang.', rating: 4.4, reviews: 67 },
  { id: 41, name: 'Coaster Set', price: 199, category: 'Home', image: 'https://images.unsplash.com/photo-1574362948559-3b1c9e0c3e2f?w=400', description: 'Set of 6 ceramic coasters with cork backing.', rating: 3.9, reviews: 23 },

  // Sports (12 products)
  { id: 4, name: 'Running Shoes', price: 4999, category: 'Sports', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', description: 'Lightweight running shoes with superior cushioning and breathable mesh.', rating: 4.6, reviews: 234 },
  { id: 7, name: 'Yoga Mat', price: 699, category: 'Sports', image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', description: 'Non-slip yoga mat with extra cushioning for comfort during practice.', rating: 4.4, reviews: 156 },
  { id: 12, name: 'Fitness Tracker', price: 1999, category: 'Sports', image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400', description: 'Fitness tracker with heart rate monitor, sleep tracking, and step counter.', rating: 4.2, reviews: 123 },
  { id: 17, name: 'Dumbbells Set', price: 1499, category: 'Sports', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', description: 'Adjustable dumbbells set for home strength training workouts.', rating: 4.5, reviews: 89 },
  { id: 42, name: 'Tennis Racket', price: 2499, category: 'Sports', image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=400', description: 'Professional tennis racket with graphite frame.', rating: 4.3, reviews: 67 },
  { id: 43, name: 'Basketball', price: 799, category: 'Sports', image: 'https://images.unsplash.com/photo-1494199505258-5f95387f933c?w=400', description: 'Official size basketball with premium leather.', rating: 4.4, reviews: 123 },
  { id: 44, name: 'Water Bottle', price: 299, category: 'Sports', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400', description: 'Insulated stainless steel water bottle, 1L capacity.', rating: 4.1, reviews: 234 },
  { id: 45, name: 'Jump Rope', price: 199, category: 'Sports', image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400', description: 'Adjustable speed jump rope for cardio training.', rating: 4.0, reviews: 56 },
  { id: 46, name: 'Resistance Bands', price: 399, category: 'Sports', image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400', description: 'Set of 5 resistance bands with different tension levels.', rating: 4.3, reviews: 89 },
  { id: 47, name: 'Gym Bag', price: 899, category: 'Sports', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', description: 'Spacious gym bag with separate shoe compartment.', rating: 4.2, reviews: 78 },
  { id: 48, name: 'Foam Roller', price: 499, category: 'Sports', image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400', description: 'High-density foam roller for muscle recovery.', rating: 4.4, reviews: 134 },
  { id: 49, name: 'Swimming Goggles', price: 399, category: 'Sports', image: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=400', description: 'Anti-fog swimming goggles with UV protection.', rating: 4.1, reviews: 67 },

  // Books (12 products)
  { id: 8, name: 'Bestselling Novel', price: 399, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Bestselling novel that will keep you hooked from start to finish.', rating: 4.5, reviews: 312 },
  { id: 50, name: 'Self-Help Book', price: 499, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Transform your life with practical strategies for success.', rating: 4.3, reviews: 178 },
  { id: 51, name: 'Science Fiction', price: 449, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Epic sci-fi adventure set in a distant galaxy.', rating: 4.4, reviews: 89 },
  { id: 52, name: 'Mystery Thriller', price: 399, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Gripping mystery that will keep you guessing until the end.', rating: 4.2, reviews: 156 },
  { id: 53, name: 'Biography', price: 549, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Inspiring biography of a remarkable individual.', rating: 4.6, reviews: 234 },
  { id: 54, name: 'Cookbook', price: 699, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Collection of delicious recipes from around the world.', rating: 4.5, reviews: 123 },
  { id: 55, name: 'Business Book', price: 599, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Essential guide to business strategy and leadership.', rating: 4.3, reviews: 89 },
  { id: 56, name: 'History Book', price: 499, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Comprehensive history of ancient civilizations.', rating: 4.4, reviews: 67 },
  { id: 57, name: 'Poetry Collection', price: 349, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Beautiful collection of contemporary poetry.', rating: 4.2, reviews: 45 },
  { id: 58, name: 'Children Book', price: 299, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Engaging storybook with colorful illustrations.', rating: 4.1, reviews: 34 },
  { id: 59, name: 'Travel Guide', price: 449, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Complete travel guide for your next adventure.', rating: 4.3, reviews: 78 },
  { id: 60, name: 'Art Book', price: 799, category: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Stunning visual journey through art history.', rating: 4.5, reviews: 56 },
];

export const categories = ['All', 'Electronics', 'Clothing', 'Home', 'Sports', 'Books'];

export const getProductById = (id: number): Product | undefined => {
  return products.find(p => p.id === id);
};

export const getProductsByCategory = (category: string): Product[] => {
  if (category === 'All') return products;
  return products.filter(p => p.category === category);
};
