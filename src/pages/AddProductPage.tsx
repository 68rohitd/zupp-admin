import React, { useState, useCallback } from 'react';
import '../addProductPage-dark.css';

const ImageUpload: React.FC<{
  onImagesChange: (files: File[]) => void;
}> = ({ onImagesChange }) => {
  const [localFiles, setLocalFiles] = useState<File[]>([]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    setLocalFiles(arr);
    onImagesChange(arr);
  };

  return (
    <div className="add-product-dark-section">
      <h2>Images</h2>
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="add-product-dark-preview-grid">
        {localFiles.map((file, idx) => (
          <div key={idx} className="add-product-dark-preview-item">
            {file.name}
          </div>
        ))}
      </div>
    </div>
  );
};

const ProductDetailsForm: React.FC<{
  onDetailsChange: (details: {
    title: string;
    brand: string;
    unit: string;
    description: string;
    category: string;
    barcode: string;
    stockQuantity: number;
  }) => void;
}> = ({ onDetailsChange }) => {
  const [details, setDetails] = useState({
    title: '',
    brand: '',
    unit: '',
    description: '',
    category: '',
    barcode: '',
    stockQuantity: 10,
  });

  const handleChange = (field: keyof typeof details, value: string | number) => {
    const updated = { ...details, [field]: value };
    setDetails(updated);
    onDetailsChange(updated);
  };

  return (
    <div className="add-product-dark-section">
      <h2>Product Details</h2>
      <div className="add-product-dark-group">
        <label>Title
          <input type="text" value={details.title} onChange={(e) => handleChange('title', e.target.value)} />
        </label>
        <label>Brand
          <input type="text" value={details.brand} onChange={(e) => handleChange('brand', e.target.value)} />
        </label>
        <label>Unit
          <input type="text" value={details.unit} onChange={(e) => handleChange('unit', e.target.value)} />
        </label>
        <label>Description
          <textarea value={details.description} onChange={(e) => handleChange('description', e.target.value)} />
        </label>
        <label>Category
          <select value={details.category} onChange={(e) => handleChange('category', e.target.value)}>
            <option value="">Select a category</option>
            <option value="Fresh Food & Produce">Fresh Food & Produce</option>
            <option value="Meat, Fish & Seafood">Meat, Fish & Seafood</option>
            <option value="Dairy & Eggs">Dairy & Eggs</option>
            <option value="Bakery & Breads">Bakery & Breads</option>
            <option value="Beverages">Beverages</option>
            <option value="Snacks & Confectionery">Snacks & Confectionery</option>
            <option value="Staples & Cooking Essentials">Staples & Cooking Essentials</option>
            <option value="Frozen & Ready-to-Eat Foods">Frozen & Ready-to-Eat Foods</option>
            <option value="Baby & Child Care">Baby & Child Care</option>
            <option value="Personal Care & Hygiene">Personal Care & Hygiene</option>
            <option value="Household & Cleaning">Household & Cleaning</option>
            <option value="Health & Wellness">Health & Wellness</option>
            <option value="Pet Products">Pet Products</option>
            <option value="Branded & Packaged Foods">Branded & Packaged Foods</option>
            <option value="Books & Magazines">Books & Magazines</option>
            <option value="Toys, Games & Stationery">Toys, Games & Stationery</option>
            <option value="Electronics & Appliances">Electronics & Appliances</option>
            <option value="Clothing, Footwear & Accessories">Clothing, Footwear & Accessories</option>
            <option value="Gifting & Occasions">Gifting & Occasions</option>
            <option value="Miscellaneous & Others">Miscellaneous & Others</option>
          </select>
        </label>
        <label>Barcode
          <input type="text" value={details.barcode} onChange={(e) => handleChange('barcode', e.target.value)} />
        </label>
        <label>Stock Quantity
          <input type="number" value={details.stockQuantity} onChange={(e) => handleChange('stockQuantity', Number(e.target.value))} />
        </label>
      </div>
    </div>
  );
};
import { apiService } from '../api';

