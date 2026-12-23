import ProductCard from './ProductCard.jsx';

function ProductList({ products, loading, error, searchQuery, onAddToCart, onResetSearch }) {
  return (
    <section className="products-section">
      <div className="section-header">
        <h2>{searchQuery ? `Search Results for "${searchQuery}"` : 'Products'}</h2>
        {searchQuery && (
          <button type="button" className="btn btn-secondary" onClick={onResetSearch}>
            Show All Products
          </button>
        )}
      </div>

      {loading && <p className="status-message">Loading products...</p>}

      {!loading && error && (
        <div className="error-box">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="status-message">No products found.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ProductList;
