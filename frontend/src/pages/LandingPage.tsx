import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Landmark,
  ShieldCheck,
  Zap,
  ArrowRightLeft,
  FileText,
  Cpu,
  Users,
  ArrowRight,
  Github,
} from 'lucide-react';

const features = [
  {
    icon: ShieldCheck,
    title: 'Secure Authentication',
    description: 'Firebase Auth with email/password and ATM PIN protection.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Zap,
    title: 'Real-time Balance',
    description: 'Live balance updates powered by Firestore subscriptions.',
    color: 'bg-yellow-50 text-yellow-600',
  },
  {
    icon: ArrowRightLeft,
    title: 'Instant Transfers',
    description: 'Atomic money transfers between accounts with full audit trail.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: FileText,
    title: 'Transaction History',
    description: 'Complete statement with search, filter, and export options.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: Cpu,
    title: 'ATM Cash Simulation',
    description: 'Denomination-based dispensing with real inventory tracking.',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    icon: Users,
    title: 'Admin Dashboard',
    description: 'Full admin panel with user management and analytics.',
    color: 'bg-red-50 text-red-600',
  },
];

const techStack = [
  'React 18', 'TypeScript', 'Firebase', 'Firestore',
  'Cloud Functions', 'Tailwind CSS', 'Vite',
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Landmark className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900">ATM Simulator System</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/login')}
                className="text-sm font-semibold text-gray-700 hover:text-indigo-600 transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/register')}
                className="btn-primary text-sm px-4 py-2"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-b from-indigo-50 via-white to-white">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            Secure · Firebase-powered · Real-time
          </div>

          {/* Heading */}
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Modern{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              ATM Banking
            </span>
            <br />
            Simplified
          </h1>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Experience a complete ATM simulation with real Firebase backend,
            secure transactions, and professional banking UI — built for
            college projects and portfolio demonstrations.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="btn-primary text-base px-8 py-3 w-full sm:w-auto"
            >
              Create Demo Account
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="btn-secondary text-base px-8 py-3 w-full sm:w-auto"
            >
              <Landmark className="w-5 h-5" />
              Login to Account
            </button>
          </div>

          {/* Demo credentials hint */}
          <div className="mt-6 p-4 bg-amber-50 border border-amber-100 rounded-xl text-sm text-amber-800 max-w-md mx-auto">
            <p className="font-semibold mb-1">🧪 Demo Credentials (after seeding)</p>
            <p>Email: <code className="font-mono">demo@atmsimulator.com</code></p>
            <p>Password: <code className="font-mono">Demo@1234</code> · PIN: <code className="font-mono">1234</code></p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Everything you need
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              A production-quality ATM simulation with real-world banking features,
              secure backend, and professional design.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description, color }) => (
              <div
                key={title}
                className="card hover:shadow-md transition-shadow group"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">
            Built with
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-700 shadow-sm"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-100">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Landmark className="w-4 h-4 text-indigo-600" />
            <span className="font-semibold text-sm">ATM Simulator System</span>
            <span className="text-gray-300">·</span>
            <span className="text-xs text-gray-400">Academic Project</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-gray-600 transition-colors"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
