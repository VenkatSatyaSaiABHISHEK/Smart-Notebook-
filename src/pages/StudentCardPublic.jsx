import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  Check, 
  Mail, 
  Phone, 
  Lock, 
  Loader2, 
  Sparkles, 
  GraduationCap, 
  Share2, 
  ArrowLeft 
} from 'lucide-react';
import { motion } from 'framer-motion';

const StudentCardPublic = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  useEffect(() => {
    const fetchStudentPass = async () => {
      if (!userId) return;
      try {
        const userSnap = await getDoc(doc(db, 'users', userId));
        if (userSnap.exists()) {
          setStudentData(userSnap.data());
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error loading public pass:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchStudentPass();
  }, [userId]);

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareStatus('Link Copied!');
    setTimeout(() => setShareStatus(''), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07070a] flex flex-col items-center justify-center text-white">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-xs font-bold text-gray-400 tracking-wider">VERIFYING STUDENT PASS ID...</p>
      </div>
    );
  }

  if (error || !studentData) {
    return (
      <div className="min-h-screen bg-[#07070a] flex items-center justify-center p-6 text-white text-center font-sans">
        <div className="max-w-md w-full bg-[#0f0f15] border border-red-500/25 rounded-3xl p-8 space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black">Access Denied</h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            The requested student pass could not be resolved or does not exist in our verification database.
          </p>
          <button 
            onClick={() => navigate('/')}
            className="w-full py-3.5 rounded-2xl font-bold bg-[#15151f] hover:bg-[#1a1a26] border border-gray-800 transition-colors text-sm text-white cursor-pointer"
          >
            Go to Platform Home
          </button>
        </div>
      </div>
    );
  }

  const { fullName, btechYear, rollNo, email, phone, photoUrl, accentColor } = studentData;
  const cardColor = accentColor || '#6366f1';
  const initials = typeof fullName === 'string' && fullName.trim()
    ? fullName.trim().split(/\s+/).map(n => n ? n[0] : '').join('').substring(0, 2).toUpperCase()
    : 'S';

  return (
    <div className="min-h-screen bg-[#07070a] flex flex-col items-center justify-center p-6 font-sans relative overflow-hidden select-none">
      
      {/* Background blur glows */}
      <div 
        className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full blur-[100px] opacity-15 pointer-events-none transition-all duration-700"
        style={{ backgroundColor: cardColor }}
      />
      <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] rounded-full bg-emerald-500 blur-[80px] opacity-10 pointer-events-none" />

      {/* Standalone ID Pass Card Container */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="w-full max-w-[380px] bg-white rounded-[36px] border border-gray-200 shadow-2xl p-8 relative flex flex-col justify-between text-center min-h-[580px] z-10"
      >
        
        {/* Glow Light Backdrop Effect */}
        <div 
          className="absolute top-12 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full blur-[25px] opacity-20 pointer-events-none transition-all duration-300"
          style={{ backgroundColor: cardColor }}
        />
        
        {/* Header Title */}
        <div className="flex items-center justify-center gap-2 mb-2 text-gray-500 font-bold uppercase tracking-wider text-[10px] select-none">
          <GraduationCap className="w-4 h-4 text-indigo-500" /> LearnLoop verified Pass
        </div>

        {/* Card Content Top */}
        <div className="space-y-6 flex flex-col items-center">
          
          {/* Photo Frame */}
          <div 
            className="w-28 h-28 rounded-full border-2 bg-white flex items-center justify-center relative shadow-lg transition-all duration-300"
            style={{ borderColor: cardColor }}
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
              {fullName || 'Student Name'}
            </h2>
            <p className="text-xs font-black uppercase tracking-widest text-emerald-500 leading-none">
              {btechYear ? `${btechYear.toUpperCase()} - STUDENT` : 'STUDENT'}
            </p>
          </div>

          {/* ID Box */}
          <div className="w-full bg-[#f9fafb] border border-gray-100 rounded-2xl p-4 flex flex-col items-center justify-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Roll Number</span>
            <span className="text-lg font-black text-gray-900 mt-1 font-mono tracking-tight">
              {rollNo || '21A91A0501'}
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
            onClick={handleCopyShareLink}
            className="w-full py-3.5 bg-[#eef2f6] hover:bg-[#e2e8f0] text-gray-700 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Copy Verification Link
          </button>
          
          {shareStatus && (
            <div className="text-center text-[11px] font-bold text-indigo-650 bg-indigo-50 border border-indigo-150 py-1.5 rounded-lg animate-fade-in-down">
              {shareStatus}
            </div>
          )}
          
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5 text-gray-300" /> Secured Student Badge
          </div>
        </div>

      </motion.div>
    </div>
  );
};

export default StudentCardPublic;
