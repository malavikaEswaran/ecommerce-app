const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');

const SAMPLE_PRODUCTS = [
  {
    name: 'Wireless Noise-Canceling Headphones',
    description:
      'Over-ear Bluetooth headphones with active noise cancellation, 30-hour battery life, and soft memory-foam ear cushions.',
    price: 129.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    stock: 25,
    category: 'Electronics',
  },
  {
    name: 'Mechanical Gaming Keyboard',
    description:
      'Compact 75% mechanical keyboard with tactile switches, aluminum frame, and customizable white backlight.',
    price: 89.5,
    imageUrl: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=600&q=80',
    stock: 18,
    category: 'Electronics',
  },
  {
    name: 'Minimalist Smart Watch',
    description:
      'Water-resistant fitness smartwatch tracking heart rate, sleep quality, daily steps, and phone notifications.',
    price: 159.0,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    stock: 14,
    category: 'Electronics',
  },
  {
    name: 'Canvas Everyday Backpack',
    description:
      'Durable water-repellent canvas backpack with a padded 15-inch laptop sleeve and quick-access front pocket.',
    price: 54.99,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
    stock: 30,
    category: 'Accessories',
  },
  {
    name: 'Classic Leather Wallet',
    description:
      'Slim bifold wallet crafted from full-grain leather with six card slots, a bill compartment, and RFID blocking.',
    price: 39.99,
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80',
    stock: 40,
    category: 'Accessories',
  },
  {
    name: 'Polarized Retro Sunglasses',
    description:
      'Lightweight acetate sunglasses with UV400 polarized lenses designed for bright city walks and road trips.',
    price: 44.0,
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80',
    stock: 22,
    category: 'Accessories',
  },
  {
    name: 'Organic Cotton Hoodie',
    description:
      'Mid-weight brushed fleece hoodie made from 100% organic cotton with a relaxed unisex fit and kangaroo pocket.',
    price: 64.99,
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80',
    stock: 35,
    category: 'Apparel',
  },
  {
    name: 'Lightweight Running Shoes',
    description:
      'Breathable knit upper running shoes with responsive foam cushioning built for daily jogs and all-day comfort.',
    price: 94.99,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    stock: 20,
    category: 'Apparel',
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    description:
      'Hand-glazed ceramic coffee dripper paired with a 500ml glass carafe for clean, aromatic morning brews.',
    price: 49.99,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
    stock: 15,
    category: 'Home',
  },
  {
    name: 'Insulated Stainless Water Bottle',
    description:
      'Double-wall vacuum insulated 750ml bottle that keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 29.5,
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
    stock: 50,
    category: 'Home',
  },
];

async function seed() {
  await connectDB();

  const adminName = process.env.ADMIN_NAME || 'Admin User';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shopnest.com').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  // 1. Create or update the admin account
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Created admin user: ${adminEmail}`);
  } else {
    admin.role = 'admin';
    admin.name = adminName;
    admin.password = adminPassword;
    await admin.save();
    console.log(`Updated existing admin user: ${adminEmail}`);
  }

  // 2. Seed sample products (idempotent: only inserts products whose name does not exist yet)
  let insertedCount = 0;
  for (const item of SAMPLE_PRODUCTS) {
    const exists = await Product.findOne({ name: item.name });
    if (!exists) {
      await Product.create(item);
      insertedCount++;
    }
  }

  const totalProducts = await Product.countDocuments();
  console.log(`Seed complete: added ${insertedCount} new product(s). Total products: ${totalProducts}`);

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('Seed script failed:', error);
  process.exit(1);
});
