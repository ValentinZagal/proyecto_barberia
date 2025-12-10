// src/pages/EditProfilePage.jsx
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../AuthContext";

export default function EditProfilePage() {
  const navigate = useNavigate();
  const { refreshUser } = useContext(AuthContext);

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [sexo, setSexo] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState(null);

  const [ubicacion, setUbicacion] = useState("");
  const [horaInicioJornada, setHoraInicioJornada] = useState("");
  const [horaFinJornada, setHoraFinJornada] = useState("");
  const [rol, setRol] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // 1) Cargar datos actuales del perfil
  useEffect(() => {
    async function cargarPerfil() {
      try {
        const res = await axios.get("/perfil/");
        const data = res.data;

        setNombre(data.first_name || "");
        setApellido(data.last_name || "");
        setCorreo(data.email || "");
        setTelefono(data.telefono || "");
        setSexo(data.sexo || "");
        setUbicacion(data.ubicacion || "");
        setHoraInicioJornada(
          data.hora_inicio_jornada ? data.hora_inicio_jornada.slice(0, 5) : ""
        );
        setHoraFinJornada(
          data.hora_fin_jornada ? data.hora_fin_jornada.slice(0, 5) : ""
        );
        setRol(data.rol || "");
      } catch (err) {
        console.error("Error al cargar perfil:", err.response?.data || err);
        setErrorMsg("No se pudo cargar el perfil.");
      }
    }

    cargarPerfil();
  }, []);

  // 2) Cuando el usuario selecciona una imagen
  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      setFotoPerfil(e.target.files[0]);
    }
  }

  // 3) Enviar formulario (PATCH /perfil/)
  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("first_name", nombre);
      formData.append("last_name", apellido);
      formData.append("email", correo);
      formData.append("telefono", telefono);
      formData.append("sexo", sexo || "");
      formData.append("ubicacion", ubicacion || "");

      if (horaInicioJornada) {
        formData.append("hora_inicio_jornada", horaInicioJornada);
      }

      if (horaFinJornada) {
        formData.append("hora_fin_jornada", horaFinJornada);
      }

      if (fotoPerfil) {
        formData.append("foto_perfil", fotoPerfil);
      }

      await axios.patch("/perfil/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      await refreshUser();

      setSuccessMsg("Perfil actualizado correctamente.");
      // Si quieres redirigir:
      // navigate("/perfil");
    } catch (err) {
      console.error("Error al guardar perfil:", err.response?.data || err);
      if (err.response && err.response.data) {
        setErrorMsg(
          "No se pudo guardar. Revisa los datos. Detalle: " +
            JSON.stringify(err.response.data)
        );
      } else {
        setErrorMsg("No se pudo guardar. Intenta nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  // 4) Cancelar → volver al Home
  function handleCancel() {
    navigate("/");
  }

  return (
    <div className="edit-profile-wrapper">
      <div className="edit-profile-card">
        <h1 className="mb-3">Editar perfil</h1>
        <p className="text-soft mb-3">
          Actualiza tu información de contacto y tu foto de perfil.
        </p>

        {errorMsg && (
          <div className="alert-danger-soft mb-3 small">{errorMsg}</div>
        )}

        {successMsg && (
          <div className="alert-success-soft mb-3 small">{successMsg}</div>
        )}

        <form onSubmit={handleSubmit}>
          {/* NOMBRE */}
          <div className="mb-3">
            <label className="form-label">Nombre</label>
            <input
              type="text"
              className="form-control-dark form-control"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          {/* APELLIDO */}
          <div className="mb-3">
            <label className="form-label">Apellido</label>
            <input
              type="text"
              className="form-control-dark form-control"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              required
            />
          </div>

          {/* CORREO */}
          <div className="mb-3">
            <label className="form-label">Correo</label>
            <input
              type="email"
              className="form-control-dark form-control"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          {/* TELÉFONO */}
          <div className="mb-3">
            <label className="form-label">Teléfono</label>
            <input
              type="text"
              className="form-control-dark form-control"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
          </div>

          {/* SEXO */}
          <div className="mb-3">
            <label className="form-label">Sexo</label>
            <select
              className="form-select form-control-dark"
              value={sexo}
              onChange={(e) => setSexo(e.target.value)}
            >
              <option value="">Selecciona...</option>
              <option value="masculino">Masculino</option>
              <option value="femenino">Femenino</option>
              <option value="otro">Otro</option>
            </select>
          </div>

          {/* UBICACIÓN */}
          <div className="mb-3">
            <label className="form-label">Ubicación</label>
            <input
              type="text"
              className="form-control-dark form-control"
              value={ubicacion}
              onChange={(e) => setUbicacion(e.target.value)}
              placeholder="Ej: Centro de Talca"
            />
          </div>

          {/* HORARIO (solo se muestra si es barbero) */}
          {rol === "barbero" && (
            <div className="row mb-3">
              <div className="col-md-6 mb-3 mb-md-0">
                <label className="form-label">Inicio jornada</label>
                <input
                  type="time"
                  className="form-control-dark form-control"
                  value={horaInicioJornada}
                  onChange={(e) => setHoraInicioJornada(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Fin jornada</label>
                <input
                  type="time"
                  className="form-control-dark form-control"
                  value={horaFinJornada}
                  onChange={(e) => setHoraFinJornada(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* FOTO DE PERFIL */}
          <div className="mb-4">
            <label className="form-label">Foto de perfil</label>
            <input
              type="file"
              className="file-input-dark w-100"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          <div className="d-flex gap-3">
            <button
              type="button"
              className="btn btn-outline-soft"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="btn-primary-cyber flex-grow-1"
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
