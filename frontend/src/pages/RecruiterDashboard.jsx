import React, { useState, useEffect, useContext } from 'react';
import { api, AuthContext } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Building, Briefcase, Users, FileText, Check, X, MapPin, Globe, Plus, AlertCircle, Calendar } from 'lucide-react';

const RecruiterDashboard = () => {
  const { user } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState('applicants'); // 'applicants', 'postJob', 'companies'
  
  // Data lists state
  const [companies, setCompanies] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Register Company Form state
  const [companyName, setCompanyName] = useState('');
  const [companyDesc, setCompanyDesc] = useState('');
  const [companyWeb, setCompanyWeb] = useState('');
  const [companyLoc, setCompanyLoc] = useState('');
  const [companyLogoFile, setCompanyLogoFile] = useState(null);
  const [registeringCompany, setRegisteringCompany] = useState(false);

  // Post Job Form state
  const [jobTitle, setJobTitle] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobLoc, setJobLoc] = useState('');
  const [jobExp, setJobExp] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [jobSkills, setJobSkills] = useState('');
  const [jobDeadline, setJobDeadline] = useState('');
  const [postingJob, setPostingJob] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch companies owned by recruiter
      const compRes = await api.get('/company');
      setCompanies(compRes.data);

      if (compRes.data.length > 0) {
        setSelectedCompanyId(compRes.data[0]._id);
      }

      // Fetch job applications
      const appRes = await api.get('/application');
      setApplicants(appRes.data);
    } catch (error) {
      console.error('Fetch dashboard data error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRegisterCompany = async (e) => {
    e.preventDefault();

    if (!companyName) {
      toast.error('Company Name is required');
      return;
    }

    setRegisteringCompany(true);
    try {
      const formData = new FormData();
      formData.append('companyName', companyName);
      formData.append('description', companyDesc);
      formData.append('website', companyWeb);
      formData.append('location', companyLoc);
      if (companyLogoFile) {
        formData.append('logo', companyLogoFile);
      }

      const response = await api.post('/company', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Company registered successfully!');
      setCompanies([...companies, response.data]);
      
      // Reset form
      setCompanyName('');
      setCompanyDesc('');
      setCompanyWeb('');
      setCompanyLoc('');
      setCompanyLogoFile(null);
      
      if (!selectedCompanyId) {
        setSelectedCompanyId(response.data._id);
      }
    } catch (error) {
      console.error('Register company error:', error);
      toast.error(error.response?.data?.message || 'Failed to register company');
    } finally {
      setRegisteringCompany(false);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();

    if (!jobTitle || !selectedCompanyId || !jobDesc) {
      toast.error('Title, Company, and Description are required');
      return;
    }

    setPostingJob(true);
    try {
      await api.post('/jobs', {
        title: jobTitle,
        companyId: selectedCompanyId,
        description: jobDesc,
        salary: jobSalary,
        location: jobLoc,
        experience: jobExp,
        jobType,
        skills: jobSkills,
        deadline: jobDeadline
      });

      toast.success('Job posted successfully!');
      
      // Reset form
      setJobTitle('');
      setJobDesc('');
      setJobSalary('');
      setJobLoc('');
      setJobExp('');
      setJobSkills('');
      setJobDeadline('');
      
      setActiveTab('applicants');
      fetchData();
    } catch (error) {
      console.error('Post job error:', error);
      toast.error(error.response?.data?.message || 'Failed to post job');
    } finally {
      setPostingJob(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      await api.put(`/application/${appId}`, { status: newStatus });
      toast.success(`Application status updated to: ${newStatus}`);
      
      // Update local state
      setApplicants(applicants.map(app => 
        app._id === appId ? { ...app, status: newStatus } : app
      ));
    } catch (error) {
      console.error('Update status error:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div class="max-w-7xl mx-auto px-4 py-8 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <div class="glow-orb glow-animate bg-purple-500 w-[350px] h-[350px] top-[15%] right-[5%]" />

      <div class="mb-8 relative z-10">
        <h1 class="text-3xl font-extrabold text-white tracking-tight">Recruiter Command Center</h1>
        <p class="text-slate-400 text-sm mt-1">Register companies, post jobs, and recruit top candidates</p>
      </div>

      {/* Navigation tabs */}
      <div class="flex border-b border-slate-800/80 mb-8 space-x-6 relative z-10">
        {[
          { id: 'applicants', label: 'Review Applicants', icon: Users },
          { id: 'postJob', label: 'Post a New Job', icon: Briefcase },
          { id: 'companies', label: 'Manage Companies', icon: Building }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            class={`flex items-center space-x-2 pb-4 font-semibold text-sm transition-all duration-200 border-b-2 focus:outline-none ${
              activeTab === tab.id
                ? 'border-brand-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <tab.icon class="h-4.5 w-4.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {loading ? (
        <div class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-500"></div>
        </div>
      ) : (
        <div class="relative z-10">
          {/* TAB 1: Applicants Review */}
          {activeTab === 'applicants' && (
            <div class="space-y-6">
              {applicants.length === 0 ? (
                <div class="glass-card rounded-2xl p-12 text-center border border-slate-800/80 max-w-lg mx-auto">
                  <AlertCircle class="h-12 w-12 text-slate-500 mx-auto mb-4" />
                  <h3 class="text-white text-lg font-bold font-sans">No Applicants Yet</h3>
                  <p class="text-slate-400 text-sm mt-2">
                    When candidates apply to the jobs you posted, their applications and resumes will list here.
                  </p>
                </div>
              ) : (
                <div class="grid grid-cols-1 gap-6">
                  {applicants.map((app) => (
                    <div
                      key={app._id}
                      class="glass-card p-6 rounded-2xl border border-slate-800/80 hover:border-slate-700/50 shadow-md flex flex-col lg:flex-row justify-between lg:items-center gap-6"
                    >
                      <div class="flex items-start space-x-4">
                        {app.candidateId?.profileImage ? (
                          <img
                            src={`http://localhost:5005${app.candidateId.profileImage}`}
                            alt="avatar"
                            class="h-12 w-12 rounded-full object-cover border border-slate-850 bg-slate-900"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
                            }}
                          />
                        ) : (
                          <div class="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-750 text-slate-400">
                            <Users class="h-6 w-6" />
                          </div>
                        )}

                        <div class="space-y-1">
                          <div class="flex flex-wrap items-center gap-2">
                            <h3 class="text-white font-bold text-lg">
                              {app.candidateId?.firstName} {app.candidateId?.lastName}
                            </h3>
                            <span class="px-2 py-0.5 text-[10px] font-bold bg-slate-850 text-brand-300 rounded border border-slate-750">
                              Applied: {app.jobId?.title || 'Job Listing'}
                            </span>
                          </div>
                          
                          <p class="text-slate-400 text-xs">
                            Email: {app.candidateId?.email} | Phone: {app.candidateId?.phone || 'N/A'}
                          </p>

                          <div class="text-xs text-slate-350 pt-2 space-y-1">
                            {app.candidateId?.skills?.length > 0 && (
                              <p>
                                <span class="font-semibold text-slate-400">Skills: </span>
                                {app.candidateId.skills.join(', ')}
                              </p>
                            )}
                            {app.candidateId?.education && (
                              <p>
                                <span class="font-semibold text-slate-400">Education: </span>
                                {app.candidateId.education}
                              </p>
                            )}
                            {app.candidateId?.experience && (
                              <p>
                                <span class="font-semibold text-slate-400">Experience: </span>
                                {app.candidateId.experience}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                        {app.resume && (
                          <a
                            href={`http://localhost:5005${app.resume}`}
                            target="_blank"
                            rel="noreferrer"
                            class="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center space-x-1.5"
                          >
                            <FileText class="h-4 w-4" />
                            <span>Download Resume</span>
                          </a>
                        )}

                        <div class="flex items-center space-x-2">
                          {app.status === 'Pending' ? (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(app._id, 'Accepted')}
                                class="flex-1 sm:flex-none bg-emerald-600/30 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 p-2.5 rounded-xl transition-all duration-200 flex items-center justify-center space-x-1"
                                title="Accept Candidate"
                              >
                                <Check class="h-4.5 w-4.5" />
                                <span class="text-xs font-bold sm:hidden">Accept</span>
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(app._id, 'Rejected')}
                                class="flex-1 sm:flex-none bg-red-650/30 hover:bg-red-650 text-red-400 hover:text-white border border-red-500/30 p-2.5 rounded-xl transition-all duration-200 flex items-center justify-center space-x-1"
                                title="Reject Candidate"
                              >
                                <X class="h-4.5 w-4.5" />
                                <span class="text-xs font-bold sm:hidden">Reject</span>
                              </button>
                            </>
                          ) : (
                            <span class={`px-4 py-2 text-xs font-bold uppercase rounded-xl border ${
                              app.status === 'Accepted'
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                                : 'bg-red-500/10 border-red-500/25 text-red-400'
                            }`}>
                              {app.status}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Post Job */}
          {activeTab === 'postJob' && (
            <div class="max-w-3xl mx-auto glass-card p-8 rounded-3xl border border-slate-800/80 shadow-lg">
              <h2 class="text-2xl font-bold text-white mb-6">Create Job Posting</h2>

              {companies.length === 0 ? (
                <div class="text-center p-6 bg-red-500/10 border border-red-500/20 rounded-2xl mb-4">
                  <AlertCircle class="h-8 w-8 text-red-400 mx-auto mb-2" />
                  <p class="text-slate-350 text-sm font-semibold">No Registered Companies</p>
                  <p class="text-slate-400 text-xs mt-1 mb-4">You need to register at least one company before posting a job listing.</p>
                  <button
                    onClick={() => setActiveTab('companies')}
                    class="bg-brand-650 hover:bg-brand-550 text-white text-xs font-bold py-2 px-4 rounded-xl"
                  >
                    Go to Manage Companies
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePostJob} class="space-y-5">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Job Title</label>
                      <input
                        type="text"
                        placeholder="Frontend Engineer"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Select Company</label>
                      <select
                        value={selectedCompanyId}
                        onChange={(e) => setSelectedCompanyId(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 px-4 text-slate-300 text-sm appearance-none bg-slate-900"
                        required
                      >
                        {companies.map((c) => (
                          <option key={c._id} value={c._id}>{c.companyName}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label class="block text-slate-455 text-xs font-semibold uppercase tracking-wider mb-2">Description</label>
                    <textarea
                      placeholder="Detailed job description and responsibilities..."
                      value={jobDesc}
                      onChange={(e) => setJobDesc(e.target.value)}
                      rows="4"
                      class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                      required
                    />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Offered Salary</label>
                      <input
                        type="text"
                        placeholder="$60,000 - $80,000"
                        value={jobSalary}
                        onChange={(e) => setJobSalary(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Location</label>
                      <input
                        type="text"
                        placeholder="Delhi, Remote, etc."
                        value={jobLoc}
                        onChange={(e) => setJobLoc(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Experience Required</label>
                      <input
                        type="text"
                        placeholder="1-3 years"
                        value={jobExp}
                        onChange={(e) => setJobExp(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                      />
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Job Type</label>
                      <select
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 px-4 text-slate-350 text-sm appearance-none bg-slate-900"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>

                    <div class="sm:col-span-2">
                      <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Skills (Comma Separated)</label>
                      <input
                        type="text"
                        placeholder="React, Node.js, JavaScript"
                        value={jobSkills}
                        onChange={(e) => setJobSkills(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-slate-450 text-xs font-semibold uppercase tracking-wider mb-2">Application Deadline</label>
                    <div class="relative flex items-center">
                      <Calendar class="absolute left-3.5 text-slate-500 h-5 w-5 pointer-events-none" />
                      <input
                        type="date"
                        value={jobDeadline}
                        onChange={(e) => setJobDeadline(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                      />
                    </div>
                  </div>

                  <div class="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={postingJob}
                      class="gradient-btn text-white text-sm font-bold py-3 px-8 rounded-xl flex items-center space-x-2 disabled:opacity-50"
                    >
                      <span>{postingJob ? 'Creating listing...' : 'Publish Listing'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: Companies Management */}
          {activeTab === 'companies' && (
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Register Company Form */}
              <div class="col-span-1">
                <div class="glass-card p-6 rounded-3xl border border-slate-800/80 shadow-md">
                  <h2 class="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                    <Plus class="h-5 w-5 text-brand-400" />
                    <span>Register Company</span>
                  </h2>

                  <form onSubmit={handleRegisterCompany} class="space-y-4">
                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Company Name</label>
                      <input
                        type="text"
                        placeholder="E.g. Acme Corporation"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        class="w-full glass-input rounded-xl py-2.5 px-3.5 text-white text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Description</label>
                      <textarea
                        placeholder="Describe what the company does..."
                        value={companyDesc}
                        onChange={(e) => setCompanyDesc(e.target.value)}
                        rows="3"
                        class="w-full glass-input rounded-xl py-2.5 px-3.5 text-white text-sm"
                      />
                    </div>

                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Website</label>
                      <div class="relative flex items-center">
                        <Globe class="absolute left-3.5 text-slate-500 h-4.5 w-4.5" />
                        <input
                          type="text"
                          placeholder="https://acme.org"
                          value={companyWeb}
                          onChange={(e) => setCompanyWeb(e.target.value)}
                          class="w-full glass-input rounded-xl py-2.5 pl-10 pr-3.5 text-white text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Location</label>
                      <div class="relative flex items-center">
                        <MapPin class="absolute left-3.5 text-slate-500 h-4.5 w-4.5" />
                        <input
                          type="text"
                          placeholder="Bangalore, Remote, etc."
                          value={companyLoc}
                          onChange={(e) => setCompanyLoc(e.target.value)}
                          class="w-full glass-input rounded-xl py-2.5 pl-10 pr-3.5 text-white text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Logo File (PNG/JPG)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setCompanyLogoFile(e.target.files[0])}
                        class="w-full glass-input rounded-xl py-2 px-3 text-slate-400 text-xs file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-brand-500/20 file:text-brand-300"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={registeringCompany}
                      class="w-full bg-brand-650 hover:bg-brand-550 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all duration-200 disabled:opacity-55"
                    >
                      {registeringCompany ? 'Registering...' : 'Register Company'}
                    </button>
                  </form>
                </div>
              </div>

              {/* Companies List */}
              <div class="col-span-1 lg:col-span-2 space-y-4">
                <h3 class="text-white font-bold text-lg mb-4">Your Registered Companies</h3>

                {companies.length === 0 ? (
                  <div class="glass-card rounded-2xl p-8 text-center border border-slate-800/80">
                    <Building class="h-10 w-10 text-slate-500 mx-auto mb-2" />
                    <p class="text-slate-400 text-sm">No companies registered yet.</p>
                  </div>
                ) : (
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {companies.map((comp) => (
                      <div
                        key={comp._id}
                        class="glass-card p-5 rounded-2xl border border-slate-805/85 hover:border-slate-750 flex items-start space-x-3.5"
                      >
                        {comp.logo ? (
                          <img
                            src={`http://localhost:5005${comp.logo}`}
                            alt="logo"
                            class="h-12 w-12 rounded-xl object-cover bg-slate-900 border border-slate-800"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://cdn-icons-png.flaticon.com/512/10433/10433049.png';
                            }}
                          />
                        ) : (
                          <div class="h-12 w-12 rounded-xl bg-brand-500/10 flex items-center justify-center border border-brand-500/25 text-brand-400 font-bold text-lg">
                            {comp.companyName.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div class="space-y-1">
                          <h4 class="text-white font-bold text-sm truncate max-w-[170px]">{comp.companyName}</h4>
                          <p class="text-slate-400 text-xs flex items-center">
                            <MapPin class="h-3 w-3 mr-1 text-slate-500" />
                            <span>{comp.location || 'N/A'}</span>
                          </p>
                          {comp.website && (
                            <a
                              href={comp.website.startsWith('http') ? comp.website : `https://${comp.website}`}
                              target="_blank"
                              rel="noreferrer"
                              class="text-xs text-brand-400 hover:text-brand-300 underline block"
                            >
                              Visit Website
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
