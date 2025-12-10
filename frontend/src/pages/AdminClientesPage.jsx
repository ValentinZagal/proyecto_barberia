import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    notas: "",
    password: "",
  });

  const [showConfirm, setShowConfirm] = useState(false);
  const [clienteAEliminar, setClienteAEliminar] = useState(null);

  async function cargarClientes() {
    try {
      const res = await api.get("/clientes/");
      setClientes(res.data || []);
    } catch (err) {
      console.error("Error cargando clientes:", err);
    }
  }

  useEffect(() => {
    cargarClientes();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      if (editId === null) {
        await api.post("/clientes/", form);
      } else {
        const dataToSend = {
          nombre: form.nombre,
          correo: form.correo,
          telefono: form.telefono,
          notas: form.notas,
        };

        await api.put(`/clientes/${editId}/`, dataToSend);
      }

      setForm({ nombre: "", correo: "", telefono: "", notas: "", password: "" });
      setEditId(null);
      cargarClientes();
    } catch (err) {
      console.error(err);
      alert("Error al guardar cliente");
    }
  }

  function editarCliente(c) {
    setEditId(c.id);
    setForm({
      nombre: c.nombre || "",
      correo: c.correo || "",
      telefono: c.telefono || "",
      notas: c.notas || "",
      password: "",
    });
  }

  function cancelarEdicion() {
    setEditId(null);
    setForm({ nombre: "", correo: "", telefono: "", notas: "", password: "" });
  }

  function preguntarEliminar(c) {
    setClienteAEliminar(c);
    setShowConfirm(true);
  }

  function cerrarModal() {
    setShowConfirm(false);
    setClienteAEliminar(null);
  }

  async function confirmarEliminar() {
    if (!clienteAEliminar) return;
    try {
      await api.delete(`/clientes/${clienteAEliminar.id}/`);
      cerrarModal();
      cargarClientes();
    } catch (err) {
      console.error(err);
      alert("No se pudo borrar el cliente.");
    }
  }

  return (
    <div className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="title-main mb-1">Administración de clientes</h2>
          <p className="text-soft mb-0">solo disponible para Administrador y Programador.</p>
        </div>
      </div>

      <div className="card-glass p-3 mb-4">
        <h4 className="mb-3">{editId === null ? "Nuevo cliente" : "Editar cliente"}</h4>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                name="nombre"
                className="form-control input-cyber"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Correo</label>
              <input
                type="email"
                name="correo"
                className="form-control input-cyber"
                value={form.correo}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Teléfono</label>
              <input
                type="text"
                name="telefono"
                className="form-control input-cyber"
                value={form.telefono}
                onChange={handleChange}
              />
            </div>

            {editId === null && (
              <div className="col-md-4">
                <label className="form-label">Contraseña</label>
                <input
                  type="password"
                  name="password"
                  className="form-control input-cyber"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="col-12">
              <label className="form-label">Notas</label>
              <textarea
                name="notas"
                rows={3}
                className="form-control input-cyber"
                value={form.notas}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end mt-3 gap-2">
            {editId !== null && (
              <button type="button" className="btn btn-outline-soft" onClick={cancelarEdicion}>
                Cancelar edición
              </button>
            )}

            <button type="submit" className="btn btn-primary px-4">
              {editId === null ? "Guardar cliente" : "Actualizar cliente"}
            </button>
          </div>
        </form>
      </div>

      <div className="card-glass p-3">
        <h4 className="mb-3">Clientes registrados</h4>

        <div className="table-responsive">
          <table className="table table-cyber align-middle mb-0">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Teléfono</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id}>
                  <td>{c.nombre}</td>
                  <td>{c.correo}</td>
                  <td>{c.telefono}</td>
                  <td className="text-end">
                    <button
                      className="btn btn-outline-soft btn-sm me-2"
                      onClick={() => editarCliente(c)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => preguntarEliminar(c)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}

              {clientes.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-soft py-4">
                    No hay clientes registrados aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showConfirm && (
        <div className="modal-overlay-cyber">
          <div className="modal-cyber card-glass p-4">
            <h4 className="mb-2">Eliminar cliente</h4>
            <p className="text-soft mb-4">
              ¿Seguro que quieres borrar a <strong>{clienteAEliminar?.nombre}</strong>? Esta acción no se puede deshacer.
            </p>

            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-outline-soft" onClick={cerrarModal}>
                Cancelar
              </button>
              <button className="btn btn-danger px-4" onClick={confirmarEliminar}>
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
