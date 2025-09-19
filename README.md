## 🚀 Project Setup & Usage
**How to install and run your project:**  
✍️  
- Clone the repository
- Install all dependencies: `npm run install:all`
- Set up environment variables:
  - Backend: Copy `.env.example` to `backend/.env` and add your MongoDB URI (create a cluster), JWT secret (any), GoogleCloudApiKey (im out of budget)
  - Frontend: Copy `.env.example` to `frontend/.env.local` and add your API URL
- Start development servers: `npm run dev` (runs both frontend and backend)
- Or run separately:
  - Backend: `npm run dev:backend`
  - Frontend: `npm run dev:frontend`
- Build for production: `npm run build`

## 🔗 Deployed Web URL or APK file
✍️ https://web-track-naver-vietnam-ai-hackatho-rouge-two.vercel.app/ (i turn off the db :<)


## 🎥 Demo Video
**Demo video link:**   
✍️ https://screenrec.com/share/aXhuGr6yjD


## 💻 Project Introduction

### a. Overview

✍️ **AI Productivity Hub** is a comprehensive student time management solution that combines intelligent task organization with focus techniques. The app uses AI to understand natural language input and automatically creates, categorizes, and prioritizes tasks using the Eisenhower Matrix framework. Built as a full-stack application with React frontend and Express.js backend, it provides persistent data storage and real-time synchronization across devices.

### b. Key Features & Function Manual

✍️ **🤖 AI Chat Assistant:**
- Natural language task extraction from conversational input
- Automatic priority classification using Eisenhower Matrix
- Smart recommendations for task scheduling and prioritization
- Context-aware suggestions based on existing tasks

**📅 Smart Calendar:**
- Drag-and-drop task management across calendar days
- Visual priority indicators with color coding
- Monthly, weekly, and daily views
- Real-time task statistics and progress tracking

**🎯 Focus Timer:**
- Multiple productivity techniques (Pomodoro, 52-17, Custom)
- Visual circular progress indicator
- Task-specific focus sessions
- Break management and cycle tracking

**⚡ Priority Matrix:**
- Visual Eisenhower Matrix implementation
- Four-quadrant task organization (Urgent/Important, etc.)
- Interactive task management within each quadrant
- Color-coded priority system

**🔐 User Authentication:**
- Secure user registration and login
- JWT token-based authentication
- User-specific data isolation
- Persistent session management

### c. Unique Features (What's special about this app?) 

✍️ 
- **AI-Powered Natural Language Processing:** Students can simply type "I have a math exam tomorrow and need to study for 3 hours" and the AI will extract tasks, set priorities, and suggest scheduling
- **Context-Aware Recommendations:** The AI analyzes existing tasks and provides personalized suggestions for optimal productivity
- **Visual Priority Management:** The Eisenhower Matrix is integrated throughout the app, not just as a separate view
- **Adaptive Focus Techniques:** Multiple timer methods with smart break suggestions
- **Glass Morphism UI:** Modern, aesthetic design with gradient backgrounds and smooth animations
- **Full-Stack Architecture:** Complete backend with MongoDB integration for persistent data storage
- **Real-Time Synchronization:** Data syncs across devices and sessions automatically

### d. Technology Stack and Implementation Methods

✍️ 
**Frontend:**
- React 19 + TypeScript + Vite
- Tailwind CSS for styling
- Radix UI for accessible components
- Framer Motion for animations
- @dnd-kit for drag-and-drop functionality

**Backend:**
- Express.js + Node.js
- MongoDB with native driver
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests

**AI Integration:**
- Google Gemini 1.5 Flash API for natural language processing (Tier 1, im broke)
- Custom AI service for task extraction and recommendations
- Context-aware conversation management

**State Management:**
- Zustand for global state management
- API service layer for backend communication
- Real-time UI updates

**Development Tools:**
- ESLint for code quality
- TypeScript for type safety
- Vite for fast development and building
- Concurrently for running both frontend and backend

### e. Service Architecture & Database structure (when used)

✍️ 
**Full-Stack Architecture:**
- **Frontend:** React SPA with component-based architecture
- **Backend:** Express.js REST API with MongoDB integration
- **Database:** MongoDB Atlas with user-specific collections
- **Authentication:** JWT tokens with secure password hashing

**Database Structure:**
- **Users Collection:** User profiles, authentication data
- **Todos Collection:** Task data with user isolation
- **Focus Sessions Collection:** Timer session tracking
- **Preferences Collection:** User settings and configurations

**API Endpoints:**
- `/api/auth/*` - User registration and login
- `/api/todos/*` - CRUD operations for tasks
- `/api/focus/*` - Focus session management
- `/api/ai/*` - AI-powered features

**Data Flow:**
- Frontend → API Service → Express Backend → MongoDB
- Real-time synchronization between calendar and priority matrix views
- Persistent storage with user-specific data isolation