# Diamond Fashions Backend API

## Setup Instructions

### Local Development

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and update values
4. Run development server: `npm run dev`

### Environment Variables

- `PORT` - Server port (default: 3000)
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment (development/production)

### API Endpoints

- `GET /api/v1/health` - Health check
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/products` - Get all products
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders` - Get user orders

## Deployment

This API is deployed on Render.com
