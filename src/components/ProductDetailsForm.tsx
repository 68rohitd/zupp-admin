import React from 'react';

interface ProductDetailsFormProps {
  onDetailsChange: (details: any) => void;
}

const ProductDetailsForm: React.FC<ProductDetailsFormProps> = ({ onDetailsChange }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onDetailsChange((prev: any) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="form-section">
      <div className="form-group">
        <label htmlFor="title">Product Title</label>
        <input type="text" id="title" name="title" onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label htmlFor="brand">Product Brand</label>
        <input type="text" id="brand" name="brand" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label htmlFor="unit">Product Unit (e.g., 1kg, 500g)</label>
        <input type="text" id="unit" name="unit" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={4} onChange={handleChange}></textarea>
      </div>
      <div className="form-section">
        <h2>Product Mapping</h2>
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select id="category" name="category" onChange={handleChange} required>
            <option value="">Select a category</option>
            <option value="frozen-ready-to-eat">Frozen & Ready-to-Eat Foods</option>
            <option value="vegetables">Vegetables</option>
            <option value="fruits">Fruits</option>
            <option value="dairy">Dairy</option>
            <option value="bakery">Bakery</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="barcode">Barcode</label>
          <input type="text" id="barcode" name="barcode" onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="stockQuantity">Stock Quantity</label>
          <input type="number" id="stockQuantity" name="stockQuantity" onChange={handleChange} min="0" defaultValue="0" />
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsForm;
