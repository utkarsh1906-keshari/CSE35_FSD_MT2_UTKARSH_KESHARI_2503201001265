function Cart({
  items,
  summary,
  onIncrease,
  onDecrease,
  onRemove,
  onClearCart,
  onCheckout,
  onClose,
}) {
  return (
    <aside className="cart-panel">
      <div className="cart-header">
        <h2>Shopping Cart</h2>
        <button type="button" className="btn btn-secondary close-btn" onClick={onClose}>
          Close
        </button>
      </div>

      {items.length === 0 ? (
        <p className="empty-cart">Your cart is empty. Add some products to get started!</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <img src={item.thumbnail} alt={item.title} className="cart-item-image" />

                <div className="cart-item-details">
                  <h4 className="cart-item-title">{item.title}</h4>
                  <p className="cart-item-price">
                    ${Number(item.price).toFixed(2)} each &middot; Item total:{' '}
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  </p>

                  <div className="cart-item-actions">
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onDecrease(item)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity of ${item.title}`}
                      >
                        -
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onIncrease(item)}
                        aria-label={`Increase quantity of ${item.title}`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => onRemove(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <h3>Cart Summary</h3>
            <div className="summary-row">
              <span>Total Items:</span>
              <strong>{summary.totalQuantity}</strong>
            </div>
            <div className="summary-row total-row">
              <span>Total Price:</span>
              <strong>${Number(summary.totalPrice).toFixed(2)}</strong>
            </div>

            <div className="summary-buttons">
              <button type="button" className="btn btn-primary" onClick={onCheckout}>
                Checkout
              </button>
              <button type="button" className="btn btn-danger" onClick={onClearCart}>
                Clear Cart
              </button>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}

export default Cart;
