import React, { useState, useRef } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PinInputProps {
  value: string;
  onChange: (val: string) => void;
  maxLength?: number;
  disabled?: boolean;
  label?: string;
  error?: string;
  placeholder?: string;
}

export const PinInput: React.FC<PinInputProps> = ({
  value,
  onChange,
  maxLength = 6,
  disabled = false,
  label,
  error,
  placeholder = 'Enter PIN',
}) => {
  const [showPin, setShowPin] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Only allow digits
    if (/^\d*$/.test(val) && val.length <= maxLength) {
      onChange(val);
    }
  };

  return (
    <div className="w-full">
      {label && <label className="label">{label}</label>}
      <div className="relative">
        <input
          ref={inputRef}
          type={showPin ? 'text' : 'password'}
          inputMode="numeric"
          pattern="\d*"
          autoComplete="off"
          value={value}
          onChange={handleChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`input-field pr-10 font-mono tracking-widest ${
            error ? 'border-red-400 focus:ring-red-500' : ''
          }`}
          aria-label={label || 'PIN input'}
          aria-describedby={error ? `pin-error` : undefined}
          aria-invalid={!!error}
        />
        <button
          type="button"
          onClick={() => setShowPin(!showPin)}
          disabled={disabled}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
        >
          {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {/* PIN dots preview */}
      {!showPin && value.length > 0 && (
        <div className="flex items-center gap-1.5 mt-2 px-1">
          {Array.from({ length: maxLength }).map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i < value.length ? 'bg-indigo-600' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      )}

      {error && (
        <p id="pin-error" className="error-text mt-1">
          {error}
        </p>
      )}
    </div>
  );
};
