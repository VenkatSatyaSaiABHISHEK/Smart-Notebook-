import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Trophy, 
  ArrowLeft, 
  CheckCircle, 
  AlertTriangle, 
  Loader2, 
  Timer,
  ChevronRight,
  ChevronLeft,
  Award,
  BookOpen,
  HelpCircle,
  RefreshCw
} from 'lucide-react';
import { validateSSOToken, logPartnerActivity } from '../../services/ssoService';

const QUESTIONS = [
  {
    id: 1,
    question: "What is the worst-case time complexity of inserting a node into a Binary Search Tree (BST) of height H?",
    options: ["O(1)", "O(log N)", "O(H)", "O(N log N)"],
    correctAnswer: 2,
    explanation: "In the worst case (skewed tree), you may have to traverse from the root to the leaf node of maximum depth, which takes O(H) operations, where H is the height of the BST. If the BST is unbalanced, H can be as large as N."
  },
  {
    id: 2,
    question: "Which of the following Python expressions evaluates to a mutable object?",
    options: ["(1, 2, 3)", "'LearnLoop'", "[x * 2 for x in range(3)]", "frozenset([1, 2])"],
    correctAnswer: 2,
    explanation: "Lists created via list comprehension are mutable objects in Python. Tuples, strings, and frozensets are immutable types."
  },
  {
    id: 3,
    question: "In SQL, what is the key difference between the WHERE and HAVING clauses?",
    options: [
      "WHERE filters rows before grouping; HAVING filters groups after GROUP BY.",
      "HAVING filters rows before grouping; WHERE filters groups after GROUP BY.",
      "WHERE is only used in SELECT; HAVING is only used in UPDATE statements.",
      "There is no functional difference; they are interchangeable."
    ],
    correctAnswer: 0,
    explanation: "The WHERE clause is applied to rows before aggregations are computed. The HAVING clause filters groups created by GROUP BY based on aggregate functions (e.g. HAVING COUNT(id) > 5)."
  },
  {
    id: 4,
    question: "What is the primary purpose of the Virtual DOM in React?",
    options: [
      "To store data in a temporary remote cloud database.",
      "To batch and optimize real DOM updates for higher rendering performance.",
      "To completely disable the user from accessing the browser console.",
      "To bypass Javascript compiler rules in the browser."
    ],
    correctAnswer: 1,
    explanation: "The Virtual DOM is a lightweight copy of the real DOM in memory. React compares this Virtual DOM copy with the previous one (reconciliation) and updates only the changed parts of the real DOM in batches, minimizing expensive browser painting operations."
  },
  {
    id: 5,
    question: "If a function calls itself recursively without a base case, what error will be thrown in a Node.js/JavaScript environment?",
    options: ["OutOfMemoryError", "DivisionByZeroError", "RangeError: Maximum call stack size exceeded", "NullPointerException"],
    correctAnswer: 2,
    explanation: "Each recursive call adds a stack frame to the memory call stack. Without a base case, it grows indefinitely until it exceeds the execution limit, triggering a RangeError for call stack size exceedance."
  }
];

