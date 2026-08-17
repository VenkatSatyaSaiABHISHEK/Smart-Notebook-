import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { 
  Check, 
  User, 
  Palette, 
  Target, 
  Book, 
  Sparkles, 
  Loader2, 
  Save, 
  Mail, 
  Phone, 
  FileText, 
  Upload, 
  Share2, 
  Lock,
  Database,
  ExternalLink,
  Plus
} from 'lucide-react';

const Settings = () => {
  const { currentUser, userData, setUserData } = useAuth();
  
  // Local state for forms
  const [fullName, setFullName] = useState(userData?.fullName || '');
  const [startDate, setStartDate] = useState(userData?.startDate || '');
  const [goal, setGoal] = useState(userData?.goal || 'placement');
  const [accentColor, setAccentColor] = useState(userData?.accentColor || '#6366f1');
  const [level, setLevel] = useState(userData?.level || 'Beginner');

  // Academic Details
  const [phone, setPhone] = useState(userData?.phone || '');
  const [rollNo, setRollNo] = useState(userData?.rollNo || '');
  const [gender, setGender] = useState(userData?.gender || 'Male');
  const [collegeName, setCollegeName] = useState(userData?.collegeName || 'Aditya Engineering College');
  const [graduationYear, setGraduationYear] = useState(userData?.graduationYear || '2027');
  
  // Photo & Resume URLs
  const [photoUrl, setPhotoUrl] = useState(userData?.photoUrl || '');
  const [resumeUrl, setResumeUrl] = useState(userData?.resumeUrl || '');

  // File loading states
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [shareStatus, setShareStatus] = useState('');

  // Notebook folders management state
  const [notebooks, setNotebooks] = useState([]);

  useEffect(() => {
    if (userData) {
      if (userData.notebooks && userData.notebooks.length > 0) {
        setNotebooks(userData.notebooks);
      } else {
        setNotebooks([
          { id: 'active', name: 'Active Semester', startDate: userData?.startDate || new Date().toISOString().split('T')[0] },
          { id: 'previous_crt', name: 'Previous CRT (4th Year)', startDate: '2026-05-13' }
        ]);
      }
    }
  }, [userData]);

  const handleAddNotebook = () => {
    if (notebooks.length >= 3) return;
    const newNb = {
      id: 'custom_' + Date.now(),
      name: 'New Notebook Folder',
      startDate: new Date().toISOString().split('T')[0]
    };
    setNotebooks([...notebooks, newNb]);
  };

  const handleDeleteNotebook = (indexToDelete) => {
    if (notebooks.length <= 1) return; // Keep at least one notebook
    setNotebooks(notebooks.filter((_, idx) => idx !== indexToDelete));
  };

  const handleUpdateNotebook = (indexToUpdate, field, value) => {
    setNotebooks(notebooks.map((nb, idx) => {
      if (idx === indexToUpdate) {
        return { ...nb, [field]: value };
      }
      return nb;
    }));
  };

  const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#f43f5e'];
  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  const goalsList = [
    { id: 'placement', title: 'Placement Preparation', icon: Target },
    { id: 'crt', title: 'CRT Training', icon: Book },
    { id: 'hackathon', title: 'Hackathons', icon: Sparkles }
  ];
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
    const currentYear = 2026;
    const diff = parseInt(graduationYear) - currentYear;
    
    if (diff === 1) return '4th Year';
    if (diff === 2) return '3rd Year';
    if (diff === 3) return '2nd Year';
    if (diff === 4) return '1st Year';
    
    if (parseInt(graduationYear) <= 2027) return '4th Year';
    if (parseInt(graduationYear) === 2028) return '3rd Year';
    if (parseInt(graduationYear) === 2029) return '2nd Year';
    return '1st Year';
  })();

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
      console.error("Cloudflare R2 upload failed, using local fallback URL:", err);
      return URL.createObjectURL(file);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    const url = await uploadToR2(file);
    setPhotoUrl(url);
    setIsUploadingPhoto(false);
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploadingResume(true);
    const url = await uploadToR2(file);
    setResumeUrl(url);
    setIsUploadingResume(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage('');
    
    try {
      const updateData = {
        fullName,
        startDate: notebooks[0]?.startDate || startDate,
        goal,
        accentColor,
        level,
        phone,
        rollNo: rollNo.toUpperCase(),
        gender,
        collegeName,
        graduationYear,
        btechYear,
        photoUrl,
        resumeUrl,
        notebooks
      };

      if (currentUser && currentUser.uid !== 'demo-user') {
        const userRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userRef, updateData);
      } else if (currentUser && currentUser.uid === 'demo-user') {
        localStorage.setItem('demoUserData', JSON.stringify({ ...userData, ...updateData }));
      }
      
      setUserData({ ...userData, ...updateData });
      setSaveMessage('Profile settings saved successfully!');
    } catch (error) {
      console.error("Error saving settings", error);
      setSaveMessage('Failed to save settings.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/#/student-card/${currentUser?.uid}`;
    navigator.clipboard.writeText(shareUrl);
    setShareStatus('Pass URL Copied!');
    setTimeout(() => setShareStatus(''), 2500);
  };

  // Get name initials safely
  const initials = typeof fullName === 'string' && fullName.trim()
    ? fullName.trim().split(/\s+/).map(n => n ? n[0] : '').join('').substring(0, 2).toUpperCase()
    : 'S';

  return (
    <div className="p-8 md:p-12 max-w-[1250px] mx-auto min-h-full font-sans bg-[#f9fafb]">
      
      <div className="mb-10">
        <h1 className="text-[36px] font-black text-[#111827] tracking-tight mb-2">Settings.</h1>
        <p className="text-[16px] text-[#6b7280] font-medium max-w-2xl">
          Customize your UI, edit your academic details, and manage your Digital Student Pass.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Profile Form Settings (7 Cols) */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
          
          {/* Profile & Course Info */}
          <div className="bg-white rounded-[24px] border border-[#e5e7eb] p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-[#111827] border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-gray-400" /> Personal Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Phone Number</label>
                <input 
                  type="tel" 
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-sm text-gray-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm cursor-pointer"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Profile Photo</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                    id="settings-photo-upload"
                  />
                  <label
                    htmlFor="settings-photo-upload"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-xs font-bold text-gray-600 flex items-center justify-center gap-2 cursor-pointer border-dashed border-2 text-center"
                  >
                    {isUploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" /> Replace Photo
                      </>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Semester Start Date</label>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-sm text-gray-700"
                />
              </div>
            </div>
          </div>

          {/* Academic Info */}
          <div className="bg-white rounded-[24px] border border-[#e5e7eb] p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-[#111827] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Book className="w-5 h-5 text-gray-400" /> Academic Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">College Name</label>
                <select
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm cursor-pointer"
                >
                  {collegesList.map((col, idx) => (
                    <option key={idx} value={col}>{col}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Roll Number</label>
                <input 
                  type="text" 
                  required
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-sm text-gray-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Graduation Year</label>
                <select
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm cursor-pointer"
                >
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                  <option value="2029">2029</option>
                  <option value="2030">2030</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Calculated B.Tech Year</label>
                <div className="w-full px-4 py-2.5 rounded-xl border border-gray-150 bg-gray-50 text-gray-500 text-sm font-bold flex items-center gap-1.5 select-none">
                  {btechYear}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-2">Resume file</label>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeChange}
                      className="hidden"
                      id="settings-resume-upload"
                    />
                    <label
                      htmlFor="settings-resume-upload"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-xs font-bold text-gray-600 flex items-center justify-center gap-2 cursor-pointer border-dashed border-2 text-center h-[42px] box-border"
                    >
                      {isUploadingResume ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <FileText className="w-3.5 h-3.5" /> {resumeUrl ? 'Replace Resume' : 'Upload Resume'}
                        </>
                      )}
                    </label>
                  </div>
                  
                  {resumeUrl && (
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-650 hover:bg-indigo-100 text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-xs h-[42px] box-border shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* UI Customization */}
          <div className="bg-white rounded-[24px] border border-[#e5e7eb] p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#111827] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Palette className="w-5 h-5 text-gray-400" /> UI Customization
            </h2>
            
            <div>
              <label className="block text-[11px] font-black uppercase text-gray-400 tracking-wider mb-3">Accent Theme Color</label>
              <div className="flex flex-wrap gap-2.5">
                {colors.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAccentColor(color)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-sm cursor-pointer ${accentColor === color ? 'ring-2 ring-gray-800 scale-110 shadow' : 'hover:scale-105'}`}
                    style={{ backgroundColor: color }}
                  >
                    {accentColor === color && <Check className="w-4 h-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notebook Folders */}
          <div className="bg-white rounded-[24px] border border-[#e5e7eb] p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-[#111827] border-b border-gray-100 pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Book className="w-5 h-5 text-gray-400" /> Notebook Folders (Max 3)
              </span>
              {notebooks.length < 3 && (
                <button
                  type="button"
                  onClick={handleAddNotebook}
                  className="px-2.5 py-1 bg-indigo-50 text-indigo-650 border border-indigo-150 rounded-xl hover:bg-indigo-100 text-xs font-black flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Folder
                </button>
              )}
            </h2>
            
            <div className="space-y-4">
              {notebooks.map((nb, idx) => (
                <div key={nb.id || idx} className="p-4 bg-gray-50 border border-gray-200 rounded-2xl flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Folder #{idx + 1}</span>
                    {notebooks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteNotebook(idx)}
                        className="text-[10px] font-bold text-rose-500 hover:text-rose-600 cursor-pointer bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-100 hover:bg-rose-100 transition-all"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9.5px] font-black uppercase text-gray-400 tracking-wider mb-1">Folder Name</label>
                      <input
                        type="text"
                        value={nb.name}
                        onChange={(e) => handleUpdateNotebook(idx, 'name', e.target.value)}
                        placeholder="e.g. Active Semester"
                        className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2 outline-none text-xs font-bold text-gray-800 focus:ring-2 focus:ring-indigo-100 transition-all"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9.5px] font-black uppercase text-gray-400 tracking-wider mb-1">Start Date</label>
                      <input
                        type="date"
                        value={nb.startDate}
                        onChange={(e) => handleUpdateNotebook(idx, 'startDate', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2 outline-none text-xs font-bold text-gray-850 focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-2">
            <div className="text-xs font-bold text-emerald-600">
              {saveMessage}
            </div>
            <button 
              type="submit" 
              disabled={isSaving || isUploadingPhoto || isUploadingResume}
              className="px-6 py-3 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 disabled:opacity-70 cursor-pointer text-sm"
              style={{ backgroundColor: accentColor, boxShadow: `0 8px 20px ${accentColor}40` }}
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>

        </form>

        {/* RIGHT COLUMN: Live Student ID Card Preview & Share tools (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-8 flex flex-col items-center p-4">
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
                      {currentUser?.email || 'student@gmail.com'}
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
                onClick={handleCopyShareLink}
                className="w-full py-3.5 bg-[#eef2f6] hover:bg-[#e2e8f0] text-gray-700 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" /> Share Digital Pass
              </button>
              
              {shareStatus && (
                <div className="text-center text-[11px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 py-1.5 rounded-lg animate-fade-in-down">
                  {shareStatus}
                </div>
              )}
              
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5 text-gray-300" /> Secured Student Badge
              </div>
            </div>

          </div>
        </div>
      </div>

      </div>
    </div>
  );
};

export default Settings;
