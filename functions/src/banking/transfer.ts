import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { isPositiveAmount } from "../utils/helpers";
import { Account } from "../types";

const db = admin.firestore();

/**
 * transferMoney — Transfers money between two accounts atomically.
 *
 * Validates: authentication, recipient existence, active statuses,
 * self-transfer prevention, sufficient sender balance.
 * Creates transaction records for both sender and recipient.
 *
 * Request: { recipientAccountNumber: string, amount: number, description?: string }
 * Response: { success: true, newBalance: number, transactionId: string }
 */
export const transferMoney = functions.https.onCall(
  async (
    data: {
      recipientAccountNumber: string;
      amount: number;
      description?: string;
    },
    context
  ) => {
    // 1. Authentication check
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to transfer money."
      );
    }

    const senderUid = context.auth.uid;
    const { recipientAccountNumber, amount, description } = data;

    // 2. Validate amount
    if (!isPositiveAmount(amount)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Transfer amount must be a positive number."
      );
    }
    if (amount < 1) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Minimum transfer amount is ₹1."
      );
    }
    if (amount > 50000) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Maximum single transfer is ₹50,000."
      );
    }

    // 3. Validate recipient account number format
    if (
      !recipientAccountNumber ||
      typeof recipientAccountNumber !== "string" ||
      !/^\d{10}$/.test(recipientAccountNumber)
    ) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Recipient account number must be a 10-digit number."
      );
    }

    // 4. Get sender's account (outside transaction — needed to check self-transfer)
    const senderAccountRef = db.collection("accounts").doc(senderUid);
    const senderSnap = await senderAccountRef.get();
    if (!senderSnap.exists) {
      throw new functions.https.HttpsError(
        "not-found",
        "Your account was not found. Please contact support."
      );
    }
    const senderAccount = senderSnap.data() as Account;

    // 5. Self-transfer prevention
    if (senderAccount.accountNumber === recipientAccountNumber) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "You cannot transfer money to your own account."
      );
    }

    // 6. Find recipient by account number (query — must be BEFORE the transaction)
    const recipientQuery = await db
      .collection("accounts")
      .where("accountNumber", "==", recipientAccountNumber)
      .limit(1)
      .get();

    if (recipientQuery.empty) {
      throw new functions.https.HttpsError(
        "not-found",
        "Recipient account not found. Please check the account number and try again."
      );
    }

    const recipientDoc = recipientQuery.docs[0];
    const recipientAccountRef = recipientDoc.ref;
    const recipientUid = recipientDoc.id; // account doc ID is the user UID

    let transactionId = "";
    let newSenderBalance = 0;

    // 7. Atomic Firestore transaction for both balance updates
    await db.runTransaction(async (txn) => {
      // Re-read sender inside transaction for fresh data
      const freshSenderSnap = await txn.get(senderAccountRef);
      const freshRecipientSnap = await txn.get(recipientAccountRef);

      if (!freshSenderSnap.exists || !freshRecipientSnap.exists) {
        throw new functions.https.HttpsError(
          "not-found",
          "One or both accounts not found during transaction."
        );
      }

      const sender = freshSenderSnap.data() as Account;
      const recipient = freshRecipientSnap.data() as Account;

      // Check sender account status
      if (sender.status !== "active") {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "Your account is currently disabled. Please contact the administrator."
        );
      }

      // Check recipient account status
      if (recipient.status !== "active") {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "The recipient account is currently disabled. Transfer cannot be completed."
        );
      }

      // Check sender balance
      if (sender.balance < amount) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          `Insufficient balance. Available balance: ₹${sender.balance.toLocaleString("en-IN")}.`
        );
      }

      newSenderBalance = sender.balance - amount;
      const newRecipientBalance = recipient.balance + amount;

      // Update both balances
      txn.update(senderAccountRef, { balance: newSenderBalance });
      txn.update(recipientAccountRef, { balance: newRecipientBalance });

      // Create sender transaction record
      const senderTxRef = db.collection("transactions").doc();
      transactionId = senderTxRef.id;
      txn.set(senderTxRef, {
        userId: senderUid,
        accountNumber: sender.accountNumber,
        type: "transfer_sent",
        amount,
        balanceAfter: newSenderBalance,
        recipientAccount: recipientAccountNumber,
        description: description?.trim() || "Money Transfer",
        status: "success",
        createdAt: new Date(),
      });

      // Create recipient transaction record
      const recipientTxRef = db.collection("transactions").doc();
      txn.set(recipientTxRef, {
        userId: recipientUid,
        accountNumber: recipientAccountNumber,
        type: "transfer_received",
        amount,
        balanceAfter: newRecipientBalance,
        senderAccount: sender.accountNumber,
        description: description?.trim() || "Money Received",
        status: "success",
        createdAt: new Date(),
      });
    });

    functions.logger.info(
      `Transfer of ₹${amount} from ${senderUid} to account ${recipientAccountNumber}, txId: ${transactionId}`
    );

    return {
      success: true,
      newBalance: newSenderBalance,
      transactionId,
    };
  }
);
