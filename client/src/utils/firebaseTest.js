// Firebase Connection Test Utility
import { auth } from '../config/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

export const testFirebaseConnection = async () => {
  try {
    console.log('Testing Firebase connection...');
    
    // Test if Firebase is initialized
    if (!auth) {
      throw new Error('Firebase auth not initialized');
    }
    
    console.log('✅ Firebase auth initialized');
    
    // Test with demo credentials (this will fail but shows connection works)
    try {
      await signInWithEmailAndPassword(auth, 'test@example.com', 'wrongpassword');
    } catch (error) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        console.log('✅ Firebase connection working (authentication service responding)');
        return { success: true, message: 'Firebase connection successful' };
      } else {
        throw error;
      }
    }
    
    return { success: true, message: 'Firebase connection successful' };
  } catch (error) {
    console.error('❌ Firebase connection failed:', error);
    return { 
      success: false, 
      message: 'Firebase connection failed', 
      error: error.message 
    };
  }
};

export const testFirebaseAuth = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('✅ Firebase authentication successful:', userCredential.user.email);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('❌ Firebase authentication failed:', error);
    return { success: false, error: error.message };
  }
};

export const testFirebaseRegistration = async (email, password, displayName) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log('✅ Firebase registration successful:', userCredential.user.email);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('❌ Firebase registration failed:', error);
    return { success: false, error: error.message };
  }
};
