import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Briefcase, Menu, X, User as UserIcon, LogOut, ChevronDown } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
    setDropdownOpen(false);
  };

  return (
    <nav class="glass-nav sticky top-0 z-50 w-full px-4 py-3 md:px-8">
      <div class="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" class="flex items-center space-x-2 text-xl font-bold tracking-tight text-white group">
          <div class="p-2 bg-brand-600 rounded-lg group-hover:bg-brand-500 transition-colors duration-200">
            <Briefcase class="h-5 w-5 text-white" />
          </div>
          <span>Skill<span class="text-brand-400">Sync</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <div class="hidden md:flex items-center space-x-6">
          <Link to="/" class="text-slate-300 hover:text-white transition-colors duration-200 text-sm font-medium">Home</Link>
          <Link to="/jobs" class="text-slate-300 hover:text-white transition-colors duration-200 text-sm font-medium">Find Jobs</Link>

          {user && user.role === 'Candidate' && (
            <Link to="/applications" class="text-slate-300 hover:text-white transition-colors duration-200 text-sm font-medium">My Applications</Link>
          )}

          {user && user.role === 'Recruiter' && (
            <>
              <Link to="/recruiter" class="text-slate-300 hover:text-white transition-colors duration-200 text-sm font-medium">Recruiter Dashboard</Link>
              <Link to="/jobs?myjobs=true" class="text-slate-300 hover:text-white transition-colors duration-200 text-sm font-medium">Manage Jobs</Link>
            </>
          )}

          {user && user.role === 'Admin' && (
            <Link to="/admin" class="text-slate-300 hover:text-white transition-colors duration-200 text-sm font-medium">Admin Dashboard</Link>
          )}
        </div>

        {/* User Account Controls */}
        <div class="hidden md:flex items-center space-x-4">
          {user ? (
            <div class="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                class="flex items-center space-x-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 py-1.5 px-3 rounded-full transition-all duration-200 focus:outline-none"
              >
                {user.profileImage ? (
                  <img
                    src={`http://localhost:5005${user.profileImage}`}
                    alt="avatar"
                    class="h-6 w-6 rounded-full object-cover border border-brand-500/50"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
                    }}
                  />
                ) : (
                  <div class="h-6 w-6 rounded-full bg-brand-600/30 flex items-center justify-center">
                    <UserIcon class="h-3 w-3 text-brand-400" />
                  </div>
                )}
                <span class="text-sm font-medium text-slate-200">{user.firstName}</span>
                <ChevronDown class="h-4 w-4 text-slate-400" />
              </button>

              {/* Profile Dropdown Menu */}
              {dropdownOpen && (
                <div class="absolute right-0 mt-2 w-48 rounded-xl shadow-xl glass-card py-2 border border-slate-700/50 z-50">
                  <div class="px-4 py-2 border-b border-slate-800/80">
                    <p class="text-xs text-slate-400">Signed in as</p>
                    <p class="text-sm font-semibold text-slate-200 truncate">{user.email}</p>
                    <span class="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded bg-brand-500/20 text-brand-300">
                      {user.role}
                    </span>
                  </div>
                  
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    class="flex items-center space-x-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors"
                  >
                    <UserIcon class="h-4 w-4" />
                    <span>My Profile</span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    class="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-400 hover:bg-slate-850 hover:bg-red-500/10 transition-colors text-left"
                  >
                    <LogOut class="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div class="flex items-center space-x-3">
              <Link to="/login" class="text-slate-300 hover:text-white transition-colors duration-200 text-sm font-medium px-4 py-2">
                Log In
              </Link>
              <Link to="/register" class="gradient-btn text-white text-sm font-medium px-4 py-2 rounded-lg">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div class="md:hidden flex items-center">
          <button
            onClick={() => setIsOpen(!isOpen)}
            class="text-slate-400 hover:text-white focus:outline-none"
          >
            {isOpen ? <X class="h-6 w-6" /> : <Menu class="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div class="md:hidden mt-3 px-2 pt-2 pb-4 space-y-3 border-t border-slate-800/60 transition-all duration-300">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            class="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-base font-medium"
          >
            Home
          </Link>
          <Link
            to="/jobs"
            onClick={() => setIsOpen(false)}
            class="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-base font-medium"
          >
            Find Jobs
          </Link>

          {user ? (
            <>
              {user.role === 'Candidate' && (
                <Link
                  to="/applications"
                  onClick={() => setIsOpen(false)}
                  class="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-base font-medium"
                >
                  My Applications
                </Link>
              )}

              {user.role === 'Recruiter' && (
                <>
                  <Link
                    to="/recruiter"
                    onClick={() => setIsOpen(false)}
                    class="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-base font-medium"
                  >
                    Recruiter Dashboard
                  </Link>
                  <Link
                    to="/jobs?myjobs=true"
                    onClick={() => setIsOpen(false)}
                    class="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-base font-medium"
                  >
                    Manage Jobs
                  </Link>
                </>
              )}

              {user.role === 'Admin' && (
                <Link
                  to="/admin"
                  onClick={() => setIsOpen(false)}
                  class="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-base font-medium"
                >
                  Admin Dashboard
                </Link>
              )}

              <div class="border-t border-slate-800 my-2 pt-2"></div>

              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                class="flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-base font-medium"
              >
                <UserIcon class="h-4 w-4" />
                <span>My Profile</span>
              </Link>
              <button
                onClick={handleLogout}
                class="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 text-base font-medium text-left"
              >
                <LogOut class="h-4 w-4" />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <div class="flex flex-col space-y-2 pt-2 border-t border-slate-800">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                class="block text-center px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 text-base font-medium"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                class="block text-center gradient-btn text-white px-4 py-2 rounded-lg text-base font-medium"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
