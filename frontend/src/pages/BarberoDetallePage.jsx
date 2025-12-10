import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "../api/axios";

function getInitials(user) {
  const name =
    (user.first_name || "") + " " + (user.last_name || "") || user.username;
  return name
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function BarberoDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [barbero, setBarbero] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function cargarBarbero() {
      try {
        setLoading(true);
        setErrorMsg("");
        const res = await axios.get(`/barberos/${id}/`);
        setBarbero(res.data);
      } catch (err) {
        console.error("Error cargando barbero:", err.response?.data || err);
        setErrorMsg("No se pudo cargar la información del barbero.");
      } finally {
        setLoading(false);
      }
    }

    cargarBarbero();
  }, [id]);

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="card-glass p-3">
          <p className="text-soft mb-0">Cargando barbero…</p>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="container mt-4">
        <div className="card-glass p-3">
          <p className="text-danger mb-2">{errorMsg}</p>
          <button
            className="btn btn-outline-soft btn-sm"
            onClick={() => navigate(-1)}
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  if (!barbero) {
    return null;
  }

  const nombreCompleto =
    barbero.first_name || barbero.last_name
      ? `${barbero.first_name || ""} ${barbero.last_name || ""}`.trim()
      : barbero.username || "Barbero";

  return (
    <div className="container mt-4">
      <div className="card-glass p-4 profile-sidebar mx-auto" style={{ maxWidth: 480 }}>
        <div className="d-flex justify-content-between mb-3">
          <button
            type="button"
            className="btn btn-outline-soft btn-sm"
            onClick={() => navigate(-1)}
          >
            ← Volver
          </button>

          <Link to="/" className="btn btn-outline-soft btn-sm">
            Ir al inicio
          </Link>
        </div>

        <div className="d-flex flex-column align-items-center">
          <div className="profile-avatar mb-3">
            {barbero.foto_perfil_url ? (
              <img
                src={barbero.foto_perfil_url}
                alt="Foto de barbero"
                className="profile-avatar-img"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <span className="profile-avatar-iniciales">
                {getInitials(barbero)}
              </span>
            )}
          </div>

          <h3 className="mb-0">{nombreCompleto}</h3>
          <span className="text-soft">Barbero</span>
        </div>

        <hr className="my-3" />

        <p className="mb-1">
          <strong>Usuario:</strong> {barbero.username}
        </p>

        {barbero.email && (
          <p className="mb-1">
            <strong>Correo:</strong> {barbero.email}
          </p>
        )}

        {barbero.telefono && (
          <p className="mb-1">
            <strong>Teléfono:</strong> {barbero.telefono}
          </p>
        )}

        {barbero.sexo && (
          <p className="mb-1">
            <strong>Sexo:</strong> {barbero.sexo}
          </p>
        )}

        {barbero.ubicacion && (
          <p className="mb-1">
            <strong>Ubicación:</strong> {barbero.ubicacion}
          </p>
        )}

        {(barbero.hora_inicio_jornada || barbero.hora_fin_jornada) && (
          <>
            <p className="mb-1">
              <strong>Inicio jornada:</strong>{" "}
              {barbero.hora_inicio_jornada || "—"}
            </p>
            <p className="mb-1">
              <strong>Fin jornada:</strong> {barbero.hora_fin_jornada || "—"}
            </p>
          </>
        )}

        {barbero.experiencia && (
          <p className="mb-1">
            <strong>Experiencia:</strong> {barbero.experiencia} años
          </p>
        )}

        {barbero.descripcion && (
          <p className="mb-0 mt-2">
            <strong>Sobre ti:</strong> {barbero.descripcion}
          </p>
        )}
      </div>
    </div>
  );
}
