import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, testConnection } from '../lib/firebase';
import { BOOTSTRAPPED_PRIMARY_EMAIL } from '../lib/constants';
import type { AdminSlot, AdminUser } from '../lib/types';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  adminProfile: AdminUser | null;
  adminLoading: boolean;
  isAdmin: boolean;
  isPrimaryAdmin: boolean;
  authModalOpen: boolean;
  authModalReason: string;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  signOut: () => Promise<void>;
  refreshAdminProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState('');

  useEffect(() => {
    void testConnection();
  }, []);

  const resolveAdminStatus = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setAdminProfile(null);
      setAdminLoading(false);
      return;
    }

    setAdminLoading(true);
    try {
      const adminRef = doc(db, 'admins', currentUser.uid);
      const adminSnap = await getDoc(adminRef);

      if (adminSnap.exists()) {
        const data = adminSnap.data() as AdminUser;
        setAdminProfile({ ...data, uid: currentUser.uid });
        return;
      }

      // Only verified emails can claim admin seats
      const email = currentUser.email?.toLowerCase().trim() || '';
      if (!currentUser.emailVerified || !email) {
        setAdminProfile(null);
        return;
      }

      const displayName = (currentUser.displayName || email.split('@')[0] || 'Admin').slice(0, 120);

      // Bootstrapped Primary Admin #1 auto-claims Slot 1 on first verified sign-in
      if (email === BOOTSTRAPPED_PRIMARY_EMAIL.toLowerCase()) {
        const slotRef = doc(db, 'adminSlots', '1');
        const slotSnap = await getDoc(slotRef).catch(() => null);

        if (!slotSnap || !slotSnap.exists()) {
          await setDoc(slotRef, {
            slot: 1,
            role: 'primary',
            assignedEmail: email,
            assignedUid: currentUser.uid,
            displayName,
            status: 'active',
            updatedBy: currentUser.uid,
            updatedAt: serverTimestamp(),
          });
        }

        const profilePayload: Record<string, unknown> = {
          uid: currentUser.uid,
          email,
          displayName,
          role: 'primary',
          slot: 1,
          addedBy: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (currentUser.photoURL && currentUser.photoURL.startsWith('https://')) {
          profilePayload.photoURL = currentUser.photoURL.slice(0, 1000);
        }

        await setDoc(adminRef, profilePayload);
        setAdminProfile({
          uid: currentUser.uid,
          email,
          displayName,
          photoURL: typeof profilePayload.photoURL === 'string' ? profilePayload.photoURL : undefined,
          role: 'primary',
          slot: 1,
          addedBy: currentUser.uid,
        });
        return;
      }

      // Check pre-invited slots 2..5 for matching verified email
      for (const slotId of ['2', '3', '4', '5'] as const) {
        try {
          const slotRef = doc(db, 'adminSlots', slotId);
          const slotSnap = await getDoc(slotRef);
          if (!slotSnap.exists()) continue;
          const slotData = slotSnap.data() as Omit<AdminSlot, 'id'>;
          if (slotData.assignedEmail.toLowerCase() === email) {
            await updateDoc(slotRef, {
              assignedUid: currentUser.uid,
              displayName,
              status: 'active',
              updatedBy: currentUser.uid,
              updatedAt: serverTimestamp(),
            });

            const profilePayload: Record<string, unknown> = {
              uid: currentUser.uid,
              email,
              displayName,
              role: slotData.role,
              slot: slotData.slot,
              addedBy: slotData.updatedBy || 'primary-admin',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            if (currentUser.photoURL && currentUser.photoURL.startsWith('https://')) {
              profilePayload.photoURL = currentUser.photoURL.slice(0, 1000);
            }

            await setDoc(adminRef, profilePayload);
            setAdminProfile({
              uid: currentUser.uid,
              email,
              displayName,
              photoURL: typeof profilePayload.photoURL === 'string' ? profilePayload.photoURL : undefined,
              role: slotData.role,
              slot: slotData.slot,
              addedBy: slotData.updatedBy || 'primary-admin',
            });
            return;
          }
        } catch {
          // Permission denied on slots not assigned to this email is expected.
        }
      }

      setAdminProfile(null);
    } catch {
      setAdminProfile(null);
    } finally {
      setAdminLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void resolveAdminStatus(nextUser);
    });
    return unsubscribe;
  }, [resolveAdminStatus]);

  const openAuthModal = useCallback((reason = '') => {
    setAuthModalReason(reason);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason('');
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setAdminProfile(null);
  }, []);

  const refreshAdminProfile = useCallback(async () => {
    await resolveAdminStatus(auth.currentUser);
  }, [resolveAdminStatus]);

  const isPrimaryAdmin = Boolean(
    adminProfile?.role === 'primary' ||
      (user?.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_PRIMARY_EMAIL.toLowerCase()),
  );
  const isAdmin = Boolean(adminProfile || isPrimaryAdmin);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        adminProfile,
        adminLoading,
        isAdmin,
        isPrimaryAdmin,
        authModalOpen,
        authModalReason,
        openAuthModal,
        closeAuthModal,
        signOut,
        refreshAdminProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
