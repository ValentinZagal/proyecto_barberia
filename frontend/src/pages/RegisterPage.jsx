// src/pages/RegisterPage.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";

function parseErrors(data) {
  if (!data) return null;

  if (typeof data === "string") return data;

  if (Array.isArray(data)) {
    return data.join(" ");
  }

  // data es un objeto { campo: [errores...] }
  const parts = [];
  for (const [field, msgs] of Object.entries(data)) {
    const label = field === "non_field_errors" ? "" : `${field}: `;
    if (Array.isArray(msgs)) {
      parts.push(label + msgs.join(" "));
    } else {
      parts.push(label + String(msgs));
    }
  }
  return parts.join(" | ");
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setOk(false);

    try {
      const res = await axios.post("/register/", {
        ...form,
        rol: "cliente", // registro normal => cliente
      });
      console.log("Registro OK:", res.data);
      setOk(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      console.error("Error al registrar:", err);
      const msg = parseErrors(err.response?.data) ||
        "No se pudo registrar. Revisa los datos.";
      setError(msg);
    }
  }

  return (
    <div className="auth-card">
      <h2>Registro</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {ok && (
        <div className="alert alert-success">
          Registro exitoso. Redirigiendo al inicio de sesión...
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label className="form-label mt-2">Usuario</label>
        <input
          className="form-control"
          name="username"
          value={form.username}
          onChange={handleChange}
          required
        />

        <label className="form-label mt-3">Correo</label>
        <input
          className="form-control"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label className="form-label mt-3">Contraseña</label>
        <input
          className="form-control"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button className="btn btn-primary-main w-100 mt-4" type="submit">
          Registrarme
        </button>
      </form>

      <p className="mt-3 text-soft">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>.
      </p>
    </div>
  );
}
