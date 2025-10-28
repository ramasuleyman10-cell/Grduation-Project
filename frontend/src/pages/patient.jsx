import { useNavigate } from "react-router-dom";
import AppointmentForm from "../components/appointmentform.jsx";

export default function Patient() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div>
      <header>
        <h1>Patient Portal</h1>
        <button onClick={logout}>Logout</button>
      </header>

      <p>Book your dental appointment with one of our doctors.</p>
      <AppointmentForm />
    </div>
  );
}