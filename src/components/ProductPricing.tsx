import React, { useState, useEffect } from 'react';

interface ProductPricingProps {
  onPricingChange: (pricing: any) => void;
}

const ProductPricing: React.FC<ProductPricingProps> = ({ onPricingChange }) => {
  const [mrp, setMrp] = useState(0);
  const [price, setPrice] = useState(0);
  const [discountedPrice, setDiscountedPrice] = useState(0);
  const [discountPercentage, setDiscountPercentage] = useState(0);

  useEffect(() => {
    onPricingChange({ mrp, price, discountedPrice, discountPercentage });
  }, [mrp, price, discountedPrice, discountPercentage, onPricingChange]);

  const handleMrpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMrp = parseFloat(e.target.value) || 0;
    setMrp(newMrp);
    setPrice(newMrp); // Pre-fill price with MRP
    setDiscountedPrice(newMrp);
    setDiscountPercentage(0);
  };

  const handleDiscountedPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDiscountedPrice = parseFloat(e.target.value) || 0;
    setDiscountedPrice(newDiscountedPrice);
    if (price > 0) {
      const newDiscountPercentage = ((price - newDiscountedPrice) / price) * 100;
      setDiscountPercentage(parseFloat(newDiscountPercentage.toFixed(2)));
    }
  };

  const handleDiscountPercentageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDiscountPercentage = parseFloat(e.target.value) || 0;
    setDiscountPercentage(newDiscountPercentage);
    const newDiscountedPrice = price - (price * (newDiscountPercentage / 100));
    setDiscountedPrice(parseFloat(newDiscountedPrice.toFixed(2)));
  };

  return (
    <div className="form-section">
      <div className="form-group">
        <label htmlFor="mrp">MRP (₹)</label>
        <input type="number" id="mrp" name="mrp" onChange={handleMrpChange} min="0" />
      </div>
      <div className="form-group">
        <label htmlFor="price">Price (Actual) (₹)</label>
        <input type="number" id="price" name="price" value={price} onChange={(e) => setPrice(parseFloat(e.target.value) || 0)} min="0" />
        <small>Pre-filled with MRP, adjust as needed</small>
      </div>
      <div className="form-group">
        <label htmlFor="discountedPrice">Discounted Price (₹)</label>
        <input type="number" id="discountedPrice" name="discountedPrice" value={discountedPrice} onChange={handleDiscountedPriceChange} min="0" />
      </div>
      <div className="form-group">
        <label htmlFor="discountPercentage">Discount Percentage (%)</label>
        <input type="number" id="discountPercentage" name="discountPercentage" value={discountPercentage} onChange={handleDiscountPercentageChange} min="0" max="100" />
      </div>
    </div>
  );
};

export default ProductPricing;
