import React, { useContext, useEffect, useState } from "react";
import axios from "../api/axios";
import { AuthContext } from "../AuthContext";
import ConfirmModal from "../components/ConfirmModal";

export default function ServiciosPage() {
  const { user } = useContext(AuthContext);

  const esAdmin = user?.rol === "admin";
  const esBarbero = user?.rol === "barbero";

  const puedeCrearServicios = esAdmin || esBarbero;

  const [servicios, setServicios] = useState([]);
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    duracion_minutos: "",
    precio: "",
    activo: true,
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  // Cargar servicios
  async function cargarServicios() {
    try {
      const res = await axios.get("/servicios/");
      setServicios(res.data);
    } catch (err) {
      console.error("Error cargando servicios:", err);
      setError("Error al cargar servicios.");
    }
  }

  useEffect(() => {
    cargarServicios();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleEditar(servicio) {
    setEditId(servicio.id);
    setForm({
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      duracion_minutos: servicio.duracion_minutos,
      precio: servicio.precio,
      activo: servicio.activo,
    });
  }

  function limpiarFormulario() {
    setEditId(null);
    setForm({
      nombre: "",
      descripcion: "",
      duracion_minutos: "",
      precio: "",
      activo: true,
    });
  }

  // Guardar (crear/editar) REAL
  async function guardarServicioReal() {
    try {
      setLoading(true);
      setError("");

      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        duracion_minutos: Number(form.duracion_minutos),
        precio: Number(form.precio),
        activo: form.activo,
      };

      if (editId) {
        await axios.put(`/servicios/${editId}/`, payload);
      } else {
        await axios.post("/servicios/", payload);
      }

      limpiarFormulario();
      await cargarServicios();
    } catch (err) {
      console.error("Error guardando servicio:", err);
      if (err.response?.data) {
        setError("Error: " + JSON.stringify(err.response.data));
      } else {
        setError("Error al guardar el servicio.");
      }
    } finally {
      setLoading(false);
    }
  }

  // Guardar con confirmación
  function handleSubmit(e) {
    e.preventDefault();

    const accion = editId ? "actualizar" : "crear";

    abrirConfirmacion({
      title: editId ? "Actualizar servicio" : "Crear servicio",
      message: `¿Seguro que deseas ${accion} este servicio?`,
      onConfirm: () => {
        cerrarConfirmacion();
        guardarServicioReal();
      },
    });
  }

  // Eliminar con confirmación
  function handleClickEliminar(servicio) {
    abrirConfirmacion({
      title: "Eliminar servicio",
      message: `¿Seguro que deseas eliminar el servicio "${servicio.nombre}"? Esta acción no se puede deshacer.`,
      onConfirm: async () => {
        cerrarConfirmacion();
        try {
          setLoading(true);
          await axios.delete(`/servicios/${servicio.id}/`);
          await cargarServicios();
        } catch (err) {
          console.error("Error eliminando servicio:", err);
          setError("No se pudo eliminar el servicio.");
        } finally {
          setLoading(false);
        }
      },
    });
  }

  return (
    <div className="container py-4">
      <h2 className="title-main mb-3">Servicios</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      {puedeCrearServicios && (
        <div className="card-glass p-3 mb-4">
          <h5 className="mb-3">
            {editId ? "Editar servicio" : "Nuevo servicio"}
          </h5>

          <form className="row g-3" onSubmit={handleSubmit}>
            <div className="col-md-4">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Descripción</label>
              <input
                type="text"
                className="form-control"
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label">Duración (min)</label>
              <input
                type="number"
                className="form-control"
                name="duracion_minutos"
                value={form.duracion_minutos}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-2">
              <label className="form-label">Precio</label>
              <input
                type="number"
                className="form-control"
                name="precio"
                value={form.precio}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3 d-flex align-items-center">
              <div className="form-check mt-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="activoCheck"
                  name="activo"
                  checked={form.activo}
                  onChange={handleChange}
                />
                <label className="form-check-label" htmlFor="activoCheck">
                  Activo
                </label>
              </div>
            </div>

            <div className="col-12 d-flex justify-content-end gap-2">
              {editId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={limpiarFormulario}
                >
                  Cancelar edición
                </button>
              )}
              <button
                type="submit"
                className="btn btn-primary-main"
                disabled={loading}
              >
                {loading
                  ? "Guardando..."
                  : editId
                  ? "Actualizar servicio"
                  : "Crear servicio"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card-glass p-3">
        <h5 className="mb-3">Listado de servicios</h5>

        <div className="table-responsive">
          <table className="table table-cyber align-middle">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Duración</th>
                <th>Precio</th>
                <th>Activo</th>
                {(esAdmin || esBarbero) && <th></th>}
              </tr>
            </thead>
            <tbody>
              {servicios.map((s) => {
  // s.barbero viene del backend como id del barbero dueño del servicio
  const esDueno =
    esAdmin || (esBarbero && s.barbero === user?.barbero_id);

  return (
    <tr key={s.id}>
      <td>{s.nombre}</td>
      <td>{s.descripcion}</td>
      <td>{s.duracion_minutos} min</td>
      <td>${s.precio}</td>
      <td>{s.activo ? "Sí" : "No"}</td>
      {(esAdmin || esBarbero) && (
        <td>
          {esDueno && (
            <div className="d-flex gap-2">
              <button
                className="btn btn-sm btn-outline-light"
                onClick={() => handleEditar(s)}
              >
                Editar
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleClickEliminar(s)}
              >
                Eliminar
              </button>
            </div>
          )}
        </td>
      )}
    </tr>
  );
})}

            </tbody>
          </table>
        </div>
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
