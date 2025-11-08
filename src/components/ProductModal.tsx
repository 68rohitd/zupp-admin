import React, { useState } from 'react';
import { Product } from '../types';
import { apiService } from '../api';

interface ProductModalProps {
  product: Product;
  shopId: string;
  onClose: () => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, shopId, onClose }) => {
  const [reorderedImages, setReorderedImages] = useState([...product.imageUrl]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const moveImage = (fromIndex: number, toIndex: number) => {
    const newImages = [...reorderedImages];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    setReorderedImages(newImages);
  };

  const showCopyFeedback = (message: string) => {
    setCopyFeedback(message);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  const updateProductImages = async () => {
    setIsUpdating(true);
    try {
      await apiService.updateProductImages(shopId, product, reorderedImages);
      showCopyFeedback('Product images updated successfully!');
    } catch (error) {
      console.error('Error updating product:', error);
      showCopyFeedback('Failed to update product images');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Reorder Images - {product.name}</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        {copyFeedback && (
          <div className="copy-feedback">
            ✅ {copyFeedback}
          </div>
        )}
        
        <div className="modal-body">
          <div className="product-id-section">
            <h4>Product ID:</h4>
            <div className="product-id-display">
              <code>{product.id}</code>
              <button 
                className="copy-id-button"
                onClick={async () => {
                  await navigator.clipboard.writeText(product.id);
                  showCopyFeedback('Product ID copied!');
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
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', index.toString())}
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
        </div>
        
        <div className="modal-footer">
          <button 
            className="update-button" 
            onClick={updateProductImages}
            disabled={isUpdating}
          >
            {isUpdating ? 'Updating...' : '🚀 Update Product Images'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
