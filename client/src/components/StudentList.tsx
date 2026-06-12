import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { decryptL1 } from '../utils/crypto';
import { API_URL } from '../config/api';

interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  course: string;
  createdAt: string;
}

interface StudentListProps {
  token: string;
  refreshTrigger: number;
  onEditStudent: (student: Student) => void;
  onDeleteSuccess: () => void;
}

export const StudentList: React.FC<StudentListProps> = ({
  token,
  refreshTrigger,
  onEditStudent,
  onDeleteSuccess,
}) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Level 1 encrypted records from backend
      const response = await axios.get(`${API_URL}/api/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // 2. Decrypt Level 1 encryption to restore plain text
      const decryptedData = response.data.map((student: any) => ({
        id: student.id,
        name: decryptL1(student.name),
        email: decryptL1(student.email),
        phone: decryptL1(student.phone),
        dob: decryptL1(student.dob),
        gender: decryptL1(student.gender),
        address: decryptL1(student.address),
        course: decryptL1(student.course),
        createdAt: student.createdAt,
      }));

      setStudents(decryptedData);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch student data. Make sure the database and backend are active.');
      toast.error('Failed to fetch student data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token, refreshTrigger]);

  const handleDelete = async () => {
    if (!studentToDelete) return;
    setDeleteLoading(true);
    try {
      await axios.delete(`${API_URL}/api/student/${studentToDelete.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(`${studentToDelete.name} deleted.`);
      setStudentToDelete(null);
      onDeleteSuccess();
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to delete student.');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Filter students based on search input
  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.course.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ width: '100%' }}>
      {studentToDelete && (
        <div className="modal-backdrop" role="presentation" onClick={() => !deleteLoading && setStudentToDelete(null)}>
          <div
            className="glass-panel confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-student-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="delete-student-title" className="modal-title">Delete student?</h3>
            <p className="modal-copy">
              This will permanently remove the record for <strong>{studentToDelete.name}</strong>.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStudentToDelete(null)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="section-header">
        <h3 className="section-title">👨‍🎓 Registered Students ({filteredStudents.length})</h3>
        <div className="encryption-lock-badge">
          🔒 End-to-End Encrypted (2-Layer AES)
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          className="form-input"
          placeholder="🔍 Search students by name, email, or course..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          disabled={loading}
        />
      </div>

      {loading ? (
        <div className="empty-state">
          <div className="empty-icon">⏳</div>
          <p>Decrypting database records...</p>
        </div>
      ) : error ? (
        <div className="alert-box alert-error">⚠️ {error}</div>
      ) : filteredStudents.length === 0 ? (
        <div className="glass-panel empty-state">
          <div className="empty-icon">📂</div>
          <p>{searchQuery ? 'No matching students found.' : 'No students registered yet.'}</p>
        </div>
      ) : (
        <div className="student-card-list">
          {filteredStudents.map((student) => (
            <div key={student.id} className="glass-panel student-card">
              <div>
                <div className="student-info-header">
                  <div className="student-avatar">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="student-meta">
                    <h4 className="student-name">{student.name}</h4>
                    <span className="student-course-badge">{student.course}</span>
                  </div>
                </div>

                <div className="student-details-grid" style={{ marginTop: '1rem' }}>
                  <div className="detail-item">
                    <span className="detail-label">Email</span>
                    <span className="detail-val">{student.email}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Phone</span>
                    <span className="detail-val">{student.phone}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">DOB</span>
                    <span className="detail-val">{student.dob}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Gender</span>
                    <span className="detail-val">{student.gender}</span>
                  </div>
                  <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                    <span className="detail-label">Address</span>
                    <span className="detail-val">{student.address}</span>
                  </div>
                </div>
              </div>

              <div className="card-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    onEditStudent(student);
                    toast('Edit mode opened.');
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  className="btn btn-secondary btn-danger"
                  style={{ background: 'var(--danger)', border: 'none', color: '#fff' }}
                  onClick={() => setStudentToDelete(student)}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
