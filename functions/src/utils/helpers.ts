import * as admin from "firebase-admin";
import { Denominations } from "../types";

const db = admin.firestore();

// ──────────────────────────────────────────────
// Generate a unique 10-digit account number
// Retries up to 5 times if collision occurs
// ──────────────────────────────────────────────
export async function generateAccountNumber(): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const num = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    // Check uniqueness
    const existing = await db
      .collection("accounts")
      .where("accountNumber", "==", num)
      .limit(1)
      .get();
    if (existing.empty) return num;
  }
  throw new Error("Failed to generate unique account number after 5 attempts");
}

// ──────────────────────────────────────────────
// Get today's date as 'YYYY-MM-DD' in IST timezone
// ──────────────────────────────────────────────
export function getTodayDateString(): string {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  return istDate.toISOString().split("T")[0];
}

// ──────────────────────────────────────────────
// Calculate denomination breakdown for a given amount
// Uses greedy algorithm: 500s first, then 200s, then 100s
// Returns null if exact amount cannot be dispensed
// ──────────────────────────────────────────────
export function calculateDenominations(
  amount: number,
  inventory: { notes500: number; notes200: number; notes100: number }
): Denominations | null {
  if (amount <= 0 || amount % 100 !== 0) return null;

  let remaining = amount;
  let used500 = 0;
  let used200 = 0;
  let used100 = 0;

  // Use 500-rupee notes
  const max500 = Math.min(Math.floor(remaining / 500), inventory.notes500);
  used500 = max500;
  remaining -= used500 * 500;

  // Use 200-rupee notes
  const max200 = Math.min(Math.floor(remaining / 200), inventory.notes200);
  used200 = max200;
  remaining -= used200 * 200;

  // Use 100-rupee notes
  const max100 = Math.min(Math.floor(remaining / 100), inventory.notes100);
  used100 = max100;
  remaining -= used100 * 100;

  if (remaining !== 0) return null; // Cannot dispense exact amount

  return { notes500: used500, notes200: used200, notes100: used100 };
}

// ──────────────────────────────────────────────
// Validate PIN format: 4–6 digits only
// ──────────────────────────────────────────────
export function validatePin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

// ──────────────────────────────────────────────
// Check for obviously weak PINs
// ──────────────────────────────────────────────
export function isWeakPin(pin: string): boolean {
  const weakPins = new Set([
    "0000",
    "1111",
    "2222",
    "3333",
    "4444",
    "5555",
    "6666",
    "7777",
    "8888",
    "9999",
    "1234",
    "4321",
    "1234",
    "123456",
    "654321",
    "000000",
    "111111",
    "222222",
    "333333",
    "444444",
    "555555",
    "666666",
    "777777",
    "888888",
    "999999",
  ]);
  return weakPins.has(pin);
}

// ──────────────────────────────────────────────
// Validate phone number (Indian 10-digit mobile)
// ──────────────────────────────────────────────
export function validatePhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}

// ──────────────────────────────────────────────
// Safe amount validator
// ──────────────────────────────────────────────
export function isPositiveAmount(amount: unknown): amount is number {
  return typeof amount === "number" && isFinite(amount) && amount > 0;
}
