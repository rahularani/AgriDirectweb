import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../config/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  onAuthStateChanged,
  updateProfile as updateFirebaseProfile,
  signInWithCustomToken
} from 'firebase/auth';
import api from '../config/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  // Configure API defaults
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();
          localStorage.setItem('token', token);
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          // Fetch user profile
          const response = await api.get('/auth/profile');
          setUserProfile(response.data);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          toast.error('Failed to load user profile');
        }
      } else {
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        setUserProfile(null);
      }
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email, password, userRole = 'farmer') => {
    try {
      setLoading(true);
      
      // Demo mode - simulate successful login with different roles
      if (email === 'demo@agridirect.com' && password === 'demo123') {
        const mockUser = {
          uid: 'demo-user-123',
          email: 'demo@agridirect.com',
          displayName: 'Demo User',
          role: userRole
        };
        
        setUser(mockUser);
        setUserProfile({
          uid: 'demo-user-123',
          email: 'demo@agridirect.com',
          name: 'Demo User',
          role: userRole,
          phone: '+1234567890',
          location: 'Demo City',
          isDemo: true
        });
        
        // Store demo token for API calls
        const demoToken = 'demo-token-' + Date.now();
        localStorage.setItem('token', demoToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${demoToken}`;
        
        toast.success(`Demo ${userRole} login successful!`);
        return { success: true, user: mockUser };
      }
      
      // Try Firebase Auth directly
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Get user role from Firestore or default to farmer
        let role = 'farmer';
        try {
          // You can add Firestore logic here to fetch user role
          // const userDoc = await getDoc(doc(db, 'users', user.uid));
          // role = userDoc.data()?.role || 'farmer';
        } catch (roleError) {
          console.log('Using default role: farmer');
        }
        
        // Set user profile with role
        setUserProfile({
          uid: user.uid,
          email: user.email,
          name: user.displayName || 'User',
          role: role,
          phone: user.phoneNumber || '',
          location: '',
          isDemo: false
        });
        
        toast.success('Login successful!');
        return { success: true, user: user };
      } catch (firebaseError) {
        console.log('Firebase Auth failed, trying backend API...');
        
        // If Firebase Auth fails, try backend API as fallback
        try {
          const response = await api.post('/auth/login', { email, password });
          const { customToken, user: userData } = response.data;
          
          const userCredential = await signInWithCustomToken(auth, customToken);
          const user = userCredential.user;
          
          setUserProfile({
            uid: user.uid,
            email: user.email,
            name: userData?.name || user.displayName || 'User',
            role: userData?.role || 'farmer',
            phone: userData?.phone || user.phoneNumber || '',
            location: userData?.location || '',
            isDemo: false
          });
          
          toast.success('Login successful!');
          return { success: true, user: user };
        } catch (apiError) {
          throw new Error('Both Firebase and API authentication failed');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.message || 'Login failed. Try demo@agridirect.com / demo123 for demo mode';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      
      // Demo mode - simulate successful registration
      if (userData.email === 'demo@agridirect.com') {
        toast.success('Demo registration successful! You can now login with demo@agridirect.com / demo123');
        return { success: true };
      }
      
      // Try Firebase Auth directly
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth, 
          userData.email, 
          userData.password
        );
        const user = userCredential.user;
        
        // Update user profile with additional data
        await updateFirebaseProfile(user, {
          displayName: userData.name
        });
        
        // Set user profile with role
        setUserProfile({
          uid: user.uid,
          email: user.email,
          name: userData.name,
          role: userData.role || 'farmer',
          phone: userData.phone || '',
          location: userData.location || '',
          isDemo: false
        });
        
        // Store additional user data in Firestore (optional)
        // You can add this later when Firestore is properly configured
        
        toast.success('Registration successful! You are now logged in.');
        return { success: true };
      } catch (firebaseError) {
        // If Firebase Auth fails, try backend API as fallback
        try {
          const response = await api.post('/auth/register', userData);
          toast.success('Registration successful! Please login.');
          return { success: true };
        } catch (apiError) {
          throw new Error('Both Firebase and API registration failed');
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.message || 'Registration failed. Try demo@agridirect.com for demo mode';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Demo user creation function
  const createDemoUser = async (role = 'farmer') => {
    const demoUsers = {
      farmer: {
        email: 'farmer@demo.com',
        password: 'demo123',
        name: 'Demo Farmer',
        role: 'farmer'
      },
      buyer: {
        email: 'buyer@demo.com',
        password: 'demo123',
        name: 'Demo Buyer',
        role: 'buyer'
      },
      admin: {
        email: 'admin@demo.com',
        password: 'demo123',
        name: 'Demo Admin',
        role: 'admin'
      }
    };

    const demoUser = demoUsers[role] || demoUsers.farmer;
    return await login(demoUser.email, demoUser.password, demoUser.role);
  };

  const logout = async () => {
    try {
      // Demo mode logout
      if (user?.uid === 'demo-user-123') {
        setUser(null);
        setUserProfile(null);
        toast.success('Demo logout successful');
        return;
      }
      
      // Firebase Auth logout
      await signOut(auth);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      setUserProfile(response.data);
      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      console.error('Profile update error:', error);
      const errorMessage = error.response?.data?.error || 'Profile update failed';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    login,
    register,
    logout,
    updateProfile,
    createDemoUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
