import React from 'react';
import { Landmark } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 flex">
      {/* Left branding panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 text-white relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />

        <div className="relative text-center">
          {/* Logo */}
          <div className="flex items-center justify-center w-20 h-20 bg-white/10 rounded-2xl mx-auto mb-6 backdrop-blur-sm border border-white/20">
            <Landmark className="w-10 h-10 text-white" />
          </div>

          <h1 className="text-4xl font-bold mb-3">ATM Simulator</h1>
          <p className="text-indigo-200 text-lg mb-8">
            Modern banking, simplified.
          </p>

          {/* Feature list */}
          <div className="space-y-4 text-left max-w-xs mx-auto">
            {[
              '🔒 Secure Firebase Authentication',
              '💸 Real-time Balance Updates',
              '🏦 ATM Cash Simulation',
              '📊 Full Transaction History',
              '👨‍💼 Admin Dashboard',
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-indigo-100 text-sm">
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 lg:rounded-l-none">
        {/* Mobile header */}
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Landmark className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">ATM Simulator</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};
