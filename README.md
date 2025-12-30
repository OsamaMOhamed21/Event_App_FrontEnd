# Event Booking App

A modern React-based event booking application built with Vite, allowing users to discover, book, and manage event tickets, with administrative capabilities for platform management.

## Technology Stack

- **Frontend**: React 19.2.0 with React Router DOM for navigation
- **Build Tool**: Vite 7.2.4
- **API Client**: Axios for HTTP requests
- **Styling**: Inline CSS with a custom dark theme (blues and creams)
- **Backend**: External API server (expected at `http://localhost:3000`)
- **Authentication**: JWT-based with localStorage persistence

## Key Features

### User Features

- **Authentication**: Signup and login pages with form validation
- **Event Discovery**: Home page displays events in a responsive grid with search functionality
- **Booking System**: Users can book event tickets (requires login)
- **Profile Management**: View personal bookings, edit profile details, cancel bookings

### Admin Features (accessible only to user with email `123@admin.com`)

- **Event Management**: Add, edit, delete events with image support (URL or file upload)
- **User Management**: View all users, delete user accounts
- **Booking Oversight**: View all bookings across the platform

## Application Structure

- **Pages**: HomePage, LoginPage, SignupPage, ProfilePage, AdminPanel
- **API Services**: Modular services for events, authentication, bookings, and admin operations
- **Navigation**: Responsive navbar with user menu and admin panel access
- **State Management**: Local component state with localStorage for user persistence

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- Backend API server running on `http://localhost:3000`

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Notable Implementation Details

- Error handling with user-friendly messages and modals
- Image handling for events (supports both URLs and file uploads in admin panel)
- Confirmation dialogs for destructive actions (e.g., deleting events/users)
- Automatic token attachment for authenticated API requests
- Responsive design with grid layouts and mobile-friendly navigation

The application assumes a companion backend API providing endpoints for user auth, event CRUD, and booking management. The frontend handles all client-side logic, UI interactions, and data presentation.
