import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, BookText, Network, Sparkles, User, Settings, Bell, LogOut, Cpu, BookOpen,
  Terminal, Trophy, Database, ExternalLink, X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { generateSSOToken } from '../services/ssoService';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, userData, logout } = useAuth();
  
  // Coming Soon Modal State
  const [comingSoonModal, setComingSoonModal] = useState({ isOpen: false, appName: '', appId: '' });

  const links = [
    { path: '/dashboard', icon: Home },
    { path: '/notebook', icon: BookText },
    { path: '/python', icon: BookOpen },
    { path: '/visualizer', icon: Cpu },
    { path: '/community', icon: Network },
  ];

  const handleLaunchPartnerApp = (appId) => {
    if (!currentUser?.uid) {
      alert("Please log in to access partner applications.");
      return;
    }
    const appName = appId === 'playground' ? 'Dev-Arena Playground' : 'Placement MCQ Arena';
    setComingSoonModal({ isOpen: true, appName, appId });
  };

  const handleConfirmLaunch = async () => {
    const { appId } = comingSoonModal;
    setComingSoonModal({ isOpen: false, appName: '', appId: '' });
    
    try {
      const targetAppId = appId === 'playground' ? 'playground' : 'exam';
      
      const studentDetails = {
        phone: userData?.phone || '',
        rollNo: userData?.rollNo || '',
        collegeName: userData?.collegeName || '',
        btechYear: userData?.btechYear || '',
        resumeUrl: userData?.resumeUrl || '',
        resumeScore: userData?.resumeScore || null
      };

      const token = await generateSSOToken(
        currentUser.uid, 
        userData?.fullName, 
        currentUser.email, 
        targetAppId,
        studentDetails
      );
      
      if (appId === 'playground') {
        const targetPath = `/#/partner-app-2?sso_token=${token}`;
        window.open(window.location.origin + targetPath, '_blank');
      } else if (appId === 'exam') {
        const interviewBase = import.meta.env.VITE_INTERVIEW_APP_URL || (window.location.origin + '/#/partner-app-3');
        const targetUrl = `${interviewBase}${interviewBase.includes('?') ? '&' : '?'}sso_token=${token}`;
        window.open(targetUrl, '_blank');
      }
    } catch (err) {
      console.error("SSO Launch failed", err);
      alert("Failed to initiate Single Sign-On session. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      // If in demo mode, clear local storage to simulate full logout
      localStorage.removeItem('demoUserData');
      await logout();
      navigate('/');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <div className="fixed left-0 top-0 h-screen w-20 flex flex-col items-center py-8 bg-[#fdfdfd] border-r border-[#ecece8] z-30">
      
      {/* Logo */}
      <div className="w-10 h-10 rounded-xl bg-[#1a1a1a] flex items-center justify-center shadow-md mb-12">
        <Sparkles className="w-5 h-5 text-white" />
      </div>

      {/* Main Navigation */}
      <div className="flex-1 flex flex-col gap-6 w-full px-4">
        {links.map((link) => {
          const isActive = location.pathname.startsWith(link.path);
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={`w-12 h-12 rounded-[14px] flex items-center justify-center transition-all mx-auto ${
                isActive 
                  ? 'text-white shadow-lg scale-110' 
                  : 'text-[#8a8a8a] hover:bg-[#f2f2f2] hover:text-[#1a1a1a]'
              }`}
              style={isActive ? { backgroundColor: userData?.accentColor || '#1a1a1a', boxShadow: `0 10px 15px -3px ${(userData?.accentColor || '#1a1a1a')}40` } : {}}
            >
              <Icon className="w-5 h-5" />
            </NavLink>
          );
        })}

        <div className="w-8 h-px bg-gray-200 mx-auto my-1" />

        {/* Partner App 1: Dev-Arena Playground */}
        <button
          onClick={() => handleLaunchPartnerApp('playground')}
          className="w-12 h-12 rounded-[14px] flex items-center justify-center text-[#8a8a8a] hover:bg-[#f2f2f2] hover:text-indigo-600 transition-all mx-auto cursor-pointer"
          title="Launch Dev-Arena Playground (SSO)"
        >
          <Terminal className="w-5 h-5" />
        </button>

        {/* Partner App 2: MCQ Exam Arena */}
        <button
          onClick={() => handleLaunchPartnerApp('exam')}
          className="w-12 h-12 rounded-[14px] flex items-center justify-center text-[#8a8a8a] hover:bg-[#f2f2f2] hover:text-indigo-600 transition-all mx-auto cursor-pointer"
          title="Launch Placement MCQ Arena (SSO)"
        >
          <Trophy className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-4 w-full px-4 mt-auto">
        <NavLink 
          to="/settings"
          className={({ isActive }) => `w-12 h-12 rounded-[14px] flex items-center justify-center transition-all mx-auto ${
            isActive 
              ? 'text-white shadow-lg scale-110' 
              : 'text-[#8a8a8a] hover:bg-[#f2f2f2] hover:text-[#1a1a1a]'
          }`}
          style={({ isActive }) => isActive ? { backgroundColor: userData?.accentColor || '#1a1a1a', boxShadow: `0 10px 15px -3px ${(userData?.accentColor || '#1a1a1a')}40` } : {}}
        >
          <Settings className="w-5 h-5" />
        </NavLink>
        
        <button 
          onClick={handleLogout}
          className="w-12 h-12 rounded-[14px] flex items-center justify-center text-[#8a8a8a] hover:bg-red-50 hover:text-red-500 transition-all mx-auto"
          title="Log out"
        >
          <LogOut className="w-5 h-5" />
        </button>

        <button className="w-12 h-12 rounded-full overflow-hidden mt-2 mx-auto border-2 border-transparent hover:border-[#1a1a1a] transition-all cursor-pointer">
          <img src={`https://ui-avatars.com/api/?name=${userData?.fullName || 'User'}&background=${(userData?.accentColor || '1a1a1a').replace('#', '')}&color=fff`} className="w-full h-full object-cover" />
        </button>
      </div>

      {/* Coming Soon Modal */}
      <AnimatePresence>
        {comingSoonModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setComingSoonModal({ isOpen: false, appName: '', appId: '' })}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[24px] border border-gray-200 shadow-2xl p-6 max-w-sm w-full relative z-10 space-y-4 text-center text-gray-900"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-650 mx-auto">
                <Database className="w-6 h-6 animate-pulse" />
              </div>
              
              <div className="space-y-1">
                <h3 className="text-lg font-black text-gray-900 leading-tight">SSO Connection Ready!</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{comingSoonModal.appName}</p>
              </div>

              <p className="text-xs text-gray-500 leading-relaxed">
                The Single Sign-On engine and database activity sync for this application are fully configured. The link will go live once the website is deployed!
              </p>
              
              <div className="bg-gray-50 rounded-xl p-3 text-left border border-gray-150">
                <p className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider mb-1">Developer Mode</p>
                <p className="text-[11px] text-gray-500 leading-normal">
                  You can launch a local sandbox simulation to verify that SSO tokens resolve and activities save to Firestore correctly.
                </p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={handleConfirmLaunch}
                  className="w-full py-2.5 rounded-xl font-bold bg-[#1a1a1a] hover:bg-gray-800 text-white text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Launch Local Test Simulation
                </button>
                <button
                  onClick={() => setComingSoonModal({ isOpen: false, appName: '', appId: '' })}
                  className="w-full py-2.5 rounded-xl font-semibold text-gray-500 hover:bg-gray-100 transition-colors text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Sidebar;
