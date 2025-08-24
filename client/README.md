# Digimart Client

A modern React frontend application for the Digimart MERN stack project with JWT authentication and role-based access control.

## 🚀 Features

- **Modern React 18** - Built with functional components and hooks
- **JWT Authentication** - Secure login and registration system
- **React Router** - Client-side routing with protected routes
- **Context API** - Global state management for authentication
- **Role-based Access** - Different features for customers, creators, and admins
- **Responsive Design** - Mobile-first design with modern CSS
- **API Integration** - Seamless communication with the backend

## 📁 Project Structure

```
client/
├── public/
│   └── index.html          # Main HTML file
├── src/
│   ├── components/
│   │   ├── Header.js       # Application header
│   │   └── Navigation.js   # Navigation menu with auth awareness
│   ├── contexts/
│   │   └── AuthContext.js  # Authentication context and state
│   ├── pages/
│   │   ├── Home.js         # Landing page with features
│   │   ├── Login.js        # Login/Registration forms
│   │   ├── ProductCatalog.js # Public product catalog
│   │   ├── UserDashboard.js  # User dashboard (authenticated)
│   │   └── AdminDashboard.js # Admin dashboard (admin only)
│   ├── services/
│   │   └── api.js          # API service functions with auth
│   ├── App.js              # Main App component with routing
│   ├── index.js            # Application entry point
│   ├── index.css           # Global styles
│   └── App.css             # Component-specific styles
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- The server must be running (see server README)

### Installation

1. **Navigate to the client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   The application will open at `http://localhost:3000`

## 📱 Available Pages

### Public Pages
- **Home (`/`)** - Landing page with features and getting started guide
- **Product Catalog (`/products`)** - Browse approved digital products with search and filtering (no auth required)
- **Login (`/login`)** - Login and registration forms

### Protected Pages (require authentication)
- **User Dashboard (`/dashboard`)** - Personal dashboard for all users
- **Admin Dashboard (`/admin`)** - Admin-only dashboard (requires admin role)

## 📦 Product Approval System

### Admin Features
- **Pending Products Queue** - View all products waiting for approval
- **Product Review** - Examine product details, creator info, and pricing
- **Approval Actions** - Approve or reject products with optional reasons
- **Real-time Updates** - Automatic refresh after approval decisions
- **Product Management** - Full CRUD operations for products

### Product Status Flow
1. **Pending** - New products created by creators (default status)
2. **Approved** - Products approved by admins (visible to customers)
3. **Rejected** - Products rejected by admins (with reason)
4. **Active/Inactive** - Additional status options for product lifecycle

## 🛍️ Product Catalog Features

### Public Access
- **No Authentication Required** - Anyone can browse approved products
- **Real-time Data** - Fetches products directly from the backend API
- **Approved Products Only** - Only displays products that have been approved by admins

### Search & Filtering
- **Text Search** - Search across product titles, descriptions, and tags
- **Category Filtering** - Filter by website, online course, or e-book
- **Real-time Results** - Instant filtering as you type or select categories
- **Clear Search** - Easy way to reset search and show all products

### Product Display
- **Rich Product Cards** - Comprehensive product information
- **Product Images** - Support for product thumbnails with fallback icons
- **Creator Information** - Shows who created each product
- **Product Statistics** - View counts and ratings
- **Product Tags** - Browse products by tags and keywords

### User Experience
- **Responsive Design** - Works perfectly on all device sizes
- **Loading States** - Clear feedback during data fetching
- **Error Handling** - Graceful error handling with retry options
- **Empty States** - Helpful messages when no products are found

## 🔐 Authentication System

### Features
- **JWT Token Management** - Automatic token storage and renewal
- **Protected Routes** - Automatic redirection for unauthenticated users
- **Role-based Access** - Different features based on user role
- **Persistent Login** - Users stay logged in across browser sessions

### User Roles
- **Customer** - Browse products, view dashboard
- **Creator** - Customer features + product creation tools
- **Admin** - Full system access and user management

## 🎨 UI Components

### Navigation
- Dynamic navigation based on authentication status
- Role-based menu items
- Logout functionality

### Forms
- Login and registration forms
- Form validation and error handling
- Loading states and success feedback

### Dashboards
- **User Dashboard**: Profile info, quick actions, recent activity
- **Admin Dashboard**: User management, system stats, health monitoring

### Product Catalog
- Grid layout with product cards
- Category and price filtering
- Responsive design for all devices

## 🔌 API Integration

The client communicates with the backend through:

- **Authentication**: `/api/auth/*` endpoints
- **User Management**: `/api/users/*` endpoints  
- **Protected Routes**: `/api/protected/*` endpoints

### Features
- Automatic token inclusion in requests
- Error handling and authentication redirects
- Loading states and error messages

## 🎯 Key Features

### Authentication Flow
1. User visits login page
2. Enters credentials or registers new account
3. Receives JWT token upon success
4. Token stored in localStorage
5. Automatic redirection to dashboard
6. Protected routes accessible with valid token

### State Management
- **AuthContext** manages user authentication state
- **useAuth hook** provides authentication functions
- **Automatic token validation** on app startup
- **Persistent login** across browser sessions

### Responsive Design
- Mobile-first approach
- CSS Grid and Flexbox layouts
- Responsive breakpoints for all screen sizes
- Touch-friendly interface elements

## 🚨 Important Notes

1. **Server Dependency**: The client requires the backend server to be running on `http://localhost:5000`

2. **JWT Tokens**: Authentication tokens are stored in localStorage for persistence

3. **Protected Routes**: Users are automatically redirected to login if accessing protected pages

4. **Role-based Access**: Admin dashboard is only accessible to users with admin role

## 🐛 Troubleshooting

### Common Issues:

1. **Authentication Errors**: Check if the server is running and JWT secret is configured

2. **API Connection Error**: Ensure the server is running on port 5000

3. **Protected Route Access**: Users must be logged in to access dashboard pages

4. **Role Access Issues**: Admin dashboard requires admin role

## 📝 Development

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

### Adding New Features

1. **New Pages**: Add to `src/pages/` and update routing in `App.js`
2. **New Components**: Create in `src/components/` directory
3. **API Integration**: Add functions to `src/services/api.js`
4. **Styling**: Add CSS classes to `src/App.css`

### State Management

- Use `useAuth()` hook for authentication state
- Create new contexts for additional global state
- Keep component state local when possible

## 🔮 Next Steps

- [ ] Product creation and management for creators
- [ ] Shopping cart and checkout system
- [ ] User profile editing
- [ ] File upload functionality
- [ ] Real-time notifications
- [ ] Advanced search and filtering
- [ ] Payment integration
- [ ] User reviews and ratings
- [ ] Analytics dashboard
- [ ] Dark mode theme
- [ ] Internationalization (i18n)

## 🎨 Design System

### Colors
- **Primary**: #007bff (Blue)
- **Secondary**: #6c757d (Gray)
- **Success**: #28a745 (Green)
- **Danger**: #dc3545 (Red)
- **Warning**: #ffc107 (Yellow)

### Typography
- **Font Family**: System fonts (San Francisco, Segoe UI, etc.)
- **Headings**: Bold weights with proper hierarchy
- **Body Text**: Readable line heights and spacing

### Components
- **Cards**: Consistent shadow and border radius
- **Buttons**: Hover effects and loading states
- **Forms**: Clear labels and validation feedback
- **Tables**: Responsive design with proper spacing

---

**Happy Coding! 🎉** 