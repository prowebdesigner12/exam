import { Class, Exam, Question, Student, Result } from './types';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  FileText, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit, 
  CheckCircle, 
  XCircle,
  Clock,
  ChevronRight,
  Upload,
  Download,
  Eye,
  BarChart3,
  Search,
  Filter,
  AlertTriangle,
  Menu,
  X
} from 'lucide-react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useNavigate, 
  useLocation,
  Navigate,
  useParams
} from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import * as XLSX from 'xlsx';

// --- COMPONENTS ---

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }: any) => {
  const variants: any = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
    secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100'
  };
  return (
    <button 
      type={type}
      disabled={disabled}
      onClick={onClick} 
      className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = '' }: any) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    {children}
  </div>
);

const Input = ({ label, ...props }: any) => (
  <div className="space-y-1">
    {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
    <input 
      {...props} 
      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
    />
  </div>
);

const Select = ({ label, options, ...props }: any) => (
  <div className="space-y-1">
    {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
    <select 
      {...props} 
      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
    >
      <option value="">Select Option</option>
      {options.map((opt: any) => (
        <option key={opt.id} value={opt.id}>{opt.name || opt.title}</option>
      ))}
    </select>
  </div>
);

// --- ADMIN COMPONENTS ---

const AdminLayout = ({ children }: any) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Classes', icon: Users, path: '/admin/classes' },
    { name: 'Exams', icon: BookOpen, path: '/admin/exams' },
    { name: 'Results', icon: FileText, path: '/admin/results' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-indigo-900 text-white flex flex-col transition-all duration-300"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && <h1 className="text-xl font-bold tracking-tight">EduExam Pro</h1>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-indigo-800 rounded">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path}
              className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${location.pathname.startsWith(item.path) ? 'bg-indigo-700 text-white' : 'text-indigo-200 hover:bg-indigo-800'}`}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span className="font-medium">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-indigo-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-4 p-3 rounded-lg text-indigo-200 hover:bg-indigo-800 w-full transition-colors"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: any) => {
    e.preventDefault();
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('adminToken', data.token);
      navigate('/admin/dashboard');
    } else {
      setError(data.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-indigo-900">Admin Login</h1>
          <p className="text-gray-500 mt-2">Enter your credentials to manage the platform</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <Input 
            label="Username" 
            value={username} 
            onChange={(e: any) => setUsername(e.target.value)} 
            placeholder="admin"
            required
          />
          <Input 
            label="Password" 
            type="password" 
            value={password} 
            onChange={(e: any) => setPassword(e.target.value)} 
            placeholder="••••••••"
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <Button type="submit" className="w-full py-3">Login to Dashboard</Button>
        </form>
      </Card>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch('/api/admin/stats', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
    })
    .then(res => res.json())
    .then(data => setStats(data));
  }, []);

  if (!stats) return <div className="flex items-center justify-center h-full">Loading...</div>;

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Exams', value: stats.totalExams, icon: BookOpen, color: 'bg-blue-50 text-blue-600' },
          { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Exams Taken', value: stats.totalResults, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Avg. Score', value: `${stats.avgScore.toFixed(1)}%`, icon: BarChart3, color: 'bg-amber-50 text-amber-600' },
        ].map((item, i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${item.color}`}>
                <item.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{item.label}</p>
                <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6">Class-wise Performance (Avg %)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.classWiseResults}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avg_percentage" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6">Participation by Class</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.classWiseResults}
                  dataKey="result_count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {stats.classWiseResults.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

const ClassManager = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [newClassName, setNewClassName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = () => {
    fetch('/api/classes').then(res => res.json()).then(setClasses);
  };

  const handleAddClass = async (e: any) => {
    e.preventDefault();
    if (!newClassName) return;
    setLoading(true);
    const res = await fetch('/api/classes', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
      },
      body: JSON.stringify({ name: newClassName })
    });
    if (res.ok) {
      setNewClassName('');
      fetchClasses();
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Manage Classes</h2>
      </div>

      <Card className="p-6">
        <form onSubmit={handleAddClass} className="flex gap-4">
          <div className="flex-1">
            <Input 
              placeholder="Enter Class Name (e.g. Class 10)" 
              value={newClassName}
              onChange={(e: any) => setNewClassName(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loading}>
            <Plus size={20} /> Add Class
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => (
          <Card key={cls.id} className="p-4 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                {cls.name.match(/\d+/)?.[0] || cls.name[0]}
              </div>
              <span className="font-semibold text-gray-700">{cls.name}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const ExamManager = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ class_id: '', title: '', description: '', duration_minutes: 30 });
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/exams').then(res => res.json()).then(setExams);
    fetch('/api/classes').then(res => res.json()).then(setClasses);
  }, []);

  const handleCreateExam = async (e: any) => {
    e.preventDefault();
    const res = await fetch('/api/exams', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
      },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      const data = await res.json();
      setShowModal(false);
      navigate(`/admin/exams/${data.id}/questions`);
    }
  };

  const toggleExam = async (id: number) => {
    await fetch(`/api/exams/${id}/toggle`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
    });
    setExams(exams.map(e => e.id === id ? { ...e, is_active: e.is_active ? 0 : 1 } : e));
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Manage Exams</h2>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={20} /> Create New Exam
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => (
          <Card key={exam.id} className="p-6 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded uppercase tracking-wider">
                {exam.class_name}
              </span>
              <button 
                onClick={() => toggleExam(exam.id)}
                className={`w-10 h-6 rounded-full transition-colors relative ${exam.is_active ? 'bg-emerald-500' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${exam.is_active ? 'left-5' : 'left-1'}`} />
              </button>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{exam.title}</h3>
            <p className="text-gray-500 text-sm mb-6 flex-1">{exam.description}</p>
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
              <div className="flex items-center gap-1">
                <Clock size={16} /> {exam.duration_minutes} min
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="secondary" 
                className="flex-1"
                onClick={() => navigate(`/admin/exams/${exam.id}/questions`)}
              >
                <Edit size={16} /> Questions
              </Button>
              <Button 
                variant="ghost" 
                className="p-2"
                onClick={() => navigate(`/admin/results?exam_id=${exam.id}`)}
              >
                <BarChart3 size={16} />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"
          >
            <h3 className="text-2xl font-bold mb-6">Create New Exam</h3>
            <form onSubmit={handleCreateExam} className="space-y-4">
              <Select 
                label="Target Class" 
                options={classes} 
                value={formData.class_id}
                onChange={(e: any) => setFormData({ ...formData, class_id: e.target.value })}
                required
              />
              <Input 
                label="Exam Title" 
                placeholder="Final Term Examination" 
                value={formData.title}
                onChange={(e: any) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <Input 
                label="Description" 
                placeholder="Briefly describe the exam syllabus" 
                value={formData.description}
                onChange={(e: any) => setFormData({ ...formData, description: e.target.value })}
              />
              <Input 
                label="Duration (Minutes)" 
                type="number" 
                value={formData.duration_minutes}
                onChange={(e: any) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                required
              />
              <div className="flex gap-3 pt-4">
                <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" className="flex-1">Create & Add Questions</Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const QuestionManager = () => {
  const { id } = useParams();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/exams/${id}/questions`).then(res => res.json()).then(setQuestions);
  }, [id]);

  const handleFileUpload = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('exam_id', id!);

    const res = await fetch('/api/admin/upload-questions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
      body: formData
    });
    if (res.ok) {
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/admin/exams" className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronRight className="rotate-180" size={24} />
          </Link>
          <h2 className="text-2xl font-bold text-gray-900">Manage Questions</h2>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <input 
              type="file" 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              onChange={handleFileUpload}
              accept=".xlsx,.xls"
            />
            <Button variant="secondary">
              <Upload size={18} /> Bulk Upload (Excel)
            </Button>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus size={18} /> Add Question
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, i) => (
          <Card key={q.id} className="p-6">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500 shrink-0">
                {i + 1}
              </div>
              <div className="flex-1">
                <p className="text-lg font-medium text-gray-900 mb-4">{q.question_text}</p>
                {q.question_image && (
                  <img src={q.question_image} alt="Question" className="max-h-48 rounded-lg mb-4 border" />
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['A', 'B', 'C', 'D'].map((opt) => {
                    const key = `option_${opt.toLowerCase()}` as keyof Question;
                    const imgKey = `option_${opt.toLowerCase()}_image` as keyof Question;
                    const isCorrect = q.correct_option === opt;
                    return (
                      <div key={opt} className={`p-3 rounded-lg border flex items-center gap-3 ${isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-200'}`}>
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isCorrect ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                          {opt}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm">{q[key] as string}</p>
                          {q[imgKey] && <img src={q[imgKey] as string} className="h-12 mt-2" />}
                        </div>
                        {isCorrect && <CheckCircle size={16} className="text-emerald-500" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {showAddModal && (
        <QuestionFormModal 
          examId={id!} 
          onClose={() => setShowAddModal(false)} 
          onSuccess={() => {
            setShowAddModal(false);
            fetch(`/api/exams/${id}/questions`).then(res => res.json()).then(setQuestions);
          }}
        />
      )}
    </div>
  );
};

const QuestionFormModal = ({ examId, onClose, onSuccess }: any) => {
  const [formData, setFormData] = useState({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A'
  });
  const [files, setFiles] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();
    data.append('exam_id', examId);
    Object.entries(formData).forEach(([key, val]) => data.append(key, val as string));
    Object.entries(files).forEach(([key, val]: any) => {
      if (val) data.append(key, val);
    });

    const res = await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
      body: data
    });
    if (res.ok) onSuccess();
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-2xl font-bold mb-6">Add New Question</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Question Text</label>
            <textarea 
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
              rows={3}
              value={formData.question_text}
              onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
              required
            />
            <input type="file" onChange={(e) => setFiles({ ...files, question_image: e.target.files?.[0] })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['A', 'B', 'C', 'D'].map(opt => (
              <div key={opt} className="space-y-2 p-3 border rounded-lg">
                <label className="text-sm font-bold">Option {opt}</label>
                <Input 
                  placeholder={`Text for Option ${opt}`} 
                  value={(formData as any)[`option_${opt.toLowerCase()}`]}
                  onChange={(e: any) => setFormData({ ...formData, [`option_${opt.toLowerCase()}`]: e.target.value })}
                  required
                />
                <input type="file" onChange={(e) => setFiles({ ...files, [`option_${opt.toLowerCase()}_image`]: e.target.files?.[0] })} />
              </div>
            ))}
          </div>

          <Select 
            label="Correct Answer" 
            options={[{ id: 'A', name: 'Option A' }, { id: 'B', name: 'Option B' }, { id: 'C', name: 'Option C' }, { id: 'D', name: 'Option D' }]}
            value={formData.correct_option}
            onChange={(e: any) => setFormData({ ...formData, correct_option: e.target.value })}
            required
          />

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'Saving...' : 'Save Question'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const ResultManager = () => {
  const [results, setResults] = useState<Result[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [filters, setFilters] = useState({ class_id: '', exam_id: '' });

  useEffect(() => {
    fetch('/api/classes').then(res => res.json()).then(setClasses);
    fetch('/api/exams').then(res => res.json()).then(setExams);
    fetchResults();
  }, []);

  const fetchResults = () => {
    const params = new URLSearchParams(filters);
    fetch(`/api/results?${params}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
    })
    .then(res => res.json())
    .then(setResults);
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(results.map(r => ({
      'Student Name': r.student_name,
      'Mobile': r.student_mobile,
      'Class': r.class_name,
      'Exam': r.exam_title,
      'Score': r.score,
      'Total': r.total_questions,
      'Percentage': r.percentage.toFixed(2) + '%',
      'Date': new Date(r.completed_at).toLocaleString()
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    XLSX.writeFile(wb, "Exam_Results.xlsx");
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Exam Results</h2>
        <Button variant="success" onClick={exportToExcel}>
          <Download size={18} /> Export to Excel
        </Button>
      </div>

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <Select 
            label="Filter by Class" 
            options={classes} 
            value={filters.class_id}
            onChange={(e: any) => setFilters({ ...filters, class_id: e.target.value })}
          />
          <Select 
            label="Filter by Exam" 
            options={exams.filter(e => !filters.class_id || e.class_id === parseInt(filters.class_id))} 
            value={filters.exam_id}
            onChange={(e: any) => setFilters({ ...filters, exam_id: e.target.value })}
          />
          <Button onClick={fetchResults}>
            <Search size={18} /> Apply Filters
          </Button>
        </div>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Class/Exam</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Score</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Percentage</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {results.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-bold text-gray-900">{r.student_name}</p>
                  <p className="text-sm text-gray-500">{r.student_mobile}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-indigo-600">{r.class_name}</p>
                  <p className="text-sm text-gray-700">{r.exam_title}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="font-bold">{r.score}</span> / {r.total_questions}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600" style={{ width: `${r.percentage}%` }} />
                    </div>
                    <span className="text-sm font-bold">{r.percentage.toFixed(1)}%</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(r.completed_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// --- STUDENT COMPONENTS ---

const StudentLayout = ({ children }: any) => {
  const student = JSON.parse(localStorage.getItem('student') || 'null');
  const navigate = useNavigate();

  if (!student) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">E</div>
            <div>
              <h1 className="font-bold text-gray-900 leading-none">EduExam</h1>
              <p className="text-xs text-indigo-600 font-medium">{student.class_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900">{student.name}</p>
              <p className="text-xs text-gray-500">{student.mobile}</p>
            </div>
            <button 
              onClick={() => { localStorage.removeItem('student'); navigate('/login'); }}
              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};

const StudentLogin = () => {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/student/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile })
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('student', JSON.stringify(data.student));
      navigate('/');
    } else {
      setError(data.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-600 p-4">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BookOpen size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Student Portal</h1>
            <p className="text-gray-500 mt-2">Enter your mobile number to start exam</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <Input 
              label="Mobile Number" 
              placeholder="10-digit number" 
              value={mobile}
              onChange={(e: any) => setMobile(e.target.value)}
              required
            />
            {error && (
              <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
                <AlertTriangle size={16} /> {error}
              </div>
            )}
            <Button type="submit" className="w-full py-4 text-lg" disabled={loading}>
              {loading ? 'Verifying...' : 'Login & Continue'}
            </Button>
          </form>
          <div className="mt-8 pt-6 border-t text-center">
            <p className="text-sm text-gray-500">Contact admin if you are not registered</p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

const ExamList = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const student = JSON.parse(localStorage.getItem('student') || '{}');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/student/exams/${student.class_id}?student_id=${student.id}`)
      .then(res => res.json())
      .then(setExams);
  }, [student.class_id, student.id]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Welcome, {student.name}!</h2>
        <p className="text-gray-500">You have {exams.filter(e => !e.attempted).length} pending exams for {student.class_name}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {exams.map((exam) => (
          <Card key={exam.id} className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock size={16} /> {exam.duration_minutes} Minutes
              </div>
              {exam.attempted ? (
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded">ATTEMPTED</span>
              ) : (
                <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded">PENDING</span>
              )}
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{exam.title}</h3>
            <p className="text-gray-500 text-sm mb-6">{exam.description}</p>
            <Button 
              className="w-full py-3" 
              disabled={!!exam.attempted}
              onClick={() => navigate(`/exam/${exam.id}`)}
            >
              {exam.attempted ? 'Completed' : 'Start Exam Now'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

const ExamInterface = () => {
  const { id } = useParams();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [exam, setExam] = useState<Exam | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<any>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const student = JSON.parse(localStorage.getItem('student') || '{}');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/exams`).then(res => res.json()).then(data => {
      const e = data.find((x: any) => x.id === parseInt(id!));
      setExam(e);
      setTimeLeft(e.duration_minutes * 60);
    });
    fetch(`/api/exams/${id}/questions`).then(res => res.json()).then(setQuestions);

    // Anti-cheating: Tab switch warning
    const handleVisibilityChange = () => {
      if (document.hidden) {
        alert("Warning: Tab switching is not allowed during the exam!");
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [id]);

  useEffect(() => {
    if (timeLeft <= 0 && exam) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, exam]);

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const res = await fetch('/api/student/submit-exam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: student.id, exam_id: id, answers })
    });
    const data = await res.json();
    if (data.success) {
      navigate(`/result/${id}`, { state: data });
    }
  };

  if (!exam || questions.length === 0) return <div className="flex items-center justify-center h-screen">Loading Exam...</div>;

  const q = questions[currentIdx];
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b p-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-900">{exam.title}</h2>
            <p className="text-xs text-gray-500">Question {currentIdx + 1} of {questions.length}</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold ${timeLeft < 300 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-indigo-100 text-indigo-600'}`}>
            <Clock size={18} /> {formatTime(timeLeft)}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 py-8">
        <Card className="p-8 mb-8">
          <div className="space-y-6">
            <h3 className="text-xl font-medium text-gray-900 leading-relaxed">{q.question_text}</h3>
            {q.question_image && (
              <img src={q.question_image} alt="Question" className="max-h-64 rounded-xl border mx-auto" />
            )}

            <div className="grid grid-cols-1 gap-4 mt-8">
              {['A', 'B', 'C', 'D'].map((opt) => {
                const key = `option_${opt.toLowerCase()}` as keyof Question;
                const imgKey = `option_${opt.toLowerCase()}_image` as keyof Question;
                const isSelected = answers[q.id] === opt;
                return (
                  <button 
                    key={opt}
                    onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                    className={`p-4 rounded-xl border-2 text-left transition-all flex items-center gap-4 ${isSelected ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100 hover:border-gray-300 bg-white'}`}
                  >
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {opt}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium">{q[key] as string}</p>
                      {q[imgKey] && <img src={q[imgKey] as string} className="h-20 mt-2 rounded" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <div className="flex justify-between items-center">
          <Button 
            variant="secondary" 
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx(currentIdx - 1)}
          >
            Previous
          </Button>
          <div className="flex gap-2">
            {questions.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i === currentIdx ? 'bg-indigo-600' : answers[questions[i].id] ? 'bg-emerald-400' : 'bg-gray-200'}`} />
            ))}
          </div>
          {currentIdx === questions.length - 1 ? (
            <Button variant="success" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Finish Exam'}
            </Button>
          ) : (
            <Button onClick={() => setCurrentIdx(currentIdx + 1)}>
              Next Question
            </Button>
          )}
        </div>
      </main>
    </div>
  );
};

const StudentResult = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-md w-full"
      >
        <Card className="p-8 text-center shadow-2xl">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam Submitted!</h1>
          <p className="text-gray-500 mb-8">Your performance has been recorded successfully.</p>
          
          <div className="bg-gray-50 rounded-2xl p-6 mb-8 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Score</p>
              <p className="text-2xl font-bold text-gray-900">{state.score} / {state.total}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Percentage</p>
              <p className="text-2xl font-bold text-indigo-600">{state.percentage.toFixed(1)}%</p>
            </div>
          </div>

          <Button className="w-full py-4" onClick={() => navigate('/')}>
            Back to Dashboard
          </Button>
        </Card>
      </motion.div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={
          <ProtectedRoute admin>
            <AdminLayout>
              <Routes>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="classes" element={<ClassManager />} />
                <Route path="exams" element={<ExamManager />} />
                <Route path="exams/:id/questions" element={<QuestionManager />} />
                <Route path="results" element={<ResultManager />} />
                <Route path="*" element={<Navigate to="dashboard" />} />
              </Routes>
            </AdminLayout>
          </ProtectedRoute>
        } />

        {/* Student Routes */}
        <Route path="/login" element={<StudentLogin />} />
        <Route path="/exam/:id" element={<ProtectedRoute><ExamInterface /></ProtectedRoute>} />
        <Route path="/result/:id" element={<ProtectedRoute><StudentResult /></ProtectedRoute>} />
        <Route path="/*" element={
          <ProtectedRoute>
            <StudentLayout>
              <Routes>
                <Route path="/" element={<ExamList />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </StudentLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

const ProtectedRoute = ({ children, admin = false }: any) => {
  if (admin) {
    const token = localStorage.getItem('adminToken');
    return token ? children : <Navigate to="/admin/login" />;
  } else {
    const student = localStorage.getItem('student');
    return student ? children : <Navigate to="/login" />;
  }
};
