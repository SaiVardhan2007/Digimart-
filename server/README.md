# Digimart Server

A Node.js and Express server with MongoDB integration using Mongoose for the Digimart MERN stack application.

## 🚀 Features

- **Express.js** - Fast, unopinionated web framework
- **MongoDB** - NoSQL database with Mongoose ODM
- **CORS** - Cross-origin resource sharing enabled
- **User Management** - Complete CRUD operations for users
- **Role-based System** - Support for customer, creator, and admin roles
- **Input Validation** - Comprehensive validation for all user inputs
- **Error Handling** - Proper error handling and responses

## 📁 Project Structure

```
server/
├── config/
│   └── config.js          # Configuration settings
├── models/
│   └── User.js            # User model with Mongoose schema
├── routes/
│   └── users.js           # User API routes
├── package.json           # Dependencies and scripts
├── server.js              # Main server file
└── README.md              # This file
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Navigate to the server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the server directory with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/digimart
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   ```

4. **Start MongoDB:**
   Make sure MongoDB is running on your system or use MongoDB Atlas.

5. **Run the server:**
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

## 📊 Database Schema

### User Model

The User model includes the following fields:

- **username** (String, required, unique)
  - Minimum 3 characters, maximum 30 characters
  - Must be unique across all users

- **email** (String, required, unique)
  - Must be a valid email format
  - Automatically converted to lowercase
  - Must be unique across all users

- **password** (String, required)
  - Minimum 6 characters
  - ⚠️ **Note:** In production, always hash passwords before storing

- **role** (String, required)
  - Must be one of: 'customer', 'creator', 'admin'
  - Defaults to 'customer' for new users

- **timestamps** (automatic)
  - `createdAt` - When the user was created
  - `updatedAt` - When the user was last updated

### Product Model

The Product model includes the following fields:

- **title** (String, required)
  - Minimum 5 characters, maximum 100 characters
  - Product name/title

- **description** (String, required)
  - Minimum 20 characters, maximum 1000 characters
  - Detailed product description

- **price** (Number, required)
  - Must be a positive number
  - Maximum $99,999.99
  - Automatically rounded to 2 decimal places

- **category** (String, required)
  - Must be one of: 'website', 'online_course', 'ebook'
  - Product classification

- **creator** (ObjectId, required)
  - References the User model
  - Links product to its creator

- **status** (String, optional)
  - Values: 'pending', 'approved', 'rejected', 'active', 'inactive', 'draft'
  - Defaults to 'pending' (requires admin approval)

- **tags** (Array of Strings, optional)
  - Maximum 20 characters per tag
  - For better searchability

- **imageUrl** (String, optional)
  - URL for product thumbnail/image
  - Must be valid HTTP/HTTPS URL

- **fileInfo** (Object, optional)
  - fileName, fileSize, downloadUrl
  - For digital product downloads

- **stats** (Object, automatic)
  - views, downloads, rating, reviewCount
  - Tracks product performance

- **approvalInfo** (Object, optional)
  - `approvedBy` - User ID who approved/rejected the product
  - `approvedAt` - When the approval decision was made
  - `action` - 'approve' or 'reject'
  - `reason` - Optional reason for rejection

- **timestamps** (automatic)
  - `createdAt` - When the product was created
  - `updatedAt` - When the product was last updated

## 🔌 API Endpoints

### Base URL: `http://localhost:5000`

### Health Check
- **GET** `/health` - Check server and database status

### Authentication
- **POST** `/api/auth/register` - Register a new user
- **POST** `/api/auth/login` - Login existing user
- **GET** `/api/auth/me` - Get current user information (requires auth)
- **POST** `/api/auth/logout` - Logout user (client-side token removal)

### Users
- **GET** `/api/users` - Get all users
- **GET** `/api/users/:id` - Get a specific user by ID
- **POST** `/api/users` - Create a new user
- **PUT** `/api/users/:id` - Update a user
- **DELETE** `/api/users/:id` - Delete a user

### Products
- **GET** `/api/products` - Get all approved products (public, filtered by status)
- **GET** `/api/products/:id` - Get specific product (public)
- **POST** `/api/products` - Create new product (requires creator/admin role)
- **PUT** `/api/products/:id` - Update product (requires ownership or admin)
- **DELETE** `/api/products/:id` - Delete product (requires ownership or admin)
- **GET** `/api/products/creator/my-products` - Get user's products (authenticated)
- **GET** `/api/products/search` - Search products by text (public)

