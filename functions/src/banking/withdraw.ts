import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import {
  getTodayDateString,
  calculateDenominations,
  isPositiveAmount,
} from "../utils/helpers";
import { Account, ATMCashInventory } from "../types";

const db = admin.firestore();

/**
 * withdrawMoney — Performs a secure ATM withdrawal.
 *
 * Validates: authentication, account status, balance,
 * daily withdrawal limit, ATM cash availability, denomination feasibility.
 * Updates account balance, daily usage, and ATM cash inventory atomically.
 *
 * Request: { amount: number }
 * Response: { success: true, newBalance: number, transactionId: string,
 *             denominations: { notes500, notes200, notes100 },
 *             remainingDailyLimit: number }
 */
export const withdrawMoney = functions.https.onCall(
  async (data: { amount: number }, context) => {
    // 1. Authentication check
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to withdraw money."
      );
    }

    const uid = context.auth.uid;
    const { amount } = data;

    // 2. Validate amount
    if (!isPositiveAmount(amount)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Withdrawal amount must be a positive number."
      );
    }
    if (amount < 100) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Minimum withdrawal amount is ₹100."
      );
    }
    if (amount % 100 !== 0) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Withdrawal amount must be a multiple of ₹100."
      );
    }
    if (amount > 50000) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Maximum single withdrawal is ₹50,000."
      );
    }

    const today = getTodayDateString();

    // References
    const accountRef = db.collection("accounts").doc(uid);
    const atmInventoryRef = db.collection("atm").doc("cashInventory");

    let transactionId = "";
    let newBalance = 0;
    let denominations = { notes500: 0, notes200: 0, notes100: 0 };
    let remainingDailyLimit = 0;

    // 3. Run Firestore transaction (atomic)
    await db.runTransaction(async (txn) => {
      // Read account
      const accountSnap = await txn.get(accountRef);
      if (!accountSnap.exists) {
        throw new functions.https.HttpsError(
          "not-found",
          "Account not found. Please contact support."
        );
      }
      const account = accountSnap.data() as Account;

      // Check account status
      if (account.status !== "active") {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "Your account is currently disabled. Please contact the administrator."
        );
      }

      // Daily limit: reset if it's a new day
      const dailyUsed =
        account.dailyWithdrawalDate === today
          ? account.dailyWithdrawalUsed
          : 0;
      const dailyLimit = account.dailyWithdrawalLimit;

      if (dailyUsed + amount > dailyLimit) {
        const remaining = dailyLimit - dailyUsed;
        throw new functions.https.HttpsError(
          "failed-precondition",
          `Daily withdrawal limit exceeded. Remaining limit today: ₹${remaining.toLocaleString("en-IN")}.`
        );
      }

      // Sufficient balance check
      if (account.balance < amount) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          `Insufficient balance. Available balance: ₹${account.balance.toLocaleString("en-IN")}.`
        );
      }

      // Read ATM cash inventory
      const atmSnap = await txn.get(atmInventoryRef);
      if (!atmSnap.exists) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "ATM cash inventory not initialized. Please contact admin."
        );
      }
      const atmInventory = atmSnap.data() as ATMCashInventory;

      // Check ATM total cash
      if (atmInventory.totalCash < amount) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "The ATM does not have enough cash for this withdrawal. Please try a smaller amount."
        );
      }

      // Calculate denominations
      const denom = calculateDenominations(amount, {
        notes500: atmInventory.notes500,
        notes200: atmInventory.notes200,
        notes100: atmInventory.notes100,
      });

      if (!denom) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "The ATM cannot dispense the exact amount with available notes. Please try a different amount."
        );
      }

      denominations = denom;
      newBalance = account.balance - amount;
      const newDailyUsed = dailyUsed + amount;
      remainingDailyLimit = dailyLimit - newDailyUsed;

      // Update account balance and daily withdrawal tracking
      txn.update(accountRef, {
        balance: newBalance,
        dailyWithdrawalUsed: newDailyUsed,
        dailyWithdrawalDate: today,
      });

      // Update ATM cash inventory
      txn.update(atmInventoryRef, {
        notes500: atmInventory.notes500 - denom.notes500,
        notes200: atmInventory.notes200 - denom.notes200,
        notes100: atmInventory.notes100 - denom.notes100,
        totalCash: atmInventory.totalCash - amount,
        lastUpdated: new Date(),
      });

      // Create transaction record
      const txRef = db.collection("transactions").doc();
      transactionId = txRef.id;
      txn.set(txRef, {
        userId: uid,
        accountNumber: account.accountNumber,
        type: "withdrawal",
        amount,
        balanceAfter: newBalance,
        description: "ATM Withdrawal",
        status: "success",
        createdAt: new Date(),
      });
    });

    functions.logger.info(
      `Withdrawal of ₹${amount} by user ${uid}, txId: ${transactionId}`
    );

    return {
      success: true,
      newBalance,
      transactionId,
      denominations,
      remainingDailyLimit,
    };
  }
);
