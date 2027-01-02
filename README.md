# Worklyn

**An AI-assisted, location-based marketplace for finding and booking local service professionals.**

Worklyn connects customers with local professionals such as plumbers, electricians, carpenters, mechanics, cleaners and tutors. Customers can discover workers, review their profiles, manage bookings and communicate through the platform. Workers can manage their professional profiles and jobs, while administrators can manage platform users and service operations.

> This README is based on the source code and configuration files supplied in the project ZIP. Features and setup requirements may depend on valid third-party credentials and environment configuration.

## Contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [API overview](#api-overview)
- [How the matching logic works](#how-the-matching-logic-works)
- [Deployment](#deployment)
- [Security notes](#security-notes)
- [Author](#author)

## Features

### Customer

- Customer registration, login and password-management flows.
- Search and discover service professionals.
- View public worker profiles, ratings and portfolios.
- Create and manage service bookings.
- Save and remove favourite workers.
- Chat and exchange messages with professionals.
- Receive and manage notifications.
- Submit complaints and reviews.

### Worker

- Worker registration and profile management.
- Manage availability and professional portfolio information.
- View the worker dashboard and available jobs.
- Accept and manage bookings.
- Communicate with customers.
- View reviews and manage complaints.

### Administration

- Admin authentication and dashboard.
- Manage workers, including approval, rejection and suspension.
- Manage customer accounts.
- Manage service categories.
- Review and manage complaints.
- View analytics and update site settings.

### Discovery and matching

- Natural-language search endpoint and assistant responses.
- Worker ranking using profession match, rating, experience, availability and verification status.
- Nearby-worker filtering when valid latitude and longitude are supplied.

**Matching implementation note:** The inspected `aiService.js` contains keyword-based query parsing and a weighted scoring algorithm. The repository does not show a trained machine-learning model for this matching feature, so this README describes it as AI-assisted / intelligent matching rather than claiming a trained ML model.

### Platform capabilities

- Real-time communication infrastructure using Socket.IO.
- REST API built with Express.
- MongoDB persistence through Mongoose.
- JWT-based authentication and role-based route protection.
- Image upload routes and Cloudinary configuration.
- Progressive Web App assets and service-worker files in the frontend.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| Styling and UI | Tailwind CSS, Framer Motion, Lucide React, React Icons |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Real-time | Socket.IO and socket.io-client |
| HTTP requests | Axios |
| Maps | Google Maps JavaScript API loader (dependency present) |
| Email | Nodemailer |
| Upload handling | Multer; Cloudinary integration is configured in the source |
| Security and middleware | Helmet, CORS, express-rate-limit, compression, express-validator |

## Project structure

```text
worklyn-main/
├── client/                 # React + Vite frontend
│   ├── public/             # Icons, PWA assets and static files
│   └── src/
│       ├── components/     # Shared UI, landing and layout components
│       ├── context/        # Authentication, notifications, socket and PWA contexts
│       ├── pages/          # Public, customer, worker and admin pages
│       ├── routes/         # React Router configuration
│       ├── services/       # Frontend API service modules
│       └── utils/          # Frontend utility functions
├── server/                 # Express backend
│   ├── config/             # Database, email and Cloudinary configuration
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Authentication, validation and error handling
│   ├── models/             # Mongoose models
│   ├── routes/             # REST API routes
│   ├── seeds/              # Database seed scripts
│   ├── services/           # Application services and matching logic
│   ├── sockets/            # Socket.IO setup
│   └── server.js            # Backend entry point
├── package.json            # Root scripts and dependencies
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js (use a current supported LTS release).
- npm (included with Node.js).
- MongoDB database, locally or through MongoDB Atlas.
- Optional third-party accounts/credentials for the integrations you intend to use, such as SMTP email and Cloudinary.

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd YOUR-REPOSITORY
```

Replace the URL with your GitHub repository URL.

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Configure the frontend environment

Create `client/.env` (or use the environment-file approach supported by your deployment) and add:

```env
VITE_API_URL=http://localhost:5000/api
```

The Vite development proxy is configured to forward `/api`, `/uploads` and `/socket.io` requests to the backend at `http://127.0.0.1:5000`.

### 4. Install backend dependencies

Open a second terminal at the repository root and run:

```bash
cd server
npm install
```

### 5. Configure the backend environment

Create `server/.env` using `server/.env.example` as a reference. Set your own values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/worklyn
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=30d

EMAIL_HOST=your_smtp_host
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password
EMAIL_FROM=Worklyn <noreply@example.com>
EMAIL_FROM_NAME=Worklyn

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_secure_password
```

Only configure integrations you actually use. Never commit real credentials. Check the seed scripts before running them, and use a secure unique admin password.

### 6. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend defaults to `http://localhost:5000`. Its health endpoint is:

```text
http://localhost:5000/api/health
```

### 7. Start the frontend

From the `client` directory in the other terminal:

```bash
npm run dev
```

Open the local URL printed by Vite (the project Vite configuration uses port `5173`).

## Available scripts

### Root directory

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the frontend Vite development server |
| `npm run dev:server` | Starts the backend in development mode |
| `npm run server` | Alias for the backend development command |
| `npm run seed` | Runs the backend seed script |
| `npm run build` | Installs client dependencies and builds the frontend |
| `npm run preview` | Runs the Vite preview server |

### `client/`

| Command | Purpose |
|---|---|
| `npm run dev` | Starts Vite |
| `npm run build` | Builds the production frontend |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint |

### `server/`

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the backend with Nodemon |
| `npm start` | Starts the backend with Node.js |
| `npm run seed` | Runs `seeds/seedAll.js` |

## API overview

The backend mounts these route groups under `/api`:

| Route prefix | Responsibility |
|---|---|
| `/api/auth` | Registration, login and authentication-related operations |
| `/api/admin` | Admin operations and management |
| `/api/customers` | Customer profile, dashboard and favourites |
| `/api/workers` | Worker profiles, availability and dashboard |
| `/api/bookings` | Booking creation and management |
| `/api/categories` | Service categories |
| `/api/chat` | Conversations and messages |
| `/api/reviews` | Worker reviews and replies |
| `/api/notifications` | Notification management |
| `/api/upload` | Image upload endpoints |
| `/api/search` | Worker search, suggestions, nearby search and assistant endpoints |
| `/api/analytics` | Admin and worker analytics |
| `/api/complaints` | Complaint operations |
| `/api/site` | Site settings |

For exact request bodies, authentication requirements and response formats, refer to the route and controller files in `server/routes/` and `server/controllers/`.

## How the matching logic works

The current matching service includes the following logic:

1. It checks the search text for supported profession keywords and urgency terms.
2. It extracts a maximum price when the query contains supported price wording and a numeric amount.
3. It scores workers using profession match, rating, experience, availability and verification status.
4. It can filter workers by distance when valid coordinates are provided.
5. It sorts the resulting workers by match percentage and returns the requested number of recommendations.

This is the implementation present in the supplied source; it should not be interpreted as a guarantee of perfect matches or as a trained AI model.

## Deployment

The repository includes a Vercel configuration in `client/vercel.json` and environment-variable examples that refer to a separately hosted backend. A typical deployment separates the frontend and backend:

- Deploy the `client` application to a static frontend host such as Vercel.
- Deploy the `server` application to a Node.js hosting provider.
- Configure a hosted MongoDB database.
- Set the frontend's `VITE_API_URL` to the deployed backend API URL.
- Set backend environment variables, including `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL`, in the hosting provider's dashboard.
- Configure the relevant third-party service credentials in the backend environment.

Do not copy the example deployment URLs as your own; use the URLs created for your deployment.

## Security notes

- Keep `.env` files and all real credentials out of GitHub.
- Use a strong, unique `JWT_SECRET` and secure database credentials.
- Do not upload real customer data, identity documents, profile uploads or other private files to a public repository.
- Review database seed scripts before executing them.
- Configure production CORS and Socket.IO origins to allow only the frontend domains you trust.

## Author

**Shiva Surya J**

GitHub: [Add your GitHub profile URL](https://github.com/)

---

If you find this project useful, consider giving the repository a star.
