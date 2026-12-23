import { useState } from 'react';

function Header({ cartCount, onSearch, onResetSearch, onToggleCart }) {
  const [input, setInput] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = input.trim();

    if (!trimmed) {
      onResetSearch();
      return;
    }

    onSearch(trimmed);
  }

  function handleClear() {
    setInput('');
    onResetSearch();
  }

  return (
    <header className="header">
      <div className="header-content">
        <h1 className="site-title" onClick={handleClear}>
          My Shopping Cart
        </h1>

        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop)..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {input && (
            <button type="button" className="btn btn-secondary" onClick={handleClear}>
              Clear
            </button>
          )}
        </form>

        <button type="button" className="btn btn-cart" onClick={onToggleCart}>
          Cart ({cartCount})
        </button>
      </div>
    </header>
  );
}

export default Header;
