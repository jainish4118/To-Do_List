import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Edit3,
  Filter,
  ListTodo,
  LogOut,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  User,
  X
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate
} from "react-router-dom";
import "./index.css";

const initialTasks = [
  { id: 1, title: "Finish project UI", category: "Development", priority: "High", time: "10:30 AM", date: "Today", done: true },
  { id: 2, title: "Study React hooks", category: "Study", priority: "Medium", time: "12:00 PM", date: "Today", done: false },
  { id: 3, title: "Workout / Walk", category: "Personal", priority: "Low", time: "06:30 PM", date: "Today", done: false },
  { id: 4, title: "Prepare database schema", category: "Development", priority: "High", time: "08:00 PM", date: "Today", done: false },
  { id: 5, title: "Read 20 pages", category: "Personal", priority: "Low", time: "09:30 PM", date: "Tomorrow", done: false }
];

const activity = [
  ["Task completed", "Finish project UI", "10 min ago", "success"],
  ["Task created", "Prepare database schema", "42 min ago", "accent"],
  ["Task edited", "Study React hooks", "1 hr ago", "muted"],
  ["Task completed", "Morning planning", "2 hrs ago", "success"]
];

const weeklyData = [
  { day: "Mon", completed: 5, created: 7 },
  { day: "Tue", completed: 7, created: 9 },
  { day: "Wed", completed: 4, created: 6 },
  { day: "Thu", completed: 8, created: 8 },
  { day: "Fri", completed: 6, created: 10 },
  { day: "Sat", completed: 9, created: 11 },
  { day: "Sun", completed: 7, created: 8 }
];

