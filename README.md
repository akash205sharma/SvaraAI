# SvaraAI - Task & Project Management System

A modern, full-stack task and project management application built with Node.js, Express, MongoDB, Next.js 15, and TailwindCSS v4. Features include user authentication, project management, kanban boards with drag-and-drop functionality, and comprehensive analytics.

## 🚀 Features

### Backend Features
- **JWT Authentication** with access/refresh token logic
- **RESTful APIs** for projects and tasks management
- **MongoDB** with Mongoose ODM
- **Password hashing** with bcrypt
- **Input validation** with express-validator
- **Security middleware** (helmet, rate limiting, CORS)
- **Unit testing** with Jest

### Frontend Features
- **Next.js 15** with App Router
- **React 18** with TypeScript
- **TailwindCSS v4** for styling
- **Drag-and-drop** kanban board with @dnd-kit
- **Interactive charts** with Recharts
- **Responsive design** for all devices
- **Form validation** with react-hook-form
- **Modern UI components** with accessibility

### Core Functionality
- **User Authentication** (signup, login, logout)
- **Project Management** (create, edit, delete, list)
- **Task Management** (create, edit, delete, status updates)
- **Kanban Board** with drag-and-drop task movement
- **Dashboard** with project and task analytics
- **Real-time updates** and optimistic UI
- **Priority-based** task organization
- **Deadline tracking** with overdue notifications

## 📁 Project Structure

```
SvaraAI/
├── backend/                    # Express.js backend
│   ├── src/
│   │   ├── config/            # Database and JWT configuration
│   │   ├── controllers/       # Request handlers
│   │   ├── middleware/        # Custom middleware
│   │   ├── models/           # Mongoose schemas
│   │   ├── repositories/     # Data access layer
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   └── tests/            # Jest unit tests
│   ├── server.js             # Application entry point
│   ├── package.json          # Backend dependencies
│   └── env.example           # Environment variables template
│
├── frontend/                  # Next.js frontend
│   ├── app/                  # Next.js 15 App Router
│   │   ├── auth/            # Authentication pages
│   │   ├── dashboard/       # Dashboard page
│   │   ├── projects/        # Projects management
│   │   ├── kanban/          # Kanban board
│   │   └── globals.css      # Global styles
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Base UI components
│   │   ├── layout/         # Layout components
│   │   ├── projects/       # Project-specific components
│   │   └── kanban/         # Kanban-specific components
│   ├── lib/                # Utilities and configurations
│   ├── package.json        # Frontend dependencies
│   └── tailwind.config.js  # TailwindCSS configuration
│
└── README.md               # This file
```

## 🛠️ Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Jest** - Testing framework
- **express-validator** - Input validation
- **helmet** - Security middleware
- **cors** - Cross-origin resource sharing

### Frontend
- **Next.js 15** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type safety
- **TailwindCSS v4** - Utility-first CSS framework
- **@dnd-kit** - Drag and drop functionality
- **Recharts** - Chart library
- **react-hook-form** - Form handling
- **Axios** - HTTP client
- **Lucide React** - Icon library

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SvaraAI
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Copy environment variables
   cp env.example .env
   
   # Edit .env with your configuration
   # NODE_ENV=development
   # PORT=5000
   # MONGODB_URI=mongodb://localhost:27017/svara-ai
   # JWT_SECRET=your-super-secret-jwt-key-here
   # JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
   # JWT_EXPIRE=24h
   # JWT_REFRESH_EXPIRE=7d
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   
   # Create .env.local for frontend environment variables
   echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
   ```

4. **Start the application**
   
   **Terminal 1 - Backend:**
   ```bash
   cd backend
   npm run dev
   ```
   
   **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api

### Running Tests

```bash
cd backend
npm test
```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/signup` | User registration | No |
| POST | `/api/auth/login` | User login | No |
| POST | `/api/auth/logout` | User logout | Yes |
| POST | `/api/auth/refresh` | Refresh access token | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Project Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/projects` | Create project | Yes |
| GET | `/api/projects` | List projects | Yes |
| GET | `/api/projects/:id` | Get project by ID | Yes |
| PUT | `/api/projects/:id` | Update project | Yes |
| DELETE | `/api/projects/:id` | Delete project | Yes |
| GET | `/api/projects/stats` | Get project statistics | Yes |

### Task Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/tasks` | Create task | Yes |
| GET | `/api/tasks` | List tasks with filters | Yes |
| GET | `/api/tasks/:id` | Get task by ID | Yes |
| PUT | `/api/tasks/:id` | Update task | Yes |
| PATCH | `/api/tasks/:id/status` | Update task status | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |
| GET | `/api/tasks/project/:projectId` | Get tasks by project | Yes |
| GET | `/api/tasks/stats` | Get task statistics | Yes |