const ProductPricing: React.FC<{
  onPricingChange: (pricing: {
    mrp: number;
    discountedPrice: number;
    discountPercentage: number;
  }) => void;
}> = ({ onPricingChange }) => {
  const [localPricing, setLocalPricing] = useState({
    mrp: 0,
    discountedPrice: 0,
    discountPercentage: 0,
  });

  const handleChange = (field: keyof typeof localPricing, value: number) => {
    let updated = { ...localPricing, [field]: value };
    
    // Auto-calculate discount percentage when MRP or Discounted Price changes
    if (field === 'mrp' || field === 'discountedPrice') {
      const mrp = field === 'mrp' ? value : localPricing.mrp;
      const discountedPrice = field === 'discountedPrice' ? value : localPricing.discountedPrice;
      
      if (mrp > 0 && discountedPrice >= 0) {
        const discount = ((mrp - discountedPrice) / mrp) * 100;
        updated.discountPercentage = Math.round(discount * 100) / 100; // Round to 2 decimal places
      }
    }
    
    setLocalPricing(updated);
    onPricingChange(updated);
  };

  return (
    <div className="add-product-dark-section">
      <h2>Pricing</h2>
      <div className="add-product-dark-group">
        <label>MRP
          <input 
            type="number" 
            value={localPricing.mrp || ''} 
            onChange={(e) => handleChange('mrp', Number(e.target.value))} 
            placeholder="Enter MRP"
          />
        </label>
        <label>Discounted Price
          <input 
            type="number" 
            value={localPricing.discountedPrice || ''} 
            onChange={(e) => handleChange('discountedPrice', Number(e.target.value))} 
            placeholder="Enter discounted price"
          />
        </label>
        <label>Discount %
          <input type="number" value={localPricing.discountPercentage} readOnly style={{ backgroundColor: '#f0f0f0', cursor: 'not-allowed' }} />
        </label>
      </div>
    </div>
  );
};

const AddProductPage: React.FC = () => {
  const [images, setImages] = useState<File[]>([]);
  const [productDetails, setProductDetails] = useState({
    title: '',
    brand: '',
    unit: '',
    description: '',
    category: '',
    barcode: '',
    stockQuantity: 10,
  });
  const [pricing, setPricing] = useState({
    mrp: 0,
    discountedPrice: 0,
    discountPercentage: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const handlePricingChange = useCallback((newPricing: any) => {
    setPricing(newPricing);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('Submitting...');

    try {
      // This is a placeholder for the actual API call.
      // You would typically upload images to a service to get URLs,
      // then send all product data to your backend.
      const imageUrls = await Promise.all(
        images.map(async (image) => {
          // Placeholder for image upload. In a real app, this would
          // return a URL from your image hosting service.
          console.log(`Uploading ${image.name}...`);
          return new Promise<string>(resolve => setTimeout(() => resolve(`https://example.com/images/${image.name}`), 1000));
        })
      );

      const productData = {
        ...productDetails,
        ...pricing,
        imageUrls,
      };
      
      console.log('Submitting product data:', productData);

      // Placeholder API call
      await apiService.addProduct(productData);

      setSubmitStatus('Product added successfully!');
      setTimeout(() => {
        setSubmitStatus(null);
        // Maybe redirect or clear the form
      }, 3000);

    } catch (error) {
      console.error('Failed to add product:', error);
      setSubmitStatus('Failed to add product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-product-dark-container">
      <div className="add-product-dark-header">
        <h1>Add New Product</h1>
        <p>Fill in the product details below</p>
      </div>
      <form onSubmit={handleSubmit} className="add-product-dark-form">
        <ImageUpload onImagesChange={setImages} />
        <ProductDetailsForm onDetailsChange={setProductDetails} />
        <ProductPricing onPricingChange={handlePricingChange} />
        <button type="submit" className="add-product-dark-submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Product'}
        </button>
        {submitStatus && <p className="add-product-dark-status">{submitStatus}</p>}
      </form>
    </div>
  );
};

export default AddProductPage;
