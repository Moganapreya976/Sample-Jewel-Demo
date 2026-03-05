import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../data/products';
import './Shop.css';

const SORT_OPTIONS = [
  { value: 'default', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'reviews', label: 'Most Reviewed' },
];

const sortProducts = (list, sortBy) => {
  const sorted = [...list];
  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'reviews':
      return sorted.sort((a, b) => b.reviews - a.reviews);
    default:
      return sorted;
  }
};

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('default');
  const [searchQuery, setSearchQuery] = useState('');

  const catParam = searchParams.get('category');
  const activeCategory = catParam && categories.includes(catParam) ? catParam : 'All';

  const handleCategory = (cat) => {
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filtered = products
    .filter((p) => activeCategory === 'All' || p.category === activeCategory)
    .filter((p) =>
      searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const sorted = sortProducts(filtered, sortBy);

  return (
    <div className="shop">
      {/* Page Header */}
      <div className="shop-header">
        <div className="shop-header-inner">
          <h1 className="shop-title">
            {activeCategory === 'All' ? 'All Jewelry' : activeCategory}
          </h1>
          <p className="shop-subtitle">
            {sorted.length} piece{sorted.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>

      <div className="shop-body">
        {/* Sidebar Filters */}
        <aside className="shop-sidebar">
          <div className="filter-group">
            <h3 className="filter-title">Categories</h3>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategory(cat)}
              >
                {cat}
                <span className="filter-count">
                  ({cat === 'All' ? products.length : products.filter((p) => p.category === cat).length})
                </span>
              </button>
            ))}
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Price Range</h3>
            <div className="price-ranges">
              {['Under $500', '$500 – $1,000', '$1,000 – $2,000', 'Over $2,000'].map((range) => (
                <label key={range} className="price-range-label">
                  <input type="checkbox" className="price-range-cb" /> {range}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Material</h3>
            <div className="price-ranges">
              {['14K Gold', '18K Gold', 'Rose Gold', 'Sterling Silver', 'White Gold'].map((m) => (
                <label key={m} className="price-range-label">
                  <input type="checkbox" className="price-range-cb" /> {m}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="shop-main">
          <div className="shop-toolbar">
            <input
              type="search"
              className="shop-search"
              placeholder="Search jewelry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {sorted.length === 0 ? (
            <div className="empty-results">
              <span className="empty-icon">🔍</span>
              <h3>No products found</h3>
              <p>Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="products-grid">
              {sorted.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Shop;
