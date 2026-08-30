import Task from "../models/Task.js";
import Activity from "../models/Activity.js";

const dayStart = d => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const dayEnd = d => { const x = new Date(d); x.setHours(23,59,59,999); return x; };

export async function dashboardStats(req, res) {
  const user = req.user._id;
  const [total, completed, pending, activities] = await Promise.all([
    Task.countDocuments({ user }),
    Task.countDocuments({ user, completed:true }),
    Task.countDocuments({ user, completed:false }),
    Activity.find({ user }).sort({ createdAt:-1 }).limit(10)
  ]);

  const start = dayStart(new Date()), end = dayEnd(new Date());
  const [todayTotal, todayCompleted] = await Promise.all([
    Task.countDocuments({ user, createdAt:{ $gte:start, $lte:end } }),
    Task.countDocuments({ user, completed:true, completedAt:{ $gte:start, $lte:end } })
  ]);

  res.json({
    success:true,
    stats:{ total, completed, pending, completionRate: total ? Math.round(completed/total*100) : 0, todayTotal, todayCompleted },
    activities
  });
}

export async function weeklyStats(req, res) {
  const result = [];
  for (let i=6; i>=0; i--) {
    const d = new Date();
    d.setDate(d.getDate()-i);
    const start=dayStart(d), end=dayEnd(d);
    const [created, completed] = await Promise.all([
      Task.countDocuments({ user:req.user._id, createdAt:{ $gte:start, $lte:end } }),
      Task.countDocuments({ user:req.user._id, completed:true, completedAt:{ $gte:start, $lte:end } })
    ]);
    result.push({
      date:start.toISOString().slice(0,10),
      day:start.toLocaleDateString("en-US",{weekday:"short"}),
      created, completed
    });
  }
  res.json({ success:true, weekly:result });
}

export async function monthlyStats(req, res) {
  const now=new Date(), start=new Date(now.getFullYear(),now.getMonth(),1);
  const end=new Date(now.getFullYear(),now.getMonth()+1,0,23,59,59,999);
  const [created, completed] = await Promise.all([
    Task.countDocuments({ user:req.user._id, createdAt:{ $gte:start,$lte:end } }),
    Task.countDocuments({ user:req.user._id, completed:true, completedAt:{ $gte:start,$lte:end } })
  ]);
  res.json({ success:true, monthly:{ year:now.getFullYear(), month:now.getMonth()+1, created, completed, pending:Math.max(created-completed,0) } });
}
