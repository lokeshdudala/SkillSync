import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Search, Briefcase, Users, Building, ShieldCheck, ArrowRight } from 'lucide-react';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/jobs');
    }
  };

  return (
    <div class="relative overflow-hidden min-h-screen flex flex-col items-center justify-center">
      {/* Glowing background shapes */}
      <div class="glow-orb glow-animate bg-brand-500 w-[500px] h-[500px] top-[-10%] left-[-10%]" />
      <div class="glow-orb glow-animate bg-purple-500 w-[400px] h-[400px] bottom-[10%] right-[-5%] animation-delay-2000" />

      {/* Hero Section */}
      <div class="max-w-6xl mx-auto px-4 pt-16 pb-24 text-center relative z-10 w-full">
        <div class="inline-flex items-center space-x-2 bg-brand-500/10 border border-brand-500/30 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide text-brand-300 mb-8 uppercase">
          <Briefcase class="h-3.5 w-3.5" />
          <span>Connecting Talent and Opportunities</span>
        </div>

        <h1 class="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight max-w-4xl mx-auto">
          Find Your Next <span class="gradient-text">Dream Job</span> Or Recruit <span class="gradient-text">Top Talents</span>
        </h1>
        
        <p class="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          SkillSync is a lightweight, role-based job portal designed for students, recruiters, and administrators. No clutter, just recruitment.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} class="max-w-2xl mx-auto mb-16 px-2">
          <div class="flex flex-col sm:flex-row items-stretch glass-card rounded-2xl p-2 border border-slate-700/60 shadow-2xl">
            <div class="flex items-center flex-1 px-3 py-2">
              <Search class="text-slate-400 h-5 w-5 mr-3 shrink-0" />
              <input
                type="text"
                placeholder="Search jobs by title, skills, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                class="bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none w-full"
              />
            </div>
            <button
              type="submit"
              class="gradient-btn text-white text-sm font-semibold py-3 px-6 rounded-xl flex items-center justify-center space-x-2 shrink-0 mt-2 sm:mt-0"
            >
              <span>Search Jobs</span>
              <ArrowRight class="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Counters */}
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-20">
          {[
            { value: '1,200+', label: 'Active Jobs', icon: Briefcase, color: 'text-brand-400' },
            { value: '450+', label: 'Recruiters', icon: Users, color: 'text-purple-400' },
            { value: '3,800+', label: 'Candidates', icon: Users, color: 'text-indigo-400' },
            { value: '150+', label: 'Partner Companies', icon: Building, color: 'text-emerald-400' }
          ].map((stat, i) => (
            <div key={i} class="glass-card p-6 rounded-2xl border border-slate-800/80 text-center flex flex-col items-center">
              <div class={`p-3 bg-slate-850 rounded-xl mb-3 ${stat.color}`}>
                <stat.icon class="h-6 w-6" />
              </div>
              <span class="text-2xl md:text-3xl font-bold text-white block mb-1">{stat.value}</span>
              <span class="text-slate-400 text-xs md:text-sm font-medium">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Roles Details */}
        <h2 class="text-2xl md:text-4xl font-bold text-white text-center mb-12">One Platform. Three Powerful Roles.</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-left max-w-5xl mx-auto">
          {/* Candidates */}
          <div class="glass-card p-8 rounded-2xl border border-slate-800/80 hover:border-brand-500/40 transition-all duration-300 flex flex-col">
            <div class="p-3 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-xl w-fit mb-6">
              <Users class="h-6 w-6" />
            </div>
            <h3 class="text-white text-xl font-bold mb-3">For Candidates</h3>
            <p class="text-slate-400 text-sm leading-relaxed mb-6 flex-grow">
              Build your professional resume, list your custom skills, apply to verified jobs with one-click, and track your application status.
            </p>
            {!user && (
              <Link to="/register?role=Candidate" class="text-brand-400 hover:text-brand-300 font-semibold text-sm inline-flex items-center space-x-1">
                <span>Start as Candidate</span>
                <ArrowRight class="h-4 w-4" />
              </Link>
            )}
          </div>

          {/* Recruiters */}
          <div class="glass-card p-8 rounded-2xl border border-slate-800/80 hover:border-purple-500/40 transition-all duration-300 flex flex-col">
            <div class="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl w-fit mb-6">
              <Building class="h-6 w-6" />
            </div>
            <h3 class="text-white text-xl font-bold mb-3">For Recruiters</h3>
            <p class="text-slate-400 text-sm leading-relaxed mb-6 flex-grow">
              Register companies, create clean job listings, manage applications, and review applicant profiles (accept/reject) inside a dedicated dashboard.
            </p>
            {!user && (
              <Link to="/register?role=Recruiter" class="text-purple-400 hover:text-purple-300 font-semibold text-sm inline-flex items-center space-x-1">
                <span>Start as Recruiter</span>
                <ArrowRight class="h-4 w-4" />
              </Link>
            )}
          </div>

          {/* Admin */}
          <div class="glass-card p-8 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all duration-300 flex flex-col">
            <div class="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl w-fit mb-6">
              <ShieldCheck class="h-6 w-6" />
            </div>
            <h3 class="text-white text-xl font-bold mb-3">For Administrators</h3>
            <p class="text-slate-400 text-sm leading-relaxed mb-6 flex-grow">
              Securely monitor job postings, analyze registered recruiters and candidates, remove fake accounts, and protect the integrity of the recruitment platform.
            </p>
            {!user && (
              <div class="flex flex-col space-y-2 mt-auto">
                <Link to="/register?role=Admin" class="text-indigo-400 hover:text-indigo-300 font-semibold text-sm inline-flex items-center space-x-1">
                  <span>Start as Administrator</span>
                  <ArrowRight class="h-4 w-4" />
                </Link>
                <Link to="/login" class="text-slate-450 hover:text-slate-350 text-xs inline-flex items-center space-x-1">
                  <span>Access Admin Panel (Login)</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
