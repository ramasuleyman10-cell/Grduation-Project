import { useEffect, useMemo, useState } from "react";
import api from "../api";

const WORK_START = 9, WORK_END = 17, STEP_MIN = 30;
const buildSlots = () => {
  const out = [];
  for (let h = WORK_START; h < WORK_END; h++)
    for (let m = 0; m < 60; m += STEP_MIN)
      out.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  return out;
};

export default function AppointmentForm() {
  const [doctors, setDoctors] = useState([]);
  const [doctor, setDoctor] = useState(1);

  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [date_of_birth, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medical_history, setMedicalHistory] = useState("");
  const [insurance_provider, setInsurance] = useState("");
  const [emergency_contact_name, setEmerName] = useState("");
  const [emergency_contact_phone, setEmerPhone] = useState("");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const [booked, setBooked] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const slots = useMemo(buildSlots, []);

  useEffect(() => {
    api
      .get("/doctors")
      .then(({ data }) => {
        setDoctors(data || []);
        if (data?.length) setDoctor(data[0].id);
      })
      .catch(() => setDoctors([]));
  }, []);

  useEffect(() => {
    setTime("");
    setBooked([]);
    if (doctor && date) {
      api
        .get(`/doctor/${doctor}/slots`, { params: { date } })
        .then(({ data }) =>
          setBooked((data || []).map((t) => String(t).slice(0, 5)))
        )
        .catch(() => setBooked([]));
    }
  }, [doctor, date]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!full_name || !doctor || !date || !time) {
      setMsg("Please fill in required fields.");
      return;
    }

    const selectedDate = new Date(date);
    const day = selectedDate.getDay();
    if (day === 0 || day === 6) {
      setMsg("Appointments cannot be booked on Saturday or Sunday.");
      return;
    }

    if (booked.includes(time)) {
      setMsg("This time is already booked.");
      return;
    }

    const payload = {
      patient_name: full_name,
      doctor_id: Number(doctor),
      date: date,
      time,
      notes: notes || null,
      email: email || null,
      date_of_birth: date_of_birth || null,
      address: address || null,
      allergies: allergies || null,
      medical_history: medical_history || null,
      insurance_provider: insurance_provider || null,
      emergency_contact_name: emergency_contact_name || null,
      emergency_contact_phone: emergency_contact_phone || null,
    };

    try {
      setLoading(true);
      await api.post("/appointments", payload);
      setMsg("Booked successfully.");

      setFullName("");
      setEmail("");

      const { data } = await api.get(`/doctor/${doctor}/slots`, {
        params: { date: payload.date },
      });
      setBooked((data || []).map((t) => String(t).slice(0, 5)));
    } catch (err) {
      setMsg(err.response?.data?.error || err.message || "Error");
      console.error("BOOK ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-card">
      <h2 style={{ textAlign: "center" }}>Book Appointment</h2>

      <form className="book-grid" onSubmit={submit}>
        <label className="lbl">
          Doctor
          <select
            className="input"
            value={doctor}
            onChange={(e) => setDoctor(Number(e.target.value))}
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.full_name}
              </option>
            ))}
          </select>
        </label>

        <label className="lbl">
          Full Name
          <input
            className="input"
            value={full_name}
            onChange={(e) => setFullName(e.target.value)}
          />
        </label>

        <label className="lbl">
          Email
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="lbl">
          Date of Birth
          <input
            className="input"
            type="date"
            value={date_of_birth}
            onChange={(e) => setDob(e.target.value)}
          />
        </label>

        <label className="lbl wide">
          Address
          <input
            className="input"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>

        <label className="lbl wide">
          Allergies
          <input
            className="input"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
          />
        </label>

        <label className="lbl wide">
          Medical History
          <textarea
            className="input"
            value={medical_history}
            onChange={(e) => setMedicalHistory(e.target.value)}
          />
        </label>

        <label className="lbl">
          Insurance
          <input
            className="input"
            value={insurance_provider}
            onChange={(e) => setInsurance(e.target.value)}
          />
        </label>

        <label className="lbl">
          Emergency Contact Name
          <input
            className="input"
            value={emergency_contact_name}
            onChange={(e) => setEmerName(e.target.value)}
          />
        </label>

        <label className="lbl">
          Emergency Contact Phone
          <input
            className="input"
            value={emergency_contact_phone}
            onChange={(e) => setEmerPhone(e.target.value)}
          />
        </label>

        <label className="lbl">
          Date
          <input
            className="input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
          />
        </label>

        <label className="lbl">
          Time
          <select
            className="input"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          >
            <option value="" disabled>
              Choose time
            </option>
            {slots.map((t) => (
              <option key={t} value={t} disabled={booked.includes(t)}>
                {t}
                {booked.includes(t) ? " (booked)" : ""}
              </option>
            ))}
          </select>
        </label>

        <label className="lbl wide">
          Notes
          <textarea
            className="input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className="button-row">
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
        </div>

        {msg && <p className="msg wide">{msg}</p>}
      </form>
    </div>
  );
}