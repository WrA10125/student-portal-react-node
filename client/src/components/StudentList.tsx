import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { API_URL } from "../config/api";
import { decryptL1 } from "../utils/crypto";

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
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    setError("");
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
      setError(
        "Failed to fetch student data. Make sure the database and backend are active.",
      );
      toast.error("Failed to fetch student data.");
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
      toast.error("Failed to delete student.");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Filter students based on search input
  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.course.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="w-full">
      {studentToDelete && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="presentation"
          onClick={() => !deleteLoading && setStudentToDelete(null)}
        >
          <div
            className="bg-gray-900 bg-opacity-90 border border-gray-700 rounded-2xl p-6 w-96 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-student-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3
              id="delete-student-title"
              className="text-xl font-bold text-gray-100 mb-3"
            >
              Delete student?
            </h3>
            <p className="text-gray-300 mb-6">
              This will permanently remove the record for{" "}
              <strong>{studentToDelete.name}</strong>.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-100 font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-65 disabled:cursor-not-allowed"
                onClick={() => setStudentToDelete(null)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-65 disabled:cursor-not-allowed"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-100 mb-2">
          👨‍🎓 Registered Students ({filteredStudents.length})
        </h3>
       
      </div>

      <div className="mb-6">
        <input
          type="text"
          className="w-full bg-black bg-opacity-30 border border-gray-600 text-gray-100 px-4 py-2.5 rounded-lg text-sm transition-all outline-none focus:border-indigo-500 focus:shadow-sm focus:shadow-indigo-500 disabled:opacity-60"
          placeholder="🔍 Search students by name, email, or course..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          disabled={loading}
        />
      </div>

      {loading ? (
        <div className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-2xl p-12 text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-gray-400">Decrypting database records...</p>
        </div>
      ) : error ? (
        <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 px-4 py-3 rounded-lg">
          ⚠️ {error}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-2xl p-12 text-center">
          <div className="text-4xl mb-4">📂</div>
          <p className="text-gray-400">
            {searchQuery
              ? "No matching students found."
              : "No students registered yet."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredStudents.map((student) => (
            <div
              key={student.id}
              className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-2xl p-6 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 transition-all"
            >
              <div className="flex gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-100">
                    {student.name}
                  </h4>
                  <span className="inline-block mt-1 bg-indigo-600 bg-opacity-40 text-indigo-300 text-xs px-2.5 py-1 rounded-full font-medium">
                    {student.course}
                  </span>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <span className="text-xs font-semibold text-gray-400 uppercase">
                        Email
                      </span>
                      <p className="text-gray-300 text-sm">{student.email}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-400 uppercase">
                        Phone
                      </span>
                      <p className="text-gray-300 text-sm">{student.phone}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-400 uppercase">
                        DOB
                      </span>
                      <p className="text-gray-300 text-sm">{student.dob}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-400 uppercase">
                        Gender
                      </span>
                      <p className="text-gray-300 text-sm">{student.gender}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs font-semibold text-gray-400 uppercase">
                        Address
                      </span>
                      <p className="text-gray-300 text-sm">{student.address}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-4 border-t border-gray-700 pt-4">
                <button
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-100 font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-65 disabled:cursor-not-allowed"
                  onClick={() => {
                    onEditStudent(student);
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-65 disabled:cursor-not-allowed"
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
