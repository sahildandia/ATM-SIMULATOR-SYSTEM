import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as bcrypt from "bcryptjs";
import { validatePin } from "../utils/helpers";
import { PinHash } from "../types";

const db = admin.firestore();

/**
 * verifyPin — Verifies the user's ATM PIN without revealing the hash.
 * Used for confirming sensitive operations on the client.
 *
 * Request: { pin: string }
 * Response: { success: true, isValid: boolean }
 */
export const verifyPin = functions.https.onCall(
  async (data: { pin: string }, context) => {
    // 1. Authentication check
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to verify your PIN."
      );
    }

    const uid = context.auth.uid;
    const { pin } = data;

    // 2. Validate format
    if (!pin || !validatePin(pin)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "PIN must be 4 to 6 digits."
      );
    }

    // 3. Read stored PIN hash
    const pinHashDoc = await db.collection("pinHashes").doc(uid).get();
    if (!pinHashDoc.exists) {
      throw new functions.https.HttpsError(
        "not-found",
        "PIN record not found. Please contact support."
      );
    }

    const pinData = pinHashDoc.data() as PinHash;

    // 4. Verify PIN using bcrypt
    const isValid = await bcrypt.compare(pin, pinData.pinHash);

    // NEVER log whether the PIN was correct or the value
    functions.logger.info(`PIN verification attempted for user: ${uid}`);

    return { success: true, isValid };
  }
);
