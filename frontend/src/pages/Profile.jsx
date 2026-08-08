import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { User as UserIcon, Mail, Phone, Code, GraduationCap, Briefcase, FileText, Camera, Key, Save } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, changePassword } = useContext(AuthContext);

  // Profile fields state
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [skills, setSkills] = useState(user?.skills?.join(', ') || '');
  const [education, setEducation] = useState(user?.education || '');
  const [experience, setExperience] = useState(user?.experience || '');
  
  // File states
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(
    user?.profileImage ? `http://localhost:5005${user.profileImage}` : ''
  );

  // Change Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Loading states
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImageFile(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResumeFile(file);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setUpdatingProfile(true);

    const formData = new FormData();
    formData.append('firstName', firstName);
    formData.append('lastName', lastName);
    formData.append('phone', phone);
    formData.append('skills', skills);
    formData.append('education', education);
    formData.append('experience', experience);

    if (profileImageFile) {
      formData.append('profileImage', profileImageFile);
    }
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }

    const res = await updateProfile(formData);
    setUpdatingProfile(false);

    if (res.success) {
      toast.success('Profile updated successfully!');
      // Reset files state
      setProfileImageFile(null);
      setResumeFile(null);
    } else {
      toast.error(res.message);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    setChangingPass(true);
    const res = await changePassword(oldPassword, newPassword);
    setChangingPass(false);

    if (res.success) {
      toast.success('Password updated successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      toast.error(res.message);
    }
  };

  if (!user) return null;

  return (
    <div class="max-w-7xl mx-auto px-4 py-10 relative">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <div class="glow-orb glow-animate bg-brand-500 w-[400px] h-[400px] top-[10%] left-[-5%]" />
      
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        
        {/* Left Column: Avatar & Change Password */}
        <div class="col-span-1 space-y-8">
          {/* Avatar Details Card */}
          <div class="glass-card p-6 rounded-3xl text-center border border-slate-800/80 shadow-lg flex flex-col items-center">
            <div class="relative group mb-4">
              {profileImagePreview ? (
                <img
                  src={profileImagePreview}
                  alt="profile"
                  class="h-32 w-32 rounded-full object-cover border-2 border-brand-500/60 shadow-xl"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
                  }}
                />
              ) : (
                <div class="h-32 w-32 rounded-full bg-slate-850 flex items-center justify-center border border-slate-700">
                  <UserIcon class="h-16 w-16 text-slate-500" />
                </div>
              )}

              <label class="absolute bottom-1 right-1 p-2 bg-brand-650 hover:bg-brand-500 text-white rounded-full cursor-pointer shadow-md transition-all duration-200">
                <Camera class="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  class="hidden"
                />
              </label>
            </div>

            <h3 class="text-white text-xl font-bold">{user.firstName} {user.lastName}</h3>
            <span class="inline-block mt-2 px-3 py-1 text-xs font-bold uppercase tracking-wider bg-brand-550/20 text-brand-300 rounded-full">
              {user.role}
            </span>
            <p class="text-slate-400 text-xs mt-3 flex items-center justify-center space-x-1.5">
              <Mail class="h-3.5 w-3.5" />
              <span>{user.email}</span>
            </p>
          </div>

          {/* Change Password Card */}
          <div class="glass-card p-6 rounded-3xl border border-slate-800/80 shadow-lg">
            <h4 class="text-white font-bold text-lg mb-4 flex items-center space-x-2">
              <Key class="h-5 w-5 text-purple-400" />
              <span>Change Password</span>
            </h4>
            <form onSubmit={handlePasswordSubmit} class="space-y-4">
              <div>
                <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Current Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  class="w-full glass-input rounded-xl py-2.5 px-3.5 text-white text-sm"
                  required
                />
              </div>

              <div>
                <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">New Password</label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  class="w-full glass-input rounded-xl py-2.5 px-3.5 text-white text-sm"
                  required
                />
              </div>

              <div>
                <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  class="w-full glass-input rounded-xl py-2.5 px-3.5 text-white text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={changingPass}
                class="w-full bg-purple-650 hover:bg-purple-550 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all duration-200 disabled:opacity-50"
              >
                {changingPass ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Profile Edit Form */}
        <div class="col-span-1 lg:col-span-2">
          <div class="glass-card p-8 rounded-3xl border border-slate-800/80 shadow-lg">
            <h4 class="text-white font-bold text-xl mb-6 flex items-center space-x-2">
              <UserIcon class="h-6 w-6 text-brand-400" />
              <span>Personal Information</span>
            </h4>

            <form onSubmit={handleProfileSubmit} class="space-y-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                    required
                  />
                </div>
                <div>
                  <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    class="w-full glass-input rounded-xl py-3 px-4 text-white text-sm"
                    required
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
                  <div class="relative flex items-center">
                    <Mail class="absolute left-3.5 text-slate-500 h-5 w-5" />
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      class="w-full bg-slate-900/60 border border-slate-800 cursor-not-allowed rounded-xl py-3 pl-11 pr-4 text-slate-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Phone Number</label>
                  <div class="relative flex items-center">
                    <Phone class="absolute left-3.5 text-slate-500 h-5 w-5" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Candidate Specific Fields */}
              {user.role === 'Candidate' && (
                <div class="border-t border-slate-800/60 pt-6 space-y-6">
                  <h4 class="text-white font-bold text-xl mb-4 flex items-center space-x-2">
                    <GraduationCap class="h-6 w-6 text-brand-400" />
                    <span>Academic & Professional details</span>
                  </h4>

                  <div>
                    <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Skills (Comma Separated)</label>
                    <div class="relative flex items-center">
                      <Code class="absolute left-3.5 text-slate-500 h-5 w-5" />
                      <input
                        type="text"
                        placeholder="React, Node.js, Express, MongoDB, JavaScript"
                        value={skills}
                        onChange={(e) => setSkills(e.target.value)}
                        class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Education / College Details</label>
                    <div class="relative flex items-start">
                      <GraduationCap class="absolute left-3.5 top-3.5 text-slate-500 h-5 w-5" />
                      <textarea
                        placeholder="B.Tech in Computer Science - ABC University (2022 - 2026)"
                        value={education}
                        onChange={(e) => setEducation(e.target.value)}
                        rows="3"
                        class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Work Experience</label>
                    <div class="relative flex items-start">
                      <Briefcase class="absolute left-3.5 top-3.5 text-slate-500 h-5 w-5" />
                      <textarea
                        placeholder="Web Developer Intern at XYZ Company (6 Months)"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        rows="3"
                        class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Resume (PDF or Doc)</label>
                    <div class="relative flex items-center">
                      <FileText class="absolute left-3.5 text-slate-500 h-5 w-5" />
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeChange}
                        class="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-slate-400 text-sm file:mr-4 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-500/20 file:text-brand-300 hover:file:bg-brand-500/35"
                      />
                    </div>
                    {user.resume && (
                      <p class="text-xs text-brand-400 mt-2">
                        Current Resume: <a href={`http://localhost:5005${user.resume}`} target="_blank" rel="noreferrer" class="underline hover:text-brand-300">Download Resume</a>
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div class="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={updatingProfile}
                  class="gradient-btn text-white text-sm font-bold py-3 px-6 rounded-xl flex items-center space-x-2 disabled:opacity-50"
                >
                  <Save class="h-4 w-4" />
                  <span>{updatingProfile ? 'Saving Changes...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
