# Project Management System

A full-stack project management system built with React, TypeScript, Express.js, and MongoDB.

## Features

- User authentication with Clerk
- Project management (CRUD operations)
- Task management with status and priority
- Team collaboration
- Email notifications
- Responsive design

## Tech Stack

### Frontend
- React 18
- TypeScript
- TailwindCSS
- React Router
- Clerk for authentication
- Axios for API calls

### Backend
- Node.js with Express.js
- TypeScript
- MongoDB with Mongoose
- JWT Authentication
- Resend for email notifications

## Prerequisites

- Node.js (v18 or later)
- npm or yarn
- MongoDB Atlas account or local MongoDB instance
- Clerk account for authentication
- Resend account for email notifications

## Getting Started

### 1. Clone the repository
```bash
git clone <repository-url>
cd project-management-system
```

### 2. Set up the backend
```bash
cd backend
cp .env.example .env
# Update the .env file with your configuration
npm install
npm run dev
```

### 3. Set up the frontend
```bash
cd ../frontend
cp .env.example .env
# Update the .env file with your configuration
npm install
npm run dev
```

### 4. Access the application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=your_mongodb_uri
CLERK_SECRET_KEY=your_clerk_secret_key
RESEND_API_KEY=your_resend_api_key
JWT_SECRET=your_jwt_secret
```

### Frontend (.env)
```
VITE_APP_API_URL=http://localhost:5000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

## Available Scripts

### Backend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## License

MIT
