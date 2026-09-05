import React, { useState } from "react";
import { ArrowRight, Check, Eye, EyeOff, Sparkles } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { login, signup } from "./services/authService";

export default function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login(form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/", { replace: true });
    } catch (err) {
      alert(err.response?.data?.message || "Unable to sign in.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-grid" aria-hidden="true" />

      <div className="auth-orb one"></div>
      <div className="auth-orb two"></div>

      <div className="auth-card">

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
          PRODUCTIVITY SPACE
        </div>

        <h1>Welcome back.</h1>

        <p>
          Sign in to continue managing your tasks,
          goals and daily progress.
        </p>

        <form onSubmit={handleSubmit}>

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
                placeholder="••••••••"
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

          <div className="auth-options">
            <label className="remember">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              className="forgot"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="primary-btn full"
          >
            Sign in
            <ArrowRight size={17} />
          </button>

        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button
          className="secondary-auth"
          onClick={() => navigate("/signup")}
        >
          Create a new account
        </button>

        <p className="auth-bottom">
          Don't have an account?{" "}
          <Link to="/signup">
            Sign up
          </Link>
        </p>

      </div>
    </div>
  );
}