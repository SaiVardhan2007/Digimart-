import React, { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import '../App.css';

function ProductCatalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { addToCart, isInCart, getCartItemQuantity } = useCart();
  const { isAuthenticated } = useAuth();

  // Available categories for filtering
  const categories = [
    { value: 'all', label: 'All Categories', icon: '📦' },
    { value: 'website', label: 'Websites', icon: '🌐' },
    { value: 'online_course', label: 'Online Courses', icon: '🎓' },
    { value: 'ebook', label: 'E-Books', icon: '📚' }
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch approved products from the backend
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all products - the backend will only return approved ones
      const response = await productAPI.getAllProducts();
      
      if (response.success) {
        setProducts(response.data || []);
      } else {
        setError('Failed to load products');
      }
    } catch (err) {
      setError(err.error || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on selected category and search term
  const getFilteredProducts = () => {
    let filtered = products;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(product => 
        product.title.toLowerCase().includes(searchLower) ||
        product.description.toLowerCase().includes(searchLower) ||
        product.tags?.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    return filtered;
  };

  // Handle category filter change
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Clear search
  const clearSearch = () => {
    setSearchTerm('');
  };

  // Get filtered products
  const filteredProducts = getFilteredProducts();

  // Loading state
  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
          <button 
            className="btn btn-primary btn-sm"
            onClick={fetchProducts}
            style={{ marginLeft: '1rem' }}
          >
            🔄 Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Page Header */}
      <div className="catalog-header">
        <h1>🛍️ Digital Products Catalog</h1>
        <p>Discover amazing digital products created by talented creators</p>
      </div>

      {/* Search and Filter Section */}
      <div className="catalog-controls">
        {/* Search Bar */}
        <div className="search-section">
          <div className="search-input-group">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="search-input"
            />
            {searchTerm && (
              <button 
                className="search-clear-btn"
                onClick={clearSearch}
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>
          {searchTerm && (
            <p className="search-results-count">
              Found {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} for "{searchTerm}"
            </p>
          )}
        </div>

        {/* Category Filter */}
        <div className="category-filter">
          <h3>Filter by Category:</h3>
          <div className="category-buttons">
            {categories.map((category) => (
              <button
                key={category.value}
                className={`category-btn ${selectedCategory === category.value ? 'active' : ''}`}
                onClick={() => handleCategoryChange(category.value)}
              >
                <span className="category-icon">{category.icon}</span>
                <span className="category-label">{category.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Display */}
      <div className="catalog-content">
        {filteredProducts.length === 0 ? (
          <div className="empty-catalog">
            <div className="empty-icon">🔍</div>
            <h3>No products found</h3>
            <p>
              {searchTerm 
                ? `No products match your search for "${searchTerm}"`
                : selectedCategory !== 'all'
                ? `No products found in the "${categories.find(c => c.value === selectedCategory)?.label}" category`
                : 'No approved products available at the moment.'
              }
            </p>
            {searchTerm || selectedCategory !== 'all' ? (
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                }}
              >
                🔄 Show All Products
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {/* Results Summary */}
            <div className="results-summary">
              <p>
                Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
                {selectedCategory !== 'all' && ` in ${categories.find(c => c.value === selectedCategory)?.label}`}
              </p>
            </div>

            {/* Products Grid */}
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <div key={product._id} className="product-card">
                  {/* Product Image */}
                  <div className="product-image">
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.title}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="product-image-placeholder">
                      <span className="placeholder-icon">
                        {product.category === 'website' ? '🌐' : 
                         product.category === 'online_course' ? '🎓' : '📚'}
                      </span>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="product-info">
                    <h3 className="product-title">{product.title}</h3>
                    <p className="product-description">
                      {product.description.length > 120 
                        ? `${product.description.substring(0, 120)}...` 
                        : product.description
                      }
                    </p>
                    
                    {/* Product Meta */}
                    <div className="product-meta">
                      <span className="product-category">
                        {product.category === 'website' ? '🌐 Website' : 
                         product.category === 'online_course' ? '🎓 Course' : '📚 E-Book'}
                      </span>
                      <span className="product-price">${product.price}</span>
                    </div>

                    {/* Product Tags */}
                    {product.tags && product.tags.length > 0 && (
                      <div className="product-tags">
                        {product.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="tag">{tag}</span>
                        ))}
                        {product.tags.length > 3 && (
                          <span className="tag tag-more">+{product.tags.length - 3}</span>
                        )}
                      </div>
                    )}

                    {/* Creator Info */}
                    <div className="product-creator">
                      <span className="creator-label">Created by:</span>
                      <span className="creator-name">{product.creator?.username || 'Unknown Creator'}</span>
                    </div>

                    {/* Product Stats */}
                    <div className="product-stats">
                      <span className="stat">
                        👁️ {product.stats?.views || 0} views
                      </span>
                      <span className="stat">
                        ⭐ {product.stats?.rating || 0}/5 ({product.stats?.reviewCount || 0} reviews)
                      </span>
                    </div>
                  </div>

                  {/* Product Actions */}
                  <div className="product-actions">
                    {isAuthenticated ? (
                      <>
                        {isInCart(product._id) ? (
                          <div className="cart-status">
                            <span className="in-cart-badge">🛒 In Cart ({getCartItemQuantity(product._id)})</span>
                            <button 
                              className="btn btn-secondary btn-full"
                              onClick={() => addToCart(product, 1)}
                            >
                              ➕ Add More
                            </button>
                          </div>
                        ) : (
                          <button 
                            className="btn btn-primary btn-full"
                            onClick={() => addToCart(product, 1)}
                          >
                            🛒 Add to Cart
                          </button>
                        )}
                        <button className="btn btn-secondary btn-full">
                          👁️ View Details
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-primary btn-full" disabled>
                          🔐 Login to Purchase
                        </button>
                        <button className="btn btn-secondary btn-full">
                          👁️ View Details
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ProductCatalog; 