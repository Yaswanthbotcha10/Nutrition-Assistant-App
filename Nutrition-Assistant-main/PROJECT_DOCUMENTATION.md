# 🥗 Nutrition Assistant - Project Documentation

**Version:** 1.0.0
**Date:** October 26, 2023

---

## 1. Introduction

### 1.1. Project Overview
Nutrition Assistant is a full-stack web application designed to empower users to take control of their health by providing a simple and effective platform for tracking daily nutritional intake. The application features a React frontend for a dynamic user experience and a robust Node.js/Express backend connected to a MongoDB database for data persistence and management.

### 1.2. Purpose and Scope

**Purpose:** The primary goal of this project is to help users make more informed dietary choices, achieve health and fitness goals, and develop a better understanding of their eating habits.

**In-Scope:**
*   Secure user account creation and authentication.
*   Functionality to log food items consumed daily.
*   A searchable database of food items with detailed nutritional information (calories, protein, carbohydrates, fats).
*   A user dashboard to view and manage daily food entries.

**Out-of-Scope (for Version 1.0):**
*   Real-time coaching or dietitian consultation.
*   Meal planning and recipe generation.
*   Integration with fitness trackers or other health devices.

### 1.3. Target Audience
This application is intended for health-conscious individuals, people tracking their diet for fitness (e.g., weight loss, muscle gain), and anyone who needs to monitor their nutritional intake for medical reasons.

---

## 2. System Architecture

### 2.1. High-Level Overview
The application follows a classic client-server architecture. The client is a Single Page Application (SPA) built with React. It communicates with a RESTful API service built with Node.js and Express, which handles business logic and database interactions.

```
[Client: React App] <--- (HTTP/S REST API) ---> [Server: Node.js/Express] <--- (Mongoose) ---> [Database: MongoDB]
```

### 2.2. Technology Stack
*   **Frontend**: React, React Router, Axios
*   **Backend**: Node.js, Express.js
*   **Database**: MongoDB with Mongoose ODM
*   **Authentication**: JSON Web Tokens (JWT)
*   **Development**: Nodemon, Concurrently

### 2.3. Frontend Architecture (Client)
The client-side is built with React and structured for scalability and maintainability.
*   **`components/`**: Contains reusable UI components (e.g., Button, Input, Card).
*   **`pages/`**: Contains top-level components that correspond to application routes (e.g., `HomePage`, `LoginPage`, `DashboardPage`).
*   **`services/`**: Modules for handling API communication (e.g., `authService.js`, `foodService.js`).
*   **`context/` or `redux/`**: For global state management, such as user authentication status.
*   **Routing**: `react-router-dom` is used to manage client-side navigation between pages.

### 2.4. Backend Architecture (Server)
The backend is a REST API built on Node.js and Express, organized in a structure inspired by the Model-View-Controller (MVC) pattern.
*   **`models/`**: Defines Mongoose schemas for database collections (e.g., `user.model.js`, `food.model.js`).
*   **`routes/`**: Defines the API endpoints and maps them to controller functions (e.g., `user.routes.js`).
*   **`controllers/`**: Contains the business logic for each route. It processes requests, interacts with models, and sends responses.
*   **`middleware/`**: Contains middleware functions, such as the JWT authentication guard (`auth.middleware.js`) to protect routes.

### 2.5. Database Schema

**`User` Schema:**
```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Hashed with bcrypt
  createdAt: { type: Date, default: Date.now }
}
```

