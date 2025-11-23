# API Documentation - Retail Rendevous

This document outlines the API contract for integrating Retail Rendevous with a backend server.

## Base URL

```
Production: https://api.retailrendevous.com/v1
Development: http://localhost:8000/api/v1
```

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### POST /auth/register

Register a new user (shop owner or customer)

**Request:**
```json
{
  "role": "owner" | "customer",
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe",
  "shopName": "My Shop" // Only for shop owners
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "role": "owner",
      "name": "John Doe",
      "shopId": "shop_456" // Only for owners
    }
  }
}
```

---

### POST /auth/login

Authenticate an existing user

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "role": "owner" | "customer"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "role": "owner",
      "name": "John Doe",
      "shopId": "shop_456"
    }
  }
}
```

---

### GET /auth/me

Get current authenticated user

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "role": "owner",
    "name": "John Doe",
    "shopId": "shop_456",
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

---

### POST /auth/logout

Invalidate current session

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### POST /auth/forgot-password

Request password reset

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

---

## Shop Endpoints (Owner Only)

### GET /shops/:shopId

Get shop details

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "shop_456",
    "name": "My Shop",
    "description": "Best local shop in town",
    "address": "123 Main St",
    "city": "Springfield",
    "state": "IL",
    "zipCode": "62701",
    "phone": "+1234567890",
    "email": "shop@example.com",
    "rating": 4.8,
    "reviewCount": 142,
    "isOpen": true,
    "hours": {
      "monday": "9:00-18:00",
      "tuesday": "9:00-18:00"
    },
    "ownerId": "user_123"
  }
}
```

---

### PUT /shops/:shopId

Update shop details

**Request:**
```json
{
  "name": "Updated Shop Name",
  "description": "New description",
  "phone": "+1234567890"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { /* updated shop object */ }
}
```

---

### GET /shops/:shopId/stats

Get shop statistics

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalOrders": 142,
    "revenueToday": 2847.50,
    "revenueThisMonth": 45320.80,
    "activeProducts": 64,
    "pendingOrders": 8,
    "completedOrders": 134
  }
}
```

---

## Product Endpoints

### GET /shops/:shopId/products

Get all products for a shop

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `category` (string, optional)
- `search` (string, optional)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "prod_789",
        "name": "Product Name",
        "description": "Product description",
        "price": 29.99,
        "compareAtPrice": 39.99,
        "category": "Electronics",
        "images": ["url1", "url2"],
        "stock": 50,
        "isActive": true,
        "shopId": "shop_456"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 64,
      "totalPages": 4
    }
  }
}
```

---

### POST /shops/:shopId/products

Create a new product (owner only)

**Request:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 29.99,
  "compareAtPrice": 39.99,
  "category": "Electronics",
  "stock": 100,
  "images": ["url1", "url2"]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { /* created product object */ }
}
```

---

### PUT /products/:productId

Update product (owner only)

**Request:**
```json
{
  "name": "Updated Product Name",
  "price": 24.99,
  "stock": 75
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { /* updated product object */ }
}
```

---

### DELETE /products/:productId

Delete product (owner only)

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## Order Endpoints

### GET /orders

Get orders (filtered by user role)

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `status` (string: pending|processing|completed|cancelled)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": "ord_1234",
        "orderNumber": "ORD-1234",
        "customerId": "user_789",
        "customerName": "Jane Doe",
        "shopId": "shop_456",
        "shopName": "My Shop",
        "items": [
          {
            "productId": "prod_789",
            "name": "Product Name",
            "quantity": 2,
            "price": 29.99
          }
        ],
        "subtotal": 59.98,
        "tax": 4.80,
        "total": 64.78,
        "status": "pending",
        "createdAt": "2025-11-22T10:00:00Z"
      }
    ],
    "pagination": { /* ... */ }
  }
}
```

---

### GET /orders/:orderId

Get order details

**Response (200):**
```json
{
  "success": true,
  "data": { /* full order object with all details */ }
}
```

---

### POST /orders

Create new order (customer only)

**Request:**
```json
{
  "shopId": "shop_456",
  "items": [
    {
      "productId": "prod_789",
      "quantity": 2
    }
  ],
  "deliveryAddress": {
    "street": "456 Oak Ave",
    "city": "Springfield",
    "state": "IL",
    "zipCode": "62701"
  },
  "notes": "Please deliver after 5pm"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { /* created order object */ }
}
```

---

### PUT /orders/:orderId/status

Update order status (owner only)

**Request:**
```json
{
  "status": "processing" | "completed" | "cancelled"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { /* updated order object */ }
}
```

---

## Search Endpoints

### GET /search/shops

Search for shops

**Query Parameters:**
- `q` (string, required) - Search query
- `lat` (number, optional) - Latitude for nearby search
- `lng` (number, optional) - Longitude for nearby search
- `radius` (number, optional) - Search radius in miles (default: 10)
- `category` (string, optional)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "shops": [
      {
        "id": "shop_456",
        "name": "My Shop",
        "category": "General Store",
        "distance": 0.5,
        "rating": 4.8,
        "address": "123 Main St"
      }
    ]
  }
}
```

---

### GET /search/products

Search for products across all shops

**Query Parameters:**
- `q` (string, required)
- `shopId` (string, optional)
- `category` (string, optional)
- `minPrice` (number, optional)
- `maxPrice` (number, optional)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "products": [ /* array of products */ ]
  }
}
```

---

## Customer Endpoints

### GET /customer/saved-items

Get customer's saved/favorite items

**Response (200):**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "saved_123",
        "productId": "prod_789",
        "product": { /* full product object */ },
        "savedAt": "2025-11-20T14:30:00Z"
      }
    ]
  }
}
```

---

### POST /customer/saved-items

Save/favorite a product

**Request:**
```json
{
  "productId": "prod_789"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { /* saved item object */ }
}
```

---

### DELETE /customer/saved-items/:itemId

Remove saved item

**Response (200):**
```json
{
  "success": true,
  "message": "Item removed from saved items"
}
```

---

## Error Responses

All endpoints may return the following error formats:

**400 Bad Request:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "email": "Invalid email format"
    }
  }
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  }
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Insufficient permissions"
  }
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred"
  }
}
```

---

## Rate Limiting

- **Authenticated requests**: 1000 requests per hour
- **Unauthenticated requests**: 100 requests per hour

Rate limit headers:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640000000
```

---

## Webhooks (Future)

For real-time updates, the backend can send webhooks to registered URLs:

- Order status changes
- New customer registrations
- Payment confirmations

**Webhook Payload Example:**
```json
{
  "event": "order.status_changed",
  "data": { /* order object */ },
  "timestamp": "2025-11-22T10:00:00Z"
}
```

---

## Testing

Use the mock data in the frontend for development until the backend is ready.

**Recommended Backend Stack:**
- Node.js + Express or NestJS
- PostgreSQL or MongoDB
- Redis for caching
- JWT for authentication
