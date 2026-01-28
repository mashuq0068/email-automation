
# Automation Flow Project

A full-stack automation workflow application with separate frontend and backend. The system allows users to create, manage, and test automation workflows that can send emails and include delays between steps.

## 📁 Repository Structure

```
repo-root/
├── frontend/       # Next.js React application
├── backend/        # Express.js API
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js and npm/yarn
- MongoDB instance (local or Atlas)
- Resend API key (for email functionality)

### Development Setup

```bash
# Clone the repository
git clone <repo-url>
cd <repo-name>

# Setup backend
cd backend
npm install
npm run dev

# In another terminal, setup frontend
cd frontend
npm install
npm run dev
```

**Access the applications:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## 🔧 Backend Overview

The backend is built with **Express.js** using a modular, maintainable architecture.

### 📂 Backend Structure

```
backend/
├── src/
│   ├── config/          # Database and environment configuration
│   ├── modules/         # Feature-based modules
│   │   ├── automation/  # Workflow management
│   ├── utils/           # Utility functions
│   ├── app.js           # Express app setup
│   └── server.js        # Server entry point
├── package.json
├── .env.example
└── .env
```

### Backend API Endpoints

**Automation API** (`/api/automations`)
- `GET /` → Get all automations
- `GET /:id` → Get automation by ID
- `POST /` → Create new automation
- `PUT /:id` → Update automation
- `DELETE /:id` → Delete automation
- `POST /:id/test` → Run automation test

**Health API** (`/api/health`)
- `GET /` → Server health check

## 🎨 Frontend Overview

The frontend is a Next.js 14 application with App Router that provides a modern user interface for managing automation workflows.

### 📂 Frontend Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes (if any)
│   ├── editors/           # editor flow
│   ├── globals.css        # Global styles
│   ├── layout.js          # Root layout
│   └── page.js            # Home page
├── components/             # Shared React components
├── hooks/                  # Custom React hooks
├── lib/                    # Utility libraries
├── public/                 # Static assets
├── styles/                 # CSS modules (if using)
├── .env                   # Frontend environment variables
├── .env.example           # Environment template
├── package.json           # Dependencies and scripts
├── tailwind.config.js     # Tailwind CSS configuration
├── postcss.config.js      # PostCSS configuration
└── next.config.js         # Next.js configuration
```

### Key Features
- **Visual Workflow Builder**: Drag-and-drop interface for creating automation flows
- **Real-time Testing**: Test automations with immediate feedback
- **Template Management**: Create and reuse email templates
- **Execution History**: Track past automation runs and results
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Frontend Technologies
- **Next.js 14** with App Router for server-side rendering
- **React 18** with hooks for state management
- **Tailwind CSS** for utility-first styling
- **React Flow** for workflow visualization




## 🤝 How to Extend

### Adding New Node Types
1. Add node configuration in `frontend/components/workflow/nodes/`
2. Update node validation in backend `automation.service.js`
3. Add processing logic in backend `traverseFlow.js`

### Adding New Action Types
1. Extend the action type enum in backend models
2. Add processing function in backend `utils/`
3. Update frontend action configuration


## Project Implementation Summary

This project demonstrates:

1. **Full-Stack Architecture**: Clear separation between frontend (Next.js) and backend (Express.js)
2. **Modular Design**: Scalable folder structure with feature-based modules
3. **Real-World Features**: Email automation, delay scheduling, workflow testing
4. **Modern Development Practices**: REST API, environment configuration, error handling
5. **Production Readiness**: CORS configuration, database integration, API documentation

The implementation showcases proficiency in both frontend and backend development, with attention to code organization, scalability, and maintainability.

*Built with modern web technologies and best practices.*