**`FoodEntry` Schema:**
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  name: { type: String, required: true },
  calories: { type: Number, required: true, default: 0 },
  protein: { type: Number, default: 0 },
  carbohydrates: { type: Number, default: 0 },
  fats: { type: Number, default: 0 }
}
```

---

## 3. API Endpoint Documentation

**Base URL**: `/api`

**Authentication**: Protected routes require an `Authorization` header with the value `Bearer <JWT_TOKEN>`. The token is obtained from the `/users/login` endpoint.

### User Routes (`/users`)

*   **`POST /register`**
    *   **Description**: Registers a new user.
    *   **Request Body**: `{ "name": "John Doe", "email": "john@example.com", "password": "password123" }`
    *   **Success Response (201)**: `{ "message": "User registered successfully" }`
    *   **Error Response (400)**: `{ "message": "User already exists" }` or validation error.

*   **`POST /login`**
    *   **Description**: Authenticates a user and returns a JWT.
    *   **Request Body**: `{ "email": "john@example.com", "password": "password123" }`
    *   **Success Response (200)**: `{ "token": "jwt.token.string", "userId": "..." }`
    *   **Error Response (400)**: `{ "message": "Invalid credentials" }`

### Food Routes (`/foods`)

*   **`GET /`** (Protected)
    *   **Description**: Retrieves all food entries for the authenticated user.
    *   **Success Response (200)**: `[ { foodEntry1 }, { foodEntry2 } ]`

*   **`POST /`** (Protected)
    *   **Description**: Adds a new food entry for the authenticated user.
    *   **Request Body**: `{ "name": "Apple", "calories": 95, "protein": 0.5, "carbs": 25, "fats": 0.3, "date": "YYYY-MM-DD" }`
    *   **Success Response (201)**: `{ "message": "Food entry added", "food": { ... } }`

*   **`DELETE /:id`** (Protected)
    *   **Description**: Deletes a specific food entry by its ID.
    *   **URL Parameter**: `id` - The ID of the food entry to delete.
    *   **Success Response (200)**: `{ "message": "Food entry deleted" }`
    *   **Error Response (404)**: `{ "message": "Food entry not found" }`

---

## 4. Setup and Deployment

### 4.1. Development Environment Setup

**Prerequisites:**
*   Node.js (v16+) and npm
*   MongoDB (local instance or a cloud service like MongoDB Atlas)
*   Git

**Backend (`/server`):**
1.  Create a `.env` file in the `server` directory based on the provided `.env` file.
2.  Update `MONGO_URI` with your database connection string and set a secure `JWT_SECRET`.
3.  Run `npm install` to install dependencies.
4.  Run `npm start` to start the development server (defaults to port 5000).

**Frontend (`/client`):**
1.  Navigate to the `client` directory.
2.  Run `npm install` to install dependencies.
3.  Run `npm start` to start the React development server (defaults to port 3000).

### 4.2. Production Deployment Considerations

1.  **Build Frontend**: Run `npm run build` in the `/client` directory. This creates an optimized, static build in `client/build`.
2.  **Serve Static Files**: Configure the Express server to serve the static files from the `client/build` directory for a unified deployment.
3.  **Environment Variables**: Use a production-grade database and ensure all sensitive keys (like `JWT_SECRET`) are managed securely through environment variables on the hosting platform.
4.  **Security**:
    *   Enable CORS for the specific frontend domain only.
    *   Use a process manager like PM2 to keep the Node.js application running.
    *   Deploy behind a reverse proxy (like Nginx) to handle HTTPS, load balancing, and caching.
5.  **Hosting Platforms**:
    *   **Backend**: Heroku, AWS EC2, DigitalOcean Droplets.
    *   **Frontend**: Vercel, Netlify (for separate frontend hosting).
    *   **Database**: MongoDB Atlas.

---

## 5. Testing Strategy

### 5.1. Backend Testing
*   **Unit Tests**: Use a framework like **Jest** or **Mocha** to test individual controller functions and utility modules in isolation.
*   **Integration Tests**: Use **Supertest** to test the API endpoints, ensuring routes, middleware, and controllers work together correctly.

### 5.2. Frontend Testing
*   **Component Tests**: Use **React Testing Library** with Jest to test individual React components, verifying they render and behave as expected.
*   **End-to-End (E2E) Tests**: Use a framework like **Cypress** or **Playwright** to simulate user flows (e.g., user registration, logging a food item) from start to finish.

---

## 6. Future Work and Roadmap

### 6.1. Personalized Recommendations
*   **Description**: Provide users with dietary suggestions based on their goals and intake history.
*   **Implementation Idea**: Allow users to set calorie and macronutrient goals. The system can then analyze their daily intake and suggest foods to help them meet their targets.

### 6.2. Expanded Food Database
*   **Description**: Integrate with a third-party nutrition API (e.g., Edamam, USDA FoodData Central) to provide a vast and accurate food database with barcode scanning capabilities.

### 6.3. Progress Tracking and Visualization
*   **Description**: Implement a "Progress" page with charts and graphs to visualize nutritional trends over time (e.g., weekly calorie averages, macronutrient distribution pie charts).

### 6.4. User Profile and Goals
*   **Description**: Create a user profile page where users can set and update personal information and dietary goals (e.g., target weight, daily activity level).

### 6.5. Refined UI/UX
*   **Description**: Continuously improve the user interface for better accessibility, responsiveness, and overall user experience. This includes adding loading states, error handling, and intuitive navigation.