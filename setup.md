# AgriDirect Web - Quick Setup Guide

## 🚀 Quick Start (5 minutes)

### 1. Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase account
- OpenAI API key

### 2. Installation
```bash
# Clone and install
git clone <repository-url>
cd agridirect-web
npm run install-all
```

### 3. Environment Setup

#### Backend (server/.env)
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Firebase (get from Firebase Console > Project Settings > Service Accounts)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/your-service-account%40your-project.iam.gserviceaccount.com

# OpenAI (get from https://platform.openai.com/api-keys)
OPENAI_API_KEY=your-openai-api-key

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-here
```

#### Frontend (client/.env)
```env
# Firebase (get from Firebase Console > Project Settings > General)
REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id

# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Create a Firestore database
5. Generate service account credentials
6. Copy the config values to your .env files

### 5. Run the Application
```bash
# Start both client and server
npm run dev

# Or run separately:
# Terminal 1: npm run server
# Terminal 2: npm run client
```

### 6. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## 🎯 Key Features to Test

### 1. User Registration & Authentication
- Register as Farmer or Buyer
- Login/Logout functionality
- Profile management

### 2. AI Price Prediction
- Navigate to "Price Prediction"
- Fill in crop details
- Get AI-powered price predictions

### 3. AI Agricultural Chatbot
- Navigate to "AI Chat"
- Ask farming questions
- Get expert agricultural advice

### 4. Dashboard Features
- Farmer Dashboard: Crop management, orders, analytics
- Buyer Dashboard: Browse crops, order history, quick actions

## 🔧 Development Commands

```bash
# Install all dependencies
npm run install-all

# Start development servers
npm run dev

# Build for production
npm run build

# Start only backend
npm run server

# Start only frontend
npm run client
```

## 🐛 Troubleshooting

### Common Issues

1. **Firebase Authentication Error**
   - Check Firebase project configuration
   - Verify service account credentials
   - Ensure Authentication is enabled

2. **OpenAI API Error**
   - Verify API key is correct
   - Check API usage limits
   - Ensure proper billing setup

3. **CORS Issues**
   - Check CLIENT_URL in server/.env
   - Verify frontend is running on correct port

4. **Database Connection**
   - Verify Firestore is enabled
   - Check Firebase project ID
   - Ensure proper security rules

## 📱 Mobile Testing

The application is fully responsive. Test on:
- Desktop browsers
- Mobile devices
- Tablets
- Different screen orientations

## 🚀 Production Deployment

### Frontend (React)
```bash
cd client
npm run build
# Deploy 'build' folder to hosting service
```

### Backend (Node.js)
```bash
cd server
npm install --production
# Deploy to server (Heroku, AWS, etc.)
```

## 📞 Support

- Check the README.md for detailed documentation
- Review the API endpoints in the server/routes directory
- Test individual components in the client/src/pages directory

---

**Ready to revolutionize agriculture! 🌱**
