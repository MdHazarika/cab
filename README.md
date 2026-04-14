# CABevo Ride - Real-Time Cab Booking Platform

A full-stack real-time cab booking platform with four separate panels: Customer, Driver, Managing Team, and Admin.

## Features

### Customer Panel
- User registration and login with JWT authentication
- Real-time ride booking with vehicle selection (Bike, Auto, Mini, Sedan, SUV)
- Live ride tracking with driver location updates
- Ride history and rebooking
- Profile management with saved addresses
- Wallet system and support tickets

### Driver Panel
- Driver registration with document verification
- Go online/offline toggle
- Real-time ride request acceptance/rejection
- Earnings dashboard (daily, weekly, monthly)
- Ride history and wallet management
- Minimum balance requirement (₹150) for receiving rides

### Managing Team Panel
- Live active rides monitoring
- Recent rides overview
- Driver performance analytics
- Driver approval workflow
- Support ticket management
- Dashboard statistics

### Admin Panel
- User and driver management
- Driver verification
- Ride monitoring with filters
- Pricing settings management
- Coupon creation and management
- Support ticket handling
- Dashboard analytics and reports

## Tech Stack

### Frontend
- React 19
- React Router DOM
- Socket.io Client
- Axios
- Context API for state management

### Backend
- Node.js with Express
- Socket.io for real-time features
- JWT Authentication
- PostgreSQL database
- Multer for file uploads

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd cabevo_main
```

### 2. Install frontend dependencies
```bash
npm install
```

### 3. Install backend dependencies
```bash
cd server
npm install
```

### 4. Set up PostgreSQL database

Create a database named `cabevo`:
```sql
CREATE DATABASE cabevo;
```

### 5. Configure environment variables

Create a `.env` file in the `server` directory:
```env
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cabevo
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Secret
JWT_SECRET=cabevo_secret_key_change_in_production
JWT_EXPIRE=7d

# Google Maps API (optional)
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Server URL
CLIENT_URL=http://localhost:3000
```

## Running the Application

### Start the backend server
```bash
cd server
node index.js
```

The backend will run on `http://localhost:5000`

### Start the frontend (in a new terminal)
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Default Admin Account

- Email: `admin@cabevo.com`
- Password: `admin123`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Customer
- `POST /api/customer/ride` - Book a ride
- `GET /api/customer/rides` - Get ride history
- `GET /api/customer/active-ride` - Get active ride
- `POST /api/customer/cancel-ride` - Cancel ride
- `POST /api/customer/rate-ride` - Rate completed ride
- `POST /api/customer/save-address` - Save address
- `GET /api/customer/saved-addresses` - Get saved addresses
- `DELETE /api/customer/saved-addresses/:id` - Delete saved address
- `GET /api/customer/wallet` - Get wallet balance
- `POST /api/customer/wallet/add` - Add money to wallet
- `POST /api/customer/support-ticket` - Create support ticket
- `GET /api/customer/support-tickets` - Get support tickets

### Driver
- `POST /api/driver/signup` - Driver registration
- `GET /api/driver/profile` - Get driver profile
- `PUT /api/driver/location` - Update location
- `PUT /api/driver/online` - Go online
- `PUT /api/driver/offline` - Go offline
- `POST /api/driver/accept-ride` - Accept ride
- `POST /api/driver/reject-ride` - Reject ride
- `POST /api/driver/start-ride` - Start ride
- `POST /api/driver/complete-ride` - Complete ride
- `GET /api/driver/active-ride` - Get active ride
- `GET /api/driver/rides` - Get ride history
- `GET /api/driver/earnings` - Get earnings
- `GET /api/driver/wallet` - Get wallet balance

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/drivers` - Get all drivers
- `PUT /api/admin/drivers/:driver_id/approve` - Approve driver
- `PUT /api/admin/drivers/:driver_id/reject` - Reject driver
- `GET /api/admin/rides` - Get all rides
- `GET /api/admin/pricing` - Get pricing settings
- `PUT /api/admin/pricing` - Update pricing
- `POST /api/admin/coupons` - Create coupon
- `GET /api/admin/coupons` - Get all coupons
- `PUT /api/admin/coupons/:coupon_id` - Update coupon
- `GET /api/admin/dashboard-stats` - Get dashboard stats
- `GET /api/admin/support-tickets` - Get support tickets
- `PUT /api/admin/support-tickets/:ticket_id/respond` - Respond to ticket

### Managing Team
- `GET /api/managing-team/active-rides` - Get active rides
- `GET /api/managing-team/recent-rides` - Get recent rides
- `GET /api/managing-team/driver-performance` - Get driver performance
- `GET /api/managing-team/pending-approvals` - Get pending approvals
- `PUT /api/managing-team/drivers/:driver_id/approve` - Approve driver
- `GET /api/managing-team/support-tickets` - Get support tickets
- `PUT /api/managing-team/support-tickets/:ticket_id/respond` - Respond to ticket
- `GET /api/managing-team/dashboard-stats` - Get dashboard stats

## Socket.io Events

### Client to Server
- `join` - Join socket room with userId and role
- `driver_location_update` - Update driver location
- `find_driver` - Find nearby drivers for a ride
- `ride_response` - Accept/reject ride request
- `ride_status_update` - Update ride status
- `send_message` - Send message to user/driver

### Server to Client
- `ride_request` - New ride request for driver
- `ride_accepted` - Ride accepted notification
- `driver_search_status` - Driver search status update
- `ride_status` - Ride status update
- `driver_location` - Driver location update
- `new_message` - New message notification

## Database Schema

### Tables
- `users` - User accounts
- `drivers` - Driver profiles and verification
- `saved_addresses` - User saved addresses
- `rides` - Ride bookings
- `wallets` - User and driver wallets
- `payments` - Payment records
- `reviews` - Ride reviews
- `support_tickets` - Support tickets
- `coupons` - Promo codes
- `pricing_settings` - Vehicle pricing

## Driver Matching Algorithm

The system searches for available drivers in expanding radius:
1. First search: 3 km radius
2. If no driver found: 6 km radius
3. If still no driver found: 9 km radius

Drivers are selected based on:
- Online status
- Verification status
- Vehicle type match
- Distance from pickup location
- Proximity to completing current ride

## License

ISC
