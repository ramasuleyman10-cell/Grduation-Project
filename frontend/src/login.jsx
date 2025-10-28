import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "./api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return setMsg("Please fill in all fields.");
    setLoading(true); setMsg("");
    try {
  const { data } = await api.post("/login", form);
      if (data?.success && data?.token) {
        console.log(data)
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
       if (data.user.role === "patient") {
        navigate("/home");
      } else {
        const fullName = data.user.full_name;
        const res = await fetch(
        `http://localhost:5000/api/appointments/doctor-id/${encodeURIComponent(fullName)}`);
        const doctorData = await res.json();

        if (doctorData?.doctor_id) {
          navigate(`/doctor/${doctorData.doctor_id}`);
        } else {
          setMsg("Doctor not found.");
        }
      }
    } else {
      setMsg("Invalid email or password.");
    }
  } catch (err) {
    console.error(err);
    setMsg(err.response?.data?.error || "An error occurred.");
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Log in to your account</h2>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} onChange={onChange} required />
          </div>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Log in"}
          </button>
          {msg && <p className="msg">{msg}</p>}
        </form>
        <p className="switch-link">Not a member? <Link to="/register">Register here</Link></p>
      </div>
    </div>
  );
}