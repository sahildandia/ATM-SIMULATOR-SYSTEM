import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { isPositiveAmount } from "../utils/helpers";
import { Account, ATMCashInventory } from "../types";

const db = admin.firestore();

/**
 * depositMoney — Performs a secure cash deposit.
 *
 * Validates: authentication, account status, amount range.
 * Updates account balance and ATM cash inventory atomically.
 *
 * Request: { amount: number, description?: string }
 * Response: { success: true, newBalance: number, transactionId: string }
 */
export const depositMoney = functions.https.onCall(
  async (
    data: { amount: number; description?: string },
    context
  ) => {
    // 1. Authentication check
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to deposit money."
      );
    }

    const uid = context.auth.uid;
    const { amount, description } = data;

    // 2. Validate amount
    if (!isPositiveAmount(amount)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Deposit amount must be a positive number."
      );
    }
    if (amount < 100) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Minimum deposit amount is ₹100."
      );
    }
    if (amount > 100000) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Maximum deposit amount is ₹1,00,000 per transaction."
      );
    }

    const accountRef = db.collection("accounts").doc(uid);
    const atmInventoryRef = db.collection("atm").doc("cashInventory");

    let transactionId = "";
    let newBalance = 0;

    // 3. Atomic Firestore transaction
    await db.runTransaction(async (txn) => {
      const accountSnap = await txn.get(accountRef);
      if (!accountSnap.exists) {
        throw new functions.https.HttpsError(
          "not-found",
          "Account not found. Please contact support."
        );
      }
      const account = accountSnap.data() as Account;

      if (account.status !== "active") {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "Your account is currently disabled. Please contact the administrator."
        );
      }

      newBalance = account.balance + amount;

      // Read ATM cash inventory (MUST be done before any writes)
      const atmSnap = await txn.get(atmInventoryRef);

      // Update account balance
      txn.update(accountRef, { balance: newBalance });

      // Update ATM cash inventory (add deposited cash)
      if (atmSnap.exists) {
        const atm = atmSnap.data() as ATMCashInventory;
        // Allocate deposited notes greedily (500s then 200s then 100s)
        let rem = amount;
        const add500 = Math.floor(rem / 500);
        rem -= add500 * 500;
        const add200 = Math.floor(rem / 200);
        rem -= add200 * 200;
        const add100 = Math.floor(rem / 100);

        txn.update(atmInventoryRef, {
          notes500: atm.notes500 + add500,
          notes200: atm.notes200 + add200,
          notes100: atm.notes100 + add100,
          totalCash: atm.totalCash + amount,
          lastUpdated: new Date(),
        });
      }

      // Create transaction record
      const txRef = db.collection("transactions").doc();
      transactionId = txRef.id;
      txn.set(txRef, {
        userId: uid,
        accountNumber: account.accountNumber,
        type: "deposit",
        amount,
        balanceAfter: newBalance,
        description: description?.trim() || "Cash Deposit",
        status: "success",
        createdAt: new Date(),
      });
    });

    functions.logger.info(
      `Deposit of ₹${amount} by user ${uid}, txId: ${transactionId}`
    );

    return { success: true, newBalance, transactionId };
  }
);
