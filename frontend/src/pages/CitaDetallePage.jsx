import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../AuthContext";
import ConfirmModal from "../components/ConfirmModal";


export default function CitaDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const esBarbero = user?.rol === "barbero";
  const esAdmin = user?.rol === "admin";
  const puedeEditar = esBarbero || esAdmin;

  const [cita, setCita] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [fechaEdit, setFechaEdit] = useState("");
  const [horaEdit, setHoraEdit] = useState("");

  const [confirmData, setConfirmData] = useState({
  open: false,
  title: "",
  message: "",
  onConfirm: null,
});

function abrirConfirmacion({ title, message, onConfirm }) {
  setConfirmData({ open: true, title, message, onConfirm });
}

function cerrarConfirmacion() {
  setConfirmData((prev) => ({ ...prev, open: false, onConfirm: null }));
}
  

  useEffect(() => {
    async function cargarCita() {
      try {
        const res = await axios.get(`/citas/${id}/`);
        setCita(res.data);
        setFechaEdit(res.data.fecha || "");
        setHoraEdit(res.data.hora ? res.data.hora.slice(0, 5) : "");
      } catch (err) {
        console.error("Error cargando cita:", err.response?.data || err);
        setErrorMsg("No se pudo cargar la cita.");
      } finally {
        setLoading(false);
      }
    }

    cargarCita();
  }, [id]);

  async function handleCambiarEstado(nuevoEstado) {
    if (!cita || nuevoEstado === cita.estado) return;

    const confirmar = window.confirm(
      `¿Estás seguro de cambiar el estado de "${cita.estado}" a "${nuevoEstado}"?`
    );
    if (!confirmar) return;

    try {
      setSaving(true);
      await axios.patch(`/citas/${id}/`, { estado: nuevoEstado });
      setCita((prev) => ({ ...prev, estado: nuevoEstado }));
    } catch (err) {
      console.error("Error cambiando estado:", err.response?.data || err);
      setErrorMsg("No se pudo cambiar el estado de la cita.");
    } finally {
      setSaving(false);
    }
  }

  // guardar cambios de fecha / hora
  async function handleGuardarEdicion() {
    const ok = window.confirm("¿Guardar los cambios de fecha y hora?");
    if (!ok) return;

    try {
      setSaving(true);
      await axios.patch(`/citas/${id}/`, {
        fecha: fechaEdit,
        hora: horaEdit,
      });
      setCita((prev) => ({
        ...prev,
        fecha: fechaEdit,
        hora: horaEdit + ":00", // para que quede igual que antes en el backend
      }));
      setEditMode(false);
    } catch (err) {
      console.error("Error editando cita:", err.response?.data || err);
      setErrorMsg("No se pudo editar la cita.");
    } finally {
      setSaving(false);
    }
  }

  // eliminar cita
function handleEliminar() {
  abrirConfirmacion({
    title: "Eliminar cita",
    message: "¿Estás seguro de eliminar esta cita?",
    onConfirm: async () => {
      try {
        cerrarConfirmacion();
        await axios.delete(`/citas/${id}/`);
        navigate("/citas");
      } catch (err) {
        console.error("Error eliminando cita:", err.response?.data || err);
        setErrorMsg("No se pudo eliminar la cita.");
      }
    },
  });
}


  if (loading) {
    return <div className="page-container">Cargando cita...</div>;
  }

  if (!cita) {
    return <div className="page-container">Cita no encontrada.</div>;
  }

  return (
    <div className="page-container">
      <div className="card glass-card p-4">
        {/* Encabezado */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="mb-0">Detalle de la cita</h2>
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => navigate(-1)}
          >
            Volver
          </button>
        </div>

        {errorMsg && (
          <div className="alert alert-danger py-2 my-2">{errorMsg}</div>
        )}

        {/* Servicio + fecha + descripción */}
        <div className="mb-2">
          <h4 className="mb-1">{cita.servicio_nombre || "Servicio"}</h4>

          {editMode ? (
            <div className="d-flex flex-wrap gap-3 mb-1">
              <div>
                <label className="form-label small mb-1">Fecha</label>
                <input
                  type="date"
                  className="form-control form-control-sm bg-dark text-light border-secondary"
                  value={fechaEdit}
                  onChange={(e) => setFechaEdit(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label small mb-1">Hora</label>
                <input
                  type="time"
                  className="form-control form-control-sm bg-dark text-light border-secondary"
                  value={horaEdit}
                  onChange={(e) => setHoraEdit(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <p className="cita-fecha small mb-1">
              {cita.fecha} · {cita.hora}
            </p>
          )}

          {cita.descripcion && (
            <p className="text-soft mb-0">{cita.descripcion}</p>
          )}
        </div>

        <hr className="border-secondary opacity-25 my-3" />

        {/* Cliente / Barbero */}
        <div className="row mb-2">
          <div className="col-md-6">
            <p className="mb-1">
              <strong>Cliente:</strong> {cita.cliente_nombre || "—"}
            </p>
            {cita.cliente_telefono && (
              <p className="mb-1">
                <strong>Teléfono cliente:</strong> {cita.cliente_telefono}
              </p>
            )}
          </div>
          <div className="col-md-6 text-md-end">
            {cita.barbero_nombre && (
              <p className="mb-1">
                <strong>Barbero:</strong> {cita.barbero_nombre}
              </p>
            )}
            {cita.barbero_ubicacion && (
              <p className="mb-1">
                <strong>Ubicación:</strong> {cita.barbero_ubicacion}
              </p>
            )}
          </div>
        </div>

        <hr className="border-secondary opacity-25 my-3" />

        {/* Estado + cambio, + botones editar/eliminar */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <strong>Estado actual:</strong>{" "}
            <span className="badge bg-primary text-uppercase">
              {cita.estado}
            </span>
          </div>

          {puedeEditar && (
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="me-1 small">Cambiar estado:</span>
              <select
                className="form-select form-select-sm bg-dark text-light border-secondary"
                value={cita.estado}
                disabled={saving}
                onChange={(e) => handleCambiarEstado(e.target.value)}
              >
                <option value="pendiente">pendiente</option>
                <option value="confirmada">confirmada</option>
                <option value="cancelada">cancelada</option>
              </select>
            </div>
          )}
        </div>

        {puedeEditar && (
          <div className="mt-3 d-flex flex-wrap gap-2">
            <button
              className="btn btn-outline-primary btn-sm"
              disabled={saving}
              onClick={() =>
                editMode ? handleGuardarEdicion() : setEditMode(true)
              }
            >
              {editMode ? (saving ? "Guardando..." : "Guardar cambios") : "Editar cita"}
            </button>

            <button
              className="btn btn-outline-danger btn-sm"
              disabled={saving}
              onClick={handleEliminar}
            >
              Eliminar cita
            </button>
          </div>
        )}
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
