import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, AuthContext } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MapPin, Briefcase, DollarSign, Calendar, FileText, ArrowLeft, Building, User, Send, CheckCircle } from 'lucide-react';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateProfile } = useContext(AuthContext);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applicationStatus, setApplicationStatus] = useState(null); // 'Pending', 'Accepted', 'Rejected' or null
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Modal input fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);

  // Sync modal states with logged-in user profile
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      // Parse years of experience (e.g. "3 years" -> 3)
      const parsed = parseInt(user.experience) || 0;
      setExperienceYears(parsed);
    }
  }, [user]);

  const handleResumeChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/jobs/${id}`);
      setJob(response.data);

      // Check if logged in candidate already applied
      if (user && user.role === 'Candidate') {
        const appsResponse = await api.get('/application');
        const existingApp = appsResponse.data.find(
          (app) => app.jobId?._id === id || app.jobId === id
        );
        if (existingApp) {
          setApplicationStatus(existingApp.status);
        }
      }
    } catch (error) {
      console.error('Fetch job details error:', error);
      toast.error('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.info('Please log in as a candidate to apply');
      navigate('/login');
      return;
    }

    if (user.role !== 'Candidate') {
      toast.error('Only candidates can apply to jobs');
      return;
    }

    setApplying(true);
    try {
      const finalExpString = `${experienceYears} years`;
      const isNameChanged = firstName !== user.firstName || lastName !== user.lastName;
      const isExpChanged = finalExpString !== user.experience;

      // 1. If name or experience changed, update profile first
      if (isNameChanged || isExpChanged) {
        const profileData = new FormData();
        profileData.append('firstName', firstName);
        profileData.append('lastName', lastName);
        profileData.append('phone', user.phone || '');
        profileData.append('experience', finalExpString);
        
        const updateRes = await updateProfile(profileData);
        if (!updateRes.success) {
          toast.error(updateRes.message || 'Failed to update profile details');
          setApplying(false);
          return;
        }
      }

      // 2. Submit job application
      const formData = new FormData();
      formData.append('jobId', id);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await api.post('/application/apply', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Successfully applied for the job!');
      setApplicationStatus('Pending');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Apply job error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div class="flex items-center justify-center min-h-[70vh]">
        <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div class="max-w-md mx-auto py-20 text-center text-slate-400">
        <p>Job posting not found.</p>
        <Link to="/jobs" class="text-brand-400 underline mt-4 inline-block">Back to Jobs</Link>
      </div>
    );
  }

  return (
    <div class="max-w-7xl mx-auto px-4 py-8 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <div class="glow-orb glow-animate bg-brand-500 w-[400px] h-[400px] top-[10%] right-[-5%]" />

      <Link
        to="/jobs"
        class="inline-flex items-center space-x-2 text-slate-400 hover:text-white transition-colors duration-200 text-sm mb-6 relative z-10"
      >
        <ArrowLeft class="h-4 w-4" />
        <span>Back to Job Listings</span>
      </Link>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        {/* Left Column: Job Description details */}
        <div class="col-span-1 lg:col-span-2 space-y-6">
          <div class="glass-card p-8 rounded-3xl border border-slate-800/80 shadow-lg">
            
            {/* Header info */}
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6 mb-6">
              <div class="flex items-center space-x-4">
                {job.companyId?.logo ? (
                  <img
                    src={`http://localhost:5005${job.companyId.logo}`}
                    alt="logo"
                    class="h-16 w-16 rounded-xl object-cover bg-slate-900 border border-slate-800"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://cdn-icons-png.flaticon.com/512/10433/10433049.png';
                    }}
                  />
                ) : (
                  <div class="h-16 w-16 rounded-xl bg-brand-500/10 flex items-center justify-center border border-brand-500/20 text-brand-400 font-extrabold text-2xl">
                    {job.companyId?.companyName?.substring(0, 2).toUpperCase() || 'JB'}
                  </div>
                )}
                <div>
                  <h1 class="text-2xl md:text-3xl font-extrabold text-white leading-tight">{job.title}</h1>
                  <p class="text-brand-400 font-semibold text-sm mt-1">{job.companyId?.companyName}</p>
                </div>
              </div>
              
              <span class="px-3.5 py-1.5 text-xs font-extrabold uppercase bg-brand-500/15 text-brand-300 rounded-lg border border-brand-500/20 w-fit">
                {job.jobType}
              </span>
            </div>

            {/* Description */}
            <div class="mb-8">
              <h3 class="text-white font-bold text-lg mb-3">Job Description</h3>
              <p class="text-slate-350 text-sm leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* Required Skills */}
            <div class="mb-8">
              <h3 class="text-white font-bold text-lg mb-3">Skills Required</h3>
              <div class="flex flex-wrap gap-2">
                {job.skills?.map((skill, index) => (
                  <span
                    key={index}
                    class="px-3.5 py-1.5 text-xs bg-slate-850 text-slate-300 rounded-lg border border-slate-800/80 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* About Company */}
            {job.companyId && (
              <div class="border-t border-slate-800/80 pt-6 mt-6">
                <h3 class="text-white font-bold text-lg mb-3 flex items-center space-x-2">
                  <Building class="h-5 w-5 text-slate-500" />
                  <span>About Company</span>
                </h3>
                <p class="text-slate-405 text-sm leading-relaxed mb-4">
                  {job.companyId.description || 'No description provided.'}
                </p>
                <div class="flex flex-wrap gap-4 text-xs text-slate-400">
                  {job.companyId.location && (
                    <p class="flex items-center">
                      <MapPin class="h-4 w-4 mr-1 text-slate-500" />
                      <span>{job.companyId.location}</span>
                    </p>
                  )}
                  {job.companyId.website && (
                    <a
                      href={job.companyId.website.startsWith('http') ? job.companyId.website : `https://${job.companyId.website}`}
                      target="_blank"
                      rel="noreferrer"
                      class="underline hover:text-white flex items-center"
                    >
                      <Building class="h-4 w-4 mr-1 text-slate-500" />
                      <span>Visit Website</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Key Details & Apply Module */}
        <div class="col-span-1 space-y-6">
          {/* Summary Stats */}
          <div class="glass-card p-6 rounded-3xl border border-slate-800/80 shadow-md">
            <h3 class="text-white font-bold text-lg mb-4">Job Overview</h3>
            <div class="space-y-4">
              {[
                { label: 'Offered Salary', value: job.salary || 'Competitive', icon: DollarSign },
                { label: 'Location', value: job.location || 'Remote', icon: MapPin },
                { label: 'Experience Required', value: job.experience || 'Fresher / Any', icon: Briefcase },
                { label: 'Posted By', value: `${job.postedBy?.firstName} ${job.postedBy?.lastName}`, icon: User },
                {
                  label: 'Application Deadline',
                  value: job.deadline ? new Date(job.deadline).toLocaleDateString() : 'No Deadline Specified',
                  icon: Calendar
                }
              ].map((item, index) => (
                <div key={index} class="flex items-start space-x-3 text-sm">
                  <div class="p-2 bg-slate-850 rounded-lg text-slate-400 shrink-0">
                    <item.icon class="h-4 w-4" />
                  </div>
                  <div>
                    <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider">{item.label}</p>
                    <p class="text-slate-200 mt-0.5 font-medium">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Apply Form */}
          <div class="glass-card p-6 rounded-3xl border border-slate-800/80 shadow-md">
            <h3 class="text-white font-bold text-lg mb-4">Apply for this Job</h3>
            
            {applicationStatus ? (
              <div class="text-center p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                <CheckCircle class="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                <h4 class="text-white font-bold">Application Submitted</h4>
                <p class="text-slate-400 text-xs mt-2">
                  Status: <span class="font-bold text-brand-300">{applicationStatus}</span>
                </p>
              </div>
            ) : user && user.role !== 'Candidate' ? (
              <p class="text-slate-400 text-sm text-center py-4">
                Please log in as a <span class="font-bold text-white">Candidate</span> to apply for this job.
              </p>
            ) : (
              <button
                onClick={() => user ? setIsModalOpen(true) : navigate('/login')}
                class="w-full gradient-btn text-white text-sm font-semibold py-3 rounded-xl flex items-center justify-center space-x-2"
              >
                <Send class="h-4 w-4" />
                <span>Apply Now</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal popup */}
      {isModalOpen && (
        <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="glass-card p-8 rounded-3xl max-w-md w-full border border-slate-800/90 shadow-2xl relative">
            <h3 class="text-white font-extrabold text-2xl mb-2">Job Application</h3>
            <p class="text-slate-400 text-sm mb-6">
              Applying for <span class="text-brand-300 font-bold">{job.title}</span> at <span class="text-brand-300 font-bold">{job.companyId?.companyName}</span>.
            </p>

            <form onSubmit={handleApply} class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First Name"
                    class="w-full glass-input rounded-xl py-2.5 px-4 text-white text-sm"
                    required
                  />
                </div>
                <div>
                  <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last Name"
                    class="w-full glass-input rounded-xl py-2.5 px-4 text-white text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  class="w-full bg-slate-900/60 border border-slate-800 cursor-not-allowed rounded-xl py-2.5 px-4 text-slate-500 text-sm"
                />
              </div>

              <div>
                <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min="0"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
                  class="w-full glass-input rounded-xl py-2.5 px-4 text-white text-sm"
                  required
                />
              </div>

              <div>
                <label class="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Upload Resume {!user?.resume && <span class="text-red-500 font-bold">*</span>}
                </label>
                <p class="text-slate-400 text-[10px] mb-2">
                  {user?.resume
                    ? 'If empty, we will default to the resume saved on your profile.'
                    : 'Please select a resume file (PDF or Word) to complete your application.'}
                </p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  class="w-full glass-input rounded-xl py-2 px-3.5 text-slate-350 text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-brand-500/20 file:text-brand-300"
                  required={!user?.resume}
                />
              </div>

              <div class="flex items-center space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  class="flex-1 bg-slate-850 hover:bg-slate-800 text-slate-300 text-sm font-semibold py-3 rounded-xl border border-slate-700/60 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  class="flex-1 gradient-btn text-white text-sm font-semibold py-3 rounded-xl flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <Send class="h-4 w-4" />
                  <span>{applying ? 'Submitting...' : 'Submit Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
