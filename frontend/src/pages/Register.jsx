import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { User as UserIcon, Building, Mail, Lock, Phone, UserPlus, ArrowRight, ShieldCheck } from 'lucide-react';

const Register = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'Candidate';

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(initialRole);
  const [loadingForm, setLoadingForm] = useState(false);

  const { register, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === 'Recruiter') {
        navigate('/recruiter');
      } else if (user.role === 'Admin') {
        navigate('/admin');
      } else {
        navigate('/jobs');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!firstName || !lastName || !email || !password || !phone) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoadingForm(true);
    const res = await register({
      firstName,
      lastName,
      email,
      password,
      phone,
      role
    });
    setLoadingForm(false);

    if (res.success) {
      toast.success('Registration successful!');
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div class="min-h-[90vh] flex items-center justify-center px-4 py-12 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <div class="glow-orb glow-animate bg-purple-500 w-[350px] h-[350px] top-[10%] right-[15%]" />

      <div class="max-w-xl w-full glass-card border border-slate-800/80 p-8 rounded-3xl relative z-10 shadow-2xl">
        <div class="text-center mb-8">
          <div class="inline-flex p-3 bg-purple-550/20 text-purple-400 rounded-2xl mb-4 border border-purple-500/20">
            <UserPlus class="h-6 w-6" />
          </div>
          <h2 class="text-3xl font-extrabold text-white">Create Account</h2>
          <p class="text-slate-400 text-sm mt-2">Join SkillSync and jumpstart recruitment or applications</p>
        </div>

        {/* Role Selector Tabs */}
        <div class="grid grid-cols-3 gap-2 sm:gap-4 mb-6">
          <button
            type="button"
            onClick={() => setRole('Candidate')}
            class={`flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-2 py-2.5 sm:py-3.5 px-2 rounded-xl border font-semibold text-xs sm:text-sm transition-all duration-200 ${
              role === 'Candidate'
                ? 'bg-brand-500/20 border-brand-500 text-brand-300 shadow-lg'
                : 'bg-slate-850/40 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserIcon class="h-4 w-4" />
            <span>Candidate</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('Recruiter')}
            class={`flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-2 py-2.5 sm:py-3.5 px-2 rounded-xl border font-semibold text-xs sm:text-sm transition-all duration-200 ${
              role === 'Recruiter'
                ? 'bg-purple-500/20 border-purple-500 text-purple-300 shadow-lg'
                : 'bg-slate-850/40 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building class="h-4 w-4" />
            <span>Recruiter</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('Admin')}
            class={`flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-2 py-2.5 sm:py-3.5 px-2 rounded-xl border font-semibold text-xs sm:text-sm transition-all duration-200 ${
              role === 'Admin'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-lg'
                : 'bg-slate-850/40 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck class="h-4 w-4" />
            <span>Admin</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">First Name</label>
              <input
                type="text"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                required
              />
            </div>
            <div>
              <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Last Name</label>
              <input
                type="text"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
            <div class="relative flex items-center">
              <Mail class="absolute left-3.5 text-slate-500 h-5 w-5" />
              <input
                type="email"
                placeholder="john.doe@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                required
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Phone Number</label>
              <div class="relative flex items-center">
                <Phone class="absolute left-3.5 text-slate-500 h-5 w-5" />
                <input
                  type="tel"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Password</label>
              <div class="relative flex items-center">
                <Lock class="absolute left-3.5 text-slate-500 h-5 w-5" />
                <input
                  type="password"
                  placeholder="Min 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingForm}
            class="w-full gradient-btn text-white text-sm font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-2 disabled:opacity-55 mt-2"
          >
            <span>{loadingForm ? 'Creating account...' : `Sign Up as ${role}`}</span>
            {!loadingForm && <ArrowRight class="h-4 w-4" />}
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-slate-400">
          <span>Already have an account? </span>
          <Link to="/login" class="text-brand-400 hover:text-brand-300 font-semibold underline">
            Log In here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
