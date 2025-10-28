import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

export default function DoctorDashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [onlyToday, setOnlyToday] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsMsg, setDetailsMsg] = useState("");
  const [doctorName, setDoctorName] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    async function loadDoctorName() {
      try {
        const { data } = await api.get("/doctors");
        const d = (data || []).find((x) => String(x.id) === String(id));
        setDoctorName(d?.full_name || "");
      } catch {
        setDoctorName("");
      }
    }
    if (id) loadDoctorName();
  }, [id]);

  useEffect(() => {
    const load = async () => {
      try {
        const url = `/doctor/${id}/appointments`;
        const { data } = await api.get(url);
        setAppointments(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("doctor appts error:", e);
      }
    };
    if (id) load();
  }, [id]);

  const viewPatient = async (patientName) => {
    if (!patientName) return;
    setDetailsMsg("");
    setLoadingDetails(true);
    setDetailsOpen(true);
    setSelectedPatient(null);

    try {
      const { data } = await api.get(
        `/appointments/patient/by-name/${encodeURIComponent(patientName)}`
      );
      setSelectedPatient(data);
    } catch (err) {
      setDetailsMsg(err.response?.data?.error || "Failed to load patient details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const list = appointments.filter((a) => {
    if (!onlyToday) return true;
    const today = new Date().toISOString().slice(0, 10);
    return String(a.date).slice(0, 10) === today;
  });

  return (
    <div className="doctor-dashboard">
      
      <header className="dashboard-header">
        <div>
          <h1>Doctor Dashboard</h1>
          <p className="welcome-text">
            Welcome{doctorName ? `, ${doctorName}` : ""} {doctorName ? "" : "(loading...)"}
          </p>
          <p className="doctor-id">Doctor ID: {id}</p>
        </div>
        
        <button onClick={logout} className="logout-btn">Logout</button>
      </header>

      <label className="today-filter">
        <input
          type="checkbox"
          checked={onlyToday}
          onChange={(e) => setOnlyToday(e.target.checked)}
        />
        Show my appointments
      </label>

      <div className="appointments-table">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Patient</th>
              <th>Notes</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((a, i) => (
              <tr key={i}>
                <td>{String(a.date).slice(0, 10)}</td>
                <td>{String(a.time).slice(0, 5)}</td>
                <td>{a.patient_name}</td>
                <td>{a.notes || "-"}</td>
                <td>
                  {(() => {
                    const apptDate = new Date(a.date);
                    const now = new Date();
                    const apptDateStr = apptDate.toISOString().slice(0, 10);
                    const todayStr = now.toISOString().slice(0, 10);

                    if (apptDateStr < todayStr) return "Completed";
                    if (apptDateStr === todayStr) return "Today"; 
                    return "Pending"; 
                  })()}
                </td>
                <td>
                  <button className="btn" onClick={() => viewPatient(a.patient_name)}>
                    View
                  </button>
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center' }}>(No appointments)</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {detailsOpen && (
        <div className="overlay">
          <div className="patient-card">
            <div className="card-header">
              <h3>Patient Details</h3>
              <button className="close-btn" onClick={() => setDetailsOpen(false)}>✕</button>
            </div>

            {loadingDetails && <p>Loading...</p>}
            {detailsMsg && <p className="error">{detailsMsg}</p>}

            {selectedPatient && (
              <div className="patient-details">
                <Row k="Name" v={selectedPatient.full_name} />
                <Row k="Email" v={selectedPatient.email || "-"} />
                <Row k="Date of Birth" v={selectedPatient.date_of_birth || "-"} />
                <Row k="Address" v={selectedPatient.address || "-"} />
                <Row k="Allergies" v={selectedPatient.allergies || "-"} />
                <Row k="Medical History" v={selectedPatient.medical_history || "-"} />
                <Row k="Insurance" v={selectedPatient.insurance_provider || "-"} />
                <Row k="Emergency Contact" v={selectedPatient.emergency_contact_name || "-"} />
                <Row k="Emergency Contact" v={selectedPatient.emergency_contact_phone || "-"} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="row">
      <div className="row-key">{k}</div>
      <div className="row-value">{v}</div>
    </div>
  );
}
