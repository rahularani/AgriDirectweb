# Firebase Setup Guide for AgriDirect

## Step 1: Get Firebase Configuration

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project**: `agridirect-c8532`
3. **Go to Project Settings**: Click the gear icon → Project Settings
4. **Scroll down to "Your apps"** section
5. **Click on the web app** (or create one if it doesn't exist)
6. **Copy the config object**

## Step 2: Enable Authentication

1. **Go to Authentication** in Firebase Console
2. **Click "Get Started"**
3. **Go to "Sign-in method" tab**
4. **Enable "Email/Password"** authentication
5. **Save the changes**

## Step 3: Update Configuration

Replace the placeholder values in `client/src/config/firebase.js` with your actual Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key-here",
  authDomain: "agridirect-c8532.firebaseapp.com",
  projectId: "agridirect-c8532",
  storageBucket: "agridirect-c8532.appspot.com",
  messagingSenderId: "104267557559213254497",
  appId: "your-actual-app-id-here"
};
```

## Step 4: Test the Application

1. **Start the servers**:
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev
   
   # Terminal 2 - Frontend
   cd client
   npm start
   ```

2. **Test Registration**:
   - Go to http://localhost:3000/register
   - Create a new account with real email/password
   - Check Firebase Console → Authentication to see the new user

3. **Test Login**:
   - Go to http://localhost:3000/login
   - Login with the account you just created

## Step 5: Demo Mode (Fallback)

If Firebase is not configured, the app will still work with demo mode:
- Email: `demo@agridirect.com`
- Password: `demo123`

## Troubleshooting

### Common Issues:

1. **"Configuration not found" error**:
   - Make sure you're using the correct Firebase project
   - Check that the project ID matches exactly

2. **Authentication not working**:
   - Ensure Email/Password is enabled in Firebase Console
   - Check that the API key is correct

3. **CORS errors**:
   - Add your domain to Firebase authorized domains
   - Check that the auth domain is correct

### Getting Help:

- Check Firebase Console for error logs
- Look at browser console for detailed error messages
- Ensure all Firebase services are properly enabled
