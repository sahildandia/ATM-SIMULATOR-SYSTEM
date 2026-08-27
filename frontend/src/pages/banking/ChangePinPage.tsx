import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { PinInput } from '../../components/banking/PinInput';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { changePinFn } from '../../services/functions';
import { isWeakPin } from '../../utils/validators';

export const ChangePinPage: React.FC = () => {
  const navigate = useNavigate();

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const validate = (): string => {
    if (!currentPin || !/^\d{4,6}$/.test(currentPin))
      return 'Current PIN must be 4 to 6 digits.';
    if (!newPin || !/^\d{4,6}$/.test(newPin))
      return 'New PIN must be 4 to 6 digits.';
    if (currentPin === newPin)
      return 'New PIN must be different from your current PIN.';
    if (isWeakPin(newPin))
      return 'New PIN is too weak. Avoid obvious patterns like 1234 or 0000.';
    if (newPin !== confirmPin) return 'PINs do not match.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await changePinFn({ currentPin, newPin });
      setSuccess(true);
      toast.success('ATM PIN changed successfully!');
      // Reset fields
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="p-4 sm:p-6 max-w-lg mx-auto">
        <div className="card text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">PIN Changed!</h2>
          <p className="text-gray-500 text-sm mb-6">
            Your ATM PIN has been updated successfully.
            Please use your new PIN for future transactions.
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => setSuccess(false)} className="btn-secondary px-6">
              Change Again
            </button>
            <button onClick={() => navigate('/dashboard')} className="btn-primary px-6">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="page-title">Change ATM PIN</h1>
          <p className="page-subtitle">Keep your account secure</p>
        </div>
      </div>

      {/* Security notice */}
      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl mb-6 text-sm text-blue-800">
        <Shield className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-500" />
        <div>
          <p className="font-semibold mb-0.5">Security Notice</p>
          <p className="text-blue-700 text-xs leading-relaxed">
            Never share your PIN with anyone. Bank staff will never ask for your PIN.
            Choose a PIN that is not easily guessable.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-xl mb-4 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5">
        <PinInput
          label="Current PIN"
          value={currentPin}
          onChange={(v) => { setCurrentPin(v); setError(''); }}
          maxLength={6}
          disabled={isLoading}
          placeholder="Enter your current PIN"
        />

        <div className="border-t border-gray-100 pt-5">
          <PinInput
            label="New PIN"
            value={newPin}
            onChange={(v) => { setNewPin(v); setError(''); }}
            maxLength={6}
            disabled={isLoading}
            placeholder="Choose a new PIN"
          />
        </div>

        <PinInput
          label="Confirm New PIN"
          value={confirmPin}
          onChange={(v) => { setConfirmPin(v); setError(''); }}
          maxLength={6}
          disabled={isLoading}
          placeholder="Repeat your new PIN"
        />

        {/* PIN strength hints */}
        <div className="text-xs text-gray-400 space-y-1 border-t pt-4">
          <p className="font-medium text-gray-500 mb-1.5">PIN Requirements:</p>
          <p className={`flex items-center gap-1 ${newPin.length >= 4 ? 'text-green-600' : ''}`}>
            {newPin.length >= 4 ? '✓' : '○'} 4 to 6 digits
          </p>
          <p className={`flex items-center gap-1 ${newPin && currentPin && newPin !== currentPin ? 'text-green-600' : ''}`}>
            {newPin && currentPin && newPin !== currentPin ? '✓' : '○'} Different from current PIN
          </p>
          <p className={`flex items-center gap-1 ${newPin && !isWeakPin(newPin) ? 'text-green-600' : ''}`}>
            {newPin && !isWeakPin(newPin) ? '✓' : '○'} Not a weak pattern
          </p>
          <p className={`flex items-center gap-1 ${newPin && confirmPin && newPin === confirmPin ? 'text-green-600' : ''}`}>
            {newPin && confirmPin && newPin === confirmPin ? '✓' : '○'} PINs match
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading || !currentPin || !newPin || !confirmPin}
          className="btn-primary w-full py-3"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" />
              Updating PIN...
            </>
          ) : (
            'Change PIN'
          )}
        </button>
      </form>
    </div>
  );
};
