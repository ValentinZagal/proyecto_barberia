// src/pages/CitasPage.jsx
import React, { useContext, useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { AuthContext } from "../AuthContext";
import ConfirmModal from "../components/ConfirmModal";
import { useNavigate } from "react-router-dom";

function getTodayStr() {
  const hoy = new Date();
  const y = hoy.getFullYear();
  const m = String(hoy.getMonth() + 1).padStart(2, "0");
  const d = String(hoy.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function CitasPage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [citas, setCitas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [barberos, setBarberos] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);

  const [form, setForm] = useState({
    fecha: "",
    hora: "",
    cliente: "",
    servicio: "",
    estado: "pendiente",
    barbero: "",
  });

  const [modalFecha, setModalFecha] = useState(false);
  const todayStr = getTodayStr();

  const [editId, setEditId] = useState(null);

  const [miCliente, setMiCliente] = useState(null);
  const [estadoEdicion, setEstadoEdicion] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const esCliente = user?.rol === "cliente";
  const esBarbero = user?.rol === "barbero";
  const esAdmin = user?.rol === "admin";
  const puedeGestionar = esBarbero || esAdmin;

  const puedeEditarEstado =
    user &&
    (user.rol === "barbero" ||
      user.rol === "admin" ||
      user.rol === "programador");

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

  // ===== Datos para vista cliente =====
  const [servicioSeleccionadoCliente, setServicioSeleccionadoCliente] =
    useState("");
  const [barberosCliente, setBarberosCliente] = useState([]);
  const [loadingBarberosCliente, setLoadingBarberosCliente] = useState(false);
  const [solicitudBarberoId, setSolicitudBarberoId] = useState(null);
  const [solicitudFecha, setSolicitudFecha] = useState("");
  const [solicitudHora, setSolicitudHora] = useState("");

  const serviciosPorNombre = useMemo(() => {
    const mapa = {};
    servicios.forEach((s) => {
      if (!mapa[s.nombre]) mapa[s.nombre] = [];
      mapa[s.nombre].push(s);
    });
    return mapa;
  }, [servicios]);

  const nombresServiciosUnicos = useMemo(
    () => Object.keys(serviciosPorNombre),
    [serviciosPorNombre]
  );

  async function seleccionarServicioCliente(nombreServicio) {
    setServicioSeleccionadoCliente(nombreServicio);
    setBarberosCliente([]);
    setLoadingBarberosCliente(true);
    setSolicitudBarberoId(null);
    setError("");

    try {
      const serviciosDeEseNombre = serviciosPorNombre[nombreServicio] || [];

      const acumulados = [];
      const barberosVistos = new Set();

      for (const serv of serviciosDeEseNombre) {
        const res = await api.get(
          `http://127.0.0.1:8000/barberos/servicio/${serv.id}/`
        );
        const lista = Array.isArray(res.data) ? res.data : [];

        lista.forEach((b) => {
          if (!barberosVistos.has(b.id)) {
            barberosVistos.add(b.id);
            acumulados.push({ ...b, servicioId: serv.id });
          }
        });
      }

      setBarberosCliente(acumulados);
    } catch (err) {
      console.error("Error cargando barberos para servicio:", err);
      setError("No se pudieron cargar los barberos para este servicio.");
    } finally {
      setLoadingBarberosCliente(false);
    }
  }

  function abrirFormularioSolicitud(barberoId) {
    setSolicitudBarberoId(barberoId);
    setSolicitudFecha("");
    setSolicitudHora("");
  }

  function handleEnviarSolicitud(barbero) {
    setError("");

    if (!miCliente) {
      setError(
        "Tu usuario no está vinculado a un cliente. Pide al administrador que te asigne uno."
      );
      return;
    }
    if (!servicioSeleccionadoCliente) {
      setError("Debes seleccionar un servicio.");
      return;
    }
    if (!solicitudFecha || !solicitudHora) {
      setError("Debes elegir fecha y hora para la solicitud.");
      return;
    }

    // Validar que la fecha no sea anterior a hoy
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fechaSel = new Date(solicitudFecha);
    fechaSel.setHours(0, 0, 0, 0);

    if (fechaSel < hoy) {
      setModalFecha(true);
      return;
    }

    const serviciosDeEseNombre =
      serviciosPorNombre[servicioSeleccionadoCliente] || [];
    const servicioIdFallback = serviciosDeEseNombre[0]?.id;

    const payload = {
      fecha: solicitudFecha,
      hora: solicitudHora,
      cliente: miCliente.id,
      servicio: barbero.servicioId || servicioIdFallback,
      barbero: barbero.id,
    };

    const nombreBarbero =
      barbero.nombre ||
      `${barbero.first_name || ""} ${barbero.last_name || ""}`.trim() ||
      barbero.username ||
      "el barbero";

    abrirConfirmacion({
      title: "Enviar solicitud de cita",
      message: `¿Quieres enviar una solicitud de cita a ${nombreBarbero}?`,
      onConfirm: async () => {
        cerrarConfirmacion();
        try {
          setLoading(true);
          setError("");

          await api.post("/solicitudes/", payload);

          setSolicitudBarberoId(null);
          setSolicitudFecha("");
          setSolicitudHora("");
          await cargarDatos();
        } catch (err) {
          console.error(
            "Error al enviar solicitud:",
            err.response?.data || err
          );

          const data = err.response?.data;

          if (data && data.hora) {
            const backendMsg = Array.isArray(data.hora)
              ? data.hora[0]
              : data.hora;

            const baseMsg =
              "No se puede pedir una cita si está fuera del horario del barbero.";

            const finalMsg =
              backendMsg && backendMsg !== baseMsg
                ? `${baseMsg}\n\nDetalle: ${backendMsg}`
                : baseMsg;

            setError("");
            setConfirmData({
              open: true,
              title: "Horario no disponible",
              message: finalMsg,
              onConfirm: () => {
                cerrarConfirmacion();
              },
            });
          } else {
            setError("No se pudo enviar la solicitud de cita.");
          }
        } finally {
          setLoading(false);
        }
      },
    });
  }

  async function cargarDatos() {
    try {
      const [citasRes, clientesRes, serviciosRes, solicitudesRes] =
        await Promise.all([
          api.get("/citas/"),
          api.get("/clientes/"),
          api.get("/servicios/"),
          api.get("/solicitudes/"),
        ]);

      setCitas(citasRes.data);
      setClientes(clientesRes.data);
      setServicios(serviciosRes.data);
      setSolicitudes(solicitudesRes.data);

      if (user && user.rol === "cliente") {
        const clienteAsociado = clientesRes.data.find(
          (c) => c.usuario === user.id
        );

        setMiCliente(clienteAsociado || null);

        if (clienteAsociado) {
          setForm((prev) => ({ ...prev, cliente: clienteAsociado.id }));
        }
      }
    } catch (err) {
      console.error("Error cargando datos:", err);
      setError("Error al cargar datos de la API.");
    }
  }

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleServicioChange(e) {
    const servicioId = e.target.value;

    setForm((prev) => ({
      ...prev,
      servicio: servicioId,
      barbero: "",
    }));

    if (!servicioId) {
      setBarberos([]);
      return;
    }

    if (esAdmin) {
      try {
        const res = await api.get(
          `http://127.0.0.1:8000/barberos/servicio/${servicioId}/`
        );
        setBarberos(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error cargando barberos:", err);
      }
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function crearCitaReal(payload, clienteIdParaReset) {
    try {
      setLoading(true);

      await api.post("/citas/", payload);

      setForm({
        fecha: "",
        hora: "",
        cliente: clienteIdParaReset,
        servicio: "",
        estado: "pendiente",
        barbero: "",
      });

      setEditId(null);
      await cargarDatos();
    } catch (err) {
      console.error("Error al registrar cita:", err);
      if (err.response?.data) {
        setError("Error: " + JSON.stringify(err.response.data));
      } else {
        setError("Error al registrar la cita.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function actualizarCitaReal(id, payload, clienteIdParaReset) {
    try {
      setLoading(true);

      await api.patch(`/citas/${id}/`, payload);

      setForm({
        fecha: "",
        hora: "",
        cliente: clienteIdParaReset,
        servicio: "",
        estado: "pendiente",
        barbero: "",
      });

      setEditId(null);
      await cargarDatos();
    } catch (err) {
      console.error("Error al actualizar cita:", err);
      if (err.response?.data) {
        setError("Error: " + JSON.stringify(err.response.data));
      } else {
        setError("Error al actualizar la cita.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Validar fecha no anterior a hoy
    if (form.fecha) {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);

      const fechaSel = new Date(form.fecha);
      fechaSel.setHours(0, 0, 0, 0);

      if (fechaSel < hoy) {
        setModalFecha(true);
        return;
      }
    }

    let clienteId = form.cliente;

    const payload = {
      fecha: form.fecha,
      hora: form.hora,
      cliente: Number(clienteId),
      servicio: Number(form.servicio),
    };

    if (!esCliente) {
      payload.estado = form.estado;
    }

    if (!esBarbero && form.barbero) {
      payload.barbero = Number(form.barbero);
    } else if (esBarbero) {
      payload.barbero = user.id;
    }

    const clienteIdParaReset = "";

    if (editId) {
      abrirConfirmacion({
        title: "Actualizar cita",
        message: `¿Deseas guardar los cambios de la cita #${editId}?`,
        onConfirm: () => {
          cerrarConfirmacion();
          actualizarCitaReal(editId, payload, clienteIdParaReset);
        },
      });
    } else {
      abrirConfirmacion({
        title: "Registrar cita",
        message: "¿Deseas guardar esta nueva cita?",
        onConfirm: () => {
          cerrarConfirmacion();
          crearCitaReal(payload, clienteIdParaReset);
        },
      });
    }
  }

  function startEditCita(cita) {
    setEditId(cita.id);
    setForm({
      fecha: cita.fecha,
      hora: cita.hora ? cita.hora.slice(0, 5) : "",
      cliente: cita.cliente || cita.cliente_id,
      servicio: cita.servicio || cita.servicio_id,
      estado: cita.estado,
      barbero: cita.barbero || cita.barbero_id || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleEliminarCita(id) {
    abrirConfirmacion({
      title: "Eliminar cita",
      message: `¿Estás seguro de eliminar la cita #${id}?`,
      onConfirm: async () => {
        try {
          cerrarConfirmacion();
          await api.delete(`/citas/${id}/`);
          setCitas((prev) => prev.filter((c) => c.id !== id));
        } catch (err) {
          console.error("Error eliminando cita:", err.response?.data || err);
          alert("No se pudo eliminar la cita.");
        }
      },
    });
  }

  function handleSelectEstadoChange(citaId, value) {
    setEstadoEdicion((prev) => ({
      ...prev,
      [citaId]: value,
    }));
  }

  async function confirmarGuardarEstado(citaId, nuevoEstado) {
    try {
      setLoading(true);
      await api.patch(`/citas/${citaId}/`, { estado: nuevoEstado });
      await cargarDatos();

      setEstadoEdicion((prev) => {
        const copia = { ...prev };
        delete copia[citaId];
        return copia;
      });
    } catch (err) {
      console.error("Error actualizando estado:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleGuardarEstado(citaId) {
    const nuevoEstado = estadoEdicion[citaId];
    if (!nuevoEstado) return;

    abrirConfirmacion({
      title: "Confirmar cambio de estado",
      message: `¿Seguro que quieres cambiar el estado de la cita #${citaId} a "${nuevoEstado}"?`,
      onConfirm: () => {
        cerrarConfirmacion();
        confirmarGuardarEstado(citaId, nuevoEstado);
      },
    });
  }

  async function handleResponderSolicitud(id, accion) {
    try {
      setLoading(true);
      await api.post(`/solicitudes/${id}/${accion}/`);
      await cargarDatos();
    } catch (err) {
      console.error("Error procesando solicitud:", err.response?.data || err);
      setError("No se pudo procesar la solicitud.");
    } finally {
      setLoading(false);
    }
  }

  // ================= VISTA CLIENTE =================
  if (esCliente) {
    const citasDeCliente = miCliente
      ? citas.filter(
          (c) =>
            c.cliente === miCliente.id ||
            c.cliente_id === miCliente.id ||
            c.cliente_nombre === miCliente.nombre
        )
      : [];

    return (
      <div className="container py-4">
        <h2 className="title-main mb-3">Profesionales cerca de ti</h2>

        {error && <div className="alert alert-danger">{error}</div>}

        {!miCliente && (
          <div className="alert alert-warning">
            Tu usuario tiene rol <strong>cliente</strong>, pero no está
            vinculado a un registro en Clientes. Pide al administrador que te
            asigne uno.
          </div>
        )}

        <div className="mb-3 d-flex flex-wrap gap-2">
          {nombresServiciosUnicos.map((nombre) => (
            <button
              key={nombre}
              type="button"
              className={
                "btn btn-sm rounded-pill " +
                (servicioSeleccionadoCliente === nombre
                  ? "btn-primary-main"
                  : "btn-outline-soft")
              }
              onClick={() => seleccionarServicioCliente(nombre)}
            >
              {nombre}
            </button>
          ))}
        </div>

        <div className="card-glass p-3 mb-4">
          {loadingBarberosCliente ? (
            <p className="text-soft">Cargando profesionales…</p>
          ) : !servicioSeleccionadoCliente ? (
            <p className="text-soft">
              Elige un servicio para ver barberos disponibles.
            </p>
          ) : barberosCliente.length === 0 ? (
            <p className="text-soft">
              No hay barberos disponibles para este servicio por ahora.
            </p>
          ) : (
            <ul className="list-unstyled mb-0">
              {barberosCliente.map((b) => {
                const nombre =
                  b.nombre ||
                  `${b.first_name || ""} ${b.last_name || ""}`.trim() ||
                  b.username;
                const descripcion =
                  b.descripcion ||
                  b.bio ||
                  "Barbero disponible para este servicio.";
                const tarifa = b.precio_hora || b.tarifa || null;

                return (
                  <li
                    key={b.id}
                    className="card-glass-soft p-3 mb-2 d-flex justify-content-between align-items-center"
                  >
                    <div
                      onClick={() => navigate(`/barberos/${b.id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="fw-semibold">{nombre}</div>
                      <div className="text-soft small">{descripcion}</div>
                      {tarifa && (
                        <div className="small mt-1">{tarifa} €/servicio</div>
                      )}
                    </div>

                    <div className="text-end">
                      <button
                        className="btn btn-primary-main btn-sm mb-2"
                        type="button"
                        onClick={() => abrirFormularioSolicitud(b.id)}
                        disabled={!miCliente}
                      >
                        Solicitar cita
                      </button>

                      {solicitudBarberoId === b.id && (
                        <div className="mt-1 small">
                          <div className="mb-1">
                            <input
                              type="date"
                              className="form-control form-control-sm mb-1"
                              value={solicitudFecha}
                              min={todayStr}
                              onChange={(e) =>
                                setSolicitudFecha(e.target.value)
                              }
                            />
                            <input
                              type="time"
                              className="form-control form-control-sm"
                              value={solicitudHora}
                              onChange={(e) =>
                                setSolicitudHora(e.target.value)
                              }
                            />
                          </div>
                          <button
                            className="btn btn-outline-light btn-sm w-100"
                            type="button"
                            onClick={() => handleEnviarSolicitud(b)}
                            disabled={loading}
                          >
                            Enviar solicitud
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card-glass p-3">
          <h5 className="mb-3">Tus citas</h5>

          {citasDeCliente.length === 0 ? (
            <p className="text-soft">Aún no tienes citas registradas.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-cyber align-middle">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Servicio</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {citasDeCliente.map((c) => (
                    <tr key={c.id}>
                      <td>{c.fecha}</td>
                      <td>{c.hora}</td>
                      <td>{c.servicio_nombre}</td>
                      <td>{c.estado}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {modalFecha && (
          <div className="modal-overlay-cyber">
            <div className="modal-cyber card-glass p-4">
              <h4 className="mb-2">Fecha inválida</h4>
              <p className="text-soft mb-4">
                No puedes reservar una cita en un día anterior al actual.
                Por favor elige una fecha válida.
              </p>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-primary px-4"
                  onClick={() => setModalFecha(false)}
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        )}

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

  // ================= VISTA BARBERO / ADMIN =================
  return (
    <div className="container py-4">
      <h2 className="title-main mb-3">Agenda de citas</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card-glass p-3 mb-4">
        <h5 className="mb-3">
          {editId ? `Editar cita #${editId}` : "Nueva cita"}
        </h5>

        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-md-3">
            <label className="form-label">Fecha</label>
            <input
              type="date"
              className="form-control"
              name="fecha"
              value={form.fecha}
              min={todayStr}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Barbero</label>

            {esBarbero ? (
              <>
                <input
                  type="text"
                  className="form-control"
                  value={user?.first_name || user?.username || "Barbero"}
                  disabled
                />
                <small className="text-muted">
                  Se te asignará automáticamente como barbero de esta cita.
                </small>
              </>
            ) : (
              <select
                className="form-control"
                name="barbero"
                value={form.barbero}
                onChange={handleChange}
              >
                <option value="">-- Selecciona barbero --</option>
                {barberos.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.first_name || b.username || b.nombre}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="col-md-3">
            <label className="form-label">Hora</label>
            <input
              type="time"
              className="form-control"
              name="hora"
              value={form.hora}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Cliente</label>
            <select
              className="form-select"
              name="cliente"
              value={form.cliente}
              onChange={handleChange}
            >
              <option value="">-- Selecciona cliente --</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Servicio</label>
            <select
              className="form-select"
              name="servicio"
              value={form.servicio}
              onChange={handleServicioChange}
              required
            >
              <option value="">-- Selecciona servicio --</option>
              {servicios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Estado</label>
            <select
              className="form-select"
              name="estado"
              value={form.estado}
              onChange={handleChange}
            >
              <option value="pendiente">Pendiente</option>
              <option value="confirmada">Confirmada</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>

          <div className="col-12 text-end">
            <button
              className="btn btn-primary-main"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Guardando..."
                : editId
                ? "Guardar cambios"
                : "Registrar cita"}
            </button>
          </div>
        </form>
      </div>

      <div className="card-glass p-3">
        <h5 className="mb-3">Listado de citas</h5>

        <div className="table-responsive">
          <table className="table table-cyber align-middle">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Cliente</th>
                <th>Servicio</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
                {puedeEditarEstado && <th></th>}
              </tr>
            </thead>
            <tbody>
              {citas.map((cita) => (
                <tr key={cita.id}>
                  <td>{cita.fecha}</td>
                  <td>{cita.hora}</td>
                  <td>{cita.cliente_nombre}</td>
                  <td>{cita.servicio_nombre}</td>
                  <td>{cita.estado}</td>

                  <td className="text-end">
                    {puedeGestionar && (
                      <>
                        <button
                          className="btn btn-outline-primary btn-sm me-2"
                          onClick={() => startEditCita(cita)}
                        >
                          Editar
                        </button>

                          <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleEliminarCita(cita.id)}
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </td>

                  {puedeEditarEstado && (
                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={estadoEdicion[cita.id] ?? cita.estado}
                        onChange={(e) =>
                          handleSelectEstadoChange(cita.id, e.target.value)
                        }
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="confirmada">Confirmada</option>
                        <option value="cancelada">Cancelada</option>
                      </select>

                      <button
                        className="btn btn-sm btn-outline-light mt-1"
                        onClick={() => handleGuardarEstado(cita.id)}
                      >
                        Guardar
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {esBarbero && (
        <div className="card-glass p-3 mt-4">
          <h5 className="mb-3">Solicitudes de cita</h5>

          {solicitudes.length === 0 ? (
            <p className="text-soft">No tienes solicitudes pendientes.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-cyber align-middle">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Servicio</th>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudes.map((s) => (
                    <tr key={s.id}>
                      <td>{s.cliente_nombre}</td>
                      <td>{s.servicio_nombre}</td>
                      <td>{s.fecha}</td>
                      <td>{s.hora}</td>
                      <td>{s.estado}</td>
                      <td className="text-end">
                        {s.estado === "pendiente" ? (
                          <>
                            <button
                              className="btn btn-sm btn-success me-2"
                              onClick={() =>
                                handleResponderSolicitud(s.id, "aceptar")
                              }
                            >
                              Aceptar
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() =>
                                handleResponderSolicitud(s.id, "rechazar")
                              }
                            >
                              Rechazar
                            </button>
                          </>
                        ) : (
                          <span className="text-soft small">
                            Ya procesada
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {modalFecha && (
        <div className="modal-overlay-cyber">
          <div className="modal-cyber card-glass p-4">
            <h4 className="mb-2">Fecha inválida</h4>
            <p className="text-soft mb-4">
              No puedes reservar una cita en un día anterior al actual.
              Por favor elige una fecha válida.
            </p>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-primary px-4"
                onClick={() => setModalFecha(false)}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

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
