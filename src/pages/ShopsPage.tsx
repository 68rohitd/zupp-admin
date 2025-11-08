import React, { useState, useEffect } from 'react';
import { Shop, Product } from '../types';
import { apiService } from '../api';

const ProductModal: React.FC<{
  product: Product;
  shopId: string;
  onClose: () => void;
}> = ({ product, shopId, onClose }) => {
  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          padding: 20,
          borderRadius: 6,
          maxWidth: 720,
          width: '90%',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>{product.name}</h2>
          <button onClick={onClose} style={{ fontSize: 16, padding: '6px 10px' }}>
            Close
          </button>
        </div>

        <div style={{ display: 'flex', gap: 20, marginTop: 12, flexWrap: 'wrap' }}>
          <img
            src={(product.imageUrl && product.imageUrl[0]) || 'https://via.placeholder.com/200x200?text=No+Image'}
            alt={product.name}
            style={{ maxWidth: 200, maxHeight: 200, objectFit: 'cover', borderRadius: 4 }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'https://via.placeholder.com/200x200?text=No+Image';
            }}
          />
          <div style={{ flex: 1, minWidth: 200 }}>
            <p style={{ margin: '6px 0' }}>Price: ₹{product.price}</p>
            <p style={{ margin: '6px 0' }}>Stock: {product.stockQuantity}</p>
            <p style={{ margin: '6px 0', color: '#666' }}>Shop ID: {shopId}</p>
            <p style={{ marginTop: 12, color: '#444' }}>
              {typeof product.description === 'string'
                ? product.description
                : product.description
                ? JSON.stringify(product.description)
                : 'No description available.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ShopsPage: React.FC = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<{ category: string; products: Product[] }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        await apiService.refreshAuthToken();
        fetchAllShops();
      } catch (error) {
        setError('Failed to initialize application. Please check your connection and refresh.');
        console.error('Initialization error:', error);
        setLoading(false);
      }
    };

    initialize();
  }, []);

  const fetchAllShops = async () => {
    try {
      setLoading(true);
      setError(null);

      const allShops: Shop[] = [];
      let page = 0;
      let hasNext = true;

      while (hasNext) {
        const response = await apiService.fetchShops(18.537324984357852, 73.94966611638665, page, 50);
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

      const response = await apiService.fetchShopDetails(shop.id);
      const shopDetails = response.data;

      const allProductsByCategory = [];
      
      for (const category of shopDetails.categories) {
        const categoryProducts = [];
        let page = 0;
        let hasMore = true;
        
        while (hasMore) {
          try {
            const categoryResponse = await apiService.fetchCategoryProducts(shop.id, category.id, page, 50);
            const { content, pagination } = categoryResponse.data;
            
            categoryProducts.push(...content);
            hasMore = !pagination.last && content.length > 0;
            page++;
          } catch (err) {
            console.error(`Error fetching page ${page} for category ${category.name}:`, err);
            break;
          }
        }
        
        if (categoryProducts.length > 0) {
          allProductsByCategory.push({
            category: category.name,
            products: categoryProducts
          });
        }
      }

      setProducts(allProductsByCategory);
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

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  return (
    <>
      {error && <div className="error">Error: {error}</div>}

      {!selectedShop ? (
        <div>
          <h2>Shops ({shops.length})</h2>
          {loading && shops.length === 0 ? (
            <div className="loading">Loading shops...</div>
          ) : (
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
          )}
        </div>
      ) : (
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

      {selectedProduct && selectedShop && (
        <ProductModal 
          product={selectedProduct} 
          shopId={selectedShop.id}
          onClose={handleCloseModal} 
        />
      )}
    </>
  );
};

export default ShopsPage;