const App3Exam = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [ssoUser, setSsoUser] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Quiz Engine State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [score, setScore] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    const handleSSO = async () => {
      // 1. Check if we already have a session stored locally
      const storedSession = sessionStorage.getItem('exam_sso_session');
      if (storedSession) {
        try {
          const parsed = JSON.parse(storedSession);
          setSsoUser(parsed);
          setLoading(false);
          return;
        } catch (e) {
          sessionStorage.removeItem('exam_sso_session');
        }
      }

      // 2. Check for sso_token in URL
      const ssoToken = searchParams.get('sso_token');
      if (ssoToken) {
        try {
          const userData = await validateSSOToken(ssoToken, 'exam');
          if (userData) {
            setSsoUser(userData);
            sessionStorage.setItem('exam_sso_session', JSON.stringify(userData));
            
            // Log login activity to DB
            await logPartnerActivity(
              userData.uid,
              userData.fullName,
              userData.email,
              "Placement MCQ Arena (App 3)",
              "Authenticated via SSO",
              "Established single sign-on session from LearnLoop.",
              "exam"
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

  // Timer logic
  useEffect(() => {
    if (ssoUser && !isSubmitted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && !isSubmitted) {
      handleSubmitQuiz();
    }

    return () => clearInterval(timerRef.current);
  }, [ssoUser, isSubmitted, timeLeft]);

  const handleSelectOption = (questionId, optionIdx) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIdx
    }));
  };

  const handleSubmitQuiz = async () => {
    if (isSubmitted) return;
    clearInterval(timerRef.current);
    setIsSubmitted(true);

    // Calculate score
    let correctCount = 0;
    QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    setScore(correctCount);
    const scorePct = Math.round((correctCount / QUESTIONS.length) * 100);

    // Sync score and results with Firestore
    if (ssoUser) {
      await logPartnerActivity(
        ssoUser.uid,
        ssoUser.fullName,
        ssoUser.email,
        "Placement MCQ Arena (App 3)",
        "Submitted MCQ Exam",
        `Score achieved: ${scorePct}% (${correctCount}/${QUESTIONS.length} correct)`,
        "exam"
      );
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setTimeLeft(300);
    setCurrentIdx(0);
    setScore(0);
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#090b11] text-white">
        <Loader2 className="w-12 h-12 text-[#6366f1] animate-spin mb-4" />
        <p className="text-sm font-bold text-gray-400 tracking-wider">ESTABLISHING SECURE CONNECTION...</p>
      </div>
    );
  }

  if (errorMsg || !ssoUser) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#090b11] text-white p-6">
        <div className="max-w-md w-full text-center space-y-6 bg-[#111422] p-8 rounded-3xl border border-red-500/20 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Access Prohibited</h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            {errorMsg || 'Please log in to the LearnLoop core system first.'}
          </p>
          <button 
            onClick={() => window.close()}
            className="w-full py-3.5 rounded-xl font-bold bg-[#171a2e] hover:bg-[#1f233d] border border-gray-800 transition-colors cursor-pointer text-sm text-white"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  const activeQuestion = QUESTIONS[currentIdx];
  const isQuestionAnswered = selectedAnswers[activeQuestion.id] !== undefined;

  return (
    <div className="h-screen flex flex-col bg-[#090b11] text-gray-100 font-sans overflow-hidden select-none">
      
      {/* Header */}
      <header className="h-16 border-b border-[#1b2035] bg-[#0e111d]/90 backdrop-blur-md px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              Placement MCQ Arena <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/25 font-bold">APP 3</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-medium">SSO Timed Assessment Module</p>
          </div>
        </div>

        {/* SSO User Info */}
        <div className="flex items-center gap-4">
          <div className="bg-[#121626] border border-indigo-500/25 px-3 py-1.5 rounded-xl flex items-center gap-3">
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            <div className="text-left font-bold">
              <p className="text-[11px] text-white leading-none">{ssoUser.fullName}</p>
              <p className="text-[9px] text-gray-500 leading-none mt-1">{ssoUser.email}</p>
              {ssoUser.rollNo && (
                <p className="text-[9px] text-indigo-300 leading-none mt-1">Roll: {ssoUser.rollNo}</p>
              )}
            </div>
            {ssoUser.resumeUrl && (
              <div className="h-6 w-px bg-[#1b2035] mx-1" />
            )}
            {ssoUser.resumeUrl && (
              <a 
                href={ssoUser.resumeUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[9px] font-black uppercase text-indigo-400 hover:text-white px-2 py-1 rounded bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-600 transition-all flex items-center gap-1 cursor-pointer"
                title="View Student Resume"
              >
                Resume
              </a>
            )}
            {ssoUser.resumeScore !== undefined && ssoUser.resumeScore !== null && (
              <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                Score: {ssoUser.resumeScore}
              </span>
            )}
          </div>
          
          <button 
            onClick={() => window.close()}
            className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-[#121626] border border-[#1b2035] hover:border-indigo-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to LearnLoop
          </button>
        </div>
      </header>

      {/* Main Panel */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Left Panel: Question Tracker / Stats */}
        <div className="w-80 border-r border-[#1b2035] bg-[#0c0e17] p-6 flex flex-col justify-between shrink-0 select-none">
          <div className="space-y-6">
            
            {/* Timer card */}
            <div className="bg-[#121626] border border-[#1b2035] rounded-2xl p-4 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase">Time Remaining</span>
              <div className="flex items-center gap-1.5 text-white font-mono font-bold">
                <Timer className={`w-4.5 h-4.5 ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-indigo-400'}`} />
                <span className={timeLeft < 60 ? 'text-red-500' : ''}>{formatTimer(timeLeft)}</span>
              </div>
            </div>

            {/* Questions Grid */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Assessment Roadmap</h3>
              <div className="grid grid-cols-5 gap-2.5">
                {QUESTIONS.map((q, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isActive = currentIdx === idx;
                  let btnBg = 'bg-[#121626] border-[#1b2035] text-gray-400 hover:border-indigo-500/30';
                  
                  if (isActive) {
                    btnBg = 'bg-indigo-600 border-indigo-500 text-white';
                  } else if (isSubmitted) {
                    const isCorrect = selectedAnswers[q.id] === q.correctAnswer;
                    btnBg = isCorrect 
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' 
                      : 'bg-red-500/10 border-red-500/40 text-red-400';
                  } else if (isAnswered) {
                    btnBg = 'bg-[#1b2035] border-indigo-500/20 text-indigo-400';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-10 rounded-xl border font-bold text-xs flex items-center justify-center transition-all cursor-pointer ${btnBg}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            {!isSubmitted ? (
              <button
                onClick={handleSubmitQuiz}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-755 text-white font-bold text-sm shadow-lg shadow-indigo-650/15 cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                Submit Exam
              </button>
            ) : (
              <button
                onClick={handleResetQuiz}
                className="w-full py-3.5 rounded-xl bg-[#121626] hover:bg-[#1a1f35] border border-[#1b2035] text-gray-300 font-bold text-sm cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Restart Exam
              </button>
            )}
          </div>
        </div>

        {/* Right Panel: Active Question Pane */}
        <div className="flex-1 bg-[#090b11] p-10 overflow-y-auto flex flex-col justify-between">
          
          {/* Main Question / Answer View */}
          <div className="max-w-3xl w-full mx-auto space-y-8">
            
            {/* Score Showcase if submitted */}
            {isSubmitted && (
              <div className="bg-[#121626]/60 border border-indigo-500/20 p-6 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <Award className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white">Assessment Complete!</h3>
                    <p className="text-xs text-gray-400">Your score has been synchronized to the LearnLoop database.</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-indigo-400 font-mono">{score * 20}%</span>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{score} / {QUESTIONS.length} Correct</p>
                </div>
              </div>
            )}

            {/* Question Text */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" /> Question {currentIdx + 1} of {QUESTIONS.length}
              </span>
              <h2 className="text-xl font-bold text-white leading-relaxed">
                {activeQuestion.question}
              </h2>
            </div>

            {/* Options list */}
            <div className="space-y-3.5">
              {activeQuestion.options.map((opt, oIdx) => {
                const isSelected = selectedAnswers[activeQuestion.id] === oIdx;
                const showCorrect = isSubmitted && activeQuestion.correctAnswer === oIdx;
                const showWrong = isSubmitted && isSelected && activeQuestion.correctAnswer !== oIdx;
                
                let cardStyle = 'bg-[#0f111a] border-[#1b2035] hover:border-indigo-500/30';
                
                if (isSelected && !isSubmitted) {
                  cardStyle = 'bg-indigo-950/20 border-indigo-500 text-indigo-300';
                } else if (showCorrect) {
                  cardStyle = 'bg-emerald-950/20 border-emerald-500 text-emerald-400';
                } else if (showWrong) {
                  cardStyle = 'bg-red-950/20 border-red-500 text-red-400';
                }

                return (
                  <div
                    key={oIdx}
                    onClick={() => handleSelectOption(activeQuestion.id, oIdx)}
                    className={`p-4.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3.5">
                      {/* Checkboxes/Radios */}
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center border font-bold text-[10px] ${
                        isSelected 
                          ? 'border-indigo-500 bg-indigo-600 text-white' 
                          : 'border-[#1b2035] text-gray-500'
                      }`}>
                        {String.fromCharCode(65 + oIdx)}
                      </div>
                      <span className="text-sm font-medium leading-relaxed">{opt}</span>
                    </div>
                    
                    {isSubmitted && (
                      <div className="text-xs font-bold uppercase tracking-wider">
                        {showCorrect && <span className="text-emerald-400">Correct Choice</span>}
                        {showWrong && <span className="text-red-400">Incorrect Choice</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Explanation box if submitted */}
            {isSubmitted && (
              <div className="bg-[#0f111a] border border-[#1b2035] p-5 rounded-2xl space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> Conceptual Explanation
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {activeQuestion.explanation}
                </p>
              </div>
            )}

          </div>

          {/* Navigation Controls */}
          <div className="max-w-3xl w-full mx-auto flex items-center justify-between border-t border-[#1b2035] pt-6 mt-8">
            <button
              onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white bg-[#0e111d] border border-[#1b2035] rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            
            <button
              onClick={() => setCurrentIdx(prev => Math.min(QUESTIONS.length - 1, prev + 1))}
              disabled={currentIdx === QUESTIONS.length - 1}
              className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white bg-[#0e111d] border border-[#1b2035] rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default App3Exam;
