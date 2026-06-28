import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';
import { store } from '../hooks/useTradeStore';

interface UserData {
  uid: string;
  fullName: string;
  email: string;
  username: string;
  photoURL: string;
  emailVerified: boolean;
  accountCreated: any;
  lastLogin: any;
  accountStatus: 'active' | 'suspended';
  country: string;
  language: string;
  currency: string;
  demoBalance: number;
  realBalance: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  currentStreak: number;
  bestTrade: number;
  worstTrade: number;
  winRate: number;
  totalDeposits: number;
  totalWithdrawals: number;
  lastDepositAmount: number;
  tradeLimit: number;
  tradesUsedToday: number;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  theme: string;
  createdAt: any;
  updatedAt: any;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileData: (data: Partial<UserData>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      console.log("🔥 Auth State Changed:", currentUser);
  
      try {
        setUser(currentUser);
  
        if (currentUser) {
  
          const userDocRef = doc(db, "users", currentUser.uid);
  
          try {
            const userDocSnap = await getDoc(userDocRef);

            console.log("Document Exists:", userDocSnap.exists());

            if (userDocSnap.exists()) {
                console.log("Firestore User:", userDocSnap.data());
            }
  
            if (userDocSnap.exists()) {

              const data = userDocSnap.data() as UserData;
            
              setUserData(data);
            
              store.loadFirestoreSession(data);
            
            } else {
            
              console.log("Creating Firestore profile...");
            
              const newUser: UserData = {
                uid: currentUser.uid,
                fullName: currentUser.displayName || "Trader",
                email: currentUser.email || "",
                username: currentUser.email?.split("@")[0] || "trader",
                photoURL: currentUser.photoURL || "",
                emailVerified: false,
                accountCreated: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                accountStatus: "active",
                country: "Global",
                language: "English",
                currency: "USD",
                demoBalance: 1000,
                realBalance: 0,
                totalTrades: 0,
                winningTrades: 0,
                losingTrades: 0,
                currentStreak: 0,
                bestTrade: 0,
                worstTrade: 0,
                winRate: 0,
                totalDeposits: 0,
                totalWithdrawals: 0,
                lastDepositAmount: 0,
                tradeLimit: 10000,
                tradesUsedToday: 0,
                notificationsEnabled: true,
                soundEnabled: true,
                theme: "dark",
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
              };
            
              await setDoc(userDocRef, newUser);
            
              setUserData(newUser);
            
              store.loadFirestoreSession(newUser);
            }
          } catch (firestoreError) {
            console.error("❌ Firestore Error:", firestoreError);
            setUserData(null);
          }
        } else {
          setUserData(null);
          store.clearFirestoreSession();
        }
      } catch (error) {
        console.error("❌ Auth Error:", error);
      } finally {
        console.log("✅ Loading finished");
        setLoading(false);
      }
    });
  
    return () => unsubscribe();
  }, []);

  // Login
  const login = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const currentUser = userCredential.user;
    
    // Update lastLogin and fetch document
    const userDocRef = doc(db, 'users', currentUser.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {

        console.log("User profile missing.");

        return;
    }

    await updateDoc(userDocRef,{
        lastLogin: serverTimestamp(),
        updatedAt: serverTimestamp()
    });

    const updatedData = {

    ...userDocSnap.data(),

    lastLogin: new Date().toISOString()

} as UserData;

setUserData(updatedData);

store.loadFirestoreSession(updatedData);
  };

  // Register
  const register = async (email: string, password: string, fullName: string, username: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const currentUser = userCredential.user;


    // Initial default user state structure
    const initialUserData: UserData = {
      uid: currentUser.uid,
      fullName: fullName,
      email: email,
      username: username || email.split('@')[0],
      photoURL: '',
      emailVerified: false,
      accountCreated: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      accountStatus: 'active',
      country: 'Global',
      language: 'English',
      currency: 'USD',
      demoBalance: 1000.00,
      realBalance: 0.00,
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      currentStreak: 0,
      bestTrade: 0,
      worstTrade: 0,
      winRate: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      lastDepositAmount: 0,
      tradeLimit: 10000,
      tradesUsedToday: 0,
      notificationsEnabled: true,
      soundEnabled: true,
      theme: 'dark',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save user profile state in Firestore "users" collection
    await setDoc(doc(db, 'users', currentUser.uid), {
      ...initialUserData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    setUserData(initialUserData);
    store.loadFirestoreSession(initialUserData);
  };

  // Sign Out
  const logout = async () => {
    await signOut(auth);
  };

  // Password Reset Email
  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  // Update Profile Data
  const updateProfileData = async (data: Partial<UserData>) => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    
    const updatePayload: any = {
      ...data,
      updatedAt: serverTimestamp()
    };
    
    await updateDoc(userDocRef, updatePayload);
    
    if (userData) {
      const updated = { ...userData, ...data } as UserData;
      setUserData(updated);
      store.loadFirestoreSession(updated);
    }
  };

  return (
    <AuthContext.Provider
      value={{
          user,
          userData,
          loading,
          login,
          register,
          logout,
          resetPassword,
          updateProfileData
      }}
      >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
