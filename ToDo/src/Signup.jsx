import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Sparkles
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { login, signup } from "./services/authService";

export default function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    try {
      const res = await signup({ name: form.name, email: form.email, password: form.password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/", { replace: true });
    } catch (err) {
      alert(err.response?.data?.message || "Unable to create account.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-grid" aria-hidden="true" />

      <div className="auth-orb one"></div>
      <div className="auth-orb two"></div>

      <div className="auth-card signup-card">

        <button
          className="brand auth-brand"
          onClick={() => navigate("/")}
        >
          <span className="brand-mark">
            <Check size={17} strokeWidth={3} />
          </span>

          todo<span className="brand-dot">.</span>
        </button>

        <div className="eyebrow">
          <Sparkles size={14} />
          START YOUR JOURNEY
        </div>

        <h1>Create your account.</h1>

        <p>
          Build better habits, organize your work
          and keep your day under control.
        </p>

        <form onSubmit={handleSubmit}>

          <label>
            Full name

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Jainish Jhaveri"
              required
            />
          </label>

          <label>
            Email address

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password

            <div className="password-field">

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Create a password"
                minLength={6}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>

            </div>
          </label>

          <label>
            Confirm password

            <div className="password-field">

              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat your password"
                required
              />

              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>

            </div>
          </label>

          <label className="terms">

            <input
              type="checkbox"
              required
            />

            <span>
              I agree to the terms and privacy policy.
            </span>

          </label>

          <button
            type="submit"
            className="primary-btn full"
          >
            Create account
            <ArrowRight size={17} />
          </button>

        </form>

        <p className="auth-bottom">
          Already have an account?{" "}
          <Link to="/register">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}