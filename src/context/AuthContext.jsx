import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, getProfile as fetchFirebaseProfile, updateProfile as updateFirebaseProfile, writeAdminLog } from '../lib/firebase';
import { 
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, GoogleAuthProvider, signInWithPopup, 
  updateProfile as updateAuthProfile, sendPasswordResetEmail 
} from 'firebase/auth';
import toast from 'react-hot-toast';

const AuthContext = createContext({});

export const ADMIN_EMAILS = [
  'admin@delightjewellery.com',
  'krishna@delightjewellery.com',
  'admin@gmail.com'
];

export const checkIsAdminEmail = (email) => {
  if (!email) return false;
  const envAdmins = import.meta.env.VITE_ADMIN_EMAILS
    ? import.meta.env.VITE_ADMIN_EMAILS.split(',').map(e => e.trim().toLowerCase())
    : [];
  const allAdmins = [...new Set([...ADMIN_EMAILS, ...envAdmins])];
  return allAdmins.includes(email.trim().toLowerCase());
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const userEmail = (user?.email || '').toLowerCase();
  const isHardcodedAdmin = checkIsAdminEmail(userEmail);
  const isAdmin = isHardcodedAdmin || profile?.is_admin || profile?.role === 'admin' || false;

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const prof = await fetchFirebaseProfile(currentUser.uid);
          if (prof) {
            setProfile(prof);
          } else {
            const newProf = {
              full_name: currentUser.displayName || 'Customer',
              email: currentUser.email,
              phone: currentUser.phoneNumber || '',
              role: checkIsAdminEmail(currentUser.email) ? 'admin' : 'customer',
              created_at: new Date().toISOString()
            };
            await updateFirebaseProfile(currentUser.uid, newProf);
            setProfile(newProf);
          }
        } catch (err) {
          console.warn("Auth profile sync note:", err);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginWithEmail = async (email, password) => {
    try {
      if (!auth) {
        // Local preview mock login
        const mockUser = { uid: 'mock_uid_' + Date.now(), email, displayName: email.split('@')[0] };
        setUser(mockUser);
        setProfile({ full_name: mockUser.displayName, email, role: checkIsAdminEmail(email) ? 'admin' : 'customer' });
        toast.success(`Welcome back, ${mockUser.displayName}!`);
        return { user: mockUser };
      }
      const res = await signInWithEmailAndPassword(auth, email, password);
      toast.success('Logged in successfully!');
      return res;
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check your credentials.');
      throw err;
    }
  };

  const signupWithEmail = async (email, password, name) => {
    try {
      if (!auth) {
        const mockUser = { uid: 'mock_uid_' + Date.now(), email, displayName: name };
        setUser(mockUser);
        setProfile({ full_name: name, email, role: 'customer' });
        toast.success('Account created successfully!');
        return { user: mockUser };
      }
      const res = await createUserWithEmailAndPassword(auth, email, password);
      if (name && auth.currentUser) {
        await updateAuthProfile(auth.currentUser, { displayName: name });
      }
      toast.success('Account created successfully!');
      return res;
    } catch (err) {
      toast.error(err.message || 'Signup failed.');
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    try {
      if (!auth) {
        const mockUser = { uid: 'mock_g_' + Date.now(), email: 'google.user@example.com', displayName: 'Google User' };
        setUser(mockUser);
        setProfile({ full_name: 'Google User', email: mockUser.email, role: 'customer' });
        toast.success('Signed in with Google!');
        return;
      }
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Signed in with Google!');
    } catch (err) {
      toast.error('Google sign-in cancelled or failed.');
    }
  };

  const logout = async () => {
    try {
      if (auth) await firebaseSignOut(auth);
      setUser(null);
      setProfile(null);
      toast.success('Signed out successfully.');
    } catch (err) {
      console.error(err);
    }
  };

  const updateCustomerProfile = async (updates) => {
    if (!user) return;
    setProfile(prev => ({ ...prev, ...updates }));
    await updateFirebaseProfile(user.uid, updates);
    toast.success('Profile updated successfully!');
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      isAdmin,
      loginWithEmail,
      signupWithEmail,
      loginWithGoogle,
      logout,
      updateCustomerProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};
