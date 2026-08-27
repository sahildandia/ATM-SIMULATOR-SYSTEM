import { httpsCallable, HttpsCallableResult } from 'firebase/functions';
import { functions } from '../firebase/config';
import { AdminStats, WithdrawResult } from '../types';

// ─── Helper: extract error message ───────────────────────────────────────────
function extractErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    // Firebase Functions errors have a 'message' property
    const msg = (err as { message: string }).message;
    // Strip the Firebase error code prefix if present (e.g., "functions/failed-precondition  ")
    return msg.replace(/^functions\/[a-z-]+\s+/, '').trim() || 'An unexpected error occurred.';
  }
  return 'An unexpected error occurred.';
}

// ─── registerUser ─────────────────────────────────────────────────────────────
export async function registerUserFn(data: {
  name: string;
  phone: string;
  pin: string;
}): Promise<{ success: true; accountNumber: string }> {
  const fn = httpsCallable<typeof data, { success: true; accountNumber: string }>(
    functions,
    'registerUser'
  );
  try {
    const result: HttpsCallableResult<{ success: true; accountNumber: string }> = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── withdrawMoney ────────────────────────────────────────────────────────────
export async function withdrawMoneyFn(data: {
  amount: number;
}): Promise<WithdrawResult> {
  const fn = httpsCallable<typeof data, WithdrawResult>(functions, 'withdrawMoney');
  try {
    const result = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── depositMoney ─────────────────────────────────────────────────────────────
export async function depositMoneyFn(data: {
  amount: number;
  description?: string;
}): Promise<{ success: true; newBalance: number; transactionId: string }> {
  const fn = httpsCallable<
    typeof data,
    { success: true; newBalance: number; transactionId: string }
  >(functions, 'depositMoney');
  try {
    const result = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── transferMoney ────────────────────────────────────────────────────────────
export async function transferMoneyFn(data: {
  recipientAccountNumber: string;
  amount: number;
  description?: string;
}): Promise<{ success: true; newBalance: number; transactionId: string }> {
  const fn = httpsCallable<
    typeof data,
    { success: true; newBalance: number; transactionId: string }
  >(functions, 'transferMoney');
  try {
    const result = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── changePin ────────────────────────────────────────────────────────────────
export async function changePinFn(data: {
  currentPin: string;
  newPin: string;
}): Promise<{ success: true }> {
  const fn = httpsCallable<typeof data, { success: true }>(functions, 'changePin');
  try {
    const result = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── verifyPin ────────────────────────────────────────────────────────────────
export async function verifyPinFn(data: {
  pin: string;
}): Promise<{ success: true; isValid: boolean }> {
  const fn = httpsCallable<typeof data, { success: true; isValid: boolean }>(
    functions,
    'verifyPin'
  );
  try {
    const result = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── adminDisableAccount ──────────────────────────────────────────────────────
export async function adminDisableAccountFn(data: {
  userId: string;
}): Promise<{ success: true }> {
  const fn = httpsCallable<typeof data, { success: true }>(
    functions,
    'adminDisableAccount'
  );
  try {
    const result = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── adminEnableAccount ──────────────────────────────────────────────────────
export async function adminEnableAccountFn(data: {
  userId: string;
}): Promise<{ success: true }> {
  const fn = httpsCallable<typeof data, { success: true }>(
    functions,
    'adminEnableAccount'
  );
  try {
    const result = await fn(data);
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── getAdminStats ───────────────────────────────────────────────────────────
export async function getAdminStatsFn(): Promise<AdminStats> {
  const fn = httpsCallable<Record<string, never>, AdminStats>(functions, 'getAdminStats');
  try {
    const result = await fn({});
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── seedDemoData ─────────────────────────────────────────────────────────────
export async function seedDemoDataFn(): Promise<{
  success: true;
  message: string;
  demoUser: { email: string; password: string; pin: string; accountNumber: string };
  demoAdmin: { email: string; password: string; pin: string; accountNumber: string };
}> {
  const fn = httpsCallable<
    Record<string, never>,
    {
      success: true;
      message: string;
      demoUser: { email: string; password: string; pin: string; accountNumber: string };
      demoAdmin: { email: string; password: string; pin: string; accountNumber: string };
    }
  >(functions, 'seedDemoData');
  try {
    const result = await fn({});
    return result.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}