function Layout({ children }) {
  const [dark, setDark] = useState(true);
  const navigate = useNavigate();

  return (
    <div className={dark ? "app dark" : "app light"}>
      <header className="topbar">
        <button className="brand" onClick={() => navigate("/")}>
          <span className="brand-mark"><Check size={17} strokeWidth={3} /></span>
          <span>todo<span className="brand-dot">.</span></span>
        </button>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <a href="#tasks">List</a>
          <a href="#analytics">Analytics</a>
          <a href="#settings">Settings</a>
        </nav>

        <div className="top-actions">
          <button className="icon-btn" onClick={() => setDark(!dark)} title="Theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="icon-btn notification"><Bell size={18} /><span /></button>
          <button className="avatar" onClick={() => navigate("/signup")}>JD</button>
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}

function Home() {
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const completed = tasks.filter(t => t.done).length;
  const pending = tasks.length - completed;
  const percentage = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(query.toLowerCase());
      const matchesFilter =
        filter === "All" ||
        (filter === "Completed" && t.done) ||
        (filter === "Pending" && !t.done) ||
        t.category === filter;
      return matchesSearch && matchesFilter;
    });
  }, [tasks, query, filter]);

  const toggleTask = id => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = id => setTasks(prev => prev.filter(t => t.id !== id));

  const saveTask = data => {
    if (editing) {
      setTasks(prev => prev.map(t => t.id === editing.id ? { ...t, ...data } : t));
    } else {
      setTasks(prev => [...prev, {
        ...data,
        id: Date.now(),
        done: false,
        date: "Today"
      }]);
    }
    setEditing(null);
    setShowModal(false);
  };

  return (
    <div className="page">
      <section className="hero section">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> PERSONAL PRODUCTIVITY</div>
          <h1>Good evening, Jainish<span>.</span></h1>
          <p>Stay focused. Turn small actions into meaningful progress.</p>
        </div>
        <div className="date-card">
          <CalendarDays size={18} />
          <div><strong>Wednesday</strong><span>26 August 2026</span></div>
        </div>
      </section>

      <section className="stats-row section">
        <Stat label="Total tasks" value={tasks.length} icon={<ListTodo />} />
        <Stat label="Completed" value={completed} icon={<CheckCircle2 />} accent />
        <Stat label="Pending" value={pending} icon={<Clock3 />} />
        <Stat label="Completion" value={`${percentage}%`} icon={<BarChart3 />} accent />
      </section>

      <section id="analytics" className="dashboard-grid section">
        <div className="panel graph-panel">
          <PanelHeading icon={<Activity />} title="Weekly activity" action="Last 7 days" />
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="todoGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7CFFCB" stopOpacity={0.28}/>
                    <stop offset="100%" stopColor="#7CFFCB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false}/>
                <XAxis dataKey="day" stroke="#6f7582" axisLine={false} tickLine={false}/>
                <YAxis stroke="#6f7582" axisLine={false} tickLine={false}/>
                <Tooltip
                  contentStyle={{ background: "#11141b", border: "1px solid rgba(255,255,255,.1)", borderRadius: 12 }}
                  labelStyle={{ color: "#f4f7f6" }}
                />
                <Area type="monotone" dataKey="completed" stroke="#7CFFCB" strokeWidth={2.5} fill="url(#todoGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel pie-panel">
          <PanelHeading icon={<BarChart3 />} title="Progress" action="This week" />
          <div className="pie-content">
            <div className="pie-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={[{ name: "Completed", value: completed }, { name: "Pending", value: pending }]} innerRadius={62} outerRadius={82} paddingAngle={4} dataKey="value">
                    <Cell fill="#7CFFCB" />
                    <Cell fill="#242934" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pie-center"><strong>{percentage}%</strong><span>done</span></div>
            </div>
            <div className="legend">
              <span><i className="dot green" /> Completed <b>{completed}</b></span>
              <span><i className="dot gray" /> Pending <b>{pending}</b></span>
            </div>
          </div>
        </div>

        <div className="panel activity-panel">
          <PanelHeading icon={<Activity />} title="Activity" action="View all" />
          <div className="activity-list">
            {activity.map(([type, title, time, state], i) => (
              <div className="activity-item" key={i}>
                <span className={`activity-icon ${state}`}>{state === "success" ? <Check size={13}/> : <Activity size={13}/>}</span>
                <div><strong>{title}</strong><span>{type}</span></div>
                <time>{time}</time>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tasks" className="tasks-section section">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><ListTodo size={14}/> TASK MANAGEMENT</div>
            <h2>Your tasks</h2>
          </div>
          <button className="primary-btn" onClick={() => { setEditing(null); setShowModal(true); }}>
            <Plus size={18}/> Add task
          </button>
        </div>

        <div className="task-toolbar panel">
          <div className="search-box">
            <Search size={17}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tasks..." />
          </div>
          <div className="filters">
            {["All", "Pending", "Completed", "Development", "Study"].map(item => (
              <button key={item} className={filter === item ? "filter active" : "filter"} onClick={() => setFilter(item)}>
                {item}
              </button>
            ))}
          </div>
          <button className="icon-btn"><Filter size={17}/></button>
        </div>

        <div className="task-table panel">
          <div className="task-header">
            <span>Task</span><span>Category</span><span>Priority</span><span>Date & Time</span><span>Actions</span>
          </div>

          {filteredTasks.map(task => (
            <div className={`task-row ${task.done ? "completed-row" : ""}`} key={task.id}>
              <div className="task-name">
                <button className={`check-box ${task.done ? "checked" : ""}`} onClick={() => toggleTask(task.id)}>
                  {task.done && <Check size={14}/>}
                </button>
                <div><strong>{task.title}</strong><span>{task.done ? "Completed" : "In progress"}</span></div>
              </div>
              <span className="category">{task.category}</span>
              <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
              <span className="task-time">{task.date}<small>{task.time}</small></span>
              <div className="row-actions">
                <button className="edit" onClick={() => { setEditing(task); setShowModal(true); }}><Edit3 size={16}/></button>
                <button className="delete" onClick={() => deleteTask(task.id)}><Trash2 size={16}/></button>
                <button><MoreHorizontal size={16}/></button>
              </div>
            </div>
          ))}

          {!filteredTasks.length && <div className="empty">No tasks found.</div>}

          <div className="table-footer">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </div>
        </div>
      </section>

      <section id="settings" className="bottom-grid section">
        <div className="panel insight">
          <div className="eyebrow"><Sparkles size={14}/> QUICK INSIGHT</div>
          <h2>You're building momentum.</h2>
          <p>Complete {pending} more task{pending === 1 ? "" : "s"} today to reach your next productivity milestone.</p>
          <div className="progress-line"><span style={{ width: `${percentage}%` }}/></div>
          <small>{percentage}% of today's tasks completed</small>
        </div>

        <div className="panel quick-panel">
          <PanelHeading icon={<Settings />} title="Quick settings" action="" />
          <div className="settings-list">
            <button><User size={17}/> Profile <ArrowRight size={15}/></button>
            <button><Bell size={17}/> Reminders <ArrowRight size={15}/></button>
            <button><CalendarDays size={17}/> Categories <ArrowRight size={15}/></button>
            <button><Moon size={17}/> Appearance <ArrowRight size={15}/></button>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>todo.</span> Built for focus · {new Date().getFullYear()}
      </footer>

      {showModal && (
        <TaskModal task={editing} onClose={() => { setShowModal(false); setEditing(null); }} onSave={saveTask}/>
      )}
    </div>
  );
}

function Stat({ label, value, icon, accent }) {
  return (
    <div className="stat-card panel">
      <span className={accent ? "stat-icon accent" : "stat-icon"}>{React.cloneElement(icon, { size: 18 })}</span>
      <div><span>{label}</span><strong>{value}</strong></div>
    </div>
  );
}

function PanelHeading({ icon, title, action }) {
  return (
    <div className="panel-heading">
      <div><span className="heading-icon">{icon}</span><strong>{title}</strong></div>
      {action && <button>{action}<ChevronDown size={14}/></button>}
    </div>
  );
}

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState({
    title: task?.title || "",
    category: task?.category || "Development",
    priority: task?.priority || "Medium",
    time: task?.time || "10:00 AM"
  });

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-head">
          <div><div className="eyebrow"><Plus size={14}/> TASK</div><h2>{task ? "Edit task" : "Add new task"}</h2></div>
          <button className="icon-btn" onClick={onClose}><X size={18}/></button>
        </div>
        <label>Task title<input value={form.title} onChange={e => update("title", e.target.value)} placeholder="What needs to be done?" autoFocus /></label>
        <div className="form-grid">
          <label>Category<select value={form.category} onChange={e => update("category", e.target.value)}><option>Development</option><option>Study</option><option>Personal</option><option>Work</option></select></label>
          <label>Priority<select value={form.priority} onChange={e => update("priority", e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
        </div>
        <label>Time<input value={form.time} onChange={e => update("time", e.target.value)} /></label>
        <button className="primary-btn full" disabled={!form.title.trim()} onClick={() => onSave(form)}><Plus size={18}/> {task ? "Save changes" : "Create task"}</button>
      </div>
    </div>
  );
}

function AuthShell({ signup = false }) {
  const navigate = useNavigate();
  return (
    <div className="auth-page">
      <div className="auth-orb one"/><div className="auth-orb two"/>
      <div className="auth-card">
        <button className="brand auth-brand" onClick={() => navigate("/")}><span className="brand-mark"><Check size={17}/></span>todo<span className="brand-dot">.</span></button>
        <div className="eyebrow"><Sparkles size={14}/> PRODUCTIVITY SPACE</div>
        <h1>{signup ? "Create your account." : "Welcome back."}</h1>
        <p>{signup ? "Start organizing your work with a calmer, smarter todo space." : "Sign in and continue where you left off."}</p>
        {signup && <label>Full name<input placeholder="Your name"/></label>}
        <label>Email<input type="email" placeholder="you@example.com"/></label>
        <label>Password<input type="password" placeholder="••••••••"/></label>
        {signup && <label>Confirm password<input type="password" placeholder="••••••••"/></label>}
        <button className="primary-btn full" onClick={() => navigate("/")}>{signup ? "Create account" : "Sign in"} <ArrowRight size={17}/></button>
        <button className="auth-link" onClick={() => navigate(signup ? "/register" : "/signup")}>
          {signup ? "Already have an account? Sign in" : "New here? Create an account"}
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout><Home /></Layout>} />
      <Route path="/register" element={<AuthShell />} />
      <Route path="/signup" element={<AuthShell signup />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
