import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as bcrypt from "bcryptjs";

const db = admin.firestore();
const auth = admin.auth();

/**
 * seedDemoData — Creates demo users and initializes ATM configuration.
 * Should only be called ONCE during initial setup.
 * Refuses to run if more than 1 user already exists in the database.
 *
 * Request: {}
 * Response: { success: true, demoUser: {...}, demoAdmin: {...} }
 */
export const seedDemoData = functions.https.onCall(async (_data, _context) => {
  // Guard: refuse to seed if users already exist
  const existingUsers = await db.collection("users").limit(2).get();
  if (existingUsers.size >= 2) {
    throw new functions.https.HttpsError(
      "already-exists",
      "Demo data already seeded. The system has existing users."
    );
  }

  const saltRounds = 10;
  const batch = db.batch();
  const now = new Date();

  // ── Demo User ──────────────────────────────────
  const demoUserEmail = "demo@atmsimulator.com";
  const demoUserPassword = "Demo@1234";
  const demoUserPin = "1234";
  const demoAccountNumber = "1001001001";

  let demoUserUid: string;
  try {
    // Try to create the auth user (may already exist)
    const userRecord = await auth.createUser({
      email: demoUserEmail,
      password: demoUserPassword,
      displayName: "Demo User",
      emailVerified: true,
    });
    demoUserUid = userRecord.uid;
  } catch (err: unknown) {
    // If user already exists, get their UID
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code: string }).code === "auth/email-already-exists"
    ) {
      const existing = await auth.getUserByEmail(demoUserEmail);
      demoUserUid = existing.uid;
    } else {
      throw err;
    }
  }

  const demoPinHash = await bcrypt.hash(demoUserPin, saltRounds);

  batch.set(db.collection("users").doc(demoUserUid), {
    uid: demoUserUid,
    name: "Demo User",
    email: demoUserEmail,
    phone: "9876543210",
    accountNumber: demoAccountNumber,
    role: "user",
    status: "active",
    createdAt: now,
  });

  batch.set(db.collection("accounts").doc(demoUserUid), {
    userId: demoUserUid,
    accountNumber: demoAccountNumber,
    balance: 25000,
    status: "active",
    dailyWithdrawalUsed: 0,
    dailyWithdrawalLimit: 20000,
    dailyWithdrawalDate: "",
    createdAt: now,
  });

  batch.set(db.collection("pinHashes").doc(demoUserUid), {
    pinHash: demoPinHash,
  });

  // ── Demo Admin ──────────────────────────────────
  const demoAdminEmail = "admin@atmsimulator.com";
  const demoAdminPassword = "Admin@1234";
  const demoAdminPin = "0000"; // Weak but acceptable for demo admin
  const adminAccountNumber = "9009009009";

  let demoAdminUid: string;
  try {
    const adminRecord = await auth.createUser({
      email: demoAdminEmail,
      password: demoAdminPassword,
      displayName: "Admin User",
      emailVerified: true,
    });
    demoAdminUid = adminRecord.uid;
  } catch (err: unknown) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code: string }).code === "auth/email-already-exists"
    ) {
      const existing = await auth.getUserByEmail(demoAdminEmail);
      demoAdminUid = existing.uid;
    } else {
      throw err;
    }
  }

  const adminPinHash = await bcrypt.hash(demoAdminPin, saltRounds);

  batch.set(db.collection("users").doc(demoAdminUid), {
    uid: demoAdminUid,
    name: "Admin User",
    email: demoAdminEmail,
    phone: "9000000000",
    accountNumber: adminAccountNumber,
    role: "admin",
    status: "active",
    createdAt: now,
  });

  batch.set(db.collection("accounts").doc(demoAdminUid), {
    userId: demoAdminUid,
    accountNumber: adminAccountNumber,
    balance: 100000,
    status: "active",
    dailyWithdrawalUsed: 0,
    dailyWithdrawalLimit: 20000,
    dailyWithdrawalDate: "",
    createdAt: now,
  });

  batch.set(db.collection("pinHashes").doc(demoAdminUid), {
    pinHash: adminPinHash,
  });

  // ── ATM Config ──────────────────────────────────
  batch.set(
    db.collection("atm").doc("config"),
    {
      dailyWithdrawalLimit: 20000,
      currency: "INR",
      maxDepositAmount: 100000,
      minWithdrawalAmount: 100,
      minDepositAmount: 100,
      maxTransferAmount: 50000,
    },
    { merge: true }
  );

  // ── ATM Cash Inventory ──────────────────────────
  // Total: 200×500 + 300×200 + 500×100 = 100000+60000+50000 = 210000 + 10000 demo credit = ~220000
  batch.set(
    db.collection("atm").doc("cashInventory"),
    {
      notes500: 200,
      notes200: 300,
      notes100: 500,
      totalCash: 220000,
      lastUpdated: now,
    },
    { merge: true }
  );

  await batch.commit();

  functions.logger.info("Demo data seeded successfully.");

  return {
    success: true,
    message: "Demo data seeded successfully!",
    demoUser: {
      email: demoUserEmail,
      password: demoUserPassword,
      pin: demoUserPin,
      accountNumber: demoAccountNumber,
      initialBalance: "₹25,000",
    },
    demoAdmin: {
      email: demoAdminEmail,
      password: demoAdminPassword,
      pin: demoAdminPin,
      accountNumber: adminAccountNumber,
    },
  };
});
