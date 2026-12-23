const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;
const DUMMYJSON_URL = 'https://dummyjson.com';

// Allow requests from the React frontend running on port 5173
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Simple in-memory array to store cart items (no database needed)
let cart = [];

// Helper: round prices to 2 decimal places
function roundPrice(value) {
  return Math.round(value * 100) / 100;
}

// Helper: calculate cart summary totals
function calculateSummary() {
  let totalQuantity = 0;
  let totalPrice = 0;

  for (const item of cart) {
    totalQuantity += item.quantity;
    totalPrice += item.price * item.quantity;
  }

  return {
    totalProducts: cart.length,
    totalQuantity,
    totalPrice: roundPrice(totalPrice),
  };
}

// Helper: parse a positive whole number (used for IDs and quantities)
function toPositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1) {
    return null;
  }
  return num;
}

// Helper: fetch JSON data from DummyJSON
async function fetchFromDummyJson(endpoint) {
  const response = await fetch(`${DUMMYJSON_URL}${endpoint}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`DummyJSON returned status ${response.status}`);
  }

  return response.json();
}

// -------------------- Product APIs --------------------

// 1. GET /products - Get all products from DummyJSON
app.get('/products', async (req, res) => {
  try {
    const data = await fetchFromDummyJson('/products');
    res.status(200).json(data.products);
  } catch (error) {
    console.error('Error fetching products:', error.message);
    res.status(502).json({ error: 'Failed to fetch products from DummyJSON.' });
  }
});

// 3. GET /products/search?q=phone - Search products
// IMPORTANT: Placed BEFORE /products/:id so "search" is not treated as an ID
app.get('/products/search', async (req, res) => {
  try {
    const query = (req.query.q || '').trim();

    if (!query) {
      return res.status(400).json({ error: 'Please provide a search query using ?q=...' });
    }

    const data = await fetchFromDummyJson(`/products/search?q=${encodeURIComponent(query)}`);
    res.status(200).json(data.products);
  } catch (error) {
    console.error('Error searching products:', error.message);
    res.status(502).json({ error: 'Failed to search products.' });
  }
});

// 2. GET /products/:id - Get a single product by ID
app.get('/products/:id', async (req, res) => {
  try {
    const productId = toPositiveInt(req.params.id);

    if (!productId) {
      return res.status(400).json({ error: 'Product ID must be a positive whole number.' });
    }

    const product = await fetchFromDummyJson(`/products/${productId}`);

    if (!product) {
      return res.status(404).json({ error: `Product with ID ${productId} not found.` });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error('Error fetching product:', error.message);
    res.status(502).json({ error: 'Failed to fetch product details.' });
  }
});

// -------------------- Cart APIs --------------------

// 9. GET /cart/summary - Get total products, total quantity, and total price
app.get('/cart/summary', (req, res) => {
  res.status(200).json(calculateSummary());
});

// 5. GET /cart - Display all cart items
app.get('/cart', (req, res) => {
  res.status(200).json(cart);
});

// 4. POST /cart - Add a product to cart (or increase quantity if already added)
app.post('/cart', async (req, res) => {
  try {
    const productId = toPositiveInt(req.body.productId);
    const quantity = req.body.quantity === undefined ? 1 : toPositiveInt(req.body.quantity);

    if (!productId) {
      return res.status(400).json({ error: 'productId must be a positive whole number.' });
    }

    if (!quantity) {
      return res.status(400).json({ error: 'quantity must be at least 1.' });
    }

    // Check if the product is already in the cart
    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
      return res.status(200).json({
        message: 'Product quantity updated in cart.',
        item: existingItem,
        cart,
      });
    }

    // Fetch product info from DummyJSON so prices are accurate
    const product = await fetchFromDummyJson(`/products/${productId}`);

    if (!product) {
      return res.status(404).json({ error: `Product with ID ${productId} not found.` });
    }

    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      category: product.category,
      thumbnail: product.thumbnail,
      quantity,
    };

    cart.push(newItem);

    res.status(201).json({
      message: 'Product added to cart.',
      item: newItem,
      cart,
    });
  } catch (error) {
    console.error('Error adding to cart:', error.message);
    res.status(502).json({ error: 'Failed to add product to cart.' });
  }
});

// 6. PUT /cart/:id - Update quantity of an item in the cart
app.put('/cart/:id', (req, res) => {
  const itemId = toPositiveInt(req.params.id);
  const quantity = toPositiveInt(req.body.quantity);

  if (!itemId) {
    return res.status(400).json({ error: 'Cart item ID must be a positive whole number.' });
  }

  if (!quantity) {
    return res.status(400).json({ error: 'quantity must be a whole number of at least 1.' });
  }

  const item = cart.find((entry) => entry.id === itemId);

  if (!item) {
    return res.status(404).json({ error: `Item with ID ${itemId} not found in cart.` });
  }

  item.quantity = quantity;

  res.status(200).json({
    message: 'Cart item quantity updated.',
    item,
    cart,
  });
});

// 7. DELETE /cart/:id - Delete a single item from the cart
app.delete('/cart/:id', (req, res) => {
  const itemId = toPositiveInt(req.params.id);

  if (!itemId) {
    return res.status(400).json({ error: 'Cart item ID must be a positive whole number.' });
  }

  const index = cart.findIndex((entry) => entry.id === itemId);

  if (index === -1) {
    return res.status(404).json({ error: `Item with ID ${itemId} not found in cart.` });
  }

  const [removedItem] = cart.splice(index, 1);

  res.status(200).json({
    message: 'Item removed from cart.',
    removedItem,
    cart,
  });
});

// 8. DELETE /cart - Clear the entire cart
app.delete('/cart', (req, res) => {
  cart = [];
  res.status(200).json({
    message: 'Cart cleared.',
    cart,
  });
});

// Handle malformed JSON in request body
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body.' });
  }
  next(err);
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
