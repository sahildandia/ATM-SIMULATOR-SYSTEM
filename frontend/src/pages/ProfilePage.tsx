import React, { useState } from 'react';
import { User, Mail, Phone, CreditCard, Calendar, Shield, Edit2, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthContext } from '../context/AuthContext';
import { useAccount } from '../hooks/useAccount';
import { updateUserProfile } from '../firebase/firestore';
import { formatCurrency } from '../utils/currency';
import { formatDate } from '../utils/date';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingSpinner, SectionLoader } from '../components/ui/LoadingSpinner';

export const ProfilePage: React.FC = () => {
  const { userProfile, refreshProfile } = useAuthContext();
  const { account, loading: accountLoading } = useAccount();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const startEditing = () => {
    setName(userProfile?.name || '');
    setPhone(userProfile?.phone || '');
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setName('');
    setPhone('');
  };

  const handleSave = async () => {
    if (!userProfile?.uid) return;

    // Validate
    if (name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsSaving(true);
    try {
      await updateUserProfile(userProfile.uid, {
        name: name.trim(),
        phone,
      });
      await refreshProfile();
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (accountLoading && !userProfile) return <SectionLoader message="Loading profile..." />;

  const initials = userProfile?.name
    ? userProfile.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">View and manage your account information</p>
      </div>

      {/* Avatar + Name */}
      <div className="card mb-4 flex items-center gap-5">
        <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field text-xl font-bold mb-1"
              placeholder="Full Name"
              maxLength={50}
            />
          ) : (
            <h2 className="text-xl font-bold text-gray-900 truncate">{userProfile?.name}</h2>
          )}
          <p className="text-gray-500 text-sm truncate">{userProfile?.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              userProfile?.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'
            }`}>
              {userProfile?.role === 'admin' ? '🛡️ Admin' : '👤 User'}
            </span>
            {userProfile && <StatusBadge status={userProfile.status} />}
          </div>
        </div>

        {!editing ? (
          <button onClick={startEditing} className="btn-secondary px-3 py-2 flex-shrink-0">
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        ) : (
          <div className="flex gap-2 flex-shrink-0">
            <button onClick={cancelEditing} className="btn-secondary px-2 py-2" disabled={isSaving}>
              <X className="w-4 h-4" />
            </button>
            <button onClick={handleSave} className="btn-primary px-3 py-2" disabled={isSaving}>
              {isSaving ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
              Save
            </button>
          </div>
        )}
      </div>

      {/* Personal Info */}
      <div className="card mb-4">
        <h3 className="section-title">Personal Information</h3>
        <div className="space-y-4">
          <ProfileField icon={Mail} label="Email Address" value={userProfile?.email || ''} />
          <ProfileField
            icon={Phone}
            label="Phone Number"
            value={
              editing ? (
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="input-field text-sm"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                />
              ) : (
                userProfile?.phone || '—'
              )
            }
          />
          <ProfileField
            icon={Calendar}
            label="Member Since"
            value={userProfile?.createdAt ? formatDate(userProfile.createdAt) : '—'}
          />
        </div>
      </div>

      {/* Account Info */}
      <div className="card mb-4">
        <h3 className="section-title">Account Information</h3>
        <div className="space-y-4">
          <ProfileField
            icon={CreditCard}
            label="Account Number"
            value={<span className="font-mono tracking-widest">{userProfile?.accountNumber}</span>}
          />
          <ProfileField
            icon={User}
            label="Current Balance"
            value={
              accountLoading
                ? 'Loading...'
                : formatCurrency(account?.balance ?? 0)
            }
          />
          <ProfileField
            icon={Shield}
            label="Account Status"
            value={<StatusBadge status={account?.status ?? 'active'} />}
          />
        </div>
      </div>

      {/* Security */}
      <div className="card">
        <h3 className="section-title">Security</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">ATM PIN</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Last changed: Update regularly for security
            </p>
          </div>
          <a
            href="/change-pin"
            className="btn-secondary text-sm px-4 py-2"
          >
            Change PIN
          </a>
        </div>
      </div>
    </div>
  );
};

const ProfileField: React.FC<{
  icon: any;
  label: string;
  value: React.ReactNode;
}> = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
      <Icon className="w-4 h-4 text-gray-400" size={16} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-gray-400 font-medium mb-0.5">{label}</p>
      <div className="text-sm font-semibold text-gray-900">{value}</div>
    </div>
  </div>
);
