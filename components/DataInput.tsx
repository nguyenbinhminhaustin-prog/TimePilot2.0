import React, { useState } from 'react';
import { Plus, Trash2, Save, Book, Calendar, Settings, Clock, AlertCircle } from 'lucide-react';
import { Difficulty, StudentData, ScheduleItem, Deadline } from '../types';

interface DataInputProps {
  initialData: StudentData;
  onSave: (data: StudentData) => void;
  themeColor: string;
}

const DataInput: React.FC<DataInputProps> = ({ initialData, onSave, themeColor }) => {
  const [activeTab, setActiveTab] = useState<'schedule' | 'deadlines' | 'prefs'>('schedule');
  const [schedule, setSchedule] = useState<ScheduleItem[]>(initialData.schedule);
  const [deadlines, setDeadlines] = useState<Deadline[]>(initialData.deadlines);
  const [stressLevel, setStressLevel] = useState(initialData.preferences.stressLevel);
  const [studyGoal, setStudyGoal] = useState(initialData.preferences.studyGoal);

  const uid = () => Math.random().toString(36).substr(2, 9);

  const getThemeColors = () => {
    switch(themeColor) {
      case 'blue': return { bg: 'bg-blue-600', text: 'text-blue-600', light: 'bg-blue-50' };
      case 'violet': return { bg: 'bg-violet-600', text: 'text-violet-600', light: 'bg-violet-50' };
      case 'orange': return { bg: 'bg-orange-600', text: 'text-orange-600', light: 'bg-orange-50' };
      default: return { bg: 'bg-emerald-600', text: 'text-emerald-600', light: 'bg-emerald-50' };
    }
  };
  
  const theme = getThemeColors();

  // Handlers
  const addScheduleItem = () => {
    setSchedule([...schedule, { id: uid(), day: 'Monday', subject: '', startTime: '09:00', durationMinutes: 60, difficulty: Difficulty.Medium }]);
  };
  const updateSchedule = (id: string, field: keyof ScheduleItem, value: any) => {
    setSchedule(schedule.map(item => item.id === id ? { ...item, [field]: value } : item));
  };
  const removeSchedule = (id: string) => setSchedule(schedule.filter(item => item.id !== id));

  const addDeadline = () => {
    setDeadlines([...deadlines, { id: uid(), title: '', dueDate: new Date().toISOString().split('T')[0], priority: 'Medium', estimatedHours: 2 }]);
  };
  const updateDeadline = (id: string, field: keyof Deadline, value: any) => {
    setDeadlines(deadlines.map(item => item.id === id ? { ...item, [field]: value } : item));
  };
  const removeDeadline = (id: string) => setDeadlines(deadlines.filter(item => item.id !== id));

  const handleSave = () => {
    onSave({ schedule, deadlines, preferences: { stressLevel, freeTimePerDay: 4, studyGoal } });
  };

  const dayMap: Record<string, string> = { 'Monday': 'Thứ 2', 'Tuesday': 'Thứ 3', 'Wednesday': 'Thứ 4', 'Thursday': 'Thứ 5', 'Friday': 'Thứ 6', 'Saturday': 'Thứ 7', 'Sunday': 'Chủ Nhật' };
  const difficultyMap: Record<string, string> = { 'Easy': 'Dễ', 'Medium': 'Vừa', 'Hard': 'Khó', 'Extreme': 'Cực' };
  const priorityMap: Record<string, string> = { 'Low': 'Thấp', 'Medium': 'Vừa', 'High': 'Cao' };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Navigation Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 inline-flex shadow-sm">
            {[
                { id: 'schedule', label: 'Thời khóa biểu', icon: Book },
                { id: 'deadlines', label: 'Hạn chót & Bài tập', icon: Calendar },
                { id: 'prefs', label: 'Mục tiêu', icon: Settings }
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                        activeTab === tab.id 
                        ? `${theme.bg} text-white shadow-md` 
                        : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                >
                    <tab.icon size={16} />
                    {tab.label}
                </button>
            ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none p-6 md:p-8 min-h-[400px]">
        
        {activeTab === 'schedule' && (
          <div className="animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Lịch học cố định</h3>
              <button onClick={addScheduleItem} className={`flex items-center gap-2 px-4 py-2 ${theme.light} ${theme.text} rounded-xl text-sm font-bold hover:brightness-95 transition`}>
                <Plus size={18} /> Thêm môn học
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {schedule.map(item => (
                  <div key={item.id} className="relative group bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 transition-all">
                    <button onClick={() => removeSchedule(item.id)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash2 size={16}/></button>
                    
                    <div className="mb-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Môn học</label>
                        <input type="text" placeholder="Nhập tên môn..." value={item.subject} onChange={e => updateSchedule(item.id, 'subject', e.target.value)} className="w-full bg-transparent text-lg font-bold text-slate-800 dark:text-white placeholder-slate-300 focus:outline-none border-b border-transparent focus:border-slate-300" />
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                             <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Thứ</label>
                             <select value={item.day} onChange={e => updateSchedule(item.id, 'day', e.target.value)} className="w-full bg-white dark:bg-slate-900 p-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 outline-none">
                                {Object.keys(dayMap).map(d => <option key={d} value={d}>{dayMap[d]}</option>)}
                             </select>
                        </div>
                        <div>
                             <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Bắt đầu</label>
                             <input type="time" value={item.startTime} onChange={e => updateSchedule(item.id, 'startTime', e.target.value)} className="w-full bg-white dark:bg-slate-900 p-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 outline-none" />
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <div className="flex-1">
                             <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Thời lượng (phút)</label>
                             <input type="number" value={item.durationMinutes} onChange={e => updateSchedule(item.id, 'durationMinutes', Number(e.target.value))} className="w-full bg-white dark:bg-slate-900 p-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 outline-none" />
                        </div>
                        <div className="flex-1">
                             <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Độ khó</label>
                             <select value={item.difficulty} onChange={e => updateSchedule(item.id, 'difficulty', e.target.value)} className="w-full bg-white dark:bg-slate-900 p-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 outline-none">
                                {Object.keys(difficultyMap).map(d => <option key={d} value={d}>{difficultyMap[d]}</option>)}
                             </select>
                        </div>
                    </div>
                  </div>
                ))}
                {schedule.length === 0 && (
                    <div className="col-span-full text-center py-10 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                        Chưa có môn học nào. Hãy thêm môn học mới!
                    </div>
                )}
            </div>
          </div>
        )}

        {activeTab === 'deadlines' && (
          <div className="animate-in fade-in duration-300">
             <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Bài tập cần làm</h3>
              <button onClick={addDeadline} className={`flex items-center gap-2 px-4 py-2 ${theme.light} ${theme.text} rounded-xl text-sm font-bold hover:brightness-95 transition`}>
                <Plus size={18} /> Thêm việc mới
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {deadlines.map(item => (
                  <div key={item.id} className="relative group bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 transition-all flex flex-col">
                    <button onClick={() => removeDeadline(item.id)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash2 size={16}/></button>
                    
                    <div className="flex-1 mb-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Nhiệm vụ</label>
                        <input type="text" placeholder="Tên bài tập..." value={item.title} onChange={e => updateDeadline(item.id, 'title', e.target.value)} className="w-full bg-transparent text-lg font-bold text-slate-800 dark:text-white placeholder-slate-300 focus:outline-none border-b border-transparent focus:border-slate-300" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                         <div>
                             <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Hạn chót</label>
                             <input type="date" value={item.dueDate} onChange={e => updateDeadline(item.id, 'dueDate', e.target.value)} className="w-full bg-white dark:bg-slate-900 p-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 outline-none" />
                        </div>
                        <div>
                             <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Ước lượng (Giờ)</label>
                             <input type="number" value={item.estimatedHours} onChange={e => updateDeadline(item.id, 'estimatedHours', Number(e.target.value))} className="w-full bg-white dark:bg-slate-900 p-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 outline-none" />
                        </div>
                        <div className="col-span-2">
                             <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Độ ưu tiên</label>
                             <div className="flex bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-600 p-1">
                                {Object.keys(priorityMap).map(p => (
                                    <button 
                                        key={p} 
                                        onClick={() => updateDeadline(item.id, 'priority', p)}
                                        className={`flex-1 text-xs py-1.5 rounded-md font-medium transition ${item.priority === p ? `${theme.bg} text-white` : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                    >
                                        {priorityMap[p]}
                                    </button>
                                ))}
                             </div>
                        </div>
                    </div>
                  </div>
                ))}
                 {deadlines.length === 0 && (
                    <div className="col-span-full text-center py-10 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                        Không có deadline nào? Tuyệt vời!
                    </div>
                )}
            </div>
          </div>
        )}

        {activeTab === 'prefs' && (
          <div className="max-w-md mx-auto py-6 animate-in fade-in duration-300">
             <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Mức độ Stress hiện tại</label>
                    <span className={`px-3 py-1 rounded-full ${theme.bg} text-white font-bold text-sm`}>{stressLevel}/10</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={stressLevel} 
                  onChange={(e) => setStressLevel(Number(e.target.value))}
                  className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-current text-emerald-500"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-2 font-medium">
                    <span>Rất thoải mái</span>
                    <span>Cực kỳ căng thẳng</span>
                </div>
             </div>
             
             <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-3 block">Mục tiêu chính của bạn là gì?</label>
                <textarea 
                  value={studyGoal}
                  onChange={(e) => setStudyGoal(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-slate-800 dark:text-white focus:border-emerald-500 focus:outline-none transition-colors"
                  placeholder="Ví dụ: Đạt điểm A môn Toán, hoàn thành dự án trước thứ 6..."
                  rows={4}
                />
             </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-end">
        <button 
          onClick={handleSave}
          className={`flex items-center gap-3 px-8 py-4 ${theme.bg} text-white font-bold rounded-2xl transition transform hover:-translate-y-1 shadow-xl hover:shadow-2xl`}
        >
          <Save size={20} /> 
          Lưu & Tối ưu hóa Lịch trình
        </button>
      </div>
    </div>
  );
};

export default DataInput;