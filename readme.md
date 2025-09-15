# IBA Real-Time Chat Application

A full-stack real-time chat application built with React, Node.js, Socket.IO, and Firebase Authentication.

## Features

- 🔐 Firebase Authentication (Email/Password + Google OAuth)
- 💬 Real-time messaging with Socket.IO
- 👥 User management and online status
- 📁 File sharing (images and documents)
- 🔍 User search functionality
- 📱 Responsive design
- 🔔 Unread message indicators

## Tech Stack

**Frontend:**
- React 19 + Vite
- Tailwind CSS
- Firebase Auth
- Socket.IO Client
- Axios

**Backend:**
- Node.js + Express.js
- Socket.IO
- MongoDB + Mongoose
- Firebase Admin SDK
- Multer (file uploads)

## Setup Instructions

### 1. Firebase Setup
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Authentication with Email/Password and Google providers
3. Get your Firebase config and update `Client/src/firebase/config.js`
4. Generate a service account key and save as `Server/firebase-service-account.json`

### 2. MongoDB Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Update the `MONGODB_URI` in `Server/.env`

### 3. Backend Setup
```bash
cd Server
npm install
npm run dev
```

### 4. Frontend Setup
```bash
cd Client
npm install
npm run dev
```

## Environment Variables

Create `Server/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/iba-chat
FIREBASE_PROJECT_ID=your-firebase-project-id
```

## API Endpoints

### Users
- `POST /api/users/create` - Create/update user
- `GET /api/users/all` - Get all users
- `PUT /api/users/profile` - Update user profile

### Messages
- `POST /api/messages/send` - Send message
- `GET /api/messages/:userId` - Get chat history
- `PUT /api/messages/read/:messageId` - Mark message as read

## Socket Events

- `user_connected` - User comes online
- `user_online` - Broadcast user online status
- `user_offline` - Broadcast user offline status
- `send_message` - Send real-time message
- `receive_message` - Receive real-time message

## Usage

1. Register/Login with email or Google
2. Search and select users to chat with
3. Send text messages and file attachments
4. View user profiles and online status
5. Edit your profile and status message

## File Structure

```
IBA/
├── Client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React contexts
│   │   ├── firebase/       # Firebase config
│   │   └── assets/         # Static assets
├── Server/                 # Node.js backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Express middleware
│   └── uploads/            # File uploads
└── README.md
```