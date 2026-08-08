import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

const Footer = () => {
  return (
    <footer class="bg-[#0b0f19] border-t border-slate-800/80 pt-12 pb-6 px-4 md:px-8 mt-auto z-10 relative">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div class="col-span-1 md:col-span-2">
          <div class="flex items-center space-x-2 text-xl font-bold text-white mb-4">
            <div class="p-1.5 bg-brand-600 rounded-md">
              <Briefcase class="h-4 w-4 text-white" />
            </div>
            <span>Skill<span class="text-brand-400">Sync</span></span>
          </div>
          <p class="text-slate-400 text-sm max-w-sm">
            SkillSync is a secure, lightweight, and modern MERN-based job portal connecting candidates, recruiters, and administrators in a single ecosystem.
          </p>
        </div>

        <div>
          <h4 class="text-white font-semibold text-sm tracking-wider uppercase mb-4">For Candidates</h4>
          <ul class="space-y-2 text-sm text-slate-400">
            <li><Link to="/jobs" class="hover:text-white transition-colors">Browse Jobs</Link></li>
            <li><Link to="/applications" class="hover:text-white transition-colors">Applied Jobs</Link></li>
            <li><Link to="/profile" class="hover:text-white transition-colors">Candidate Profile</Link></li>
          </ul>
        </div>

        <div>
          <h4 class="text-white font-semibold text-sm tracking-wider uppercase mb-4">For Recruiters</h4>
          <ul class="space-y-2 text-sm text-slate-400">
            <li><Link to="/recruiter" class="hover:text-white transition-colors">Register Company</Link></li>
            <li><Link to="/recruiter" class="hover:text-white transition-colors">Post a New Job</Link></li>
            <li><Link to="/profile" class="hover:text-white transition-colors">Recruiter Profile</Link></li>
          </ul>
        </div>
      </div>

      <div class="max-w-7xl mx-auto border-t border-slate-900/60 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} SkillSync. All rights reserved.</p>
        <div class="flex space-x-4 mt-4 md:mt-0">
          <a href="#" class="hover:text-slate-400">Privacy Policy</a>
          <a href="#" class="hover:text-slate-400">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
