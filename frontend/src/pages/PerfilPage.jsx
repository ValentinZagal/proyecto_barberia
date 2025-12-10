import React, { useEffect, useState } from "react";
import axios from "../api/axios";
import ConfirmModal from "../components/ConfirmModal";

export default function PerfilPage() {
  const [perfil, setPerfil] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    telefono: "",
  });
  const [loading, setLoading] = useState(false);
  const [cargandoPerfil, setCargandoPerfil] = useState(true);
  const [error, setError] = useState("");
  const [mensajeOk, setMensajeOk] = useState("");

  // Modal de confirmación
  const [confirmData, setConfirmData] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  function abrirConfirmacion({ title, message, onConfirm }) {
    setConfirmData({
      open: true,
      title,
      message,
      onConfirm,
    });
  }

  function cerrarConfirmacion() {
    setConfirmData((prev) => ({ ...prev, open: false, onConfirm: null }));
  }

  async function cargarPerfil() {
    try {
      setCargandoPerfil(true);
      const res = await axios.get("/me/");
      setPerfil({
        username: res.data.username ?? "",
        first_name: res.data.first_name ?? "",
        last_name: res.data.last_name ?? "",
        email: res.data.email ?? "",
        telefono: res.data.telefono ?? "",
      });
    } catch (err) {
      console.error("Error cargando perfil:", err);
      setError("No se pudo cargar el perfil.");
    } finally {
      setCargandoPerfil(false);
    }
  }

  useEffect(() => {
    cargarPerfil();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setPerfil((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Guardar REAL
  async function guardarPerfilReal() {
    try {
      setLoading(true);
      setError("");
      setMensajeOk("");

      await axios.put("/me/", perfil);

      setMensajeOk("Perfil actualizado correctamente.");
    } catch (err) {
      console.error("Error guardando perfil:", err);
      if (err.response?.data) {
        setError("Error: " + JSON.stringify(err.response.data));
      } else {
        setError("No se pudo actualizar el perfil.");
      }
    } finally {
      setLoading(false);
    }
  }

  // Guardar con confirmación
  function handleSubmit(e) {
    e.preventDefault();

    abrirConfirmacion({
      title: "Guardar cambios",
      message: "¿Deseas guardar los cambios de tu perfil?",
      onConfirm: () => {
        cerrarConfirmacion();
        guardarPerfilReal();
      },
    });
  }

  if (cargandoPerfil) {
    return (
      <div className="container py-4">
        <div className="card-glass p-3">Cargando perfil...</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="title-main mb-3">Mi perfil</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {mensajeOk && <div className="alert alert-success">{mensajeOk}</div>}

      <div className="card-glass p-3">
        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-md-4">
            <label className="form-label">Usuario</label>
            <input
              type="text"
              className="form-control"
              name="username"
              value={perfil.username}
              onChange={handleChange}
              disabled // si no quieres que se edite, déjalo disabled
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Nombre</label>
            <input
              type="text"
              className="form-control"
              name="first_name"
              value={perfil.first_name}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Apellido</label>
            <input
              type="text"
              className="form-control"
              name="last_name"
              value={perfil.last_name}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Correo</label>
            <input
              type="email"
              className="form-control"
              name="email"
              value={perfil.email}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Teléfono</label>
            <input
              type="text"
              className="form-control"
              name="telefono"
              value={perfil.telefono}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 text-end">
            <button
              type="submit"
              className="btn btn-primary-main"
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        open={confirmData.open}
        title={confirmData.title}
        message={confirmData.message}
        confirmText="Confirmar"
        cancelText="Cancelar"
        onConfirm={confirmData.onConfirm}
        onCancel={cerrarConfirmacion}
      />
    </div>
  );
}
