import Task from "../models/Task.js";
import Activity from "../models/Activity.js";

const activity = (user, type, taskTitle) =>
  Activity.create({ user, type, taskTitle });

export async function getTasks(req, res) {
  const filter = { user: req.user._id };
  if (req.query.status === "completed") filter.completed = true;
  if (req.query.status === "pending") filter.completed = false;
  if (req.query.category && req.query.category !== "All") filter.category = req.query.category;
  if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };

  const tasks = await Task.find(filter).sort({ completed: 1, dueDate: 1, createdAt: -1 });
  res.json({ success:true, tasks });
}

export async function createTask(req, res) {
  const { title, category, priority, dueDate } = req.body;
  if (!title?.trim())
    return res.status(400).json({ success:false, message:"Task title is required" });

  const task = await Task.create({
    user:req.user._id, title:title.trim(), category, priority, dueDate:dueDate || null
  });
  await activity(req.user._id, "created", task.title);
  res.status(201).json({ success:true, task });
}

export async function updateTask(req, res) {
  const task = await Task.findOne({ _id:req.params.id, user:req.user._id });
  if (!task) return res.status(404).json({ success:false, message:"Task not found" });

  const wasCompleted = task.completed;
  for (const key of ["title","category","priority","dueDate","completed"])
    if (req.body[key] !== undefined) task[key] = req.body[key];

  if (task.completed && !wasCompleted) task.completedAt = new Date();
  if (!task.completed && wasCompleted) task.completedAt = null;
  await task.save();

  const type = !wasCompleted && task.completed ? "completed" :
    wasCompleted && !task.completed ? "reopened" : "updated";
  await activity(req.user._id, type, task.title);

  res.json({ success:true, task });
}

export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete({ _id:req.params.id, user:req.user._id });
  if (!task) return res.status(404).json({ success:false, message:"Task not found" });
  await activity(req.user._id, "deleted", task.title);
  res.json({ success:true, message:"Task deleted" });
}
