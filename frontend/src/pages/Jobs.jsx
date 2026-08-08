import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../context/AuthContext';
import { AuthContext } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Search, MapPin, Briefcase, DollarSign, Calendar, Trash2, Edit, AlertCircle, Plus } from 'lucide-react';

const Jobs = () => {
  const [searchParams] = useSearchParams();
  const myJobsQuery = searchParams.get('myjobs') === 'true';
  const initialSearch = searchParams.get('search') || '';

  const { user } = useContext(AuthContext);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search filter states
  const [search, setSearch] = useState(initialSearch);
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      // Build query string
      let queryParams = [];
      if (search) queryParams.push(`search=${encodeURIComponent(search)}`);
      if (location) queryParams.push(`location=${encodeURIComponent(location)}`);
      if (jobType) queryParams.push(`jobType=${encodeURIComponent(jobType)}`);

      const queryString = queryParams.length ? `?${queryParams.join('&')}` : '';
      const response = await api.get(`/jobs${queryString}`);
      
      let fetchedJobs = response.data;
      
      // If Recruiter wants only their own jobs
      if (myJobsQuery && user) {
        fetchedJobs = fetchedJobs.filter(
          (job) => job.postedBy === user._id || job.postedBy?._id === user._id
        );
      }

      setJobs(fetchedJobs);
    } catch (error) {
      console.error('Fetch jobs error:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [searchParams, myJobsQuery, user]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleClearFilters = () => {
    setSearch('');
    setLocation('');
    setJobType('');
    // Clear and reload
    setTimeout(() => {
      fetchJobs();
    }, 50);
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting? This will remove all applications for this job.')) {
      return;
    }

    try {
      await api.delete(`/jobs/${jobId}`);
      toast.success('Job deleted successfully');
      // Update local state
      setJobs(jobs.filter((j) => j._id !== jobId));
    } catch (error) {
      console.error('Delete job error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete job');
    }
  };

  return (
    <div class="max-w-7xl mx-auto px-4 py-8 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <div class="glow-orb glow-animate bg-brand-500 w-[350px] h-[350px] bottom-[10%] left-[5%]" />

      <div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 relative z-10">
        <div>
          <h1 class="text-3xl font-extrabold text-white tracking-tight">
            {myJobsQuery ? 'Manage Posted Jobs' : 'Explore Job Opportunities'}
          </h1>
          <p class="text-slate-400 text-sm mt-1">
            {myJobsQuery ? 'View, edit, or delete listings you posted' : 'Find roles matching your skills and experience'}
          </p>
        </div>

        {user && user.role === 'Recruiter' && (
          <Link
            to="/recruiter"
            class="gradient-btn text-white text-sm font-semibold py-2.5 px-5 rounded-xl flex items-center space-x-2 w-fit"
          >
            <Plus class="h-4.5 w-4.5" />
            <span>Post a New Job</span>
          </Link>
        )}
      </div>

      {/* Filter Form Card */}
      <form onSubmit={handleFilterSubmit} class="glass-card p-6 rounded-2xl border border-slate-800/80 mb-8 relative z-10 shadow-lg">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Search Query</label>
            <div class="relative flex items-center">
              <Search class="absolute left-3 text-slate-500 h-4.5 w-4.5" />
              <input
                type="text"
                placeholder="Keyword, job title, skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                class="w-full glass-input rounded-xl py-2.5 pl-10 pr-4 text-white text-sm"
              />
            </div>
          </div>

          <div>
            <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Location</label>
            <div class="relative flex items-center">
              <MapPin class="absolute left-3 text-slate-500 h-4.5 w-4.5" />
              <input
                type="text"
                placeholder="City, State or Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                class="w-full glass-input rounded-xl py-2.5 pl-10 pr-4 text-white text-sm"
              />
            </div>
          </div>

          <div>
            <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Job Type</label>
            <div class="relative flex items-center">
              <Briefcase class="absolute left-3 text-slate-500 h-4.5 w-4.5" />
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                class="w-full glass-input rounded-xl py-2.5 pl-10 pr-4 text-slate-300 text-sm appearance-none bg-slate-900"
              >
                <option value="">All Job Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex justify-end space-x-3 border-t border-slate-800/60 pt-4">
          <button
            type="button"
            onClick={handleClearFilters}
            class="bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold py-2 px-4 rounded-xl transition-all duration-200"
          >
            Clear Filters
          </button>
          <button
            type="submit"
            class="bg-brand-650 hover:bg-brand-550 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all duration-200"
          >
            Apply Filters
          </button>
        </div>
      </form>

      {/* Jobs Grid */}
      {loading ? (
        <div class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-500"></div>
        </div>
      ) : jobs.length === 0 ? (
        <div class="glass-card rounded-2xl p-12 text-center border border-slate-800/80 max-w-lg mx-auto mt-10">
          <AlertCircle class="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <h3 class="text-white text-lg font-bold">No Jobs Found</h3>
          <p class="text-slate-400 text-sm mt-2">
            Try adjusting your search query, clearing filters, or posting a new job listing.
          </p>
        </div>
      ) : (
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {jobs.map((job) => {
            const isOwner = user && (job.postedBy === user._id || job.postedBy?._id === user._id);
            const isAdmin = user && user.role === 'Admin';
            
            return (
              <div
                key={job._id}
                class="glass-card p-6 rounded-2xl border border-slate-800/85 hover:border-brand-500/30 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div class="flex items-start justify-between mb-4">
                    <div class="flex items-center space-x-3">
                      {job.companyId?.logo ? (
                        <img
                          src={`http://localhost:5005${job.companyId.logo}`}
                          alt="logo"
                          class="h-10 w-10 rounded-lg object-cover bg-slate-900 border border-slate-800"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://cdn-icons-png.flaticon.com/512/10433/10433049.png';
                          }}
                        />
                      ) : (
                        <div class="h-10 w-10 rounded-lg bg-brand-500/10 flex items-center justify-center border border-brand-500/20 text-brand-400 font-bold text-sm">
                          {job.companyId?.companyName?.substring(0, 2).toUpperCase() || 'JB'}
                        </div>
                      )}
                      <div>
                        <h4 class="text-white text-sm font-semibold truncate max-w-[150px]">
                          {job.companyId?.companyName || 'Unknown Company'}
                        </h4>
                        <p class="text-slate-400 text-xs flex items-center">
                          <MapPin class="h-3 w-3 mr-1" />
                          <span>{job.location || 'Remote'}</span>
                        </p>
                      </div>
                    </div>

                    <span class="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-brand-500/10 text-brand-300 rounded-md border border-brand-500/20">
                      {job.jobType}
                    </span>
                  </div>

                  <h3 class="text-white text-lg font-bold mb-2 hover:text-brand-400 transition-colors line-clamp-1">
                    <Link to={`/jobs/${job._id}`}>{job.title}</Link>
                  </h3>
                  
                  <p class="text-slate-400 text-xs line-clamp-2 mb-4 leading-relaxed">
                    {job.description}
                  </p>

                  <div class="flex flex-wrap gap-1.5 mb-4">
                    {job.skills?.slice(0, 3).map((skill, index) => (
                      <span key={index} class="px-2 py-0.5 text-[10px] bg-slate-850 text-slate-300 rounded border border-slate-800">
                        {skill}
                      </span>
                    ))}
                    {job.skills?.length > 3 && (
                      <span class="px-2 py-0.5 text-[10px] bg-slate-850 text-slate-400 rounded">
                        +{job.skills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div class="border-t border-slate-800/80 pt-4 mt-2 flex items-center justify-between">
                  <div class="text-slate-300 font-semibold text-xs flex items-center">
                    <DollarSign class="h-3.5 w-3.5 mr-0.5 text-slate-500" />
                    <span>{job.salary || 'Competitive'}</span>
                  </div>

                  <div class="flex items-center space-x-2">
                    {(isOwner || isAdmin) && (
                      <button
                        onClick={() => handleDeleteJob(job._id)}
                        class="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                        title="Delete Job"
                      >
                        <Trash2 class="h-4 w-4" />
                      </button>
                    )}

                    <Link
                      to={`/jobs/${job._id}`}
                      class="bg-slate-850 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-3.5 rounded-lg border border-slate-700/60 transition-all duration-200"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Jobs;
