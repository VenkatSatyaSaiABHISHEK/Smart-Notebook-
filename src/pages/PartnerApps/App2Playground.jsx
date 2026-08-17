import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Terminal, 
  Play, 
  ArrowLeft, 
  CheckCircle, 
  AlertTriangle, 
  Loader2, 
  Cpu, 
  Code,
  Globe,
  Database
} from 'lucide-react';
import { validateSSOToken, logPartnerActivity } from '../../services/ssoService';

const App2Playground = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [ssoUser, setSsoUser] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Compiler state
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('print("Hello from Dev-Arena Sandbox!")\n\nfor i in range(5):\n    print(f"Loop count: {i}")');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    const handleSSO = async () => {
      // 1. Check if we already have a session stored locally
      const storedSession = sessionStorage.getItem('dev_arena_sso_session');
      if (storedSession) {
        try {
          const parsed = JSON.parse(storedSession);
          setSsoUser(parsed);
          setLoading(false);
          return;
        } catch (e) {
          sessionStorage.removeItem('dev_arena_sso_session');
        }
      }

      // 2. Otherwise, check for sso_token in the URL parameters
      const ssoToken = searchParams.get('sso_token');
      if (ssoToken) {
        try {
          const userData = await validateSSOToken(ssoToken, 'playground');
          if (userData) {
            setSsoUser(userData);
            sessionStorage.setItem('dev_arena_sso_session', JSON.stringify(userData));
            // Log login activity to DB
            await logPartnerActivity(
              userData.uid,
              userData.fullName,
              userData.email,
              "Dev-Arena Playground (App 2)",
              "Authenticated via SSO",
              "Established single sign-on session from LearnLoop.",
              "playground"
            );
          } else {
            setErrorMsg('Invalid or expired SSO token. Please authenticate again from the LearnLoop core platform.');
          }
        } catch (err) {
          console.error("SSO Error:", err);
          setErrorMsg('An error occurred during SSO authentication.');
        }
      } else {
        setErrorMsg('Unauthorized access. Please open this application from the LearnLoop main sidebar.');
      }
      setLoading(false);
    };

    handleSSO();
  }, [searchParams]);

  // Adjust default code based on language selection
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (lang === 'python') {
      setCode('print("Hello from Dev-Arena Sandbox!")\n\nfor i in range(5):\n    print(f"Loop count: {i}")');
    } else if (lang === 'c') {
      setCode('#include <stdio.h>\n\nint main() {\n    printf("Hello from C Sandbox!\\n");\n    int count = 5;\n    for(int i = 0; i < count; i++) {\n        printf("Count: %d\\n", i);\n    }\n    return 0;\n}');
    }
  };

  const handleRunCode = async () => {
    if (!code.trim() || !ssoUser) return;
    setIsRunning(true);
    setOutput('Compiling and running on isolated sandbox server...');
    
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_BASE}/api/execute`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Bypass-Tunnel-Reminder": "true"
        },
        body: JSON.stringify({ language, code, input })
      });
      
      const result = await response.json();
      
      if (result.error) {
        setOutput(`Execution Error:\n${result.error}`);
        await logPartnerActivity(
          ssoUser.uid,
          ssoUser.fullName,
          ssoUser.email,
          "Dev-Arena Playground (App 2)",
          `Run failed (${language})`,
          `Compiler returned error: ${result.error.substring(0, 100)}`,
          "playground"
        );
      } else {
        const out = result.output || "Program finished with exit code 0 (no output).";
        setOutput(out);
        
        // Save execution log in Firestore (Database sync!)
        await logPartnerActivity(
          ssoUser.uid,
          ssoUser.fullName,
          ssoUser.email,
          "Dev-Arena Playground (App 2)",
          `Successfully compiled code`,
          `Ran ${language.toUpperCase()} code. Output characters: ${out.length}`,
          "playground"
        );
      }
    } catch (err) {
      setOutput(`Failed to communicate with sandbox server:\n${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#07070a] text-white">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-sm font-bold text-gray-400 tracking-wider">SECURING SSO HANDSHAKE...</p>
      </div>
    );
  }

  if (errorMsg || !ssoUser) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#07070a] text-white p-6">
        <div className="max-w-md w-full text-center space-y-6 bg-[#0f0f15] p-8 rounded-3xl border border-red-500/20 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">Access Denied</h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            {errorMsg || 'Please log in to the LearnLoop core system first.'}
          </p>
          <button 
            onClick={() => window.close()}
            className="w-full py-3.5 rounded-xl font-bold bg-[#15151f] hover:bg-[#1a1a26] border border-gray-800 transition-colors cursor-pointer text-sm"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#07070a] text-gray-100 font-sans overflow-hidden select-none">
      
      {/* Dev-Arena Header */}
      <header className="h-16 border-b border-gray-900 bg-[#0c0c12]/80 backdrop-blur-md px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              Dev-Arena <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/25">APP 2</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-medium">SSO Sandbox Workspace</p>
          </div>
        </div>

        {/* Auth Info */}
        <div className="flex items-center gap-4">
          <div className="bg-[#12121c] border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <div className="text-left">
              <p className="text-[11px] font-bold text-white leading-none">{ssoUser.fullName}</p>
              <p className="text-[9px] text-gray-500 leading-none mt-0.5">{ssoUser.email}</p>
            </div>
          </div>
          
          <button 
            onClick={() => window.close()}
            className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-[#12121c] border border-gray-800 hover:border-gray-700 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to LearnLoop
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Editor (Left Pane) */}
        <div className="flex-1 flex flex-col border-r border-gray-900 min-w-0">
          <div className="h-10 bg-[#09090e] border-b border-gray-900 px-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-wider">
              <Code className="w-3.5 h-3.5 text-indigo-400" /> Source Editor
            </div>
            
            {/* Language Select */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-gray-500 font-bold uppercase">Language:</span>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-[#12121a] border border-gray-800 rounded-lg text-xs font-bold text-white px-2 py-1 outline-none cursor-pointer"
              >
                <option value="python">Python 3</option>
                <option value="c">GCC (C)</option>
              </select>
            </div>
          </div>
          
          <div className="flex-1 relative min-h-0">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-full p-6 bg-[#09090e] text-gray-300 font-mono text-sm leading-relaxed outline-none resize-none overflow-y-auto border-none selection:bg-indigo-600/35 selection:text-white"
              placeholder="Write your code snippet here..."
              style={{ tabSize: 4 }}
            />
          </div>
        </div>

        {/* Input & Output (Right Pane) */}
        <div className="w-[420px] flex flex-col shrink-0 min-w-0 bg-[#09090d]">
          
          {/* Input Panel */}
          <div className="h-1/3 flex flex-col border-b border-gray-900 min-h-0">
            <div className="h-10 bg-[#0c0c12] border-b border-gray-900 px-4 flex items-center text-xs text-gray-400 font-bold uppercase tracking-wider gap-2 shrink-0">
              <Globe className="w-3.5 h-3.5 text-purple-400" /> Input (STDIN)
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 p-4 bg-[#09090e] text-gray-300 font-mono text-xs outline-none resize-none overflow-y-auto selection:bg-indigo-650/40"
              placeholder="Provide program inputs here (if any)..."
            />
          </div>

          {/* Output Panel */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="h-10 bg-[#0c0c12] border-b border-gray-900 px-4 flex items-center justify-between shrink-0">
              <div className="text-xs text-gray-400 font-bold uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-emerald-400" /> Output (STDOUT)
              </div>
              <button
                onClick={handleRunCode}
                disabled={isRunning}
                className="px-4 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-gray-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-indigo-600/10"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" /> Running
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-white" /> Compile & Run
                  </>
                )}
              </button>
            </div>
            
            <div className="flex-1 p-4 bg-[#050508] font-mono text-xs leading-relaxed overflow-y-auto selection:bg-indigo-650/45">
              <pre className="text-emerald-400 whitespace-pre-wrap">{output}</pre>
            </div>
          </div>
        </div>
      </div>
      
      {/* Dev-Arena Footer */}
      <footer className="h-8 border-t border-gray-900 bg-[#08080c] px-4 flex items-center justify-between text-[10px] text-gray-500 shrink-0 font-bold">
        <div className="flex items-center gap-2">
          <Database className="w-3.5 h-3.5 text-gray-600" />
          <span>Firestore Synced Workspace</span>
        </div>
        <span>Isolated Code Sandbox v2.4</span>
      </footer>
    </div>
  );
};

export default App2Playground;