### Admin Product Approval
- **GET** `/api/products/admin/pending` - Get pending products (admin only)
- **PUT** `/api/products/admin/approve/:id` - Approve/reject product (admin only)

### Protected Routes (require authentication)
- **GET** `/api/protected/profile` - Get user profile
- **GET** `/api/protected/admin` - Admin-only route
- **GET** `/api/protected/creator` - Creator/Admin route
- **GET** `/api/protected/customer` - Customer-only route
- **GET** `/api/protected/test-auth` - Test authentication

### Example API Usage

#### Register a new user:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "customer"
  }'
```

#### Login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### Access protected route (using token from login):
```bash
curl -X GET http://localhost:5000/api/protected/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

#### Create a new product (requires creator/admin role):
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Web Development Course",
    "description": "Learn modern web development",
    "price": 99.99,
    "category": "online_course",
    "tags": ["web", "development", "course"]
  }'
```

#### Get all products:
```bash
curl http://localhost:5000/api/products
```

#### Search products:
```bash
curl "http://localhost:5000/api/products/search?q=web%20development"
```

#### Get products by category:
```bash
# Get only website products
curl "http://localhost:5000/api/products?category=website"

# Get only online courses
curl "http://localhost:5000/api/products?category=online_course"

# Get only e-books
curl "http://localhost:5000/api/products?category=ebook"
```

#### Get products with price filtering:
```bash
# Get products between $50 and $150
curl "http://localhost:5000/api/products?minPrice=50&maxPrice=150"
```

#### Admin: Get pending products for approval:
```bash
curl -X GET http://localhost:5000/api/products/admin/pending \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

#### Admin: Approve a product:
```bash
curl -X PUT http://localhost:5000/api/products/admin/approve/PRODUCT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "approve"
  }'
```

#### Admin: Reject a product:
```bash
curl -X PUT http://localhost:5000/api/products/admin/approve/PRODUCT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "reject",
    "reason": "Content does not meet quality standards"
  }'
```

#### Get all users:
```bash
curl http://localhost:5000/api/users
```

## 🔧 Configuration

The server uses the following configuration options (can be overridden with environment variables):

- **PORT**: Server port (default: 5000)
- **MONGODB_URI**: MongoDB connection string (default: mongodb://localhost:27017/digimart)
- **JWT_SECRET**: Secret key for JWT tokens
- **NODE_ENV**: Environment (development/production)

## 🔐 JWT Authentication

The server implements JWT (JSON Web Token) authentication with the following features:

### How JWT Works:
1. **Registration/Login**: User provides credentials
2. **Token Generation**: Server creates a JWT with user information
3. **Token Storage**: Client stores the token (localStorage/sessionStorage)
4. **Protected Requests**: Client includes token in Authorization header
5. **Token Verification**: Server verifies token and extracts user information

### JWT Structure:
- **Header**: Token type and algorithm
- **Payload**: User data (userId, username, email, role)
- **Signature**: Verifies token hasn't been tampered with

### Security Features:
- **Password Hashing**: All passwords are hashed using bcrypt
- **Token Expiration**: JWT tokens expire after 7 days
- **Role-based Access**: Different routes require different user roles
- **Secure Headers**: Tokens must be included in Authorization header

## 🛡️ Security Features

- **CORS enabled** - Allows cross-origin requests from the client
- **Input validation** - All user inputs are validated
- **Password hashing** - All passwords are securely hashed with bcrypt
- **JWT authentication** - Secure token-based authentication
- **Role-based authorization** - Different access levels for different user roles
- **Password exclusion** - Passwords are automatically excluded from API responses
- **Error handling** - Comprehensive error handling with proper HTTP status codes

## 🚨 Important Notes

1. **Password Security**: The current implementation stores passwords as plain text. In production, always use bcrypt or similar to hash passwords.

2. **Environment Variables**: Create a `.env` file for sensitive configuration like database URIs and JWT secrets.

3. **MongoDB**: Ensure MongoDB is running before starting the server.

4. **CORS**: The server is configured to accept requests from `http://localhost:3000` (React default port).

## 🐛 Troubleshooting

### Common Issues:

1. **MongoDB Connection Error**: Make sure MongoDB is running and the connection string is correct.

2. **Port Already in Use**: Change the PORT in your environment variables or kill the process using that port.

3. **Module Not Found**: Run `npm install` to install all dependencies.

## 📝 Next Steps

- Add authentication middleware
- Implement password hashing with bcrypt
- Add more models (products, orders, etc.)
- Implement file upload functionality
- Add rate limiting and security headers
- Set up automated testing 