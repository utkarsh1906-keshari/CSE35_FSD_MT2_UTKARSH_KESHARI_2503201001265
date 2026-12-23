// All API requests go through our Express backend ONLY.
// React never calls DummyJSON directly.
const API_URL = 'http://localhost:5000';

// Helper to handle responses and throw clear error messages
async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

// Product APIs
export async function fetchProducts() {
  const response = await fetch(`${API_URL}/products`);
  return handleResponse(response);
}

export async function fetchProductById(id) {
  const response = await fetch(`${API_URL}/products/${id}`);
  return handleResponse(response);
}

export async function searchProducts(query) {
  const response = await fetch(`${API_URL}/products/search?q=${encodeURIComponent(query)}`);
  return handleResponse(response);
}

// Cart APIs
export async function fetchCart() {
  const response = await fetch(`${API_URL}/cart`);
  return handleResponse(response);
}

export async function addToCart(productId, quantity = 1) {
  const response = await fetch(`${API_URL}/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  });
  return handleResponse(response);
}

export async function updateCartQuantity(id, quantity) {
  const response = await fetch(`${API_URL}/cart/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity }),
  });
  return handleResponse(response);
}

export async function deleteCartItem(id) {
  const response = await fetch(`${API_URL}/cart/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}

export async function clearCart() {
  const response = await fetch(`${API_URL}/cart`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}

export async function fetchCartSummary() {
  const response = await fetch(`${API_URL}/cart/summary`);
  return handleResponse(response);
}
