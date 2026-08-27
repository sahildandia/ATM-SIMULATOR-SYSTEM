import React, { useEffect } from 'react';
import { X, Printer, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import { formatDate, formatTime, formatTxId } from '../../utils/date';
import { Timestamp } from 'firebase/firestore';

interface ReceiptData {
  transactionId: string;
  type: string;
  amount: number;
  newBalance: number;
  accountNumber: string;
  createdAt?: Timestamp;
  denominations?: {
    notes500: number;
    notes200: number;
    notes100: number;
  };
  recipientAccount?: string;
  description?: string;
}

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: ReceiptData | null;
}

const typeLabels: Record<string, string> = {
  deposit: 'Cash Deposit',
  withdrawal: 'ATM Withdrawal',
  transfer_sent: 'Money Transfer',
  transfer_received: 'Transfer Received',
  pin_change: 'PIN Change',
};

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  receipt,
}) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen || !receipt) return null;

  const now = new Date();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Receipt */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          id="receipt-print-area"
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-slide-up"
        >
          {/* Success Header */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-t-2xl p-6 text-white text-center">
            <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-90" />
            <h2 className="text-xl font-bold">Transaction Successful!</h2>
            <p className="text-green-100 text-sm mt-1">
              {typeLabels[receipt.type] || receipt.type}
            </p>
          </div>

          {/* Receipt Body */}
          <div className="p-6">
            {/* Amount */}
            <div className="text-center mb-6">
              <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                Amount
              </p>
              <p className="text-4xl font-bold text-gray-900">
                {formatCurrency(receipt.amount)}
              </p>
            </div>

            {/* Details */}
            <div className="space-y-3 text-sm border-t border-dashed border-gray-200 pt-4">
              <ReceiptRow
                label="Transaction ID"
                value={formatTxId(receipt.transactionId)}
              />
              <ReceiptRow
                label="Date"
                value={
                  receipt.createdAt
                    ? formatDate(receipt.createdAt)
                    : now.toLocaleDateString('en-IN')
                }
              />
              <ReceiptRow
                label="Time"
                value={
                  receipt.createdAt
                    ? formatTime(receipt.createdAt)
                    : now.toLocaleTimeString('en-IN')
                }
              />
              <ReceiptRow
                label="Account"
                value={`****${receipt.accountNumber.slice(-4)}`}
              />
              {receipt.recipientAccount && (
                <ReceiptRow
                  label="To Account"
                  value={`****${receipt.recipientAccount.slice(-4)}`}
                />
              )}
              {receipt.description && (
                <ReceiptRow label="Description" value={receipt.description} />
              )}
              <ReceiptRow
                label="Balance After"
                value={formatCurrency(receipt.newBalance)}
              />

              {/* Denominations for withdrawals */}
              {receipt.denominations &&
                (receipt.denominations.notes500 > 0 ||
                  receipt.denominations.notes200 > 0 ||
                  receipt.denominations.notes100 > 0) && (
                  <div className="border-t border-dashed border-gray-200 pt-3 mt-3">
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-2">
                      Notes Dispensed
                    </p>
                    {receipt.denominations.notes500 > 0 && (
                      <ReceiptRow
                        label={"₹500 × " + receipt.denominations.notes500}
                        value={formatCurrency(
                          receipt.denominations.notes500 * 500
                        )}
                      />
                    )}
                    {receipt.denominations.notes200 > 0 && (
                      <ReceiptRow
                        label={'₹200 × ' + receipt.denominations.notes200}
                        value={formatCurrency(
                          receipt.denominations.notes200 * 200
                        )}
                      />
                    )}
                    {receipt.denominations.notes100 > 0 && (
                      <ReceiptRow
                        label={'₹100 × ' + receipt.denominations.notes100}
                        value={formatCurrency(
                          receipt.denominations.notes100 * 100
                        )}
                      />
                    )}
                  </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-dashed border-gray-200 mt-4 pt-4 text-center">
              <p className="text-xs text-gray-400">
                🏧 ATM Simulator System
              </p>
              <p className="text-xs text-gray-300 mt-0.5">
                Thank you for using our ATM
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 px-6 pb-6">
            <button onClick={handlePrint} className="btn-secondary flex-1">
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button onClick={onClose} className="btn-primary flex-1">
              <X className="w-4 h-4" />
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReceiptRow: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="flex justify-between gap-4">
    <span className="text-gray-500 text-xs">{label}</span>
    <span className="text-gray-900 font-medium text-xs text-right">{value}</span>
  </div>
);
