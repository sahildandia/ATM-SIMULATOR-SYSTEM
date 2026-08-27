/**
 * Formats a number as Indian Rupees: ₹25,000.00
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a number with Indian comma style (no currency symbol): 25,000.00
 */
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Masks account number — shows only last 4 digits: ******1001
 */
export function maskAccountNumber(accountNumber: string): string {
  if (!accountNumber || accountNumber.length <= 4) return accountNumber;
  const last4 = accountNumber.slice(-4);
  const masked = '✻'.repeat(accountNumber.length - 4);
  return masked + last4;
}

/**
 * Formats account number with spaces for readability: 1001 0010 01
 */
export function formatAccountNumber(accountNumber: string): string {
  if (!accountNumber) return '';
  return accountNumber.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
}

/**
 * Returns label and color class for a transaction type
 */
export function getTransactionTypeInfo(
  type: string
): { label: string; colorClass: string; isCredit: boolean } {
  const map: Record<string, { label: string; colorClass: string; isCredit: boolean }> =
    {
      deposit: { label: 'Deposit', colorClass: 'text-green-600', isCredit: true },
      withdrawal: {
        label: 'Withdrawal',
        colorClass: 'text-red-600',
        isCredit: false,
      },
      transfer_sent: {
        label: 'Transfer Sent',
        colorClass: 'text-red-600',
        isCredit: false,
      },
      transfer_received: {
        label: 'Transfer Received',
        colorClass: 'text-green-600',
        isCredit: true,
      },
      pin_change: {
        label: 'PIN Changed',
        colorClass: 'text-gray-600',
        isCredit: false,
      },
    };
  return (
    map[type] || {
      label: 'Transaction',
      colorClass: 'text-gray-600',
      isCredit: false,
    }
  );
}
