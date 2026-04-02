import React, { createContext, useState, useContext, useEffect } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Listen to Firebase auth state changes
    useEffect(() => {
        let unsubscribe = () => {};

        // Timeout: if auth never responds within 5s, stop loading anyway
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 5000);

        try {
            unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
                clearTimeout(timeout);
                if (firebaseUser) {
                    // Fetch extra user data from Firestore
                    try {
                        const userDocRef = doc(db, 'users', firebaseUser.uid);
                        const userDoc = await getDoc(userDocRef);
                        const userData = userDoc.exists() ? userDoc.data() : {};
                        setUser({
                            uid: firebaseUser.uid,
                            name: userData.name || firebaseUser.displayName,
                            email: firebaseUser.email,
                            phone: userData.phone || '',
                            role: userData.role || 'user',
                        });
                    } catch (e) {
                        setUser({ uid: firebaseUser.uid, email: firebaseUser.email, name: firebaseUser.displayName || 'User', role: 'user' });
                    }
                } else {
                    setUser(null);
                }
                setLoading(false);
            });
        } catch (err) {
            console.error('Firebase auth init error:', err);
            clearTimeout(timeout);
            setLoading(false);
        }

        return () => {
            clearTimeout(timeout);
            unsubscribe();
        };
    }, []);

    const signup = async (name, email, password, phone) => {
        try {
            const result = await createUserWithEmailAndPassword(auth, email, password);
            // Update display name
            await updateProfile(result.user, { displayName: name });
            // Save user profile to Firestore
            await setDoc(doc(db, 'users', result.user.uid), {
                name,
                email,
                userId: result.user.uid,
                phone: phone || '',
                role: 'user',
                createdAt: new Date().toISOString(),
            });
            setUser({
                uid: result.user.uid,
                name: name,
                email: email,
                phone: phone || '',
                role: 'user',
            });
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const login = async (email, password) => {
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            const userDocRef = doc(db, 'users', result.user.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                const userData = userDoc.data();
                setUser({
                    uid: result.user.uid,
                    name: userData.name || result.user.displayName,
                    email: result.user.email,
                    phone: userData.phone || '',
                    role: userData.role || 'user',
                });
            }
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = async () => {
        await signOut(auth);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
