const fs = require('fs');

const categories = ['Electronics', 'Clothing', 'Home', 'Sports', 'Books'];

const adjectives = {
  Electronics: ['Wireless', 'Smart', 'Bluetooth', 'Portable', 'Advanced', 'Ultra-slim', 'High-Speed', 'Digital', 'Premium', 'Ergonomic'],
  Clothing: ['Comfortable', 'Classic', 'Modern', 'Premium', 'Casual', 'Formal', 'Vintage', 'Designer', 'Breathable', 'Stylish'],
  Home: ['Modern', 'Cozy', 'Minimalist', 'Rustic', 'Elegant', 'Smart', 'Luxury', 'Compact', 'Vintage', 'Essential'],
  Sports: ['Professional', 'Lightweight', 'Durable', 'High-Performance', 'Heavy-Duty', 'Adjustable', 'Advanced', 'Premium', 'Compact', 'Ergonomic'],
  Books: ['Bestselling', 'Award-Winning', 'Classic', 'Inspiring', 'Comprehensive', 'Essential', 'Fascinating', 'Detailed', 'Interactive', 'Definitive']
};

const nouns = {
  Electronics: ['Headphones', 'Speaker', 'Mouse', 'Keyboard', 'Webcam', 'Monitor', 'Charger', 'Tablet', 'Earbuds', 'Microphone', 'Router', 'Powerbank', 'Smartwatch', 'Camera', 'Drone'],
  Clothing: ['T-Shirt', 'Jacket', 'Jeans', 'Sneakers', 'Sweater', 'Hoodie', 'Socks', 'Dress', 'Shorts', 'Polo', 'Coat', 'Scarf', 'Gloves', 'Hat', 'Boots'],
  Home: ['Lamp', 'Rug', 'Vase', 'Cushion', 'Mirror', 'Clock', 'Blanket', 'Chair', 'Table', 'Shelf', 'Curtains', 'Mug', 'Plate', 'Bowl', 'Towel'],
  Sports: ['Yoga,Mat', 'Dumbbells', 'Jump,Rope', 'Water,Bottle', 'Resistance,Bands', 'Foam,Roller', 'Treadmill', 'Kettlebell', 'Gym,Bag', 'Running,Shoes', 'Gloves', 'Bike', 'Tennis,Racket', 'Basketball', 'Helmet'],
  Books: ['Novel', 'Guide', 'Cookbook', 'Biography', 'Textbook', 'Journal', 'Dictionary', 'Encyclopedia', 'Manual', 'Anthology', 'Poetry', 'Thriller', 'Mystery', 'Sci-Fi', 'Fantasy']
};

const descriptions = [
  'Experience the ultimate quality and performance with this premium product.',
  'Designed for everyday use, combining durability with modern aesthetics.',
  'An essential addition, offering unparalleled convenience and style.',
  'Crafted with the finest materials to ensure long-lasting satisfaction.',
  'Upgrade your lifestyle with this innovative and highly-rated item.'
];

let products = [];
let id = 1;

for (const category of categories) {
  const catAdjectives = adjectives[category];
  const catNouns = nouns[category];
  
  // We need 30 products per category
  for (let i = 0; i < 30; i++) {
    const nounStr = catNouns[Math.floor(Math.random() * catNouns.length)];
    const nounPrint = nounStr.replace(/,/g, ' ');
    const name = `${catAdjectives[Math.floor(Math.random() * catAdjectives.length)]} ${nounPrint}`;
    const price = Math.floor(Math.random() * 4500) + 499; // Random price between 499 and 4999
    const description = descriptions[Math.floor(Math.random() * descriptions.length)];
    const rating = (Math.random() * 1.5 + 3.5).toFixed(1); // 3.5 to 5.0
    const reviews = Math.floor(Math.random() * 500) + 10;
    
    // Use the specific noun string to request a matching image from LoremFlickr
    const image = `https://loremflickr.com/400/400/${encodeURIComponent(nounStr.toLowerCase())}?lock=${id}`;

    products.push({
      id,
      name,
      price,
      category,
      image,
      description,
      rating: parseFloat(rating),
      reviews
    });
    id++;
  }
}

const fileContent = JSON.stringify({
  categories: categories,
  products: products
}, null, 2);

fs.writeFileSync('src/data/products.json', fileContent);
console.log('Successfully generated products.json!');
