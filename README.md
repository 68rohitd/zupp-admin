# Zupp Admin Dashboard

A web dashboard for managing product images and browsing inventory across Zupp stores.

## Purpose

This tool helps admin users to:
- View all shops in the system with location-based filtering
- Browse products by shop and category with full pagination support
- Reorder product images via drag-and-drop interface
- Update product image sequences globally across the platform
- Copy product IDs for backend operations

## Features

- **Shops Listing**: View all available shops with their status, ratings, and addresses
- **Product Browser**: Click on any shop to view ALL its products organized by category (with full pagination)
- **Image Reordering**: Drag-and-drop interface to reorder product images
- **Real-time Updates**: Update product images directly through the API
- **Product ID Access**: Copy product IDs to clipboard for backend operations
- **Responsive Design**: Works on desktop and tablet devices
- **Error Handling**: Graceful fallbacks for missing images and API errors

## Configuration

### 🔑 Authentication Token

**IMPORTANT**: You must set a valid authentication token in `src/api.ts`:

1. Open `src/api.ts`
2. Find line 7: `const AUTH_TOKEN = '...'`
3. Replace with your valid JWT token

The token is used for:
- Fetching shops and products (with `X-App-Type: shopkeeper`)
- Updating product images (with `X-App-Type: script`)

**Note**: Tokens expire every 24 hours. If you get authentication errors, update the token.

### 📍 Location Coordinates

The app uses location coordinates to fetch nearby shops. Default coordinates are set to Pune, India.

To change the location, edit `src/App.tsx` lines 24-25:

```typescript
const DEFAULT_LATITUDE = 18.537324984357852;  // Your latitude
const DEFAULT_LONGITUDE = 73.94966611638665;  // Your longitude
```

These coordinates are used when calling the `/shops` API endpoint to get location-based shop listings.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Authentication** (REQUIRED):
   - Open `src/api.ts`
   - Update the `AUTH_TOKEN` constant with your valid token (line 7)

3. **Configure Location** (Optional):
   - Open `src/App.tsx`
   - Update `DEFAULT_LATITUDE` and `DEFAULT_LONGITUDE` (lines 24-25)

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

5. **Open Browser**:
   Navigate to `http://localhost:5173` (Vite's default port)

## How to Use

### Viewing Shops
1. The homepage shows all shops based on your configured coordinates
2. Each shop card displays:
   - Shop name and address
   - Open/Closed status
   - Rating and review count

### Managing Products
1. **Browse Products**: Click on any shop card to view its products
2. **View by Category**: Products are automatically organized by category
3. **Reorder Images**: 
   - Click on any product card to open the image reordering modal
   - Drag and drop images to change their order
   - Use arrow buttons (↑↓) to move images up or down
   - Click "🚀 Update Product Images" to save changes
4. **Copy Product ID**: Click "📋 Copy ID" in the modal to copy the product ID
5. **Navigate Back**: Use "← Back to Shops" to return to the shops list

## API Configuration

- **Base URL**: `https://backend.zuppstore.tech/zupp/api/v1`
- **Authentication**: Bearer token (JWT) required for all requests
- **App Types**: 
  - `shopkeeper` - Used for read operations (shops, products)
  - `script` - Used for write operations (updating product images)

## Technical Details

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: Pure CSS with modern UI/UX patterns
- **API Client**: Axios with dual client configuration
- **Authentication**: JWT Bearer token authentication
- **Features**: 
  - Full pagination support for shops and products
  - Drag-and-drop image reordering
  - Real-time product updates via API
  - Clipboard integration for product IDs

## File Structure

```
src/
├── App.tsx          # Main application component with shops/products UI
├── api.ts           # API service layer with dual client setup
├── types.ts         # TypeScript interfaces for Shop, Product, Category
├── index.css        # Global styles and component CSS
└── main.tsx         # Application entry point
```

## API Endpoints Used

| Endpoint | Method | Purpose | App-Type |
|----------|--------|---------|----------|
| `/shops` | GET | Fetch shops with location-based filtering | shopkeeper |
| `/shops/{shopId}` | GET | Get shop details and categories | shopkeeper |
| `/shops/{shopId}/categories/{categoryId}/products` | GET | Fetch paginated products for a category | shopkeeper |
| `/uploads/shop-product` | POST | Update product images globally | script |

## How Image Updates Work

The app uses a special flow to update product images:

1. **Uses `X-App-Type: script`** to bypass shop ownership validation
2. **Calls `POST /uploads/shop-product`** without shopId parameter
3. **Updates the master products table** (not shop-specific inventory)
4. **Changes apply globally** across all shops selling that product

This is intentional - image changes should be universal for a product, not shop-specific.

## Troubleshooting

### Authentication Issues
- **401 Unauthorized**: Your token has expired (tokens last 24 hours). Update `AUTH_TOKEN` in `src/api.ts`
- **403 Forbidden**: Token doesn't have required permissions. Ensure you're using a valid admin/script token

### No Shops Loading
- Check browser console for API errors
- Verify the `DEFAULT_LATITUDE` and `DEFAULT_LONGITUDE` in `App.tsx`
- Ensure your auth token is valid and hasn't expired

### Images Not Loading
- Some products may have broken image URLs - these will show a placeholder
- Check the browser console for image loading errors
- Verify the image URLs in the product data

### Update Failures
- **"Shopkeeper does not own this shop"**: This shouldn't happen with the script role, but if it does, verify you're using `uploadApiClient` (not `apiClient`) in `api.ts`
- **Network errors**: Check your internet connection and that the backend is accessible

## Development Notes

- The app fetches ALL shops and ALL products using pagination loops (may take time for large datasets)
- Product image updates are global - they affect all shops selling that product
- The authentication token is hardcoded for simplicity - in production, use environment variables
- Default page size is 50 for products and shops for optimal performance
