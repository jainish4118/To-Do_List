import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const token = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safeUser = u => ({ id: u._id, name: u.name, email: u.email });

export async function signup(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ success:false, message:"Name, email and password are required" });
  if (password.length < 6)
    return res.status(400).json({ success:false, message:"Password must be at least 6 characters" });

  const normalized = email.toLowerCase().trim();
  if (await User.findOne({ email: normalized }))
    return res.status(409).json({ success:false, message:"Email already registered" });

  const user = await User.create({
    name: name.trim(),
    email: normalized,
    password: await bcrypt.hash(password, 12)
  });

  res.status(201).json({ success:true, token:token(user._id), user:safeUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase().trim() }).select("+password");

  if (!user || !(await bcrypt.compare(password || "", user.password)))
    return res.status(401).json({ success:false, message:"Invalid email or password" });

  res.json({ success:true, token:token(user._id), user:safeUser(user) });
}

export async function me(req, res) {
  res.json({ success:true, user:safeUser(req.user) });
}
