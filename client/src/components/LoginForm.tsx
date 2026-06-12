import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { encryptL1 } from '../utils/crypto';
import { API_URL } from '../config/api';

interface LoginFormProps {
  onLoginSuccess: (token: string, student: any) => void;
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = 'Email is required.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (normalizedEmail && !emailRegex.test(normalizedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please fix the highlighted fields.');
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

      toast.success('Login successful. Redirecting...');
      setTimeout(() => {
        onLoginSuccess(response.data.token, response.data.student);
      }, 1000);
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        toast.error(err.response.data.error);
      } else {
        toast.error('Connection failed. Please check if backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel auth-card">
      <h2 className="form-title">Welcome Back</h2>
      <p className="form-subtitle">Access the Student Portal securely</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            className={`form-input ${fieldErrors.email ? 'input-error' : ''}`}
            placeholder="you@school.edu"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }}
            disabled={loading}
            aria-invalid={!!fieldErrors.email}
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            className={`form-input ${fieldErrors.password ? 'input-error' : ''}`}
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((current) => ({ ...current, password: undefined }));
            }}
            disabled={loading}
            aria-invalid={!!fieldErrors.password}
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>
      </form>

      <div className="lock-container">
        <span>🔒 Protected by 2-Level AES Encryption</span>
      </div>

      <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
        <span style={{ color: 'var(--text-muted)' }}>Don't have an account? </span>
        <button className="btn-text" onClick={onSwitchToRegister} disabled={loading}>
          Register as Student
        </button>
      </div>
    </div>
  );
};
