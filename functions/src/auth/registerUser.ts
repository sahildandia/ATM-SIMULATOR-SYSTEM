import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as bcrypt from "bcryptjs";
import {
  generateAccountNumber,
  validatePin,
  isWeakPin,
  validatePhone,
} from "../utils/helpers";

const db = admin.firestore();

/**
 * registerUser — Creates user profile, account, and hashed PIN in Firestore.
 * Called immediately after Firebase Auth user creation on the client.
 *
 * Request: { name: string, phone: string, pin: string }
 * Response: { success: true, accountNumber: string }
 */
export const registerUser = functions.https.onCall(
  async (data: { name: string; phone: string; pin: string }, context) => {
    // 1. Verify authenticated
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to register."
      );
    }

    const uid = context.auth.uid;
    const email = context.auth.token.email || "";

    // 2. Validate inputs
    const { name, phone, pin } = data;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Name must be at least 2 characters."
      );
    }

    if (!phone || !validatePhone(phone)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Phone must be a valid 10-digit Indian mobile number starting with 6-9."
      );
    }

    if (!pin || !validatePin(pin)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "PIN must be 4 to 6 digits."
      );
    }

    if (isWeakPin(pin)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "PIN is too weak. Please choose a less obvious PIN."
      );
    }

    // 3. Check if user already has a profile (prevent duplicate registration)
    const existingUser = await db.collection("users").doc(uid).get();
    if (existingUser.exists) {
      throw new functions.https.HttpsError(
        "already-exists",
        "User profile already exists."
      );
    }

    // 4. Generate unique account number
    const accountNumber = await generateAccountNumber();

    // 5. Hash the PIN securely
    const saltRounds = 10;
    const pinHash = await bcrypt.hash(pin, saltRounds);

    // 6. Create all docs atomically in a batch
    const batch = db.batch();
    const now = new Date();

    // User profile
    batch.set(db.collection("users").doc(uid), {
      uid,
      name: name.trim(),
      email,
      phone,
      accountNumber,
      role: "user",
      status: "active",
      createdAt: now,
    });

    // Account (financial data)
    batch.set(db.collection("accounts").doc(uid), {
      userId: uid,
      accountNumber,
      balance: 0,
      status: "active",
      dailyWithdrawalUsed: 0,
      dailyWithdrawalLimit: 20000,
      dailyWithdrawalDate: "",
      createdAt: now,
    });

    // PIN hash — NO client read/write allowed per security rules
    batch.set(db.collection("pinHashes").doc(uid), {
      pinHash,
    });

    await batch.commit();

    functions.logger.info(`User registered successfully: ${uid}`);

    return { success: true, accountNumber };
  }
);
