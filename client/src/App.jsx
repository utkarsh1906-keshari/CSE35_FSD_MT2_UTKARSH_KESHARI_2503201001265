import { useEffect, useState } from 'react';
import {
  addToCart,
  clearCart,
  deleteCartItem,
  fetchCart,
  fetchCartSummary,
  fetchProducts,
  searchProducts,
  updateCartQuantity,
} from './api.js';
import Header from './components/Header.jsx';
import ProductList from './components/ProductList.jsx';
import Cart from './components/Cart.jsx';

function App() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [cartItems, setCartItems] = useState([]);
  const [summary, setSummary] = useState({
    totalProducts: 0,
    totalQuantity: 0,
    totalPrice: 0,
  });
  const [showCart, setShowCart] = useState(false);
  const [message, setMessage] = useState('');

  // Load products and cart when the page first opens
  useEffect(() => {
    loadAllProducts();
    refreshCart();
  }, []);

  // Show a short message banner and clear it after 2.5 seconds
  function showMessage(text) {
    setMessage(text);
    setTimeout(() => {
      setMessage((current) => (current === text ? '' : current));
    }, 2500);
  }

  // Fetch all products from Express
  async function loadAllProducts() {
    setLoadingProducts(true);
    setProductError('');
    setSearchQuery('');

    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      setProductError(err.message || 'Could not load products. Is the backend running?');
    } finally {
      setLoadingProducts(false);
    }
  }

  // Search products through Express
  async function handleSearch(query) {
    setLoadingProducts(true);
    setProductError('');
    setSearchQuery(query);

    try {
      const data = await searchProducts(query);
      setProducts(data);
    } catch (err) {
      setProductError(err.message || 'Search failed.');
    } finally {
      setLoadingProducts(false);
    }
  }

  // Refresh cart items and summary totals from Express
  async function refreshCart() {
    try {
      const [items, cartSummary] = await Promise.all([fetchCart(), fetchCartSummary()]);
      setCartItems(items);
      setSummary(cartSummary);
    } catch (err) {
      console.error('Error loading cart:', err.message);
    }
  }

  // Add a product to the cart
  async function handleAddToCart(productId) {
    try {
      await addToCart(productId, 1);
      await refreshCart();
      showMessage('Added product to cart!');
    } catch (err) {
      alert(err.message || 'Failed to add product to cart.');
    }
  }

  // Increase cart item quantity
  async function handleIncrease(item) {
    try {
      await updateCartQuantity(item.id, item.quantity + 1);
      await refreshCart();
    } catch (err) {
      alert(err.message || 'Failed to update quantity.');
    }
  }

  // Decrease cart item quantity (never allow below 1)
  async function handleDecrease(item) {
    if (item.quantity <= 1) {
      return;
    }

    try {
      await updateCartQuantity(item.id, item.quantity - 1);
      await refreshCart();
    } catch (err) {
      alert(err.message || 'Failed to update quantity.');
    }
  }

  // Remove one item from the cart
  async function handleRemove(id) {
    try {
      await deleteCartItem(id);
      await refreshCart();
      showMessage('Item removed from cart.');
    } catch (err) {
      alert(err.message || 'Failed to remove item.');
    }
  }

  // Clear the entire cart
  async function handleClearCart() {
    try {
      await clearCart();
      await refreshCart();
      showMessage('Cart cleared.');
    } catch (err) {
      alert(err.message || 'Failed to clear cart.');
    }
  }

  // Simple demo checkout alert
  function handleCheckout() {
    alert(
      `Demo Checkout Successful!\nTotal Items: ${summary.totalQuantity}\nTotal Price: $${Number(
        summary.totalPrice
      ).toFixed(2)}\n\n(No real payment was processed.)`
    );
  }

  return (
    <div className="app">
      <Header
        cartCount={summary.totalQuantity}
        onSearch={handleSearch}
        onResetSearch={loadAllProducts}
        onToggleCart={() => setShowCart((prev) => !prev)}
      />

      {message && <div className="notice-banner">{message}</div>}

      <main className={`main-container ${showCart ? 'with-cart' : ''}`}>
        <ProductList
          products={products}
          loading={loadingProducts}
          error={productError}
          searchQuery={searchQuery}
          onAddToCart={handleAddToCart}
          onResetSearch={loadAllProducts}
        />

        {showCart && (
          <Cart
            items={cartItems}
            summary={summary}
            onIncrease={handleIncrease}
            onDecrease={handleDecrease}
            onRemove={handleRemove}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
            onClose={() => setShowCart(false)}
          />
        )}
      </main>

      <footer className="footer">
        <p>My Shopping Cart &mdash; React + Express Demo Project</p>
      </footer>
    </div>
  );
}

export default App;
