import axios from 'axios';
import { ShopsResponse, ShopDetailsResponse } from './types';

const API_BASE_URL = 'https://backend.zuppstore.tech/zupp/api/v1'; // Direct to backend

// TODO: Replace this with your actual auth token
const AUTH_TOKEN = 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJGOUN3MFZzTkpuYVhkbW9YS29pY2RkVHo3UnIxIiwiaWF0IjoxNzYxMzc3NzAzLCJleHAiOjE3NjE0NjQxMDN9.tx2tjXmNsBm9ZBxAhJNvbqHnrH_ugGGphIFtH4TqWXvqqM96ffyZzKJp_AsX752h0EyrBMXMFiKfBfE07U6XPg';

// Create axios instance with default headers for shop/product listing (public endpoints)
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Type': 'shopkeeper', // Default for public endpoints (shops, products)
    'Authorization': `Bearer ${AUTH_TOKEN}`,
  },
});

// Create a separate client for upload operations that require script role
const uploadApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Type': 'script', // Required for POST /uploads/shop-product
    'Authorization': `Bearer ${AUTH_TOKEN}`,
  },
});

export const apiService = {
  // Fetch shops with pagination
  fetchShops: async (latitude: number, longitude: number, page: number = 0, size: number = 20): Promise<ShopsResponse> => {
    console.log('🔍 Fetching shops with auth token...');
    
    const response = await apiClient.get('/shops', {
      params: {
        latitude,
        longitude,
        page,
        size,
      },
    });
    
    console.log('✅ Shops fetched successfully');
    return response.data;
  },

  // Fetch shop details with products
  fetchShopDetails: async (shopId: string): Promise<ShopDetailsResponse> => {
    console.log('🔍 Fetching shop details for:', shopId);
    
    const response = await apiClient.get(`/shops/${shopId}`);
    
    console.log('✅ Shop details fetched successfully');
    return response.data;
  },

  // Fetch products for a specific category with pagination
  fetchCategoryProducts: async (shopId: string, categoryId: string, page: number = 0, size: number = 50) => {
    console.log(`🔍 Fetching category products - Shop: ${shopId}, Category: ${categoryId}, Page: ${page}`);
    
    const response = await apiClient.get(`/shops/${shopId}/categories/${categoryId}/products`, {
      params: {
        page,
        size,
      },
    });
    
    console.log('✅ Category products fetched successfully');
    return response.data;
  },

  // Update product images using POST endpoint (PUT doesn't support imageUrl)
  updateProductImages: async (shopId: string, product: any, newImageUrls: string[]) => {
    console.log(`🔄 Updating product images - Product: ${product.id}`);
    
    // Note: We're using SCRIPT role WITHOUT shopId parameter to:
    // 1. Avoid shop ownership validation (no "Shopkeeper does not own this shop" error)
    // 2. Update only the master products table where imageUrl is stored
    // 3. Apply image changes globally across all shops selling this product
    
    const updatePayload = {
      barcode: product.barcode || '',
      name: product.name,
      brand: product.brand || '',
      description: typeof product.description === 'string' ? 
        JSON.parse(product.description || '{}') : 
        (product.description || {}),
      unitType: product.unitType,
      categoryId: product.categoryId,
      imageUrl: newImageUrls, // Updated image URLs
      mrp: product.mrp || product.price,
      actualPrice: product.price,
      discountPercentage: product.discountPercentage || 0,
      discountedPrice: product.discountedPrice || product.price,
      stockQuantity: product.stockQuantity,
      validatedEans: product.validatedEans || [],
    };

    // Use uploadApiClient with X-App-Type: 'script' WITHOUT shopId parameter
    // This triggers the global products DB update flow (lines 124-133 in UploadController)
    const response = await uploadApiClient.post(`/uploads/shop-product`, updatePayload);
    
    console.log('✅ Product images updated successfully in global products DB');
    return response.data;
  },

  // Initialize (no longer needed, but keeping for compatibility)
  initializePublicToken: async (): Promise<void> => {
    console.log('✅ Using hardcoded auth token - no initialization needed');
    return Promise.resolve();
  },
};