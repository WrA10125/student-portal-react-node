import axios from "axios";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { API_URL } from "../config/api";
import { encryptL1 } from "../utils/crypto";

interface LoginFormProps {
  onLoginSuccess: (token: string, student: any) => void;
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  onSwitchToRegister,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = "Email is required.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(normalizedEmail)) {
        nextErrors.email = "Enter a valid email address.";
      }
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      nextErrors.password = "Password must include both letters and numbers.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setLoading(true);

    try {
      // 1. Apply Level 1 Encryption to the user's inputs
      const encryptedEmail = encryptL1(normalizedEmail.toLowerCase());
      const encryptedPassword = encryptL1(password);

      // 2. Send Level 1 encrypted details to the backend
      const response = await axios.post(`${API_URL}/api/login`, {
        email: encryptedEmail,
        password: encryptedPassword,
      });

      toast.success("Login successful. Redirecting...");
      setTimeout(() => {
        onLoginSuccess(response.data.token, response.data.student);
      }, 1000);
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        toast.error(err.response.data.error);
      } else {
        toast.error("Connection failed. Please check if backend is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 bg-opacity-70 backdrop-blur-md border border-gray-700 rounded-2xl p-10 w-full max-w-md shadow-2xl">
      <h2 className="text-2xl font-bold mb-2 text-gray-100 text-center tracking-tight">
        Welcome Back
      </h2>
      <p className="text-gray-400 text-sm text-center mb-6">
        Access the Student Portal securely
      </p>

      <form onSubmit={handleSubmit}>
        <div className="mb-4 flex flex-col gap-1">
          <label
            className="text-xs font-semibold text-gray-400 uppercase tracking-wider"
            htmlFor="login-email"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            className={
              fieldErrors.email
                ? "bg-black bg-opacity-30 border border-red-500 shadow-sm shadow-red-500 text-gray-100 px-4 py-2.5 rounded-lg text-sm transition-all outline-none focus:border-indigo-500 focus:shadow-sm focus:shadow-indigo-500 disabled:opacity-60 w-full"
                : "bg-black bg-opacity-30 border border-gray-600 text-gray-100 px-4 py-2.5 rounded-lg text-sm transition-all outline-none focus:border-indigo-500 focus:shadow-sm focus:shadow-indigo-500 disabled:opacity-60 w-full"
            }
            placeholder="you@school.edu"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }}
            disabled={loading}
          />
          {fieldErrors.email && (
            <span className="text-red-400 text-xs mt-1">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="mb-6 flex flex-col gap-1">
          <label
            className="text-xs font-semibold text-gray-400 uppercase tracking-wider"
            htmlFor="login-password"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              className={
                fieldErrors.password
                  ? "bg-black bg-opacity-30 border border-red-500 shadow-sm shadow-red-500 text-gray-100 px-4 py-2.5 pr-12 rounded-lg text-sm transition-all outline-none focus:border-indigo-500 focus:shadow-sm focus:shadow-indigo-500 disabled:opacity-60 w-full"
                  : "bg-black bg-opacity-30 border border-gray-600 text-gray-100 px-4 py-2.5 pr-12 rounded-lg text-sm transition-all outline-none focus:border-indigo-500 focus:shadow-sm focus:shadow-indigo-500 disabled:opacity-60 w-full"
              }
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((current) => ({
                  ...current,
                  password: undefined,
                }));
              }}
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-3 flex items-center text-sm text-gray-400 hover:text-gray-100"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {fieldErrors.password && (
            <span className="text-red-400 text-xs mt-1">
              {fieldErrors.password}
            </span>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold py-2.5 px-4 rounded-lg transition-all hover:shadow-lg hover:shadow-indigo-500/50 disabled:opacity-65 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? "Authenticating..." : "Sign In"}
        </button>
      </form>

      <div className="flex justify-center items-center gap-2 text-green-400 font-medium text-sm mt-6"></div>

      <div className="mt-6 text-center text-sm">
        <span className="text-gray-400">Don't have an account? </span>
        <button
          className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors disabled:opacity-60"
          onClick={onSwitchToRegister}
          disabled={loading}
        >
          Register as Student
        </button>
      </div>
    </div>
  );
};
