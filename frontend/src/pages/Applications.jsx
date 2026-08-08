import React, { useState, useEffect, useContext } from 'react';
import { api, AuthContext } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Calendar, Building, MapPin, CheckCircle, AlertCircle, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Applications = () => {
  const { user } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyApplications = async () => {
    setLoading(true);
    try {
      const response = await api.get('/application');
      setApplications(response.data);
    } catch (error) {
      console.error('Fetch my applications error:', error);
      toast.error('Failed to load your applications list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMyApplications();
    }
  }, [user]);

  const handleRetract = async (appId) => {
    if (!window.confirm('Are you sure you want to retract/withdraw your application for this job?')) {
      return;
    }

    try {
      await api.delete(`/application/${appId}`);
      toast.success('Application withdrawn successfully');
      setApplications(applications.filter(app => app._id !== appId));
    } catch (error) {
      console.error('Retract application error:', error);
      toast.error(error.response?.data?.message || 'Failed to retract application');
    }
  };

  return (
    <div class="max-w-7xl mx-auto px-4 py-8 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <div class="glow-orb glow-animate bg-brand-500 w-[350px] h-[350px] top-[20%] right-[10%]" />

      <div class="mb-8 relative z-10">
        <h1 class="text-3xl font-extrabold text-white tracking-tight">Your Job Applications</h1>
        <p class="text-slate-400 text-sm mt-1">Track the review status of jobs you applied for</p>
      </div>

      {loading ? (
        <div class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-500"></div>
        </div>
      ) : applications.length === 0 ? (
        <div class="glass-card rounded-2xl p-12 text-center border border-slate-800/80 max-w-lg mx-auto mt-10 relative z-10">
          <AlertCircle class="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <h3 class="text-white text-lg font-bold">No Applications Yet</h3>
          <p class="text-slate-400 text-sm mt-2 mb-6">
            You haven't applied to any job listings. Browse available opportunities and kickstart your career!
          </p>
          <Link
            to="/jobs"
            class="gradient-btn text-white text-sm font-semibold py-2.5 px-5 rounded-xl inline-flex items-center space-x-2"
          >
            <span>Browse Jobs</span>
            <ArrowRight class="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          {applications.map((app) => (
            <div
              key={app._id}
              class="glass-card p-6 rounded-2xl border border-slate-800/85 hover:border-brand-500/20 shadow-md flex flex-col justify-between"
            >
              <div>
                <div class="flex items-start justify-between mb-4">
                  <div class="flex items-center space-x-3">
                    {app.jobId?.companyId?.logo ? (
                      <img
                        src={`http://localhost:5005${app.jobId.companyId.logo}`}
                        alt="logo"
                        class="h-10 w-10 rounded-lg object-cover bg-slate-900 border border-slate-800"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://cdn-icons-png.flaticon.com/512/10433/10433049.png';
                        }}
                      />
                    ) : (
                      <div class="h-10 w-10 rounded-lg bg-brand-500/10 flex items-center justify-center border border-brand-500/20 text-brand-400 font-bold text-sm">
                        {app.jobId?.companyId?.companyName?.substring(0, 2).toUpperCase() || 'JB'}
                      </div>
                    )}
                    <div>
                      <h4 class="text-white font-bold text-sm">{app.jobId?.companyId?.companyName || 'Company'}</h4>
                      <p class="text-slate-400 text-xs flex items-center">
                        <MapPin class="h-3 w-3 mr-1" />
                        <span>{app.jobId?.location || 'Remote'}</span>
                      </p>
                    </div>
                  </div>

                  <span class={`px-2.5 py-1 text-[10px] font-extrabold uppercase rounded-lg border ${
                    app.status === 'Accepted'
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                      : app.status === 'Rejected'
                      ? 'bg-red-500/10 border-red-500/25 text-red-400'
                      : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                  }`}>
                    {app.status}
                  </span>
                </div>

                <h3 class="text-white text-lg font-bold mb-2">
                  <Link to={`/jobs/${app.jobId?._id || app.jobId}`} class="hover:text-brand-400 transition-colors">
                    {app.jobId?.title || 'Job Listing Deleted'}
                  </Link>
                </h3>
              </div>

              <div class="border-t border-slate-800/80 pt-4 mt-4 flex items-center justify-between text-xs text-slate-400">
                <span class="flex items-center">
                  <Calendar class="h-4 w-4 mr-1 text-slate-500" />
                  <span>Applied: {new Date(app.appliedDate).toLocaleDateString()}</span>
                </span>

                <div class="flex items-center space-x-2">
                  <button
                    onClick={() => handleRetract(app._id)}
                    class="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                    title="Retract / Delete Application"
                  >
                    <Trash2 class="h-4 w-4" />
                  </button>

                  <Link
                    to={`/jobs/${app.jobId?._id || app.jobId}`}
                    class="bg-slate-850 hover:bg-slate-800 text-white font-semibold py-2 px-3 rounded-lg border border-slate-700/60"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applications;
