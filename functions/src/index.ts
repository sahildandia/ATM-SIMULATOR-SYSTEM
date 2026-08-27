import * as admin from "firebase-admin";
admin.initializeApp();

export { registerUser } from "./auth/registerUser";
export { withdrawMoney } from "./banking/withdraw";
export { depositMoney } from "./banking/deposit";
export { transferMoney } from "./banking/transfer";
export { changePin } from "./pin/changePin";
export { verifyPin } from "./pin/verifyPin";
export {
  adminDisableAccount,
  adminEnableAccount,
  getAdminStats,
} from "./admin/adminActions";
export { seedDemoData } from "./seed/seedDemoData";
