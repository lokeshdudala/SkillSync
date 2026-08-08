# Implementation Plan - SkillSync

SkillSync is a full-stack Job Portal built using the MERN stack (MongoDB, Express.js, React, Node.js). It provides role-based access for Candidates, Recruiters, and Administrators.

## User Review Required

> [!IMPORTANT]
> The database connection will use a local MongoDB instance (`mongodb://localhost:27017/skillsync`) as requested. Please make sure MongoDB is running locally before executing the backend server.
> File uploads (resumes and profile images) will be stored locally in the backend's `uploads/` directory using Multer. We will create static file serving for this directory so the frontend can retrieve them.

## Proposed Changes

We will create two main directories in the workspace:
1. `backend/` - Node.js + Express application.
2. `frontend/` - React + Vite + Tailwind CSS application.

---

### Backend

The backend will handle database models, JWT authentication, and REST APIs.

#### [NEW] [backend/package.json](file:///c:/Users/lokes/Desktop/SkillSync/backend/package.json)
Contains backend dependencies: `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`, `multer`.

#### [NEW] [backend/.env](file:///c:/Users/lokes/Desktop/SkillSync/backend/.env)
Contains configurations like `PORT=5000`, `MONGO_URI=mongodb://localhost:27017/skillsync`, `JWT_SECRET=supersecretkey`.

#### [NEW] [backend/config/db.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/config/db.js)
MongoDB connection setup using Mongoose.

#### [NEW] [backend/models/User.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/models/User.js)
User Schema with roles: `Candidate`, `Recruiter`, `Admin`.

#### [NEW] [backend/models/Company.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/models/Company.js)
Company Schema for recruiters.

#### [NEW] [backend/models/Job.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/models/Job.js)
Job Schema.

#### [NEW] [backend/models/Application.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/models/Application.js)
Job Application Schema linking candidate and job.

#### [NEW] [backend/middleware/authMiddleware.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/middleware/authMiddleware.js)
JWT validation and role authorization middleware.

#### [NEW] [backend/middleware/uploadMiddleware.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/middleware/uploadMiddleware.js)
Multer configuration for uploads.

#### [NEW] [backend/controllers/authController.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/controllers/authController.js)
Handles Register, Login, Logout, Profile edit, and password changes.

#### [NEW] [backend/controllers/companyController.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/controllers/companyController.js)
Company CRUD operations.

#### [NEW] [backend/controllers/jobController.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/controllers/jobController.js)
Job CRUD operations.

#### [NEW] [backend/controllers/applicationController.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/controllers/applicationController.js)
Apply job, view applications, and review applicant status (Accept/Reject).

#### [NEW] [backend/controllers/adminController.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/controllers/adminController.js)
Dashboard stats, delete fake accounts, manage companies and jobs.

#### [NEW] [backend/routes/authRoutes.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/routes/authRoutes.js)
Routes for auth actions.

#### [NEW] [backend/routes/companyRoutes.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/routes/companyRoutes.js)
Routes for company actions.

#### [NEW] [backend/routes/jobRoutes.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/routes/jobRoutes.js)
Routes for jobs.

#### [NEW] [backend/routes/applicationRoutes.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/routes/applicationRoutes.js)
Routes for job applications.

#### [NEW] [backend/routes/adminRoutes.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/routes/adminRoutes.js)
Routes for admin panel.

#### [NEW] [backend/server.js](file:///c:/Users/lokes/Desktop/SkillSync/backend/server.js)
Main server file to configure express, load middleware, and run the server.

---

### Frontend

The frontend will be built using Vite + React.js, Tailwind CSS for premium responsive design, React Router for navigation, and Axios for backend interactions.

#### [NEW] [frontend/package.json](file:///c:/Users/lokes/Desktop/SkillSync/frontend/package.json)
Frontend dependencies: `react`, `react-dom`, `react-router-dom`, `axios`, `react-toastify`, `lucide-react`.

#### [NEW] [frontend/tailwind.config.js](file:///c:/Users/lokes/Desktop/SkillSync/frontend/tailwind.config.js) & [frontend/postcss.config.js](file:///c:/Users/lokes/Desktop/SkillSync/frontend/postcss.config.js)
Tailwind configurations for styling.

#### [NEW] [frontend/src/index.css](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/index.css)
Global styling with custom variables, gradients, and micro-animations.

#### [NEW] [frontend/src/context/AuthContext.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/context/AuthContext.jsx)
React Context to manage global Authentication state, user profile, token persistence.

#### [NEW] [frontend/src/components/Navbar.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/components/Navbar.jsx)
Responsive Navbar with links matching user roles.

#### [NEW] [frontend/src/components/Footer.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/components/Footer.jsx)
Clean, modern footer.

#### [NEW] [frontend/src/components/ProtectedRoute.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/components/ProtectedRoute.jsx)
Protects pages depending on user role and authentication status.

#### [NEW] [frontend/src/pages/Home.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/Home.jsx)
Stunning Landing page highlighting statistics, features, and call-to-actions.

#### [NEW] [frontend/src/pages/Login.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/Login.jsx) & [frontend/src/pages/Register.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/Register.jsx)
Login and Sign Up screens with clean forms and responsive UI.

#### [NEW] [frontend/src/pages/Profile.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/Profile.jsx)
Editable profile details: skills, education, experience, photo upload, resume upload.

#### [NEW] [frontend/src/pages/Jobs.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/Jobs.jsx) & [frontend/src/pages/JobDetails.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/JobDetails.jsx)
Searchable, filterable job list and application page.

#### [NEW] [frontend/src/pages/RecruiterDashboard.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/RecruiterDashboard.jsx)
Recruiter page to register company, post a job, view candidates who applied, and Accept/Reject them.

#### [NEW] [frontend/src/pages/AdminDashboard.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/pages/AdminDashboard.jsx)
Dashboard with charts/counters of users, recruiters, jobs, and tools to delete fake users, companies, or jobs.

#### [NEW] [frontend/src/App.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/App.jsx)
Main App component setting up routes and Toastify containers.

#### [NEW] [frontend/src/main.jsx](file:///c:/Users/lokes/Desktop/SkillSync/frontend/src/main.jsx)
Entry point.

---

## Verification Plan

### Automated Tests
We will verify API connectivity and server startup.
- Run `npm run dev` or `node server.js` in the backend folder.
- Run `npm run dev` in the frontend folder.
- Verify status codes and check network payloads.

### Manual Verification
- Register a Candidate, a Recruiter, and an Admin.
- Log in and test each dashboard interface.
- Candidate flow: Search job, filter, upload resume/photo, apply.
- Recruiter flow: Register company, post job, review applicant, accept/reject candidate.
- Admin flow: Delete fake user/job/company, view dashboard metrics.
