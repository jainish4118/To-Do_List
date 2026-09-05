import React, { useEffect, useMemo, useState } from "react";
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
  Link,
  useNavigate
} from "react-router-dom";
import "./index.css";
import { getTasks, createTask, updateTask, deleteTask } from "./services/taskService";
import { getDashboard, getWeekly, getMonthly } from "./services/analyticsService";
import { getMe } from "./services/authService";

function Layout({ children, tasks = [], activities = [], user = null }) {
  const [dark, setDark] = useState(() => localStorage.getItem("todo-theme") !== "light");
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleTheme = () => setDark(localStorage.getItem("todo-theme") !== "light");
    window.addEventListener("todo-theme-change", handleTheme);
    return () => window.removeEventListener("todo-theme-change", handleTheme);
  }, []);

  const toggleTheme = () => {
    const next = dark ? "light" : "dark";
    localStorage.setItem("todo-theme", next);
    window.dispatchEvent(new Event("todo-theme-change"));
  };

  const pending = tasks.filter(task => !task.completed);
  const dueToday = pending.filter(task => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate).toDateString() === new Date().toDateString();
  });

  const initials = user?.name
    ? user.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()
    : "TO";

  return (
    <div className={dark ? "app dark" : "app light"}>
      <header className="topbar">
        <button className="brand" onClick={() => navigate("/")} aria-label="Go to home">
          <span className="brand-mark"><Check size={17} strokeWidth={3} /></span>
          <span>todo<span className="brand-dot">.</span></span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link className="nav-link active" to="/">Home</Link>
          <a className="nav-link" href="#tasks">List</a>
          <a className="nav-link" href="#analytics">Analytics</a>
          <a className="nav-link" href="#settings">Settings</a>
        </nav>

        <div className="top-actions">
          <button className="icon-btn" onClick={toggleTheme} title={dark ? "Switch to light mode" : "Switch to dark mode"}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="notification-wrap">
            <button
              className={`icon-btn notification ${showNotifications ? "active" : ""}`}
              onClick={() => setShowNotifications(prev => !prev)}
              title="Notifications"
              aria-label="Open notifications"
            >
              <Bell size={18} />
              {(pending.length > 0 || dueToday.length > 0) && <span />}
            </button>

            {showNotifications && (
              <div className="notification-popover">
                <div className="popover-head">
                  <div><span className="popover-kicker">TODAY</span><strong>Notifications</strong></div>
                  <span className="notification-count">{pending.length}</span>
                </div>

                <div className="notification-summary">
                  <div><strong>{dueToday.length}</strong><span>due today</span></div>
                  <div><strong>{pending.length}</strong><span>pending</span></div>
                </div>

                <div className="notification-list">
                  {dueToday.slice(0, 3).map(task => (
                    <button key={task._id} className="notification-item" onClick={() => { setShowNotifications(false); document.getElementById("tasks")?.scrollIntoView({ behavior: "smooth" }); }}>
                      <span className="notification-icon urgent"><Clock3 size={14}/></span>
                      <span><strong>{task.title}</strong><small>Due today{task.time ? ` · ${task.time}` : ""}</small></span>
                    </button>
                  ))}
                  {dueToday.length === 0 && activities.slice(0, 3).map((item, i) => (
                    <div key={i} className="notification-item static">
                      <span className="notification-icon"><Activity size={14}/></span>
                      <span><strong>{item.taskTitle || "Workspace activity"}</strong><small>{item.type || "Updated"}</small></span>
                    </div>
                  ))}
                  {dueToday.length === 0 && !activities.length && (
                    <div className="notification-empty"><Bell size={18}/><span>You're all caught up.</span></div>
                  )}
                </div>

                <button className="popover-footer" onClick={() => { setShowNotifications(false); document.getElementById("tasks")?.scrollIntoView({ behavior: "smooth" }); }}>
                  View task list <ArrowRight size={14}/>
                </button>
              </div>
            )}
          </div>

          <button className="avatar" onClick={() => { document.getElementById("settings")?.scrollIntoView({ behavior: "smooth" }); }} title="Quick settings">
            {initials}
          </button>
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
function Home() {
  const [tasks, setTasks] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [activities, setActivities] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [quickPanel, setQuickPanel] = useState(null);
  const navigate = useNavigate();

  const completed = tasks.filter(t => t.completed).length;
  const pending = tasks.length - completed;
  const percentage = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  useEffect(() => {
    const load = async () => {
      try {
        const [taskRes, dashRes, weekRes, meRes] = await Promise.all([
          getTasks(), getDashboard(), getWeekly(), getMe()
        ]);
        setTasks(taskRes.data.tasks || []);
        setDashboard(dashRes.data.stats || null);
        setActivities(dashRes.data.activities || []);
        setWeeklyData(weekRes.data.weekly || []);
        setUser(meRes.data.user || null);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/register", { replace: true });
          return;
        }
        setError(err.response?.data?.message || "Unable to load your workspace.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(query.toLowerCase());
      const matchesFilter =
        filter === "All" ||
        (filter === "Completed" && t.completed) ||
        (filter === "Pending" && !t.completed) ||
        t.category === filter;
      return matchesSearch && matchesFilter;
    });
  }, [tasks, query, filter]);

  const refresh = async () => {
    const [taskRes, dashRes, weekRes] = await Promise.all([getTasks(), getDashboard(), getWeekly()]);
    setTasks(taskRes.data.tasks || []);
    setDashboard(dashRes.data.stats || null);
    setActivities(dashRes.data.activities || []);
    setWeeklyData(weekRes.data.weekly || []);
  };

  const toggleTask = async task => {
    try { await updateTask(task._id, { completed: !task.completed }); await refresh(); }
    catch (err) { setError(err.response?.data?.message || "Could not update task."); }
  };

  const removeTask = async id => {
    try { await deleteTask(id); await refresh(); }
    catch (err) { setError(err.response?.data?.message || "Could not delete task."); }
  };

  const saveTask = async data => {
    try {
      if (editing) await updateTask(editing._id, data);
      else await createTask(data);
      await refresh();
      setEditing(null);
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task.");
    }
  };

  if (loading) return (
    <Layout tasks={[]} activities={[]} user={user}>
      <div className="page"><div className="loading-screen">Loading your workspace<span className="loading-dots">...</span></div></div>
    </Layout>
  );

  return (
    <Layout tasks={tasks} activities={activities} user={user}>
      <div className="page">
      {error && <div className="error-banner">{error}<button onClick={() => setError("")}><X size={14}/></button></div>}
      <section className="hero section">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> PERSONAL PRODUCTIVITY</div>
          <h1>Welcome , {user?.name?.split(" ")[0] || "there"}<span>.</span></h1>
          <p>Stay focused. Turn small actions into meaningful progress.</p>
        </div>
        <div className="date-card">
          <CalendarDays size={18} />
          <div><strong>{new Date().toLocaleDateString("en-US", { weekday: "long" })}</strong><span>{new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}</span></div>
        </div>
      </section>

      <section className="stats-row section">
        <Stat label="Total tasks" value={dashboard?.total ?? tasks.length} icon={<ListTodo />} />
        <Stat label="Completed" value={dashboard?.completed ?? completed} icon={<CheckCircle2 />} accent />
        <Stat label="Pending" value={dashboard?.pending ?? pending} icon={<Clock3 />} />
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
            {activities.map((item, i) => {
              const type = item.type;
              const title = item.taskTitle;
              const state = item.type === "completed" ? "success" : "accent";
              const time = new Date(item.createdAt).toLocaleString();
              return (
              <div className="activity-item" key={i}>
                <span className={`activity-icon ${state}`}>{state === "success" ? <Check size={13}/> : <Activity size={13}/>}</span>
                <div><strong>{title}</strong><span>{type}</span></div>
                <time>{time}</time>
              </div>
            );
            })}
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
            <div className={`task-row ${task.completed ? "completed-row" : ""}`} key={task._id}>
              <div className="task-name">
                <button className={`check-box ${task.completed ? "checked" : ""}`} onClick={() => toggleTask(task)}>
                  {task.completed && <Check size={14}/>}
                </button>
                <div><strong>{task.title}</strong><span>{task.completed ? "Completed" : "In progress"}</span></div>
              </div>
              <span className="category">{task.category}</span>
              <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
              <span className="task-time">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No date"}<small>{formatTaskTime(task.time)}</small></span>
              <div className="row-actions">
                <button className="edit" onClick={() => { setEditing(task); setShowModal(true); }}><Edit3 size={16}/></button>
                <button className="delete" onClick={() => removeTask(task._id)}><Trash2 size={16}/></button>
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
          <div className="quick-panel-head">
            <div><span className="quick-kicker"><Settings size={13}/> WORKSPACE</span><h3>Quick settings</h3></div>
            <span className="settings-live">LIVE</span>
          </div>
          <p className="quick-panel-copy">Personalize your workspace without leaving the dashboard.</p>
          <div className="settings-list">
            <button onClick={() => setQuickPanel("profile")}><span className="setting-icon blue"><User size={16}/></span><span><strong>Profile</strong><small>{user?.email || "Account details"}</small></span><ArrowRight size={15}/></button>
            <button onClick={() => setQuickPanel("reminders")}><span className="setting-icon amber"><Bell size={16}/></span><span><strong>Reminders</strong><small>Daily focus alerts</small></span><ArrowRight size={15}/></button>
            <button onClick={() => setQuickPanel("categories")}><span className="setting-icon violet"><CalendarDays size={16}/></span><span><strong>Categories</strong><small>Organize your tasks</small></span><ArrowRight size={15}/></button>
            <button onClick={() => setQuickPanel("appearance")}><span className="setting-icon cyan"><Moon size={16}/></span><span><strong>Appearance</strong><small>Theme & visual mode</small></span><ArrowRight size={15}/></button>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>todo.</span> Built for focus · {new Date().getFullYear()}
      </footer>

      {quickPanel && (
        <QuickSettingsModal type={quickPanel} user={user} tasks={tasks} onClose={() => setQuickPanel(null)} />
      )}

      {showModal && (
        <TaskModal task={editing} onClose={() => { setShowModal(false); setEditing(null); }} onSave={saveTask}/>
      )}
      </div>
    </Layout>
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

function QuickSettingsModal({ type, user, tasks, onClose }) {
  const [reminders, setReminders] = useState(() => localStorage.getItem("todo-reminders") !== "off");
  const [reminderTime, setReminderTime] = useState(() => localStorage.getItem("todo-reminder-time") || "09:00");
  const [dark, setDark] = useState(() => localStorage.getItem("todo-theme") !== "light");

  const changeTheme = (nextDark) => {
    setDark(nextDark);
    localStorage.setItem("todo-theme", nextDark ? "dark" : "light");
    window.dispatchEvent(new Event("todo-theme-change"));
  };

  const saveReminder = (enabled, time) => {
    localStorage.setItem("todo-reminders", enabled ? "on" : "off");
    localStorage.setItem("todo-reminder-time", time);
    setReminders(enabled);
    setReminderTime(time);
  };

  const titles = {
    profile: "Your profile",
    reminders: "Reminder center",
    categories: "Task categories",
    appearance: "Appearance"
  };

  return (
    <div className="quick-modal-backdrop" onMouseDown={onClose}>
      <div className="quick-modal" onMouseDown={e => e.stopPropagation()}>
        <div className="quick-modal-head">
          <div><span className="quick-kicker"><Settings size={13}/> QUICK SETTINGS</span><h2>{titles[type]}</h2></div>
          <button className="icon-btn" onClick={onClose}><X size={17}/></button>
        </div>

        {type === "profile" && (
          <div className="profile-settings">
            <div className="profile-hero"><div className="profile-avatar">{user?.name?.split(" ").map(p => p[0]).join("").slice(0,2).toUpperCase() || "TO"}</div><div><strong>{user?.name || "Todo user"}</strong><span>{user?.email || "Your account"}</span></div></div>
            <div className="profile-stats"><div><span>Tasks</span><strong>{tasks.length}</strong></div><div><span>Completed</span><strong>{tasks.filter(t => t.completed).length}</strong></div><div><span>Pending</span><strong>{tasks.filter(t => !t.completed).length}</strong></div></div>
            <button className="danger-btn" onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("user"); window.location.href = "/register"; }}><LogOut size={16}/> Sign out</button>
          </div>
        )}

        {type === "reminders" && (
          <div className="quick-form">
            <div className="setting-card"><div><strong>Daily reminders</strong><small>Get a gentle nudge to review unfinished tasks.</small></div><button className={`switch ${reminders ? "on" : ""}`} onClick={() => saveReminder(!reminders, reminderTime)} aria-label="Toggle reminders"><span/></button></div>
            <label>Reminder time<input type="time" value={reminderTime} disabled={!reminders} onChange={e => saveReminder(reminders, e.target.value)} /></label>
            <div className="info-note"><Bell size={15}/><span>Reminder preferences are saved on this device.</span></div>
          </div>
        )}

        {type === "categories" && (
          <div className="category-settings">
            <p>Use categories to keep different areas of your life separated.</p>
            <div className="category-chips"><span>Development</span><span>Study</span><span>Personal</span><span>Work</span></div>
            <div className="info-note"><CalendarDays size={15}/><span>New task categories can be selected from the task editor.</span></div>
          </div>
        )}

        {type === "appearance" && (
          <div className="appearance-settings">
            <p>Choose the visual mode for your productivity workspace.</p>
            <div className="theme-choice-grid">
              <button className={!dark ? "theme-choice selected" : "theme-choice"} onClick={() => changeTheme(false)}><span className="theme-preview light-preview"/><strong>Light</strong><small>Clean & bright</small></button>
              <button className={dark ? "theme-choice selected" : "theme-choice"} onClick={() => changeTheme(true)}><span className="theme-preview dark-preview"/><strong>Dark</strong><small>Focused & immersive</small></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function parseTaskTime(value) {
  const fallback = { hour: "10", minute: "00", meridiem: "AM" };
  if (!value) return fallback;
  const raw = String(value).trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return fallback;
  let hour = Number(match[1]);
  const minute = match[2];
  const explicitMeridiem = match[3]?.toUpperCase();
  const meridiem = explicitMeridiem || (hour >= 12 ? "PM" : "AM");
  hour = hour % 12 || 12;
  return { hour: String(hour).padStart(2, "0"), minute, meridiem };
}

function formatTaskTime(value) {
  if (!value) return "No time";
  const raw = String(value).trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return raw;
  let hour = Number(match[1]);
  const minute = match[2];
  const meridiem = match[3]?.toUpperCase() || (hour >= 12 ? "PM" : "AM");
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${meridiem}`;
}

function TaskModal({ task, onClose, onSave }) {
  const parsed = parseTaskTime(task?.time);

  const [form, setForm] = useState({
    title: task?.title || "",
    category: task?.category || "Development",
    priority: task?.priority || "Medium",
    hour: parsed.hour,
    minute: parsed.minute,
    meridiem: parsed.meridiem,
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
  });

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSave = () => {
    const time = `${form.hour}:${form.minute} ${form.meridiem}`;
    onSave({
      title: form.title.trim(),
      category: form.category,
      priority: form.priority,
      time,
      dueDate: form.dueDate,
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-head">
          <div><div className="eyebrow"><Plus size={14}/> TASK</div><h2>{task ? "Edit task" : "Add new task"}</h2></div>
          <button className="icon-btn" onClick={onClose}><X size={18}/></button>
        </div>

        <label>Task title
          <input value={form.title} onChange={e => update("title", e.target.value)} placeholder="What needs to be done?" autoFocus />
        </label>

        <div className="form-grid">
          <label>Category
            <select value={form.category} onChange={e => update("category", e.target.value)}>
              <option>Development</option><option>Study</option><option>Personal</option><option>Work</option>
            </select>
          </label>
          <label>Priority
            <select value={form.priority} onChange={e => update("priority", e.target.value)}>
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
          </label>
        </div>

        <div className="form-grid">
          <label>Due date
            <input type="date" value={form.dueDate} onChange={e => update("dueDate", e.target.value)} />
          </label>

          <label>Time
            <div className="time-picker">
              <select className="time-select" value={form.hour} onChange={e => update("hour", e.target.value)} aria-label="Hour">
                {Array.from({ length: 12 }, (_, i) => {
                  const value = String(i + 1).padStart(2, "0");
                  return <option key={value} value={value}>{value}</option>;
                })}
              </select>
              <span className="time-separator">:</span>
              <select className="time-select" value={form.minute} onChange={e => update("minute", e.target.value)} aria-label="Minute">
                {Array.from({ length: 60 }, (_, i) => {
                  const value = String(i).padStart(2, "0");
                  return <option key={value} value={value}>{value}</option>;
                })}
              </select>
              <select className="time-meridiem" value={form.meridiem} onChange={e => update("meridiem", e.target.value)} aria-label="AM or PM">
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </label>
        </div>

        <button className="primary-btn full" disabled={!form.title.trim()} onClick={handleSave}>
          <Plus size={18}/> {task ? "Save changes" : "Create task"}
        </button>
      </div>
    </div>
  );
}


export default Home;
