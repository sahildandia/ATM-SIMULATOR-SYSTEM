import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  UserCredential,
} from 'firebase/auth';
import { auth } from '../firebase/config';

/**
 * Registers a new Firebase Auth user with email and password.
 * Sets displayName to the provided name.
 */
export async function registerWithEmail(
  email: string,
  password: string,
  name: string
): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  // Update the display name
  await updateProfile(credential.user, { displayName: name });
  return credential;
}

/**
 * Signs in with email and password.
 */
export async function loginWithEmail(
  email: string,
  password: string
): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

/**
 * Signs out the current user.
 */
export async function logout(): Promise<void> {
  return signOut(auth);
}

/**
 * Sends a password reset email.
 */
export async function resetPassword(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email);
}

/**
 * Extracts a user-friendly message from Firebase Auth errors.
 */
export function getAuthErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code: string }).code;
    const messages: Record<string, string> = {
      'auth/email-already-in-use': 'This email address is already registered.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/user-not-found': 'No account found with this email address.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/invalid-credential': 'Invalid email or password. Please try again.',
      'auth/too-many-requests':
        'Too many failed attempts. Please try again later.',
      'auth/user-disabled':
        'This account has been disabled. Please contact support.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/network-request-failed':
        'Network error. Please check your internet connection.',
    };
    return messages[code] || `Authentication error: ${code}`;
  }
  return 'An unexpected error occurred. Please try again.';
}
