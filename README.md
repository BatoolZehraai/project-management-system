# Project Management System

A full-stack project management application built with React, TypeScript, Express.js, and MongoDB.

## Features

- **User Authentication**: Secure login/signup with Clerk
- **Project Management**: Create, view, and manage projects
- **Responsive Design**: Modern UI with TailwindCSS
- **Real-time Updates**: Live project status tracking

## Tech Stack

### Frontend
- React 18
- TypeScript
- TailwindCSS
- React Router DOM
- Clerk Authentication
- Axios for API calls
- React Hot Toast for notifications

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB with Mongoose
- Clerk SDK for authentication
- CORS enabled

## Project Structure

```
project-management-system/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   └── App.tsx         # Main app component
│   ├── package.json
│   └── .env.example
├── backend/                 # Express.js backend API
│   ├── src/
│   │   ├── controllers/    # API controllers
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   └── index.ts        # Server entry point
│   ├── package.json
│   └── .env.example
└── start-servers.bat       # Windows batch script to start both servers
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Clerk account for authentication

### Environment Variables

#### Frontend (.env)
```
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=http://localhost:5000
```

#### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/project-management
CLERK_SECRET_KEY=your_clerk_secret_key
RESEND_API_KEY=your_resend_api_key
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
```

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd windsurf-project
   ```

2. **Install Backend Dependencies**
   ```bash
   cd project-management-system/backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Setup Environment Variables**
   - Copy `.env.example` to `.env` in both frontend and backend directories
   - Fill in your actual environment variables

5. **Start MongoDB**
   - Make sure MongoDB is running locally or update the connection string

### Running the Application

#### Option 1: Using the batch script (Windows)
```bash
# From the root directory
start-servers.bat
```

#### Option 2: Manual startup
```bash
# Terminal 1 - Backend
cd project-management-system/backend
npm run dev

# Terminal 2 - Frontend
cd project-management-system/frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## API Endpoints

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

## Deployment

### Frontend (Netlify)
1. Build the frontend: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set environment variables in Netlify dashboard

### Backend (Heroku/Railway)
1. Deploy backend to your preferred platform
2. Set environment variables
3. Update frontend API URL to production backend URL

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.
