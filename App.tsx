
import React, { useState, useEffect, useCallback } from 'react';
import { 
  AppSection, 
  UserData, 
  Task, 
  FinancialGoal, 
  HabitCompletion, 
  Reminder, 
  FutureGoal 
} from './types';
import { MOTIVATIONAL_QUOTES, DEFAULT_HABITS } from './constants';
import { loadUserData, saveUserData } from './services/storage';
import { requestNotificationPermission, sendNotification } from './services/notifications';
import { 
  CheckCircle2, 
  Circle, 
  Plus, 
  Trash2, 
  Camera, 
  Calendar, 
  Clock, 
  ChevronRight, 
  Target, 
  Droplets, 
  ArrowLeft,
  LayoutDashboard,
  TreeDeciduous,
  Leaf,
  User
} from './components/Icons';

// --- Sub-components ---

const LoginScreen: React.FC<{ onLogin: (name: string) => void }> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) onLogin(name);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-olive-50">
      <div className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-xl shadow-olive-200/50">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-olive-100 rounded-full flex items-center justify-center mb-4">
            <Leaf className="text-olive-600 w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-olive-800">رفيقي</h1>
          <p className="text-olive-400 mt-2">لنرتّب شتاتك معاً</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-olive-700 mb-1 mr-1">الاسم</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border-none bg-olive-50 focus:ring-2 focus:ring-olive-500 transition-all outline-none" 
              placeholder="ادخل اسمك"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-olive-700 mb-1 mr-1">كلمة المرور</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border-none bg-olive-50 focus:ring-2 focus:ring-olive-500 transition-all outline-none"
              placeholder="••••••••"
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-olive-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-olive-700 active:scale-95 transition-all mt-4 shadow-lg shadow-olive-200"
          >
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Main Application ---

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentSection, setCurrentSection] = useState<AppSection>(AppSection.HOME);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [motivation, setMotivation] = useState("");

  // Initialize data
  useEffect(() => {
    const saved = loadUserData();
    if (saved) {
      setUserData(saved);
      setIsLoggedIn(true);
    }

    // Set daily motivation
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const quote = MOTIVATIONAL_QUOTES[dayOfYear % MOTIVATIONAL_QUOTES.length];
    setMotivation(quote);

    requestNotificationPermission();
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (userData) {
      saveUserData(userData);
    }
  }, [userData]);

  // Daily notification on load
  useEffect(() => {
    if (isLoggedIn && motivation) {
      sendNotification("رفيقي", motivation);
    }
  }, [isLoggedIn, motivation]);

  const handleLogin = (name: string) => {
    const initialData: UserData = {
      name,
      tasks: [],
      financialGoals: [],
      habits: {},
      reminders: [],
      futureGoals: [],
      lastLogin: new Date().toISOString()
    };
    setUserData(initialData);
    setIsLoggedIn(true);
  };

  const updateData = <K extends keyof UserData>(key: K, value: UserData[K]) => {
    setUserData(prev => prev ? ({ ...prev, [key]: value }) : null);
  };

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const renderSection = () => {
    switch (currentSection) {
      case AppSection.HOME: return <HomeSection userData={userData!} setCurrentSection={setCurrentSection} motivation={motivation} />;
      case AppSection.TASKS: return <TasksSection tasks={userData!.tasks} setTasks={(tasks) => updateData('tasks', tasks)} onBack={() => setCurrentSection(AppSection.HOME)} />;
      case AppSection.FINANCIAL: return <FinancialSection goals={userData!.financialGoals} setGoals={(goals) => updateData('financialGoals', goals)} onBack={() => setCurrentSection(AppSection.HOME)} />;
      case AppSection.HABITS: return <HabitsSection habitHistory={userData!.habits} setHabitHistory={(habits) => updateData('habits', habits)} onBack={() => setCurrentSection(AppSection.HOME)} />;
      case AppSection.REMINDERS: return <RemindersSection reminders={userData!.reminders} setReminders={(reminders) => updateData('reminders', reminders)} onBack={() => setCurrentSection(AppSection.HOME)} />;
      case AppSection.FUTURE: return <FutureSection futureGoals={userData!.futureGoals} setFutureGoals={(goals) => updateData('futureGoals', goals)} onBack={() => setCurrentSection(AppSection.HOME)} />;
      case AppSection.PROGRESS: return <ProgressSection userData={userData!} onBack={() => setCurrentSection(AppSection.HOME)} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-olive-50">
      {renderSection()}
    </div>
  );
};

