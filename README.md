# Events Booking App - Documentation

## Table of Contents
1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Setup & Installation](#setup--installation)
5. [Running the Application](#running-the-application)
6. [Pages & Functionalities](#pages--functionalities)
7. [API Endpoints](#api-endpoints)
8. [Color Scheme](#color-scheme)
9. [Admin Access](#admin-access)

---

## Overview

The Events Booking App is a full-stack web application that allows users to browse, search, and book events. It features a user authentication system, event management, booking functionality, and an admin panel for managing events, users, and bookings.

---

## Tech Stack

### Frontend
- **React 19.2.0** - UI library
- **React Router DOM 7.11.0** - Client-side routing
- **Vite 7.2.4** - Build tool and dev server
- **Axios 1.13.2** - HTTP client for API requests
- **ESLint** - Code linting

### Backend
- **Node.js** - Runtime environment
- **Express 5.2.1** - Web framework
- **CORS 2.8.5** - Cross-origin resource sharing
- **Body-parser 2.2.1** - Request body parsing
- **File System (fs)** - JSON file-based database

### Data Storage
- **JSON File (db.json)** - Simple file-based database storing:
  - Users
  - Events
  - Bookings

---

## Project Structure

```
mooo/
├── event-booking-app/          # Frontend React application
│   ├── src/
│   │   ├── api/                # API service functions
│   │   │   ├── axiosConfig.js  # Axios configuration
│   │   │   └── services.js     # API service calls
│   │   ├── pages/              # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── AdminPanel.jsx
│   │   ├── App.jsx             # Main app component with routing
│   │   ├── main.jsx            # React entry point
│   │   ├── index.css           # Global styles
│   │   └── App.css             # App-specific styles
│   └── package.json
│
└── my-simple-api/              # Backend Express server
    ├── server.js               # Express server & API routes
    ├── db.json                 # JSON database file
    └── package.json
```

---

## Setup & Installation

### Prerequisites
- **Node.js** (v14 or higher recommended)
- **npm** (comes with Node.js)

### Installation Steps

1. **Install Frontend Dependencies**
   ```bash
   cd event-booking-app
   npm install
   ```

2. **Install Backend Dependencies**
   ```bash
   cd my-simple-api
   npm install
   ```

---

## Running the Application

### Start the Backend Server
```bash
cd my-simple-api
node server.js
```
The backend will run on **http://localhost:3000**

### Start the Frontend Development Server
```bash
cd event-booking-app
npm run dev
```
The frontend will run on **http://localhost:5173** (or another port if 5173 is busy)

### Access the Application
Open your browser and navigate to: **http://localhost:5173**

**Note:** Both servers must be running simultaneously for the app to function properly.

---

## Pages & Functionalities

### 1. HomePage (`/`)
**Purpose:** Main landing page displaying all available events

**Functionalities:**
- **Event Display**: Shows all events in a responsive grid layout
- **Search Functionality**: Search events by title (real-time filtering)
- **Event Cards**: Each card displays:
  - Event image (if uploaded) or gradient background
  - Event title
  - Event description
  - Event date
  - Book button
- **Booking**: 
  - Logged-in users can book events directly
  - Non-logged-in users see "Login to Book" button
  - Success modal appears after successful booking
- **Error Handling**: In-app error messages for failed bookings

**Key Features:**
- Responsive grid layout (auto-fill, minimum 300px per card)
- Image support (URL or Base64 encoded images)
- Real-time search filtering

---

### 2. LoginPage (`/login`)
**Purpose:** User authentication

**Functionalities:**
- **Login Form**: 
  - Email/Username input
  - Password input
  - Submit button
- **Authentication**: 
  - Validates credentials against backend
  - Stores JWT token and user data in localStorage
  - Redirects to home page on success
- **Error Handling**: In-app error messages for invalid credentials
- **Success Feedback**: In-app success message before redirect
- **Navigation**: Link to signup page for new users

**User Data Stored:**
- Token (for API authentication)
- User object (id, firstName, lastName, email, username)

---

### 3. SignupPage (`/signup`)
**Purpose:** New user registration

**Functionalities:**
- **Registration Form**:
  - First Name input
  - Last Name input
  - Email input
  - Username input
  - Password input
  - Confirm Password input
- **Validation**: 
  - Password confirmation matching
  - Required field validation
- **Account Creation**: 
  - Creates new user account
  - Stores user data in backend
  - Shows success message
  - Redirects to login page after 2 seconds
- **Error Handling**: In-app error messages for registration failures
- **Navigation**: Link to login page for existing users

---

### 4. ProfilePage (`/profile`)
**Purpose:** User profile management and booking history

**Functionalities:**

#### Profile Management:
- **View Profile**: Displays current user information
  - First Name
  - Last Name
  - Email
- **Edit Profile**: 
  - Toggle edit mode
  - Update profile information
  - Save changes to backend
  - Updates localStorage and refreshes navbar
- **Success/Error Messages**: In-app banners for profile updates

#### Booking Management:
- **View Bookings**: Lists all bookings made by the user
  - Event title
  - Event date
  - Booking date
  - Cancel button for each booking
- **Cancel Booking**: 
  - Confirmation modal before cancellation
  - Removes booking from database
  - Updates booking list in real-time
- **Loading State**: Shows loading indicator while fetching data
- **Empty State**: Message when user has no bookings

**Key Features:**
- Real-time profile updates
- Booking cancellation with confirmation
- Responsive layout

---

### 5. AdminPanel (`/admin`)
**Purpose:** Administrative dashboard for managing the entire application

**Access Control:**
- Only accessible to users with email: `123@admin.com`
- Redirects non-admin users to home page
- Shows error message if accessed without proper credentials

**Functionalities:**

#### Tab Navigation:
Three main tabs for different management sections:
1. **📅 Manage Events**
2. **👥 All Users**
3. **🎟 All Bookings**

#### 1. Manage Events Tab:

**Create New Event:**
- **Form Fields**:
  - Event Title (required)
  - Description (required)
  - Date (required, date picker)
  - Image Upload:
    - File upload from desktop
    - Image URL input
    - Preview of uploaded image
    - Image compression (max 1200px width, 80% quality)
    - Validation: Cannot use both file upload and URL simultaneously
    - Remove image option
- **Image Features**:
  - Supports Base64 encoding for file uploads
  - Maximum file size: 10MB (before compression)
  - Image type validation
  - Client-side compression before upload
- **Success Feedback**: In-app success message after creation

**Event List:**
- Displays all events in cards
- Each event card shows:
  - Event image (if available)
  - Event title
  - Event description
  - Event date
  - Edit button
  - Delete button

**Edit Event:**
- **Modal Form** with same fields as create form
- Pre-populated with existing event data
- Image preview for existing images
- Update event details
- Success/error messages

**Delete Event:**
- Confirmation modal before deletion
- Deletes event and all associated bookings
- Updates event list in real-time

#### 2. All Users Tab:

**User Management:**
- **User Table** displaying:
  - User ID
  - Username
  - Email
  - First Name
  - Last Name
  - Delete button
- **Delete User**:
  - Confirmation modal
  - Deletes user and all their bookings
  - Updates user list in real-time
- **User Count**: Shows total number of users

#### 3. All Bookings Tab:

**Booking Management:**
- **Booking Table** displaying:
  - Booking ID
  - User Name (who made the booking)
  - Event Title
  - Booking Date
  - Delete button
- **Delete Booking**:
  - Confirmation modal
  - Removes booking from database
  - Updates booking list in real-time
- **Booking Count**: Shows total number of bookings

**General Admin Features:**
- **Refresh Data**: Button to manually refresh all data
- **Error Handling**: Comprehensive error messages for all operations
- **Loading States**: Loading indicators during data fetching
- **Success Messages**: In-app success banners for completed actions
- **Confirmation Modals**: Custom styled confirmation dialogs (no browser alerts)

---

### 6. Navigation Bar (App.jsx)
**Purpose:** Global navigation component

**Functionalities:**
- **Logo**: "Events App" link to home
- **Home Link**: Always visible
- **Admin Panel Link**: 
  - Only visible to admin users (`123@admin.com`)
  - Styled with border and background
- **User Menu** (Hamburger Menu):
  - Visible when user is logged in
  - Shows user's first name
  - Dropdown menu with:
    - Profile link
    - Logout button
  - Closes on outside click
- **Login/Signup Links**: 
  - Visible when user is not logged in
  - Login link
  - Sign Up button (highlighted)

**Styling:**
- Responsive design
- Hover effects on all interactive elements
- Color scheme consistent with app theme

---

## API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - User login

### Events
- `GET /events` - Get all events
- `POST /events` - Create new event (admin only, via admin panel)
- `PUT /admin/events/:id` - Update event (admin only)
- `DELETE /admin/events/:id` - Delete event (admin only)

### Users
- `GET /admin/users` - Get all users (admin only)
- `PUT /users/:id` - Update user profile
- `DELETE /admin/users/:id` - Delete user (admin only)

### Bookings
- `POST /bookings` - Create new booking
- `GET /bookings/:userId` - Get user's bookings
- `DELETE /bookings/:bookingId` - Cancel booking
- `GET /admin/bookings` - Get all bookings (admin only)
- `DELETE /admin/bookings/:id` - Delete booking (admin only)

---

## Color Scheme

The application uses a consistent color palette defined in `index.css`:

- **Main Color**: `#213448` - Dark blue-gray (headers, cards, modals)
- **Secondary Color**: `#547792` - Medium blue-gray (borders, buttons, highlights)
- **Background Color**: `#94B4C1` - Light blue-gray (page background)
- **Support Color**: `#EAE0CF` - Beige/cream (text, highlights)
- **Danger**: `#d32f2f` - Red (delete buttons, errors)
- **Success**: `#22c55e` - Green (success messages)

---

## Admin Access

### Admin Credentials
- **Email**: `123@admin.com`
- **Password**: (Set during initial admin account creation)

### Admin Capabilities
1. **Event Management**:
   - Create events with images
   - Edit existing events
   - Delete events
   - Upload images from desktop or use image URLs

2. **User Management**:
   - View all registered users
   - Delete users (removes associated bookings)

3. **Booking Management**:
   - View all bookings across all users
   - Delete any booking

### Admin Panel Access
- Admin panel link appears in navigation bar only for admin users
- Direct URL access (`/admin`) is protected and redirects non-admin users
- Admin check is performed on page load

---

## Data Storage

### Database File: `db.json`
Located in `my-simple-api/db.json`

**Structure:**
```json
{
  "users": [
    {
      "id": number,
      "username": string,
      "email": string,
      "password": string (hashed),
      "firstName": string,
      "lastName": string
    }
  ],
  "events": [
    {
      "_id": number,
      "title": string,
      "description": string,
      "date": string (YYYY-MM-DD),
      "imageUrl": string (optional, Base64 or URL)
    }
  ],
  "bookings": [
    {
      "id": number,
      "userId": number,
      "eventId": number,
      "eventTitle": string,
      "bookedAt": string (ISO timestamp)
    }
  ]
}
```

**Note:** The database is a JSON file, so all data persists between server restarts. The file is automatically created with default sample events if it doesn't exist.

---

## Key Features

### Image Handling
- **Upload Methods**: 
  - File upload from desktop
  - Image URL input
- **Processing**:
  - Client-side compression (max 1200px width)
  - JPEG compression at 80% quality
  - Base64 encoding for storage
- **Storage**: Images stored as Base64 strings in `imageUrl` field
- **Display**: Images displayed as background images in event cards

### Authentication
- **Token-based**: JWT tokens stored in localStorage
- **User Session**: User data stored in localStorage
- **Auto-logout**: Logout clears all stored authentication data

### Error Handling
- **In-app Messages**: All errors displayed as styled banners (no browser alerts)
- **Network Errors**: Clear messages when backend is unavailable
- **Validation Errors**: Field-specific error messages
- **Success Feedback**: Success banners for completed actions

### Responsive Design
- **Grid Layouts**: Responsive event card grids
- **Mobile-friendly**: Navigation and forms adapt to screen size
- **Flexible Components**: All components use flexible layouts

---

## Development Notes

### Backend Server
- Runs on port 3000
- CORS enabled for frontend communication
- Body size limit: 50MB (for large image uploads)
- Automatic database initialization if `db.json` doesn't exist

### Frontend Server
- Runs on port 5173 (default Vite port)
- Hot module replacement (HMR) enabled
- Fast refresh for React components

### API Configuration
- Base URL: `http://localhost:3000`
- Configured in `src/api/axiosConfig.js`
- All API calls go through centralized service functions in `src/api/services.js`

---

## Troubleshooting

### Backend Not Connecting
- Ensure backend server is running on port 3000
- Check for port conflicts
- Verify `db.json` exists and is valid JSON

### Images Not Uploading
- Check file size (max 10MB before compression)
- Verify image format (must be valid image file)
- Check browser console for errors

### Admin Panel Not Accessible
- Verify you're logged in with email: `123@admin.com`
- Check browser console for errors
- Ensure backend is running

### Data Not Persisting
- Verify `db.json` file has write permissions
- Check server console for file write errors
- Ensure server has proper file system access

---

## Future Enhancements (Potential)

- User roles and permissions system
- Email notifications for bookings
- Event categories/tags
- User reviews and ratings
- Payment integration
- Calendar view for events
- Event search filters
- User favorites/wishlist
- Event capacity management
- QR code tickets

---

## License

This project is for educational/demonstration purposes.

---

## Support

For issues or questions, check:
1. Browser console for frontend errors
2. Server console for backend errors
3. Network tab for API request/response details
4. `db.json` file for data integrity

