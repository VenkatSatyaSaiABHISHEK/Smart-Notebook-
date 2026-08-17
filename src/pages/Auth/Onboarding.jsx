import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Target, 
  Book, 
  Upload, 
  Check, 
  Mail, 
  Phone, 
  User, 
  GraduationCap, 
  FileText, 
  Share2, 
  Loader2,
  Calendar,
  Lock,
  Bookmark,
  ChevronRight,
  ArrowLeft,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';

const Onboarding = () => {
  const { currentUser, userData, setUserData, logout } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [fullName, setFullName] = useState(userData?.fullName || '');
  const [email, setEmail] = useState(userData?.email || currentUser?.email || '');
  const [phone, setPhone] = useState(userData?.phone || '');
  const [rollNo, setRollNo] = useState(userData?.rollNo || '');
  const [gender, setGender] = useState(userData?.gender || 'Male');
  const [collegeName, setCollegeName] = useState(userData?.collegeName || 'Aditya Engineering College');
  const [graduationYear, setGraduationYear] = useState(userData?.graduationYear || '2027');
  
  // File Upload states
  const [photoFile, setPhotoFile] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(userData?.photoUrl || '');
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeUrl, setResumeUrl] = useState(userData?.resumeUrl || '');
  
  // Loader & Step states
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFinishedCinematic, setIsFinishedCinematic] = useState(false);

  // Sync state variables once userData loads asynchronously
  useEffect(() => {
    if (userData) {
      if (userData.fullName && !fullName) setFullName(userData.fullName);
      if (userData.phone && !phone) setPhone(userData.phone);
      if (userData.rollNo && !rollNo) setRollNo(userData.rollNo);
      if (userData.gender && gender === 'Male') setGender(userData.gender);
      if (userData.collegeName && collegeName === 'Aditya Engineering College') setCollegeName(userData.collegeName);
      if (userData.graduationYear && graduationYear === '2027') setGraduationYear(userData.graduationYear);
      if (userData.photoUrl && !photoUrl) setPhotoUrl(userData.photoUrl);
      if (userData.resumeUrl && !resumeUrl) setResumeUrl(userData.resumeUrl);
      if (userData.interests && Array.isArray(userData.interests) && selectedInterests.length === 2 && selectedInterests[0] === 'Python' && selectedInterests[1] === 'DSA') {
        setSelectedInterests(userData.interests);
      }
      if (userData.goal && selectedGoal === 'placement') setSelectedGoal(userData.goal);
      if (userData.level && level === 'Beginner') setLevel(userData.level);
      if (userData.accentColor && accentColor === '#6366f1') setAccentColor(userData.accentColor);
    }
  }, [userData]);

  // Platform Preferences (Existing onboarding state)
  const [selectedInterests, setSelectedInterests] = useState(
    Array.isArray(userData?.interests) ? userData.interests : ['Python', 'DSA']
  );
  const [selectedGoal, setSelectedGoal] = useState(userData?.goal || 'placement');
  const [level, setLevel] = useState(userData?.level || 'Beginner');
  const [accentColor, setAccentColor] = useState(userData?.accentColor || '#6366f1');

  const interestsList = ['Python', 'Java', 'AI/ML', 'DSA', 'Web Development', 'Cloud', 'DevOps', 'Data Science'];
  const goalsList = [
    { id: 'placement', title: 'Placement Preparation', icon: Target },
    { id: 'crt', title: 'CRT Training', icon: Book },
    { id: 'hackathon', title: 'Hackathons', icon: Sparkles }
  ];
  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  
  const collegesList = [
    'Aditya Engineering College',
    'Chaitanya Bharathi Institute of Technology (CBIT)',
    'Vasavi College of Engineering',
    'VNR Vignana Jyothi Institute of Engineering & Technology',
    'Gokaraju Rangaraju Institute of Engineering & Technology',
    'Other Institution'
  ];

  // Dynamic BTech Year Calculation based on Graduation Year
  const btechYear = (() => {
    if (!graduationYear) return '';
    const currentYear = 2026; // Meta base year
    const diff = parseInt(graduationYear) - currentYear;
    
    if (diff === 1) return '4th Year';
    if (diff === 2) return '3rd Year';
    if (diff === 3) return '2nd Year';
    if (diff === 4) return '1st Year';
    
    // Fallbacks
    if (parseInt(graduationYear) <= 2027) return '4th Year';
    if (parseInt(graduationYear) === 2028) return '3rd Year';
    if (parseInt(graduationYear) === 2029) return '2nd Year';
    return '1st Year';
  })();

  const toggleInterest = (interest) => {
    const list = Array.isArray(selectedInterests) ? selectedInterests : [];
    if (list.includes(interest)) {
      setSelectedInterests(list.filter(i => i !== interest));
    } else {
      setSelectedInterests([...list, interest]);
    }
  };

  // Cloudflare R2 Upload Handler via Backend API
  const uploadToR2 = async (file) => {
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await fetch(`${API_BASE}/api/upload`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload response was not ok");
      const data = await res.json();
      return data.url;
    } catch (err) {
      console.error("Cloudflare R2 upload error, using local fallback URL:", err);
      return URL.createObjectURL(file);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setIsUploadingPhoto(true);
    const url = await uploadToR2(file);
    setPhotoUrl(url);
    setIsUploadingPhoto(false);
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResumeFile(file);
    setIsUploadingResume(true);
    const url = await uploadToR2(file);
    setResumeUrl(url);
    setIsUploadingResume(false);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !rollNo.trim()) {
      alert("Please fill out your Name and Roll Number.");
      return;
    }
    
    setIsSaving(true);
    
    try {
      if (currentUser) {
        const userRef = doc(db, 'users', currentUser.uid);
        const updateData = {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          rollNo: rollNo.trim().toUpperCase(),
          gender,
          collegeName,
          graduationYear,
          btechYear,
          photoUrl,
          resumeUrl,
          interests: selectedInterests,
          goal: selectedGoal,
          level,
          accentColor,
          onboardingCompleted: true,
          startDate: userData?.startDate || new Date().toISOString().split('T')[0],
          notebooks: userData?.notebooks || [
            { id: 'active', name: 'Active Semester', startDate: userData?.startDate || new Date().toISOString().split('T')[0] },
            { id: 'previous_crt', name: 'Previous CRT (4th Year)', startDate: '2026-05-13' }
          ]
        };
        
        await updateDoc(userRef, updateData);
        setUserData({ ...userData, ...updateData });
        
        // Trigger cinematic finish
        setIsFinishedCinematic(true);
        setTimeout(() => {
          navigate('/notebook');
        }, 4000);
      }
    } catch (err) {
      console.error("Error saving profile details:", err);
      alert("Failed to save profile. Please check your network and try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Cinematic Entry Screen
  if (isFinishedCinematic) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center relative overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="text-center relative z-10"
        >
          <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-[0_0_50px_rgba(99,102,241,0.6)]">
            <Sparkles className="w-10 h-10 text-white animate-pulse" />
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4">
            Welcome, {(typeof fullName === 'string' ? fullName.trim().split(/\s+/)[0] : '') || 'Learner'}.
          </h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="text-xl text-indigo-300 font-medium"
          >
            Your Digital Student Pass and Workspace are ready.
          </motion.p>
        </motion.div>
        
        {/* Cinematic sweeping light */}
        <motion.div 
          initial={{ x: '-100%', opacity: 0 }}
          animate={{ x: '100%', opacity: 0.3 }}
          transition={{ duration: 3, ease: "easeInOut" }}
          className="absolute top-0 bottom-0 w-[500px] bg-gradient-to-r from-transparent via-white to-transparent skew-x-[-45deg] z-20 pointer-events-none"
        />
      </div>
    );
  }

  // Get name initials safely
  const initials = typeof fullName === 'string' && fullName.trim()
    ? fullName.trim().split(/\s+/).map(n => n ? n[0] : '').join('').substring(0, 2).toUpperCase()
    : 'S';

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-gray-900 flex items-center justify-center py-4 px-4 md:px-12 font-sans select-none">
      
      <div className="w-full max-w-[1250px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT COLUMN: Input Form Card (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-[32px] border border-gray-200 shadow-xl p-6 flex flex-col justify-between space-y-5">
          
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-900 flex items-center gap-2">
                <GraduationCap className="w-7 h-7 text-indigo-600" /> Complete Student Profile
              </h1>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">Set up your digital credentials & preferences</p>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigate('/dashboard')} 
                className="px-3.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-150 text-indigo-600 hover:bg-indigo-100 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button 
                onClick={() => logout()} 
                className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSaveProfile} className="space-y-6">
            
            {/* Row 1: Personal Info */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest border-b border-gray-100 pb-2">1. Personal Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Munuru sravani"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-sm transition-all"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    disabled
                    value={email}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-400 text-sm cursor-not-allowed outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Phone Number</label>
                  <input
                    type="tel"
                    required
                    maxLength={15}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 7989624541"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-sm transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 outline-none text-sm cursor-pointer"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Upload Photo</label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                      id="photo-upload-input"
                    />
                    <label
                      htmlFor="photo-upload-input"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-600 flex items-center justify-center gap-2 cursor-pointer border-dashed border-2 text-center"
                    >
                      {isUploadingPhoto ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                        </>
                      ) : photoFile ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-green-500" /> Photo Loaded
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" /> Select Photo
                        </>
                      )}
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Academic Info */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest border-b border-gray-100 pb-2">2. Academic Credentials</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">College/Institution</label>
                  <select
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 outline-none text-sm cursor-pointer"
                  >
                    {collegesList.map((col, idx) => (
                      <option key={idx} value={col}>{col}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Roll Number</label>
                  <input
                    type="text"
                    required
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="e.g. 21A91A0501"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-sm transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Graduation Year</label>
                  <select
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 outline-none text-sm cursor-pointer"
                  >
                    <option value="2027">2027 (4th Year)</option>
                    <option value="2028">2028 (3rd Year)</option>
                    <option value="2029">2029 (2nd Year)</option>
                    <option value="2030">2030 (1st Year)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Computed B.Tech Year</label>
                  <div className="w-full px-4 py-2.5 rounded-xl border border-gray-150 bg-gray-50/50 text-gray-600 text-sm font-bold flex items-center gap-1.5 select-none">
                    <Calendar className="w-4 h-4 text-indigo-500" /> {btechYear}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider">Upload Resume (PDF)</label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeChange}
                        className="hidden"
                        id="resume-upload-input"
                      />
                      <label
                        htmlFor="resume-upload-input"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-650 flex items-center justify-center gap-2 cursor-pointer border-dashed border-2 text-center h-[42px] box-border"
                      >
                        {isUploadingResume ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                          </>
                        ) : resumeFile || resumeUrl ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-500" /> Resume Synced
                          </>
                        ) : (
                          <>
                            <FileText className="w-3.5 h-3.5" /> Select Resume
                          </>
                        )}
                      </label>
                    </div>

                    {resumeUrl && (
                      <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl border border-indigo-250 bg-indigo-55 text-indigo-700 hover:bg-indigo-100 text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-xs h-[42px] box-border shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: Platform Preferences */}
            <div className="space-y-4 pt-1">
              <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest border-b border-gray-100 pb-2">3. Platform Customization</h3>
              
              {/* Color Selector */}
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase text-gray-400 tracking-wider block">Theme Color Accent</label>
                <div className="flex gap-2">
                  {['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'].map(color => (
                    <button 
                      key={color} 
                      type="button"
                      onClick={() => setAccentColor(color)}
                      className={`w-9 h-9 rounded-full border-2 transition-all cursor-pointer ${accentColor === color ? 'border-gray-800 scale-110 shadow' : 'border-transparent hover:scale-105'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                disabled={isSaving || isUploadingPhoto || isUploadingResume}
                className="px-8 py-3 rounded-2xl text-white font-bold text-sm transition-all hover:brightness-95 flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                style={{ backgroundColor: accentColor, boxShadow: `0 8px 20px ${accentColor}40` }}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    Save & Initialize Workspace <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </form>

        </div>

        {/* RIGHT COLUMN: Cool Glowing Live Student Card Preview (5 Cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-8 flex flex-col items-center justify-center p-4 self-start">
          <div className="w-full max-w-[380px] bg-white rounded-[36px] border border-gray-150 shadow-2xl p-8 relative flex flex-col justify-between text-center select-none min-h-[580px]">
            
            {/* Glow Light Backdrop Effect */}
            <div 
              className="absolute top-12 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full blur-[30px] opacity-25 pointer-events-none transition-all duration-300"
              style={{ backgroundColor: accentColor }}
            />
            
            {/* Card Content Top */}
            <div className="space-y-6 flex flex-col items-center">
              
              {/* Photo Frame */}
              <div 
                className="w-28 h-28 rounded-full border-2 bg-white flex items-center justify-center relative shadow-lg transition-all duration-300"
                style={{ borderColor: accentColor }}
              >
                {photoUrl ? (
                  <img 
                    src={photoUrl} 
                    alt="Student Avatar" 
                    className="w-full h-full object-cover rounded-full" 
                  />
                ) : (
                  <span className="text-4xl font-black text-gray-800 font-sans tracking-tight">
                    {initials}
                  </span>
                )}
                
                {/* Green tick overlay circle */}
                <div className="absolute bottom-0 right-1 w-6.5 h-6.5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-md">
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={3.5} />
                </div>
              </div>

              {/* Name Details */}
              <div className="space-y-1 text-center">
                <h2 className="text-2xl font-black tracking-tight text-[#111827] max-w-[280px] truncate leading-tight mx-auto">
                  {fullName.trim() || 'Student Name'}
                </h2>
                <p className="text-xs font-black uppercase tracking-widest text-emerald-500 leading-none">
                  {btechYear ? `${btechYear.toUpperCase()} - STUDENT` : 'STUDENT'}
                </p>
              </div>

              {/* ID Box */}
              <div className="w-full bg-[#f9fafb] border border-gray-100 rounded-2xl p-4 flex flex-col items-center justify-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Roll Number</span>
                <span className="text-lg font-black text-gray-900 mt-1 font-mono tracking-tight">
                  {rollNo.trim().toUpperCase() || '21A91A0501'}
                </span>
              </div>

              {/* Contact list card */}
              <div className="w-full bg-white border border-gray-100 rounded-2xl p-5 space-y-4 text-left shadow-sm">
                
                {/* Email row */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center border border-gray-100 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-black uppercase text-gray-400 tracking-wider">Email Address</p>
                    <p className="text-xs font-bold text-gray-800 truncate leading-snug">
                      {email || 'student@gmail.com'}
                    </p>
                  </div>
                </div>

                {/* Phone row */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center border border-gray-100 shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-black uppercase text-gray-400 tracking-wider">Phone Number</p>
                    <p className="text-xs font-bold text-gray-800 truncate leading-snug">
                      {phone || '7989624541'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="space-y-3 mt-6">
              <button
                type="button"
                className="w-full py-3.5 bg-[#eef2f6] hover:bg-[#e2e8f0] text-gray-700 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" /> Share Digital Pass
              </button>
              
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5 text-gray-300" /> Secured Student Badge
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Onboarding;