// --- SECTION: Home ---
const HomeSection: React.FC<{ 
  userData: UserData; 
  setCurrentSection: (s: AppSection) => void; 
  motivation: string;
}> = ({ userData, setCurrentSection, motivation }) => {
  return (
    <div className="flex-1 p-6 flex flex-col animate-fade-in">
      <header className="mb-8 mt-4">
        <p className="text-olive-400 text-sm font-medium">أهلاً بك اليوم، فلنرتّب شتاتك</p>
        <h1 className="text-3xl font-bold text-olive-900">{userData.name} 🌿</h1>
      </header>

      {/* Daily Motivation Card */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-olive-100 mb-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
          <Leaf className="w-12 h-12 text-olive-600" />
        </div>
        <p className="text-olive-600 italic text-lg leading-relaxed relative z-10">"{motivation}"</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-2 gap-4 flex-1 content-start">
        <HomeCard icon={<CheckCircle2 className="w-6 h-6"/>} label="المهام اليومية" color="bg-blue-50 text-blue-600" onClick={() => setCurrentSection(AppSection.TASKS)} />
        <HomeCard icon={<Target className="w-6 h-6"/>} label="الأهداف المادية" color="bg-amber-50 text-amber-600" onClick={() => setCurrentSection(AppSection.FINANCIAL)} />
        <HomeCard icon={<Droplets className="w-6 h-6"/>} label="العادات اليومية" color="bg-emerald-50 text-emerald-600" onClick={() => setCurrentSection(AppSection.HABITS)} />
        <HomeCard icon={<Clock className="w-6 h-6"/>} label="ذكرني لاحقاً" color="bg-indigo-50 text-indigo-600" onClick={() => setCurrentSection(AppSection.REMINDERS)} />
        <HomeCard icon={<User className="w-6 h-6"/>} label="من أنا بعد سنة؟" color="bg-rose-50 text-rose-600" onClick={() => setCurrentSection(AppSection.FUTURE)} />
        <HomeCard icon={<TreeDeciduous className="w-6 h-6"/>} label="شجرة النمو" color="bg-olive-100 text-olive-700" onClick={() => setCurrentSection(AppSection.PROGRESS)} />
      </div>
    </div>
  );
};

const HomeCard: React.FC<{ icon: React.ReactNode; label: string; color: string; onClick: () => void }> = ({ icon, label, color, onClick }) => (
  <button 
    onClick={onClick}
    className={`p-6 rounded-3xl flex flex-col items-center justify-center text-center gap-3 active:scale-95 transition-transform bg-white shadow-sm border border-olive-50 hover:shadow-md`}
  >
    <div className={`p-3 rounded-2xl ${color}`}>{icon}</div>
    <span className="font-semibold text-olive-800 text-sm">{label}</span>
  </button>
);

// --- SECTION: Tasks ---
const TasksSection: React.FC<{ tasks: Task[]; setTasks: (t: Task[]) => void; onBack: () => void }> = ({ tasks, setTasks, onBack }) => {
  const [showModal, setShowModal] = useState(false);
  const [newTaskText, setNewTaskText] = useState("");

  const addTask = () => {
    if (!newTaskText.trim()) return;
    setTasks([{ id: Date.now().toString(), text: newTaskText, completed: false, createdAt: Date.now() }, ...tasks]);
    setNewTaskText("");
    setShowModal(false);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="flex-1 flex flex-col">
      <header className="p-6 flex items-center gap-4 bg-white shadow-sm">
        <button onClick={onBack} className="p-2 hover:bg-olive-50 rounded-xl"><ArrowLeft className="w-6 h-6 text-olive-600"/></button>
        <h2 className="text-xl font-bold text-olive-900">المهام اليومية</h2>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
        {tasks.length === 0 && (
          <div className="text-center mt-12 text-olive-400">لا توجد مهام حالياً. أضف شيئاً لنبدأ!</div>
        )}
        {tasks.map(task => (
          <div 
            key={task.id} 
            className={`flex items-center gap-4 p-4 rounded-2xl bg-white shadow-sm transition-all border border-transparent ${task.completed ? 'opacity-60 bg-olive-50' : 'hover:border-olive-200'}`}
          >
            <button onClick={() => toggleTask(task.id)} className="text-olive-500">
              {task.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
            </button>
            <span className={`flex-1 text-olive-800 transition-all ${task.completed ? 'line-through decoration-olive-300' : ''}`}>
              {task.text}
            </span>
            <button onClick={() => deleteTask(task.id)} className="text-red-300 hover:text-red-500 transition-colors">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>

      <button 
        onClick={() => setShowModal(true)}
        className="fixed bottom-6 left-6 w-14 h-14 bg-olive-600 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-olive-700 active:scale-90 transition-all"
      >
        <Plus className="w-8 h-8" />
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-slide-up">
            <h3 className="text-lg font-bold mb-4 text-olive-900">مهمة جديدة</h3>
            <textarea 
              autoFocus
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="ماذا تريد أن تنجز اليوم؟"
              className="w-full p-4 bg-olive-50 rounded-2xl mb-4 h-32 outline-none focus:ring-2 focus:ring-olive-500 resize-none"
            />
            <div className="flex gap-3">
              <button 
                onClick={addTask}
                className="flex-1 bg-olive-600 text-white py-3 rounded-xl font-bold hover:bg-olive-700 transition-colors"
              >
                حفظ المهمة
              </button>
              <button 
                onClick={() => setShowModal(false)}
                className="px-6 py-3 border border-olive-200 text-olive-600 rounded-xl font-bold hover:bg-olive-50 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- SECTION: Financial Goals ---
const FinancialSection: React.FC<{ goals: FinancialGoal[]; setGoals: (g: FinancialGoal[]) => void; onBack: () => void }> = ({ goals, setGoals, onBack }) => {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [image, setImage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addGoal = () => {
    if (!name.trim() || !amount) return;
    setGoals([{ id: Date.now().toString(), name, amount: parseFloat(amount), image, createdAt: Date.now() }, ...goals]);
    setName(""); setAmount(""); setImage(null); setShowModal(false);
  };

  return (
    <div className="flex-1 flex flex-col">
      <header className="p-6 flex items-center gap-4 bg-white shadow-sm">
        <button onClick={onBack} className="p-2 hover:bg-olive-50 rounded-xl"><ArrowLeft className="w-6 h-6 text-olive-600"/></button>
        <h2 className="text-xl font-bold text-olive-900">الأهداف المادية</h2>
      </header>

      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 gap-4 custom-scrollbar">
        {goals.map(goal => (
          <div key={goal.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-olive-50 flex flex-col sm:flex-row">
            <div className="h-48 sm:h-auto sm:w-40 bg-olive-100 flex-shrink-0">
              {goal.image ? (
                <img src={goal.image} alt={goal.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Target className="w-12 h-12 text-olive-300"/></div>
              )}
            </div>
            <div className="p-5 flex-1 flex flex-col justify-center">
              <h4 className="text-lg font-bold text-olive-900">{goal.name}</h4>
              <p className="text-2xl font-black text-olive-600 mt-1">{goal.amount.toLocaleString()} <small className="text-sm font-normal text-olive-400">ر.س</small></p>
              <div className="flex justify-end mt-4">
                <button onClick={() => setGoals(goals.filter(g => g.id !== goal.id))} className="text-red-300 hover:text-red-500"><Trash2 className="w-5 h-5"/></button>
              </div>
            </div>
          </div>
        ))}
        {goals.length === 0 && <div className="text-center py-20 text-olive-400">حدد أهدافك المالية لنصل إليها معاً</div>}
      </div>

      <button 
        onClick={() => setShowModal(true)}
        className="fixed bottom-6 left-6 w-14 h-14 bg-olive-600 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-olive-700 active:scale-90 transition-all"
      >
        <Plus className="w-8 h-8" />
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl">
            <h3 className="text-xl font-bold mb-6 text-olive-900 text-center">هدف جديد</h3>
            
            <div className="space-y-4">
              <div 
                className="w-full h-40 bg-olive-50 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-olive-200 cursor-pointer overflow-hidden relative"
                onClick={() => document.getElementById('fileInput')?.click()}
              >
                {image ? (
                  <img src={image} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Camera className="w-8 h-8 text-olive-300 mb-2" />
                    <span className="text-sm text-olive-400">أضف صورة للهدف</span>
                  </>
                )}
                <input id="fileInput" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </div>

              <input 
                value={name} onChange={(e) => setName(e.target.value)}
                placeholder="اسم الهدف (مثلاً: سيارة الأحلام)"
                className="w-full px-4 py-3 bg-olive-50 rounded-xl outline-none focus:ring-2 focus:ring-olive-500"
              />
              <input 
                type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                placeholder="المبلغ المطلوب"
                className="w-full px-4 py-3 bg-olive-50 rounded-xl outline-none focus:ring-2 focus:ring-olive-500"
              />
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={addGoal} className="flex-1 bg-olive-600 text-white py-4 rounded-2xl font-bold hover:bg-olive-700">إضافة الهدف</button>
              <button onClick={() => setShowModal(false)} className="px-6 py-4 border border-olive-200 text-olive-600 rounded-2xl font-bold hover:bg-olive-50">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- SECTION: Habits ---
const HabitsSection: React.FC<{ habitHistory: HabitCompletion; setHabitHistory: (h: HabitCompletion) => void; onBack: () => void }> = ({ habitHistory, setHabitHistory, onBack }) => {
  const today = new Date().toISOString().split('T')[0];
  const todayHabits = habitHistory[today] || {};

  const toggleHabit = (habitId: string) => {
    const newDayStatus = { ...todayHabits, [habitId]: !todayHabits[habitId] };
    setHabitHistory({ ...habitHistory, [today]: newDayStatus });
  };

  return (
    <div className="flex-1 flex flex-col">
      <header className="p-6 flex items-center gap-4 bg-white shadow-sm">
        <button onClick={onBack} className="p-2 hover:bg-olive-50 rounded-xl"><ArrowLeft className="w-6 h-6 text-olive-600"/></button>
        <h2 className="text-xl font-bold text-olive-900">العادات اليومية</h2>
      </header>

      <div className="p-6">
        <div className="bg-olive-600 p-6 rounded-3xl text-white mb-8">
          <p className="text-olive-100 text-sm">عاداتك ليوم {new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h3 className="text-2xl font-bold mt-1">بصمة يومك 🌿</h3>
        </div>

        <div className="space-y-3">
          {DEFAULT_HABITS.map(habit => (
            <button 
              key={habit.id}
              onClick={() => toggleHabit(habit.id)}
              className={`w-full flex items-center justify-between p-5 rounded-2xl transition-all border ${todayHabits[habit.id] ? 'bg-olive-100 border-olive-200' : 'bg-white border-olive-50 hover:border-olive-200'}`}
            >
              <span className={`font-semibold ${todayHabits[habit.id] ? 'text-olive-800' : 'text-olive-600'}`}>{habit.label}</span>
              <div className={`p-1 rounded-full ${todayHabits[habit.id] ? 'text-olive-600' : 'text-olive-200'}`}>
                {todayHabits[habit.id] ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- SECTION: Reminders ---
const RemindersSection: React.FC<{ reminders: Reminder[]; setReminders: (r: Reminder[]) => void; onBack: () => void }> = ({ reminders, setReminders, onBack }) => {
  const [showModal, setShowModal] = useState(false);
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const addReminder = () => {
    if (!text.trim() || !date || !time) return;
    const newReminder: Reminder = { id: Date.now().toString(), text, dateTime: `${date}T${time}`, notified: false };
    setReminders([newReminder, ...reminders]);
    setText(""); setDate(""); setTime(""); setShowModal(false);
    
    // In a real PWA, you'd use a background worker for this. 
    // Here we simulate for demo when user is on the app.
    const delay = new Date(newReminder.dateTime).getTime() - Date.now();
    if (delay > 0) {
      setTimeout(() => {
        sendNotification("تذكير من رفيقي", newReminder.text);
      }, delay);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <header className="p-6 flex items-center gap-4 bg-white shadow-sm">
        <button onClick={onBack} className="p-2 hover:bg-olive-50 rounded-xl"><ArrowLeft className="w-6 h-6 text-olive-600"/></button>
        <h2 className="text-xl font-bold text-olive-900">ذكرني لاحقاً</h2>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {reminders.map(rem => (
          <div key={rem.id} className="p-5 bg-white rounded-3xl border border-olive-50 shadow-sm flex items-start gap-4">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-500"><Clock className="w-6 h-6"/></div>
            <div className="flex-1">
              <p className="font-semibold text-olive-800 mb-2">{rem.text}</p>
              <div className="flex gap-4 text-xs text-olive-400">
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {new Date(rem.dateTime).toLocaleDateString()}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {new Date(rem.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
            <button onClick={() => setReminders(reminders.filter(r => r.id !== rem.id))} className="text-red-300 hover:text-red-500"><Trash2 className="w-4 h-4"/></button>
          </div>
        ))}
        {reminders.length === 0 && <div className="text-center py-20 text-olive-400">لن ننسى مواعيدك الهامة بعد اليوم</div>}
      </div>

      <button onClick={() => setShowModal(true)} className="fixed bottom-6 left-6 w-14 h-14 bg-olive-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><Plus/></button>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6">
            <h3 className="text-xl font-bold mb-6 text-olive-900">إضافة تذكير</h3>
            <div className="space-y-4">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="بماذا تود أن نذكرك؟" className="w-full px-4 py-3 bg-olive-50 rounded-xl outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-4 py-3 bg-olive-50 rounded-xl outline-none" />
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full px-4 py-3 bg-olive-50 rounded-xl outline-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={addReminder} className="flex-1 bg-olive-600 text-white py-4 rounded-2xl font-bold">حفظ</button>
              <button onClick={() => setShowModal(false)} className="px-6 py-4 border border-olive-200 text-olive-600 rounded-2xl font-bold">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- SECTION: Future Me ---
const FutureSection: React.FC<{ futureGoals: FutureGoal[]; setFutureGoals: (f: FutureGoal[]) => void; onBack: () => void }> = ({ futureGoals, setFutureGoals, onBack }) => {
  const [newGoal, setNewGoal] = useState("");

  const addGoal = () => {
    if (!newGoal.trim()) return;
    setFutureGoals([...futureGoals, { id: Date.now().toString(), text: newGoal }]);
    setNewGoal("");
  };

  return (
    <div className="flex-1 flex flex-col">
      <header className="p-6 flex items-center gap-4 bg-white shadow-sm">
        <button onClick={onBack} className="p-2 hover:bg-olive-50 rounded-xl"><ArrowLeft className="w-6 h-6 text-olive-600"/></button>
        <h2 className="text-xl font-bold text-olive-900">من أنا بعد سنة؟</h2>
      </header>

      <div className="p-6">
        <div className="bg-gradient-to-br from-rose-400 to-rose-500 p-8 rounded-3xl text-white shadow-lg mb-8">
          <h3 className="text-2xl font-bold">رسالة إلى المستقبل ✉️</h3>
          <p className="mt-2 text-rose-50 opacity-90 leading-relaxed">اكتب طموحاتك، أهدافك، وما تود أن تصبح عليه. تخيل نفسك بعد 365 يوماً من الآن.</p>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2">
            <input 
              value={newGoal} onChange={(e) => setNewGoal(e.target.value)}
              placeholder="اكتب هدفاً مستقبلياً..."
              className="flex-1 px-4 py-4 bg-white rounded-2xl border border-olive-100 outline-none focus:ring-2 focus:ring-rose-400 shadow-sm"
            />
            <button onClick={addGoal} className="px-6 bg-rose-500 text-white rounded-2xl font-bold shadow-lg shadow-rose-100"><Plus/></button>
          </div>

          <div className="space-y-3 pt-4">
            {futureGoals.map(goal => (
              <div key={goal.id} className="p-4 bg-white border-r-4 border-rose-400 rounded-2xl shadow-sm flex justify-between items-center group">
                <span className="text-olive-800 font-medium">{goal.text}</span>
                <button onClick={() => setFutureGoals(futureGoals.filter(g => g.id !== goal.id))} className="text-red-200 group-hover:text-red-400 transition-colors"><Trash2 className="w-5 h-5"/></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- SECTION: Progress ---
const ProgressSection: React.FC<{ userData: UserData; onBack: () => void }> = ({ userData, onBack }) => {
  const completedTasks = userData.tasks.filter(t => t.completed).length;
  
  // Calculate habit completions for current week
  const getHabitStats = () => {
    let count = 0;
    Object.values(userData.habits).forEach(day => {
      Object.values(day).forEach(completed => { if (completed) count++; });
    });
    return count;
  };

  const habitPoints = getHabitStats();
  const totalPoints = completedTasks + habitPoints;
  const level = Math.floor(totalPoints / 10) + 1;
  const progressToNextLevel = (totalPoints % 10) * 10;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto">
      <header className="p-6 flex items-center gap-4 bg-white shadow-sm sticky top-0 z-10">
        <button onClick={onBack} className="p-2 hover:bg-olive-50 rounded-xl"><ArrowLeft className="w-6 h-6 text-olive-600"/></button>
        <h2 className="text-xl font-bold text-olive-900">تقدمي ونموي</h2>
      </header>

      <div className="p-6">
        <div className="bg-white rounded-[40px] p-8 shadow-sm border border-olive-100 flex flex-col items-center mb-8">
          <div className="relative w-48 h-64 flex items-end justify-center">
            {/* Visual Tree Representation */}
            <div className="absolute bottom-0 w-8 bg-amber-800/80 rounded-t-xl" style={{ height: '40px' }} />
            <div className="flex flex-col items-center">
              {/* Leaves/Growth segments based on totalPoints */}
              {[...Array(Math.min(level, 12))].map((_, i) => (
                <div 
                  key={i} 
                  className="tree-segment bg-olive-500 rounded-full mb-[-15px]"
                  style={{ 
                    width: `${60 + i * 15}px`, 
                    height: `${40 + i * 5}px`,
                    opacity: 1 - i * 0.05,
                    zIndex: 10 - i
                  }}
                />
              ))}
            </div>
            <div className="absolute top-[-20px] left-[-20px] bg-olive-100 px-4 py-2 rounded-2xl text-olive-700 font-bold text-sm shadow-sm border border-olive-200">
              مستوى {level}
            </div>
          </div>
          <p className="mt-8 text-olive-800 font-bold text-xl">شجرة نموك تزدهر!</p>
          <p className="text-olive-400 text-sm mt-1">لقد أنجزت الكثير في رحلة ترتيب شتاتك.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <StatBox label="مهام منجزة" value={completedTasks} icon={<CheckCircle2 className="w-5 h-5"/>} color="text-blue-600" />
          <StatBox label="عادات متبعة" value={habitPoints} icon={<Droplets className="w-5 h-5"/>} color="text-emerald-600" />
        </div>

        <div className="mt-8 bg-white p-6 rounded-3xl border border-olive-50">
          <div className="flex justify-between items-center mb-4">
            <span className="text-olive-700 font-bold">التقدم نحو المستوى التالي</span>
            <span className="text-olive-400 text-sm">{progressToNextLevel}%</span>
          </div>
          <div className="w-full h-4 bg-olive-50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-olive-500 transition-all duration-1000" 
              style={{ width: `${progressToNextLevel}%` }}
            />
          </div>
          <p className="text-xs text-olive-400 mt-4 text-center leading-relaxed">
            كل مهمة أو عادة تزيد من طول أغصانك. استمر بصبر وهدوء.
          </p>
        </div>
      </div>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: number; icon: React.ReactNode; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-6 rounded-3xl border border-olive-50 shadow-sm flex flex-col gap-2">
    <div className={`p-2 w-fit rounded-xl bg-olive-50 ${color}`}>{icon}</div>
    <span className="text-olive-400 text-xs font-medium">{label}</span>
    <span className="text-2xl font-black text-olive-900">{value}</span>
  </div>
);

export default App;
