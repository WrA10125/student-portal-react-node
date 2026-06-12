import { useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { LoginForm } from './components/LoginForm';
import { StudentForm } from './components/StudentForm';
import { StudentList } from './components/StudentList';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loggedInUser, setLoggedInUser] = useState<any>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null
  );
  const [isRegistering, setIsRegistering] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleLoginSuccess = (userToken: string, studentData: any) => {
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(studentData));
    setToken(userToken);
    setLoggedInUser(studentData);
    console.log("Student data",studentData);
    toast.success('Signed in successfully');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setLoggedInUser(null);
    setEditingStudent(null);
    toast.success('Signed out');
  };

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
    setEditingStudent(null);
  };

  // 1. Authentication Gate (Login or Registration)
  if (!token) {
    return (
      <div className="app-container">
        <Toaster position="top-right" toastOptions={{ className: 'app-toast' }} />
        <header className="navbar">
          <h1 className="brand">🛡️Student Portal</h1>
          <span className="user-badge">Student Management</span>
        </header>
        <div className="auth-wrapper">
          {isRegistering ? (
            <div className="auth-card" style={{ maxWidth: '600px', width: '100%' }}>
              <StudentForm
                isPublicRegistration={true}
                onSaveSuccess={() => setIsRegistering(false)}
                onCancel={() => setIsRegistering(false)}
              />
            </div>
          ) : (
            <LoginForm
              onLoginSuccess={handleLoginSuccess}
              onSwitchToRegister={() => setIsRegistering(true)}
            />
          )}
        </div>
      </div>
    );
  }

  // 2. Authenticated CRM Dashboard (CRUD)
  return (
    <div className="app-container">
      <Toaster position="top-right" toastOptions={{ className: 'app-toast' }} />
      <header className="navbar">
        <h1 className="brand"></h1>
        <div className="nav-user">
          <span className="user-badge">👤 Signed in: {loggedInUser?.name || 'Student'}</span>
          <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem' }} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-grid">
        {editingStudent && (
          <div className="modal-backdrop" role="presentation" onClick={() => setEditingStudent(null)}>
            <div className="edit-modal-shell" onClick={(event) => event.stopPropagation()}>
              <StudentForm
                editStudent={editingStudent}
                token={token}
                onSaveSuccess={triggerRefresh}
                onCancel={() => setEditingStudent(null)}
              />
            </div>
          </div>
        )}

        {/* Sidebar: Form for Adding Students */}
        <section className="dashboard-sidebar">
          <StudentForm
            token={token}
            onSaveSuccess={triggerRefresh}
          />
        </section>

        {/* Main Content Area: Listing Registered Students */}
        <section className="dashboard-main">
          <StudentList
            token={token}
            refreshTrigger={refreshTrigger}
            onEditStudent={(student) => setEditingStudent(student)}
            onDeleteSuccess={triggerRefresh}
          />
        </section>
      </main>
    </div>
  );
}
