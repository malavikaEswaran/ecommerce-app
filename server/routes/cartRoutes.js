const express = require('express');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All cart routes require a logged-in user
router.use(protect);

// Load the user's cart, populate products, and compute summary totals
async function getFormattedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    return { items: [], totalItems: 0, totalPrice: 0 };
  }

  // Drop any items whose product no longer exists
  const validItems = cart.items.filter((item) => item.product !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));
    await cart.save();
  }

  const totalItems = validItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = Number(
    validItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0).toFixed(2)
  );

  return { items: validItems, totalItems, totalPrice };
}

// GET /api/cart - Fetch current user's cart
router.get('/', async (req, res, next) => {
  try {
    const cart = await getFormattedCart(req.user._id);
    res.json(cart);
  } catch (error) {
    next(error);
  }
});

// POST /api/cart - Add a product to the cart (or increment its quantity)
router.post('/', async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.stock === 0) {
      return res.status(400).json({ message: 'This product is currently out of stock' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItem = cart.items.find((item) => item.product.toString() === productId);
    const newQty = existingItem ? existingItem.quantity + qty : qty;

    if (newQty > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) of "${product.name}" available in stock`,
      });
    }

    if (existingItem) {
      existingItem.quantity = newQty;
    } else {
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    const formatted = await getFormattedCart(req.user._id);
    res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
});

// PUT /api/cart/:productId - Set exact quantity for an item (0 removes it)
router.put('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    if (!Number.isInteger(qty) || qty < 0) {
      return res.status(400).json({ message: 'Quantity must be 0 or a positive whole number' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (qty === 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        cart.items.splice(itemIndex, 1);
        await cart.save();
        return res.status(404).json({ message: 'Product no longer exists' });
      }
      if (qty > product.stock) {
        return res.status(400).json({
          message: `Only ${product.stock} unit(s) of "${product.name}" available in stock`,
        });
      }
      cart.items[itemIndex].quantity = qty;
    }

    await cart.save();
    const formatted = await getFormattedCart(req.user._id);
    res.json(formatted);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/cart/:productId - Remove one item from the cart
router.delete('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.json({ items: [], totalItems: 0, totalPrice: 0 });
    }

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();

    const formatted = await getFormattedCart(req.user._id);
    res.json(formatted);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/cart - Clear the entire cart
router.delete('/', async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
    res.json({ items: [], totalItems: 0, totalPrice: 0 });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
