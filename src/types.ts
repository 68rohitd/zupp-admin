export interface Shop {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  address: {
    flatHouseBuildingName: string;
    nearbyLandmark: string;
    city: string | null;
    state: string | null;
    country: string | null;
    zipCode: string | null;
    latitude: number;
    longitude: number;
  };
  rating: number;
  ratingCount: number;
  isOpen: boolean;
  isActive: boolean;
  openTime: string;
  closeTime: string;
  distanceInKm: number;
  deliveryRadiusKm: number;
  deliveryRule: {
    actualDeliveryFee: number;
    minOrderForFreeDelivery: number;
    smallCartFeeCutoff: number;
    deliveryFeeText: string;
  };
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string[];
  categoryId: string;
  unitType: string;
  discountPercentage: number;
  stockQuantity: number;
  // Additional fields for API updates
  barcode?: string;
  brand?: string;
  description?: Record<string, any> | string;
  mrp?: number;
  discountedPrice?: number;
  validatedEans?: string[];
}

export interface Category {
  id: string;
  name: string;
}

export interface ShopDetails extends Shop {
  categories: Category[];
  productsByCategory: Record<string, Product[]>;
}

export interface ShopsResponse {
  data: {
    content: Shop[];
    pagination: {
      page: number;
      size: number;
      totalElements: number;
      totalPages: number;
      first: boolean;
      last: boolean;
    };
  };
}

export interface ShopDetailsResponse {
  data: ShopDetails;
}
