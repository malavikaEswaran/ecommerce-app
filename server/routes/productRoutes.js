const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Escape special regex characters so user search input is treated as plain text
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/products - Public catalog with optional ?search= and ?category= filters
router.get('/', async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    next(error);
  }
});

// GET /api/products/categories - List all distinct product categories
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories.sort());
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id - Public single product details
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// POST /api/products - Admin only: create a product
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { name, description, price, imageUrl, stock, category } = req.body;

    if (!name || !description || price === undefined || !imageUrl || stock === undefined || !category) {
      return res.status(400).json({ message: 'All product fields are required' });
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: 'Price must be a non-negative number' });
    }
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      return res.status(400).json({ message: 'Stock must be a non-negative whole number' });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      imageUrl: imageUrl.trim(),
      stock: numericStock,
      category: category.trim(),
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - Admin only: update a product
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { name, description, price, imageUrl, stock, category } = req.body;

    if (name !== undefined) product.name = String(name).trim();
    if (description !== undefined) product.description = String(description).trim();
    if (imageUrl !== undefined) product.imageUrl = String(imageUrl).trim();
    if (category !== undefined) product.category = String(category).trim();

    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: 'Price must be a non-negative number' });
      }
      product.price = numericPrice;
    }

    if (stock !== undefined) {
      const numericStock = Number(stock);
      if (!Number.isInteger(numericStock) || numericStock < 0) {
        return res.status(400).json({ message: 'Stock must be a non-negative whole number' });
      }
      product.stock = numericStock;
    }

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - Admin only: delete a product and clean up carts
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Remove the deleted product from any user's active cart
    await Cart.updateMany({}, { $pull: { items: { product: deleted._id } } });

    res.json({ message: 'Product deleted', id: deleted._id });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
