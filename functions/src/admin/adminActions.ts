import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { UserProfile, AdminStats, ATMCashInventory } from "../types";

const db = admin.firestore();

/**
 * Checks if the calling user has admin role.
 * Reads from Firestore users/{uid}.role (not custom claims, simpler approach).
 */
async function requireAdmin(uid: string): Promise<void> {
  const userDoc = await db.collection("users").doc(uid).get();
  if (!userDoc.exists) {
    throw new functions.https.HttpsError(
      "not-found",
      "User not found."
    );
  }
  const user = userDoc.data() as UserProfile;
  if (user.role !== "admin") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Admin access required."
    );
  }
}

// ──────────────────────────────────────────────
// adminDisableAccount
// ──────────────────────────────────────────────

/**
 * adminDisableAccount — Disables a user account.
 *
 * Request: { userId: string }
 * Response: { success: true }
 */
export const adminDisableAccount = functions.https.onCall(
  async (data: { userId: string }, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError("unauthenticated", "Not authenticated.");
    }

    await requireAdmin(context.auth.uid);

    const { userId } = data;
    if (!userId || typeof userId !== "string") {
      throw new functions.https.HttpsError("invalid-argument", "Invalid user ID.");
    }

    if (userId === context.auth.uid) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "You cannot disable your own account."
      );
    }

    // Verify target user exists
    const targetUser = await db.collection("users").doc(userId).get();
    if (!targetUser.exists) {
      throw new functions.https.HttpsError("not-found", "User not found.");
    }

    const batch = db.batch();
    batch.update(db.collection("users").doc(userId), { status: "disabled" });
    batch.update(db.collection("accounts").doc(userId), { status: "disabled" });
    await batch.commit();

    functions.logger.info(
      `Account ${userId} disabled by admin ${context.auth.uid}`
    );

    return { success: true };
  }
);

// ──────────────────────────────────────────────
// adminEnableAccount
// ──────────────────────────────────────────────

/**
 * adminEnableAccount — Re-enables a disabled user account.
 *
 * Request: { userId: string }
 * Response: { success: true }
 */
export const adminEnableAccount = functions.https.onCall(
  async (data: { userId: string }, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError("unauthenticated", "Not authenticated.");
    }

    await requireAdmin(context.auth.uid);

    const { userId } = data;
    if (!userId || typeof userId !== "string") {
      throw new functions.https.HttpsError("invalid-argument", "Invalid user ID.");
    }

    const batch = db.batch();
    batch.update(db.collection("users").doc(userId), { status: "active" });
    batch.update(db.collection("accounts").doc(userId), { status: "active" });
    await batch.commit();

    functions.logger.info(
      `Account ${userId} enabled by admin ${context.auth.uid}`
    );

    return { success: true };
  }
);

// ──────────────────────────────────────────────
// getAdminStats
// ──────────────────────────────────────────────

/**
 * getAdminStats — Returns aggregated statistics for the admin dashboard.
 *
 * Request: {}
 * Response: AdminStats
 */
export const getAdminStats = functions.https.onCall(
  async (_data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError("unauthenticated", "Not authenticated.");
    }

    await requireAdmin(context.auth.uid);

    // Query all users
    const usersSnap = await db.collection("users").get();
    const totalUsers = usersSnap.size;
    let activeAccounts = 0;
    let disabledAccounts = 0;
    usersSnap.forEach((doc) => {
      const u = doc.data() as UserProfile;
      if (u.status === "active") activeAccounts++;
      else disabledAccounts++;
    });

    // Query all transactions
    const txSnap = await db.collection("transactions").get();
    const totalTransactions = txSnap.size;
    let totalDeposits = 0;
    let totalWithdrawals = 0;
    let totalTransfers = 0;
    txSnap.forEach((doc) => {
      const tx = doc.data() as { type: string; amount: number };
      if (tx.type === "deposit") totalDeposits += tx.amount;
      else if (tx.type === "withdrawal") totalWithdrawals += tx.amount;
      else if (tx.type === "transfer_sent") totalTransfers += tx.amount;
    });

    // ATM cash inventory
    const atmSnap = await db.collection("atm").doc("cashInventory").get();
    const atmCash: AdminStats["atmCash"] = atmSnap.exists
      ? {
          notes500: (atmSnap.data() as ATMCashInventory).notes500,
          notes200: (atmSnap.data() as ATMCashInventory).notes200,
          notes100: (atmSnap.data() as ATMCashInventory).notes100,
          totalCash: (atmSnap.data() as ATMCashInventory).totalCash,
        }
      : { notes500: 0, notes200: 0, notes100: 0, totalCash: 0 };

    return {
      totalUsers,
      activeAccounts,
      disabledAccounts,
      totalTransactions,
      totalDeposits,
      totalWithdrawals,
      totalTransfers,
      atmCash,
    } as AdminStats;
  }
);
