import AppointmentForm from './components/appointmentform.jsx'
import "./home.css";
import './components/style/style.css'
 
export default function Home() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const handleLogout = () => {
    localStorage.removeItem('user');
    
    window.location.href = '/login'; 
    
  };

  return (
    <div>
      <header className="home-header">
        <h1>Dental Clinic System</h1>
        <div className="user-controls">
          <span>Welcome, {user?.full_name || 'Guest'} ({user?.role})</span>
          
          {user && (
            <button 
              className="logout-btn" 
              onClick={handleLogout}
            >
              Logout
            </button>
          )}
        </div>
      </header>

      <main>
        {user?.role === 'patient' && <AppointmentForm />}
        {user?.role === 'doctor' && (
          <div className="doctor-dashboard">
            <h2>Doctor's Dashboard</h2>
            <p>Here you can view your scheduled appointments.</p>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <p>Dental Clinic System</p>
        <p>Location: 123 Nürnberg Germany</p>
        <p>Phone: +1 (555) 123-456 | Email: contact@dentalclinic.com</p>
      </footer>
    </div>
  )
}