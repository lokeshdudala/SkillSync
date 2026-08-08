import React, { useState, useEffect } from 'react';
import { api } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Shield, Users, Briefcase, Building, FileText, Trash2, Calendar, AlertCircle, RefreshCw } from 'lucide-react';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState('metrics'); // 'metrics', 'candidates', 'recruiters'

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Fetch analytics
      const analyticsRes = await api.get('/admin/analytics');
      setAnalytics(analyticsRes.data);

      // Fetch users
      const usersRes = await api.get('/admin/users');
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Fetch admin data error:', error);
      toast.error('Failed to load administrative analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (userId, userFullName) => {
    if (!window.confirm(`Are you absolutely sure you want to delete user "${userFullName}"? This will permanently delete their account and all associated jobs, companies, or applications.`)) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('Account pruned successfully');
      // Update local state lists
      setUsers(users.filter((u) => u._id !== userId));
      // Reload analytics to update counters
      const analyticsRes = await api.get('/admin/analytics');
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Delete user error:', error);
      toast.error(error.response?.data?.message || 'Pruning failed');
    }
  };

  return (
    <div class="max-w-7xl mx-auto px-4 py-8 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <div class="glow-orb glow-animate bg-indigo-500 w-[350px] h-[350px] top-[10%] left-[5%]" />

      <div class="flex items-center justify-between mb-8 relative z-10">
        <div>
          <h1 class="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2.5">
            <Shield class="h-8 w-8 text-brand-400" />
            <span>Admin Control Panel</span>
          </h1>
          <p class="text-slate-400 text-sm mt-1">Audit portal activity, view metrics, and manage user directories</p>
        </div>

        <button
          onClick={fetchAdminData}
          class="bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-800 p-2.5 rounded-xl transition-all duration-200"
          title="Refresh Dashboard"
        >
          <RefreshCw class="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Tabs */}
      <div class="flex space-x-6 border-b border-slate-805/80 mb-8 relative z-10">
        {[
          { id: 'metrics', label: 'Metrics & Activities', icon: RefreshCw },
          { id: 'candidates', label: 'Manage Candidates', icon: Users },
          { id: 'recruiters', label: 'Manage Recruiters', icon: Building }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            class={`flex items-center space-x-2 pb-4 font-semibold text-sm transition-all duration-200 border-b-2 focus:outline-none ${
              activeSubTab === tab.id
                ? 'border-indigo-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-500"></div>
        </div>
      ) : (
        <div class="relative z-10">
          {/* TAB 1: Metrics & Activities */}
          {activeSubTab === 'metrics' && analytics && (
            <div class="space-y-8">
              {/* Counters */}
              <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Candidates', value: analytics.metrics?.candidates, icon: Users, color: 'bg-brand-500/10 text-brand-400 border-brand-500/20' },
                  { label: 'Recruiters', value: analytics.metrics?.recruiters, icon: Building, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
                  { label: 'Companies', value: analytics.metrics?.companies, icon: Building, color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
                  { label: 'Active Jobs', value: analytics.metrics?.jobs, icon: Briefcase, color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
                  { label: 'Applications', value: analytics.metrics?.applications, icon: FileText, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
                ].map((stat, i) => (
                  <div key={i} class={`glass-card p-5 rounded-2xl border ${stat.color} flex flex-col justify-between`}>
                    <div class="flex items-center justify-between mb-3">
                      <span class="text-xs font-bold uppercase tracking-wider text-slate-400">{stat.label}</span>
                      <stat.icon class="h-4.5 w-4.5" />
                    </div>
                    <span class="text-3xl font-extrabold text-white">{stat.value || 0}</span>
                  </div>
                ))}
              </div>

              {/* Recent lists */}
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Jobs */}
                <div class="glass-card p-6 rounded-3xl border border-slate-805/80 shadow-md">
                  <h3 class="text-white font-bold text-lg mb-4 flex items-center space-x-2">
                    <Briefcase class="h-5 w-5 text-amber-400" />
                    <span>Recent Jobs Published</span>
                  </h3>

                  {analytics.recentJobs?.length === 0 ? (
                    <p class="text-slate-405 text-sm py-4">No jobs registered in the system yet.</p>
                  ) : (
                    <div class="space-y-4">
                      {analytics.recentJobs.map((job) => (
                        <div key={job._id} class="flex justify-between items-center border-b border-slate-850/80 pb-3">
                          <div>
                            <p class="text-slate-205 font-bold text-sm">{job.title}</p>
                            <p class="text-slate-450 text-xs">{job.companyId?.companyName || 'Unknown Company'}</p>
                          </div>
                          <span class="text-slate-500 text-xs flex items-center">
                            <Calendar class="h-3 w-3 mr-1" />
                            {new Date(job.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Users */}
                <div class="glass-card p-6 rounded-3xl border border-slate-805/80 shadow-md">
                  <h3 class="text-white font-bold text-lg mb-4 flex items-center space-x-2">
                    <Users class="h-5 w-5 text-brand-400" />
                    <span>Recent Signups</span>
                  </h3>

                  {analytics.recentUsers?.length === 0 ? (
                    <p class="text-slate-405 text-sm py-4">No signups yet.</p>
                  ) : (
                    <div class="space-y-4">
                      {analytics.recentUsers.map((u) => (
                        <div key={u._id} class="flex justify-between items-center border-b border-slate-850/80 pb-3">
                          <div>
                            <p class="text-slate-205 font-bold text-sm">{u.firstName} {u.lastName}</p>
                            <p class="text-slate-450 text-xs">{u.email}</p>
                          </div>
                          <span class={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                            u.role === 'Recruiter'
                              ? 'bg-purple-500/20 text-purple-300'
                              : u.role === 'Admin'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-brand-500/20 text-brand-300'
                          }`}>
                            {u.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2 & 3: Candidates and Recruiters Lists */}
          {(activeSubTab === 'candidates' || activeSubTab === 'recruiters') && (
            <div class="glass-card rounded-3xl border border-slate-805/85 shadow-lg overflow-hidden">
              <div class="p-6 border-b border-slate-850/80">
                <h3 class="text-white font-bold text-lg">
                  {activeSubTab === 'candidates' ? 'Candidate Registry' : 'Recruiter Directory'}
                </h3>
              </div>

              {users.filter(u => u.role === (activeSubTab === 'candidates' ? 'Candidate' : 'Recruiter')).length === 0 ? (
                <div class="p-12 text-center text-slate-500">
                  <AlertCircle class="h-10 w-10 mx-auto mb-2" />
                  <p>No registers in this role.</p>
                </div>
              ) : (
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-sm">
                    <thead class="bg-slate-900/50 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                      <tr>
                        <th class="p-4">Name</th>
                        <th class="p-4">Email</th>
                        <th class="p-4">Phone</th>
                        <th class="p-4">Joined Date</th>
                        <th class="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-850/80">
                      {users
                        .filter((u) => u.role === (activeSubTab === 'candidates' ? 'Candidate' : 'Recruiter'))
                        .map((u) => (
                          <tr key={u._id} class="hover:bg-slate-850/20">
                            <td class="p-4 font-bold text-slate-200">{u.firstName} {u.lastName}</td>
                            <td class="p-4 text-slate-350">{u.email}</td>
                            <td class="p-4 text-slate-350">{u.phone || 'N/A'}</td>
                            <td class="p-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td class="p-4 text-center">
                              <button
                                onClick={() => handleDeleteUser(u._id, `${u.firstName} ${u.lastName}`)}
                                class="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20 inline-flex items-center justify-center"
                                title="Delete Fake / Prune Account"
                              >
                                <Trash2 class="h-4.5 w-4.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
