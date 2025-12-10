// src/pages/RegistroBarberoPage.jsx
import { useState } from "react";
import axios from "../api/axios";
import { Link, useNavigate } from "react-router-dom";

export default function RegistroBarberoPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    experiencia: "",
    descripcion: "",
    hora_inicio_jornada: "10:00",
    hora_fin_jornada: "21:00",
    ubicacion: "",
    latitud: "",
    longitud: "",
  });

  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [geoInfo, setGeoInfo] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleUbicacionActual() {
    if (!navigator.geolocation) {
      setError("Tu navegador no permite obtener la ubicación automáticamente.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm((prev) => ({
          ...prev,
          latitud: latitude,
          longitud: longitude,
        }));
        setGeoInfo(
          `Ubicación detectada: lat ${latitude.toFixed(
            4
          )}, lng ${longitude.toFixed(4)}`
        );
      },
      () => {
        setError(
          "No se pudo obtener tu ubicación. Intenta de nuevo o escríbela manualmente."
        );
      }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setOk(false);

    try {
      await axios.post("/register/", {
        ...form,
        rol: "barbero",
      });
      setOk(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError("No se pudo completar la postulación.");
    }
  }

  return (
    <div className="auth-card">
      <h2>Únete al equipo · Barbero</h2>
      <p className="text-soft">
        Completa tus datos para postular como barbero en nuestra barbería.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}
      {ok && (
        <div className="alert alert-success">
          ¡Postulación enviada! Redirigiendo...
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

        <label className="form-label mt-3">Experiencia (años)</label>
        <input
          className="form-control"
          name="experiencia"
          value={form.experiencia}
          onChange={handleChange}
        />

        <label className="form-label mt-3">Sobre ti</label>
        <textarea
          className="form-control"
          name="descripcion"
          rows="3"
          value={form.descripcion}
          onChange={handleChange}
        />

        <div className="row mt-3">
          <div className="col-md-6">
            <label className="form-label">Inicio jornada</label>
            <input
              type="time"
              name="hora_inicio_jornada"
              className="form-control"
              value={form.hora_inicio_jornada}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Fin jornada</label>
            <input
              type="time"
              name="hora_fin_jornada"
              className="form-control"
              value={form.hora_fin_jornada}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <label className="form-label mt-3">
          Ubicación (dirección o sector)
        </label>
        <input
          className="form-control"
          name="ubicacion"
          value={form.ubicacion}
          onChange={handleChange}
          placeholder="Ej: Centro de Santiago, cerca del metro X"
        />

        <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
          <button
            type="button"
            className="btn btn-outline-soft btn-sm"
            onClick={handleUbicacionActual}
          >
            Usar ubicación actual
          </button>
          {geoInfo && <span className="text-soft small">{geoInfo}</span>}
        </div>

        <button className="btn btn-primary-main w-100 mt-4" type="submit">
          Postular como barbero
        </button>
      </form>

      <p className="mt-3 text-soft">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>.
      </p>
    </div>
  );
}
