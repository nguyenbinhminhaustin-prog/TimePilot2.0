import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Calendar as CalendarIcon, Settings, BarChart3, AlertTriangle, Sparkles, Loader2, Moon, Sun, Palette, UserCircle, Scale, RefreshCw, Smile, Frown, Zap, BookOpen } from 'lucide-react';
import { StudentData, OptimizationResult, Difficulty } from './types';
import { generateOptimization } from './services/geminiService';
import PressureMap from './components/PressureMap';
import Timeline from './components/Timeline';
import DataInput from './components/DataInput';

// Mock Initial Data
const INITIAL_DATA: StudentData = {
  schedule: [
    { id: '1', day: 'Monday', subject: 'Toán Cao Cấp', startTime: '09:00', durationMinutes: 60, difficulty: Difficulty.Hard },
    { id: '2', day: 'Wednesday', subject: 'Vật Lý Đại Cương', startTime: '10:00', durationMinutes: 90, difficulty: Difficulty.Medium },
    { id: '3', day: 'Friday', subject: 'Triết Học', startTime: '13:00', durationMinutes: 120, difficulty: Difficulty.Easy },
  ],
  deadlines: [
    { id: 'd1', title: 'Tiểu luận Triết', dueDate: '2023-11-05', priority: 'High', estimatedHours: 4 }
  ],
  preferences: {
    stressLevel: 5,
    freeTimePerDay: 3,
    studyGoal: 'Đạt học bổng kỳ này'
  }
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'input' | 'timeline'>('dashboard');
  const [studentData, setStudentData] = useState<StudentData>(INITIAL_DATA);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeColor, setThemeColor] = useState<'green' | 'blue' | 'violet' | 'orange'>('green');
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleOptimization = async (data: StudentData, feedback?: string) => {
    const dataToProcess = feedback ? { ...data, currentFeedback: feedback } : data;
    setStudentData(dataToProcess);
    setLoading(true);
    setError(null);
    try {
      const optimizationResult = await generateOptimization(dataToProcess);
      setResult(optimizationResult);
      if (!feedback) {
         // Only switch view if it's a fresh optimization, not a feedback loop update
         setCurrentView('dashboard');
      }
    } catch (err) {
      setError("Không thể kết nối với TimePilot AI. Vui lòng kiểm tra API Key.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = (feedbackType: string) => {
    let msg = "";
    switch(feedbackType) {
        case "tired": msg = "Tôi mệt quá, hãy giảm bớt đi và tăng giờ nghỉ ngơi."; break;
        case "focus": msg = "Tôi muốn tập trung cao độ, hãy xếp lịch dày hơn một chút."; break;
        case "balance": msg = "Cân bằng lại giúp tôi, không quá nặng cũng không quá nhẹ."; break;
    }
    handleOptimization(studentData, msg);
  };

  // Theme Helpers
  const getThemeColors = () => {
    switch(themeColor) {
      case 'blue': return { text: 'text-blue-600', bg: 'bg-blue-600', border: 'border-blue-200', light: 'bg-blue-50', hover: 'hover:bg-blue-50' };
      case 'violet': return { text: 'text-violet-600', bg: 'bg-violet-600', border: 'border-violet-200', light: 'bg-violet-50', hover: 'hover:bg-violet-50' };
      case 'orange': return { text: 'text-orange-600', bg: 'bg-orange-600', border: 'border-orange-200', light: 'bg-orange-50', hover: 'hover:bg-orange-50' };
      default: return { text: 'text-emerald-600', bg: 'bg-emerald-600', border: 'border-emerald-200', light: 'bg-emerald-50', hover: 'hover:bg-emerald-50' };
    }
  };

  const theme = getThemeColors();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Chào buổi sáng";
    if (hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-500 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans`}>
      
      {/* Sidebar - Floating Style */}
      <aside className={`fixed left-0 top-0 h-full z-30 transition-all duration-300 w-20 lg:w-72 p-4 flex flex-col`}>
        <div className={`h-full rounded-3xl border shadow-xl flex flex-col overflow-hidden backdrop-blur-xl ${isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/80 border-white'}`}>
            {/* Logo */}
            <div className="h-24 flex items-center justify-center lg:justify-start lg:px-8">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 ${theme.bg} text-white`}>
                    <Sparkles className="w-6 h-6" />
                </div>
                <div className="hidden lg:block ml-4">
                    <h1 className="font-bold text-xl tracking-tight leading-none">TimePilot</h1>
                    <span className={`text-xs font-semibold tracking-wider uppercase ${theme.text}`}>AI Assistant</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-3 py-6">
                {[
                    { id: 'dashboard', icon: LayoutDashboard, label: 'Tổng Quan' },
                    { id: 'input', icon: BookOpen, label: 'Dữ Liệu Học Tập' },
                    { id: 'timeline', icon: CalendarIcon, label: 'Lịch Trình Tối Ưu', disabled: !result }
                ].map((item) => (
                    <button 
                        key={item.id}
                        onClick={() => !item.disabled && setCurrentView(item.id as any)}
                        disabled={item.disabled}
                        className={`w-full flex items-center p-4 rounded-2xl transition-all duration-200 group relative
                            ${currentView === item.id 
                                ? `${theme.light} ${theme.text} font-bold shadow-sm dark:bg-slate-800` 
                                : `text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400`}
                            ${item.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                        `}
                    >
                        <item.icon size={22} strokeWidth={currentView === item.id ? 2.5 : 2} />
                        <span className="hidden lg:block ml-4">{item.label}</span>
                        {currentView === item.id && (
                            <div className={`absolute right-2 w-1.5 h-1.5 rounded-full ${theme.bg} lg:hidden`}></div>
                        )}
                    </button>
                ))}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-center lg:justify-between items-center bg-slate-100 dark:bg-slate-800 p-2 rounded-2xl">
                     <button 
                        onClick={() => setIsDarkMode(!isDarkMode)}
                        className={`p-3 rounded-xl transition-all ${isDarkMode ? 'bg-slate-700 text-amber-400 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                     >
                        {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
                     </button>
                     
                     <div className="hidden lg:block w-px h-6 bg-slate-300 dark:bg-slate-700 mx-2"></div>

                     <button 
                        onClick={() => setShowThemeMenu(!showThemeMenu)}
                        className={`p-3 rounded-xl relative transition-all ${showThemeMenu ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
                     >
                        <Palette size={18} />
                        {showThemeMenu && (
                            <div className="absolute bottom-full left-0 mb-4 p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 flex gap-2 z-50 animate-in slide-in-from-bottom-2">
                                <div onClick={() => setThemeColor('green')} className="w-6 h-6 rounded-full bg-emerald-500 cursor-pointer hover:scale-110 transition"></div>
                                <div onClick={() => setThemeColor('blue')} className="w-6 h-6 rounded-full bg-blue-600 cursor-pointer hover:scale-110 transition"></div>
                                <div onClick={() => setThemeColor('violet')} className="w-6 h-6 rounded-full bg-violet-600 cursor-pointer hover:scale-110 transition"></div>
                                <div onClick={() => setThemeColor('orange')} className="w-6 h-6 rounded-full bg-orange-600 cursor-pointer hover:scale-110 transition"></div>
                            </div>
                        )}
                     </button>
                </div>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-20 lg:ml-72 p-6 lg:p-10 transition-all">
        {/* Header Section */}
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
                <h2 className="text-3xl font-bold tracking-tight mb-1 flex items-center gap-3">
                    {getGreeting()}, <span className={theme.text}>Pilot!</span>
                    <span className="text-2xl">👋</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                    {currentView === 'dashboard' && 'Hãy xem tổng quan năng lượng học tập của bạn.'}
                    {currentView === 'input' && 'Cập nhật lịch học để AI hỗ trợ bạn tốt nhất.'}
                    {currentView === 'timeline' && 'Lộ trình tối ưu cho ngày hôm nay.'}
                </p>
            </div>
            {result && currentView === 'dashboard' && (
                <div className={`hidden md:flex items-center gap-3 px-5 py-3 rounded-2xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                    <div className="flex flex-col items-end">
                        <span className="text-xs text-slate-400 font-bold uppercase">Mức độ Stress</span>
                        <span className={`font-bold ${theme.text}`}>{studentData.preferences.stressLevel}/10</span>
                    </div>
                    <div className={`w-12 h-12 rounded-full ${theme.light} flex items-center justify-center ${theme.text}`}>
                        <Zap size={24} fill="currentColor" className="opacity-20" />
                        <Zap size={24} className="absolute" />
                    </div>
                </div>
            )}
        </header>

        {loading ? (
            <div className="h-[60vh] flex flex-col items-center justify-center rounded-3xl bg-white/50 dark:bg-slate-900/50 backdrop-blur border border-slate-200 dark:border-slate-800">
                <div className="relative">
                    <div className={`w-20 h-20 rounded-full border-4 border-t-transparent animate-spin ${theme.text.replace('text-', 'border-')}`}></div>
                    <Sparkles className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 ${theme.text}`} />
                </div>
                <h2 className="text-2xl font-bold mt-8 mb-2">Đang thiết lập lộ trình...</h2>
                <p className="text-slate-500 text-center max-w-md">Hệ thống đang phân tích {studentData.schedule.length} môn học và {studentData.deadlines.length} deadline để tìm ra phương án tối ưu nhất.</p>
            </div>
        ) : error ? (
            <div className="p-8 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-3xl flex flex-col items-center text-center max-w-lg mx-auto mt-20">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mb-4">
                    <AlertTriangle size={32} />
                </div>
                <h3 className="text-xl font-bold text-red-900 dark:text-red-400 mb-2">Đã có lỗi xảy ra</h3>
                <p className="text-red-600 dark:text-red-300 mb-6">{error}</p>
                <button onClick={() => setCurrentView('input')} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition shadow-lg shadow-red-500/30">
                  Kiểm tra lại dữ liệu
                </button>
            </div>
        ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* DASHBOARD VIEW */}
                {currentView === 'dashboard' && (
                    <>
                        {!result ? (
                            <div className={`flex flex-col items-center justify-center py-20 px-4 text-center rounded-3xl border-2 border-dashed ${isDarkMode ? 'border-slate-800 bg-slate-900/30' : 'border-slate-200 bg-slate-50'}`}>
                                <div className={`w-24 h-24 rounded-full ${theme.light} flex items-center justify-center mb-6`}>
                                    <BookOpen className={`w-10 h-10 ${theme.text}`} />
                                </div>
                                <h3 className="text-2xl font-bold mb-3">Chưa có dữ liệu học tập</h3>
                                <p className="text-slate-500 mb-8 max-w-md mx-auto leading-relaxed">
                                    TimePilot cần biết thời khóa biểu và các bài tập sắp tới của bạn để thiết kế một lịch trình hoàn hảo.
                                </p>
                                <button 
                                    onClick={() => setCurrentView('input')}
                                    className={`px-8 py-4 ${theme.bg} text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-3`}
                                >
                                    <Sparkles size={20} />
                                    Bắt đầu ngay
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                {/* Left Column: Pressure Map & Feedback */}
                                <div className="xl:col-span-2 space-y-8">
                                    {/* Pulse Check / Feedback Loop */}
                                    <div className={`p-6 md:p-8 rounded-3xl border relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700' : 'bg-gradient-to-br from-white to-slate-50 border-white shadow-xl shadow-slate-200/50'}`}>
                                        <div className="relative z-10">
                                            <h3 className="text-lg font-bold mb-1">Cảm xúc hiện tại của bạn?</h3>
                                            <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">AI sẽ điều chỉnh lịch trình ngay lập tức dựa trên phản hồi của bạn.</p>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <button onClick={() => handleFeedback('tired')} className="group flex flex-col items-center p-4 rounded-2xl border border-transparent bg-white dark:bg-slate-800 shadow-sm hover:border-rose-200 hover:shadow-md transition-all">
                                                    <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-500 flex items-center justify-center mb-3 group-hover:scale-110 transition">
                                                        <Frown size={20} />
                                                    </div>
                                                    <span className="font-semibold text-rose-600 dark:text-rose-400 text-sm">Mệt mỏi</span>
                                                    <span className="text-xs text-slate-400 mt-1">Giảm tải ngay</span>
                                                </button>

                                                <button onClick={() => handleFeedback('balance')} className="group flex flex-col items-center p-4 rounded-2xl border border-transparent bg-white dark:bg-slate-800 shadow-sm hover:border-blue-200 hover:shadow-md transition-all">
                                                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 flex items-center justify-center mb-3 group-hover:scale-110 transition">
                                                        <Smile size={20} />
                                                    </div>
                                                    <span className="font-semibold text-blue-600 dark:text-blue-400 text-sm">Bình thường</span>
                                                    <span className="text-xs text-slate-400 mt-1">Duy trì tiến độ</span>
                                                </button>

                                                <button onClick={() => handleFeedback('focus')} className="group flex flex-col items-center p-4 rounded-2xl border border-transparent bg-white dark:bg-slate-800 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all">
                                                    <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 flex items-center justify-center mb-3 group-hover:scale-110 transition">
                                                        <Zap size={20} />
                                                    </div>
                                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-sm">Hưng phấn</span>
                                                    <span className="text-xs text-slate-400 mt-1">Tăng cường độ</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Chart */}
                                    <PressureMap data={result.pressureMap} isDarkMode={isDarkMode} />

                                    {/* AI Suggestions */}
                                    <div className={`p-6 md:p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-lg shadow-slate-100'}`}>
                                        <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                                            <Sparkles className={`w-5 h-5 ${theme.text}`} /> 
                                            Chiến lược học tập
                                        </h3>
                                        <div className="space-y-4">
                                            {result.suggestions.map((sug, i) => (
                                                <div key={i} className="flex gap-4 items-start">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1 ${theme.light} ${theme.text}`}>
                                                        {i + 1}
                                                    </div>
                                                    <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{sug}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Profile & Stats */}
                                <div className="space-y-8">
                                    {/* Persona Card */}
                                    <div className={`p-6 rounded-3xl relative overflow-hidden ${theme.bg} text-white shadow-xl shadow-${themeColor}-500/20`}>
                                        <div className="absolute top-0 right-0 p-6 opacity-20">
                                            <UserCircle size={100} />
                                        </div>
                                        <div className="relative z-10">
                                            <div className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur text-xs font-bold mb-4 border border-white/30">
                                                HỒ SƠ HÀNH VI
                                            </div>
                                            <h2 className="text-2xl font-bold mb-2">{result.studentPersona.type}</h2>
                                            <p className="text-white/90 text-sm mb-4 leading-relaxed opacity-90">{result.studentPersona.description}</p>
                                            <div className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-sm">
                                                <span className="font-bold opacity-75 text-xs block mb-1">CHIẾN LƯỢC</span>
                                                {result.studentPersona.strategy}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bias Check */}
                                    <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-lg shadow-slate-100'}`}>
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                                                <Scale className="w-5 h-5 text-slate-500" />
                                            </div>
                                            <h3 className="font-bold text-slate-700 dark:text-slate-200">Kiểm tra công bằng</h3>
                                        </div>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 italic leading-relaxed border-l-2 border-slate-200 dark:border-slate-700 pl-4 py-1">
                                            "{result.biasCheck}"
                                        </p>
                                    </div>

                                    {/* CTA */}
                                    <button 
                                        onClick={() => setCurrentView('timeline')}
                                        className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 transition-all font-bold group border border-dashed hover:border-solid ${isDarkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-white hover:shadow-xl hover:border-transparent bg-slate-50 text-slate-600'}`}
                                    >
                                        Xem lịch trình chi tiết
                                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* INPUT VIEW */}
                {currentView === 'input' && (
                    <DataInput initialData={studentData} onSave={(d) => handleOptimization(d)} themeColor={themeColor} />
                )}

                {/* TIMELINE VIEW */}
                {currentView === 'timeline' && result && (
                    <Timeline plans={result.timeline} />
                )}
            </div>
        )}
      </main>
    </div>
  );
};

export default App;