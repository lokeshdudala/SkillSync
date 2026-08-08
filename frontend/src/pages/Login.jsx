import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Lock, Mail, ArrowRight, Briefcase } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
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

    if (!email || !password) {
      toast.error('Please enter all fields');
      return;
    }

    setLoadingForm(true);
    const res = await login(email, password);
    setLoadingForm(false);

    if (res.success) {
      toast.success('Successfully logged in!');
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div class="min-h-[80vh] flex items-center justify-center px-4 py-12 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      {/* Glow Orbs */}
      <div class="glow-orb glow-animate bg-brand-500 w-[350px] h-[350px] top-[20%] left-[20%]" />
      
      <div class="max-w-md w-full glass-card border border-slate-800/80 p-8 rounded-3xl relative z-10 shadow-2xl">
        {/* Brand Header */}
        <div class="text-center mb-8">
          <div class="inline-flex p-3 bg-brand-650/20 text-brand-400 rounded-2xl mb-4 border border-brand-500/20">
            <Briefcase class="h-6 w-6" />
          </div>
          <h2 class="text-3xl font-extrabold text-white">Welcome Back</h2>
          <p class="text-slate-400 text-sm mt-2">Log in to check applications or post jobs</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} class="space-y-5">
          <div>
            <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
            <div class="relative flex items-center">
              <Mail class="absolute left-3.5 text-slate-500 h-5 w-5" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingForm}
            class="w-full gradient-btn text-white text-sm font-semibold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 disabled:opacity-55"
          >
            <span>{loadingForm ? 'Logging in...' : 'Sign In'}</span>
            {!loadingForm && <ArrowRight class="h-4 w-4" />}
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-slate-400">
          <span>New to SkillSync? </span>
          <Link to="/register" class="text-brand-400 hover:text-brand-300 font-semibold underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
