import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as bcrypt from "bcryptjs";
import { validatePin, isWeakPin } from "../utils/helpers";
import { PinHash } from "../types";

const db = admin.firestore();

/**
 * changePin — Securely changes the user's ATM PIN.
 *
 * Verifies the current PIN using bcrypt, validates the new PIN,
 * then stores the new hashed PIN. Never logs PIN values.
 *
 * Request: { currentPin: string, newPin: string }
 * Response: { success: true }
 */
export const changePin = functions.https.onCall(
  async (data: { currentPin: string; newPin: string }, context) => {
    // 1. Authentication check
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to change your PIN."
      );
    }

    const uid = context.auth.uid;
    const { currentPin, newPin } = data;

    // 2. Validate format (do NOT log the PIN values)
    if (!currentPin || !validatePin(currentPin)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Current PIN must be 4 to 6 digits."
      );
    }

    if (!newPin || !validatePin(newPin)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "New PIN must be 4 to 6 digits."
      );
    }

    if (currentPin === newPin) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "New PIN must be different from the current PIN."
      );
    }

    if (isWeakPin(newPin)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "New PIN is too weak. Please choose a less obvious PIN."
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

    // 4. Verify current PIN (bcrypt compare)
    const isCurrentPinCorrect = await bcrypt.compare(
      currentPin,
      pinData.pinHash
    );
    if (!isCurrentPinCorrect) {
      throw new functions.https.HttpsError(
        "permission-denied",
        "Current PIN is incorrect. Please try again."
      );
    }

    // 5. Hash the new PIN
    const saltRounds = 10;
    const newPinHash = await bcrypt.hash(newPin, saltRounds);

    // 6. Update PIN hash and create transaction record atomically
    const batch = db.batch();

    batch.update(db.collection("pinHashes").doc(uid), {
      pinHash: newPinHash,
    });

    // Get account number for transaction record
    const accountSnap = await db.collection("accounts").doc(uid).get();
    const accountNumber = accountSnap.exists
      ? (accountSnap.data() as { accountNumber: string }).accountNumber
      : "unknown";

    const txRef = db.collection("transactions").doc();
    batch.set(txRef, {
      userId: uid,
      accountNumber,
      type: "pin_change",
      amount: 0,
      balanceAfter: accountSnap.exists
        ? (accountSnap.data() as { balance: number }).balance
        : 0,
      description: "ATM PIN Changed Successfully",
      status: "success",
      createdAt: new Date(),
    });

    await batch.commit();

    functions.logger.info(`PIN changed successfully for user: ${uid}`);
    // NEVER log the actual PIN values

    return { success: true };
  }
);
