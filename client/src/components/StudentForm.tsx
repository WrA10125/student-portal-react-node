import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { encryptL1 } from '../utils/crypto';
import { API_URL } from '../config/api';

interface StudentFormProps {
  editStudent?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    dob: string;
    gender: string;
    address: string;
    course: string;
  } | null;
  token?: string | null;
  onSaveSuccess: () => void;
  onCancel?: () => void;
  isPublicRegistration?: boolean;
}

type StudentFieldErrors = Partial<Record<
  'name' | 'email' | 'phone' | 'dob' | 'gender' | 'address' | 'course' | 'password',
  string
>>;

export const StudentForm: React.FC<StudentFormProps> = ({
  editStudent,
  token,
  onSaveSuccess,
  onCancel,
  isPublicRegistration = false,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [address, setAddress] = useState('');
  const [course, setCourse] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<StudentFieldErrors>({});

  // Populate form if we are in Edit Mode
  useEffect(() => {
    if (editStudent) {
      setName(editStudent.name);
      setEmail(editStudent.email);
      setPhone(editStudent.phone);
      setDob(editStudent.dob);
      setGender(editStudent.gender);
      setAddress(editStudent.address);
      setCourse(editStudent.course);
      setPassword(''); // Don't pre-populate password for safety
    } else {
      resetForm();
    }
  }, [editStudent]);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setDob('');
    setGender('Male');
    setAddress('');
    setCourse('');
    setPassword('');
    setFieldErrors({});
  };

  const clearFieldError = (field: keyof StudentFieldErrors) => {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validateForm = () => {
    const nextErrors: StudentFieldErrors = {};
    const today = new Date().toISOString().slice(0, 10);
    const phoneDigits = phone.replace(/\D/g, '');

    if (!name.trim()) nextErrors.name = 'Full name is required.';
    if (!email.trim()) nextErrors.email = 'Email is required.';
    if (!phone.trim()) nextErrors.phone = 'Phone number is required.';
    if (!dob) nextErrors.dob = 'Date of birth is required.';
    if (!gender) nextErrors.gender = 'Select a gender.';
    if (!address.trim()) nextErrors.address = 'Address is required.';
    if (!course.trim()) nextErrors.course = 'Course is required.';
    if (!editStudent && !password) nextErrors.password = 'Password is required.';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() && !emailRegex.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (phone.trim() && (phoneDigits.length < 10 || phoneDigits.length > 15)) {
      nextErrors.phone = 'Phone must contain 10 to 15 digits.';
    }

    if (dob && dob > today) {
      nextErrors.dob = 'Date of birth cannot be in the future.';
    }

    if (password && password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateForm();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setLoading(true);

    try {
      // Create Level 1 encrypted payload
      const payload: any = {
        name: encryptL1(name.trim()),
        email: encryptL1(email.toLowerCase().trim()),
        phone: encryptL1(phone.trim()),
        dob: encryptL1(dob),
        gender: encryptL1(gender),
        address: encryptL1(address.trim()),
        course: encryptL1(course.trim()),
      };

      if (password) {
        payload.password = encryptL1(password);
      }

      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      if (editStudent) {
        // Update Student
        const response = await axios.put(
          `${API_URL}/api/student/${editStudent.id}`,
          payload,
          { headers }
        );
        toast.success(response.data.message || 'Student updated successfully!');
      } else {
        // Create/Register Student
        const response = await axios.post(
          `${API_URL}/api/register`,
          payload,
          { headers }
        );
        toast.success(response.data.message || 'Student registered successfully!');
      }

      setTimeout(() => {
        if (!editStudent) resetForm();
        onSaveSuccess();
      }, 600);

    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        toast.error(err.response.data.error);
      } else {
        toast.error('Operation failed. Connection error.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <h3 className="section-title" style={{ marginBottom: '1.5rem' }}>
        {editStudent ? '✏️ Edit Student RecordStudent Registration' : '📝 Student Registration'}
      </h3>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="student-name">Full Name</label>
          <input
            id="student-name"
            type="text"
            className={`form-input ${fieldErrors.name ? 'input-error' : ''}`}
            placeholder="Enter name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldError('name');
            }}
            disabled={loading}
            aria-invalid={!!fieldErrors.name}
          />
          {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
        </div>

        <div className="form-group row">
          <div>
            <label className="form-label" htmlFor="student-email">Email Address</label>
            <input
              id="student-email"
              type="email"
              className={`form-input ${fieldErrors.email ? 'input-error' : ''}`}
              placeholder="Enter email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              disabled={loading || !!editStudent} // Lock email during edits
              aria-invalid={!!fieldErrors.email}
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>
          <div>
            <label className="form-label" htmlFor="student-phone">Phone Number</label>
            <input
              id="student-phone"
              type="tel"
              className={`form-input ${fieldErrors.phone ? 'input-error' : ''}`}
              placeholder="Enter phone number"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearFieldError('phone');
              }}
              disabled={loading}
              aria-invalid={!!fieldErrors.phone}
            />
            {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
          </div>
        </div>

        <div className="form-group row">
          <div>
            <label className="form-label" htmlFor="student-dob">Date of Birth</label>
            <input
              id="student-dob"
              type="date"
              className={`form-input ${fieldErrors.dob ? 'input-error' : ''}`}
              value={dob}
              onChange={(e) => {
                setDob(e.target.value);
                clearFieldError('dob');
              }}
              disabled={loading}
              aria-invalid={!!fieldErrors.dob}
            />
            {fieldErrors.dob && <span className="field-error">{fieldErrors.dob}</span>}
          </div>
          <div>
            <label className="form-label">Gender</label>
            <div className="gender-group">
              <label className="gender-option">
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={gender === 'Male'}
                  onChange={() => {
                    setGender('Male');
                    clearFieldError('gender');
                  }}
                  disabled={loading}
                />
                Male
              </label>
              <label className="gender-option">
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={gender === 'Female'}
                  onChange={() => {
                    setGender('Female');
                    clearFieldError('gender');
                  }}
                  disabled={loading}
                />
                Female
              </label>
              <label className="gender-option">
                <input
                  type="radio"
                  name="gender"
                  value="Other"
                  checked={gender === 'Other'}
                  onChange={() => {
                    setGender('Other');
                    clearFieldError('gender');
                  }}
                  disabled={loading}
                />
                Other
              </label>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="student-address">Address</label>
          <textarea
            id="student-address"
            className={`form-textarea ${fieldErrors.address ? 'input-error' : ''}`}
            placeholder="123 Academic Way, Suite 4B..."
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              clearFieldError('address');
            }}
            disabled={loading}
            aria-invalid={!!fieldErrors.address}
          />
          {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="student-course">Course Enrolled</label>
          <input
            id="student-course"
            type="text"
            className={`form-input ${fieldErrors.course ? 'input-error' : ''}`}
            placeholder="Introduction to Computer Science"
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              clearFieldError('course');
            }}
            disabled={loading}
            aria-invalid={!!fieldErrors.course}
          />
          {fieldErrors.course && <span className="field-error">{fieldErrors.course}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="student-password">
            {editStudent ? 'New Password (leave blank to keep current)' : 'Account Password'}
          </label>
          <input
            id="student-password"
            type="password"
            className={`form-input ${fieldErrors.password ? 'input-error' : ''}`}
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError('password');
            }}
            disabled={loading}
            aria-invalid={!!fieldErrors.password}
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
            {loading ? 'Processing...' : editStudent ? 'Save Changes' : 'Register Student'}
          </button>
          
          {(onCancel || isPublicRegistration) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={isPublicRegistration ? onCancel : onCancel}
              disabled={loading}
            >
              {isPublicRegistration ? 'Back to Login' : 'Cancel'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
