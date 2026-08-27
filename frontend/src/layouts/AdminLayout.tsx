import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ArrowRightLeft,
  Landmark,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
  Cpu,
} from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { logout } from '../services/auth';
import toast from 'react-hot-toast';

const adminNavItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/users', icon: Users, label: 'Users', end: false },
  { to: '/admin/transactions', icon: ArrowRightLeft, label: 'Transactions', end: false },
  { to: '/admin/atm', icon: Cpu, label: 'ATM Management', end: false },
];

export const AdminLayout: React.FC = () => {
  const { userProfile } = useAuthContext();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully.');
      navigate('/login');
    } catch {
      toast.error('Failed to log out.');
    }
  };

  const initials = userProfile?.name
    ? userProfile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'A';

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-red-50">
        <div className="w-9 h-9 bg-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-gray-900 text-sm leading-tight">
            Admin Panel
          </p>
          <p className="text-orange-500 text-xs">ATM Simulator</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {adminNavItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
               ${
                 isActive
                   ? 'bg-orange-50 text-orange-700'
                   : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
               }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`flex-shrink-0 ${isActive ? 'text-orange-600' : 'text-gray-400'}`}
                  size={18}
                />
                <span>{label}</span>
                {isActive && (
                  <ChevronRight className="w-3 h-3 ml-auto text-orange-400" />
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* Link back to user portal */}
        <div className="pt-2 mt-2 border-t border-gray-100">
          <NavLink
            to="/dashboard"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <Landmark size={18} />
            <span>User Dashboard</span>
          </NavLink>
        </div>
      </nav>

      {/* User info + Logout */}
      <div className="border-t border-gray-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-orange-700 font-bold text-xs">{initials}</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-semibold text-sm text-gray-900 truncate">
                {userProfile?.name || 'Admin'}
              </p>
              <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-semibold">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-gray-400 truncate">{userProfile?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 bg-white border-r border-orange-100 flex-shrink-0 flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed left-0 top-0 bottom-0 w-72 bg-white shadow-2xl z-10 flex flex-col">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-gray-400">
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="lg:hidden bg-white border-b border-orange-100 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600 p-1">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-orange-600" />
            <span className="font-bold text-sm text-gray-900">Admin Panel</span>
          </div>
          <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
            <span className="text-orange-700 font-bold text-xs">{initials}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
