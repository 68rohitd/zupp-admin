import { useState, useEffect } from 'react';
import { Shop, Product } from './types';
import { apiService } from './api';
import AddProductPage from './pages/AddProductPage';

function App() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<{ category: string; products: Product[] }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Add product page state
  const [showAddProduct, setShowAddProduct] = useState(false);
  
  // Image reordering modal state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [reorderedImages, setReorderedImages] = useState<string[]>([]);
  const [showImageModal, setShowImageModal] = useState(false);
  
  // Copy feedback state
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  
  // Update functionality state
  const [isUpdating, setIsUpdating] = useState(false);

  // Default coordinates (you can change these to your preferred location)
  const DEFAULT_LATITUDE = 18.537324984357852; // Delhi
  const DEFAULT_LONGITUDE = 73.94966611638665;

  useEffect(() => {
    const initialize = async () => {
      try {
        await apiService.refreshAuthToken();
        fetchAllShops();
      } catch (error) {
        setError('Failed to initialize application. Please check your connection and refresh.');
        console.error('Initialization error:', error);
      }
    };

    initialize();
  }, []);

  // ESC key listener for modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showImageModal) {
        handleCloseModal();
      }
    };

    if (showImageModal) {
      document.addEventListener('keydown', handleEscKey);
    }

    // Cleanup event listener
    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [showImageModal]);

  const fetchAllShops = async () => {
    try {
      setLoading(true);
      setError(null);

      const allShops: Shop[] = [];
      let page = 0;
      let hasNext = true;

      while (hasNext) {
        const response = await apiService.fetchShops(DEFAULT_LATITUDE, DEFAULT_LONGITUDE, page, 50);
        allShops.push(...response.data.content);
        hasNext = !response.data.pagination.last;
        page++;
      }
      setShops(allShops);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load shops');
      console.error('Error fetching shops:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShopClick = async (shop: Shop) => {
    try {
      setLoading(true);
      setError(null);
      setSelectedShop(shop);

      // First get shop details to get the list of categories
      const response = await apiService.fetchShopDetails(shop.id);
      const shopDetails = response.data;

      // Now fetch ALL products for each category using pagination
      const allProductsByCategory = [];
      
      for (const category of shopDetails.categories) {
        console.log(`📦 Fetching all products for category: ${category.name}`);
        
        const categoryProducts = [];
        let page = 0;
        let hasMore = true;
        
        // Keep fetching pages until we get all products for this category
        while (hasMore) {
          try {
            const categoryResponse = await apiService.fetchCategoryProducts(shop.id, category.id, page, 50);
            const { content, pagination } = categoryResponse.data;
            
            categoryProducts.push(...content);
            hasMore = !pagination.last && content.length > 0;
            page++;
            
            console.log(`  📄 Fetched page ${page - 1} for ${category.name}: ${content.length} products (Total so far: ${categoryProducts.length})`);
          } catch (err) {
            console.error(`Error fetching page ${page} for category ${category.name}:`, err);
            break; // Stop pagination for this category on error
          }
        }
        
        if (categoryProducts.length > 0) {
          allProductsByCategory.push({
            category: category.name,
            products: categoryProducts
          });
        }
        
        console.log(`✅ Total products fetched for ${category.name}: ${categoryProducts.length}`);
      }

      setProducts(allProductsByCategory);
      console.log(`🎉 All products loaded! Total categories: ${allProductsByCategory.length}`);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load shop products');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToShops = () => {
    setSelectedShop(null);
    setProducts([]);
  };

  const getDisplayAddress = (address: any): string => {
    if (!address) return 'No address';
    
    const parts = [
      address.flatHouseBuildingName,
      address.nearbyLandmark,
      address.city,
      address.state,
      address.country
    ].filter(Boolean);
    
    return parts.join(', ') || 'Address not available';
  };

  // Image reordering functions
  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setReorderedImages([...product.imageUrl]);
    setShowImageModal(true);
  };

  const handleCloseModal = () => {
    setShowImageModal(false);
    setSelectedProduct(null);
    setReorderedImages([]);
    setCopyFeedback(null);
  };

  const showCopyFeedback = (message: string) => {
    setCopyFeedback(message);
    setTimeout(() => setCopyFeedback(null), 2000); // Hide after 2 seconds
  };

  const updateProductImages = async () => {
    if (!selectedProduct || !selectedShop) return;

    setIsUpdating(true);
    try {
      await apiService.updateProductImages(
        selectedShop.id,
        selectedProduct,
        reorderedImages
      );
      
      showCopyFeedback('Product images updated successfully!');
      
      // Optionally refresh the product data
      // You could refresh the entire shop data or just update the local state
      
    } catch (error) {
      console.error('Error updating product:', error);
      showCopyFeedback('Failed to update product images');
    } finally {
      setIsUpdating(false);
    }
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    const newImages = [...reorderedImages];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    setReorderedImages(newImages);
  };

  if (loading && !selectedShop && shops.length === 0) {
    return (
      <div className="container">
        <div className="loading">Loading shops...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Zupp Admin Dashboard</h1>
        <p>Product Image Management Tool</p>
      </div>

      {error && (
        <div className="error">
          Error: {error}
        </div>
      )}

      {showAddProduct ? (
        <div>
          <button className="back-button" onClick={() => setShowAddProduct(false)}>
            ← Back
          </button>
          <AddProductPage />
        </div>
      ) : !selectedShop ? (
        // Shops listing view
        <div>
          <h2>Shops ({shops.length})</h2>
          <div className="shops-grid">
            {shops.map((shop) => (
              <div
                key={shop.id}
                className="shop-card"
                onClick={() => handleShopClick(shop)}
              >
                <div className="shop-name">{shop.name}</div>
                <div className="shop-address">{getDisplayAddress(shop.address)}</div>
                <div className={`shop-status ${shop.isOpen ? 'open' : 'closed'}`}>
                  {shop.isOpen ? 'Open' : 'Closed'}
                </div>
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
                  Rating: {shop.rating} ({shop.ratingCount} reviews)
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        // Products view for selected shop
        <div>
          <button className="back-button" onClick={handleBackToShops}>
            ← Back to Shops
          </button>
          
          <h2>{selectedShop.name} - Products</h2>
          
          {loading ? (
            <div className="loading">Loading products...</div>
          ) : (
            <div className="products-container">
              {products.map((categoryGroup) => (
                <div key={categoryGroup.category}>
                  <h3 className="category-header">{categoryGroup.category}</h3>
                  <div className="products-grid">
                    {categoryGroup.products.map((product) => (
                      <div 
                        key={product.id} 
                        className="product-card"
                        onClick={() => handleProductClick(product)}
                        style={{ cursor: 'pointer' }}
                      >
                        <img
                          src={product.imageUrl[0] || 'https://via.placeholder.com/150x150?text=No+Image'}
                          alt={product.name}
                          className="product-image"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://via.placeholder.com/150x150?text=No+Image';
                          }}
                        />
                        <div className="product-name">{product.name}</div>
                        <div className="product-price">₹{product.price}</div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                          Images: {product.imageUrl.length}
                          {product.imageUrl.length > 1 && (
                            <span style={{ color: '#A3A17E', fontWeight: '500' }}>
                              {' '}(Click to reorder)
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          Stock: {product.stockQuantity}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              {products.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                  No products found for this shop.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Image Reordering Modal */}
      {showImageModal && selectedProduct && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Reorder Images - {selectedProduct.name}</h3>
              <button className="close-button" onClick={handleCloseModal}>×</button>
            </div>
            
            {/* Copy Feedback */}
            {copyFeedback && (
              <div className="copy-feedback">
                ✅ {copyFeedback}
              </div>
            )}
            
            <div className="modal-body">
              {/* Product ID Display */}
              <div className="product-id-section">
                <h4>Product ID:</h4>
                <div className="product-id-display">
                  <code>{selectedProduct.id}</code>
                  <button 
                    className="copy-id-button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(selectedProduct.id);
                        showCopyFeedback('Product ID copied!');
                      } catch (err) {
                        const textArea = document.createElement('textarea');
                        textArea.value = selectedProduct.id;
                        document.body.appendChild(textArea);
                        textArea.select();
                        document.execCommand('copy');
                        document.body.removeChild(textArea);
                        showCopyFeedback('Product ID copied!');
                      }
                    }}
                  >
                    📋 Copy ID
                  </button>
                </div>
              </div>
              
              <p style={{ marginBottom: '20px', color: '#666' }}>
                Drag and drop images to reorder them. The first image will be the main product image.
              </p>
              
              <div className="image-reorder-grid">
                {reorderedImages.map((imageUrl, index) => (
                  <div key={`${imageUrl}-${index}`} className="draggable-image-container">
                    <div className="image-index">{index + 1}</div>
                    <img
                      src={imageUrl}
                      alt={`Product image ${index + 1}`}
                      className="reorder-image"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', index.toString());
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                        const toIndex = index;
                        if (fromIndex !== toIndex) {
                          moveImage(fromIndex, toIndex);
                        }
                      }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://via.placeholder.com/150x150?text=Error';
                      }}
                    />
                    <div className="image-controls">
                      {index > 0 && (
                        <button 
                          className="move-button"
                          onClick={() => moveImage(index, index - 1)}
                          title="Move up"
                        >
                          ↑
                        </button>
                      )}
                      {index < reorderedImages.length - 1 && (
                        <button 
                          className="move-button"
                          onClick={() => moveImage(index, index + 1)}
                          title="Move down"
                        >
                          ↓
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
                <div className="modal-actions">
                  <div className="action-buttons">
                    <button 
                      className="update-button" 
                      onClick={updateProductImages}
                      disabled={isUpdating}
                    >
                      {isUpdating ? '⏳ Updating...' : '🚀 Update Product Images'}
                    </button>
                    <button className="reset-button" onClick={() => setReorderedImages([...selectedProduct.imageUrl])}>
                      🔄 Reset Order
                    </button>
                  </div>
                </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Add Product Button - Only show when a shop is selected */}
      {!showAddProduct && selectedShop && (
        <button 
          className="add-product-button always-fixed" 
          onClick={() => setShowAddProduct(true)}
          title="Add New Product"
        >
          +
        </button>
      )}
    </div>
  );
}

export default App;
