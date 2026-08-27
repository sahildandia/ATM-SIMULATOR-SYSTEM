import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthLayout } from '../../layouts/AuthLayout';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { PinInput } from '../../components/banking/PinInput';
import { registerWithEmail, getAuthErrorMessage } from '../../services/auth';
import { registerUserFn } from '../../services/functions';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters.').max(50, 'Name too long.'),
    email: z.string().email('Please enter a valid email address.'),
    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
    password: z.string().min(6, 'Password must be at least 6 characters.'),
    pin: z
      .string()
      .regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits.'),
    confirmPin: z.string().min(1, 'Please confirm your PIN.'),
  })
  .refine((data) => data.pin === data.confirmPin, {
    message: 'PINs do not match.',
    path: ['confirmPin'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [confirmPinError, setConfirmPinError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [successAccount, setSuccessAccount] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  // Keep form values in sync with PIN state
  const handlePinChange = (val: string) => {
    setPin(val);
    setValue('pin', val);
    setPinError('');
  };

  const handleConfirmPinChange = (val: string) => {
    setConfirmPin(val);
    setValue('confirmPin', val);
    setConfirmPinError('');
  };

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setAuthError('');

    try {
      // 1. Create Firebase Auth user
      await registerWithEmail(data.email, data.password, data.name);

      // 2. Create Firestore documents via Cloud Function
      const result = await registerUserFn({
        name: data.name,
        phone: data.phone,
        pin: data.pin,
      });

      setSuccessAccount(result.accountNumber);
      toast.success(`Account created! Account Number: ${result.accountNumber}`);

      // Redirect after a short delay to let the user see the success
      setTimeout(() => navigate('/dashboard'), 2500);
    } catch (err: unknown) {
      if (err instanceof Error) {
        // Could be auth error or function error
        setAuthError(err.message || getAuthErrorMessage(err));
      } else {
        setAuthError(getAuthErrorMessage(err));
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (successAccount) {
    return (
      <AuthLayout>
        <div className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Account Created!
          </h2>
          <p className="text-gray-500 mb-4">Your account number is:</p>
          <div className="bg-indigo-50 rounded-xl p-4 mb-6">
            <p className="text-2xl font-mono font-bold text-indigo-700">
              {successAccount}
            </p>
          </div>
          <p className="text-sm text-gray-400">
            Redirecting to dashboard...
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="w-full">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Create Account</h2>
        <p className="text-gray-500 text-sm mb-6">
          Open your ATM Simulator account in seconds.
        </p>

        {authError && (
          <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg mb-5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {/* Full Name */}
          <div>
            <label htmlFor="name" className="label">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              className={`input-field ${errors.name ? 'border-red-400' : ''}`}
              {...register('name')}
            />
            {errors.name && (
              <p className="error-text">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={`input-field ${errors.email ? 'border-red-400' : ''}`}
              {...register('email')}
            />
            {errors.email && (
              <p className="error-text">{errors.email.message}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="label">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="9876543210"
              maxLength={10}
              className={`input-field ${errors.phone ? 'border-red-400' : ''}`}
              {...register('phone')}
            />
            {errors.phone && (
              <p className="error-text">{errors.phone.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                className={`input-field pr-10 ${errors.password ? 'border-red-400' : ''}`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="error-text">{errors.password.message}</p>
            )}
          </div>

          {/* ATM PIN */}
          <PinInput
            label="ATM PIN (4–6 digits)"
            value={pin}
            onChange={handlePinChange}
            maxLength={6}
            error={errors.pin?.message || pinError}
            placeholder="Enter 4–6 digit PIN"
          />

          {/* Confirm PIN */}
          <PinInput
            label="Confirm ATM PIN"
            value={confirmPin}
            onChange={handleConfirmPinChange}
            maxLength={6}
            error={errors.confirmPin?.message || confirmPinError}
            placeholder="Repeat your PIN"
          />

          {/* Hidden inputs for react-hook-form */}
          <input type="hidden" {...register('pin')} value={pin} />
          <input type="hidden" {...register('confirmPin')} value={confirmPin} />

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full py-3 text-base mt-2"
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" />
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};
