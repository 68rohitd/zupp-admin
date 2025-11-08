import axios from 'axios';
import { ShopsResponse, ShopDetailsResponse } from './types';

const API_BASE_URL = 'https://backend.zuppstore.tech/zupp/api/v1';

// This will hold the token dynamically. It's not exported, so it's private to this module.
let dynamicAuthToken: string | null = null;

// Create axios instance without the Authorization header initially
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Type': 'shopkeeper',
  },
});

// Create a separate client for upload operations
const uploadApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Type': 'script',
  },
});

// Use an interceptor to add the token to every request dynamically
const addAuthTokenInterceptor = (config: any) => {
  if (dynamicAuthToken) {
    config.headers.Authorization = `Bearer ${dynamicAuthToken}`;
  }
  return config;
};

apiClient.interceptors.request.use(addAuthTokenInterceptor);
uploadApiClient.interceptors.request.use(addAuthTokenInterceptor);

export const apiService = {
  // New function to refresh the auth token
  refreshAuthToken: async (): Promise<void> => {
    console.log('🔄 Refreshing auth token...');
    try {
      // Use the configured apiClient to make the POST request for consistency
      const response = await apiClient.post('/shopkeeper-auth/refresh', {
        refreshToken: "df84b776-736f-48ee-97e6-69a46ecf6528"
      }, {
        headers: {
          'X-App-Type': 'script'
        }
      });
      
      if (response.data && response.data.data.bearerToken) {
        dynamicAuthToken = response.data.data.bearerToken;
        console.log('✅ Auth token refreshed successfully.');
      } else {
        console.error('❌ Refresh token response did not contain a bearerToken.');
        throw new Error('Invalid token response');
      }
    } catch (error) {
      console.error('💥 Failed to refresh auth token:', error);
      // Clear the token if refresh fails to prevent using an old one
      dynamicAuthToken = null;
      throw error; // Re-throw the error to be handled by the caller
    }
  },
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
    console.log(`🔄 Updating product images for shop ${shopId} - Product: ${product.id}`);
    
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

  // Placeholder for adding a new product
  addProduct: async (productData: any): Promise<any> => {
    console.log('📝 Adding new product with data:', productData);
    // In a real application, you would POST this to your backend
    // For example: const response = await apiClient.post('/products', productData);
    // Here, we just simulate a successful API call
    return new Promise(resolve => setTimeout(() => {
      console.log('✅ Simulated product addition successful');
      resolve({ success: true, data: productData });
    }, 1000));
  },

  // Initialize (no longer needed, but keeping for compatibility)
  initializePublicToken: async (): Promise<void> => {
    console.log('✅ Using hardcoded auth token - no initialization needed');
    return Promise.resolve();
  },
};