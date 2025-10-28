import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./login.jsx";
import Register from "./register.jsx";
import Home from "./home.jsx"; 
import DoctorDashboard from "./pages/doctordashboard.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        
        <main className="main-content"> 
          <Routes>
            <Route path="/" element={<Navigate to="/register" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/doctor/:id" element={<DoctorDashboard />} />
            <Route path="/home" element={<Home />} /> 
          </Routes>
        </main>
        <footer className="app-footer"> 
          <p>© 2025 Dental Clinic System. All rights reserved.</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}