/** Valid Indian mobile: starts with 6-9, exactly 10 digits */
export const validatePhone = (phone: string): boolean =>
  /^[6-9]\d{9}$/.test(phone);

/** Valid PIN: 4–6 digits */
export const validatePin = (pin: string): boolean => /^\d{4,6}$/.test(pin);

/** Valid amount: positive number with up to 2 decimal places */
export const validateAmount = (value: string): boolean => {
  const num = parseFloat(value);
  return !isNaN(num) && num > 0 && /^\d+(\.\d{0,2})?$/.test(value);
};

/** Valid account number: exactly 10 digits */
export const validateAccountNumber = (acc: string): boolean =>
  /^\d{10}$/.test(acc);

/** Valid email */
export const validateEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** Weak PINs that should be rejected */
const WEAK_PINS = new Set([
  '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888',
  '9999', '1234', '4321', '123456', '654321', '000000', '111111', '222222',
  '333333', '444444', '555555', '666666', '777777', '888888', '999999',
]);

export const isWeakPin = (pin: string): boolean => WEAK_PINS.has(pin);