### Query Parameters for Tasks

- `page` - Page number for pagination
- `limit` - Number of items per page
- `projectId` - Filter by project ID
- `status` - Filter by status (todo, in-progress, done)
- `priority` - Filter by priority (low, medium, high)
- `deadlineFrom` - Filter by deadline from date
- `deadlineTo` - Filter by deadline to date
- `overdue` - Filter overdue tasks (true/false)

## 🏗️ Architecture

### Backend Architecture

The backend follows a layered architecture pattern:

1. **Controllers** - Handle HTTP requests and responses
2. **Services** - Contain business logic
3. **Models** - Define data schemas and validation
4. **Routes** - Define API endpoints
5. **Middleware** - Handle cross-cutting concerns (auth, validation)

### Frontend Architecture

The frontend uses Next.js 15 App Router with component-based architecture:

1. **Pages** - Route components in the `app/` directory
2. **Components** - Reusable UI components
3. **Layout** - Shared layout components
4. **Lib** - Utilities, API clients, and contexts
5. **Hooks** - Custom React hooks for state management

### Design Patterns

- **SOLID Principles** - Single responsibility, open/closed, etc.
- **DRY** - Don't repeat yourself
- **YAGNI** - You aren't gonna need it
- **Component Composition** - Building complex UIs from simple components
- **Custom Hooks** - Reusable stateful logic

## 🔒 Security Features

- **JWT Authentication** with access and refresh tokens
- **Password Hashing** using bcrypt with salt rounds
- **Input Validation** on both client and server
- **Rate Limiting** to prevent abuse
- **CORS** configuration for cross-origin requests
- **Helmet** for security headers
- **Environment Variables** for sensitive data

## 🎨 UI/UX Features

- **Responsive Design** - Works on all device sizes
- **Dark/Light Mode Ready** - Prepared for theme switching
- **Accessibility** - ARIA labels and keyboard navigation
- **Loading States** - Skeleton screens and spinners
- **Error Handling** - User-friendly error messages
- **Optimistic Updates** - Immediate UI feedback
- **Drag and Drop** - Intuitive task management

## 📊 Analytics & Reporting

- **Project Statistics** - Total projects, projects with tasks
- **Task Statistics** - Tasks by status and priority
- **Overdue Tasks** - Tasks past their deadline
- **Visual Charts** - Pie charts and bar charts with Recharts
- **Recent Activity** - Latest projects and urgent tasks

## 🧪 Testing

The project includes comprehensive testing:

- **Unit Tests** - Jest tests for API endpoints
- **Integration Tests** - Database and API integration
- **Test Coverage** - Aim for high test coverage
- **Mock Data** - Test data setup and teardown

### Running Tests

```bash
cd backend
npm test              # Run all tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage
```

## 🚀 Deployment

### Environment Variables

**Backend (.env):**
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-mongodb-connection-string
JWT_SECRET=your-production-jwt-secret
JWT_REFRESH_SECRET=your-production-refresh-secret
JWT_EXPIRE=24h
JWT_REFRESH_EXPIRE=7d
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=https://your-backend-api-url/api
```

### Production Build

```bash
# Backend
cd backend
npm install --production
npm start

# Frontend
cd frontend
npm install
npm run build
npm start
```

### Docker Deployment (Optional)

Create `Dockerfile` for both backend and frontend for containerized deployment.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🎯 Future Enhancements

- **Real-time Collaboration** - WebSocket integration
- **File Attachments** - Upload and manage files
- **Team Management** - Multi-user project collaboration
- **Advanced Analytics** - More detailed reporting
- **Mobile App** - React Native application
- **Email Notifications** - Task reminders and updates
- **Calendar Integration** - Sync with external calendars
- **API Documentation** - Swagger/OpenAPI documentation

## 📞 Support

For support, email support@svara-ai.com or create an issue in the repository.

---

**Built with ❤️ by the SvaraAI Team**
