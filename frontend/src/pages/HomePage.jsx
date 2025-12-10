// src/pages/HomePage.jsx
import { useContext, useEffect, useState } from "react";
import axios from "../api/axios";
import { AuthContext } from "../AuthContext";
import { Link, useNavigate } from "react-router-dom";
import PanelCitasCliente from "../components/PanelCitasCliente";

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

function formatRole(rol) {
  switch (rol) {
    case "cliente":
      return "Cliente";
    case "barbero":
      return "Barbero";
    case "admin":
      return "Administrador";
    case "programador":
      return "Programador";
    default:
      return rol;
  }
}

export default function HomePage() {
  const { user } = useContext(AuthContext);
  const [citas, setCitas] = useState([]);
  const [loadingCitas, setLoadingCitas] = useState(false);
  const [rankingBarberos, setRankingBarberos] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);

  const navigate = useNavigate();

  const esBarbero = user?.rol === "barbero";
  const esAdmin = user?.rol === "admin";
  const puedeVerDetalleCita = esBarbero || esAdmin;

  // 🔹 Modo de vista para admin (ver como cliente o como barbero)
  const [modoVistaAdmin, setModoVistaAdmin] = useState(
    user?.rol === "cliente" ? "cliente" : "barbero"
  );

  const verComoCliente =
    user?.rol === "cliente" ||
    (user?.rol === "admin" && modoVistaAdmin === "cliente");

  const verComoBarbero =
    user?.rol === "barbero" ||
    (user?.rol === "admin" && modoVistaAdmin === "barbero");

  // -------- Cargar citas, barberos y solicitudes ----------
  useEffect(() => {
    if (!user) return;

    async function cargarDatos() {
      try {
        setLoadingCitas(true);

        const [citasRes, barberosRes, solicitudesRes] = await Promise.all([
          axios.get("/citas/"),
          axios.get("/barberos/"),
          axios.get("/solicitudes/"),
        ]);

        const citasData = citasRes.data || [];
        const barberosData = barberosRes.data || [];
        const solicitudesData = solicitudesRes.data || [];

        setCitas(citasData);
        setSolicitudes(solicitudesData);

        // índice de barberos por id
        const indexBarberos = {};
        barberosData.forEach((b) => {
          indexBarberos[b.id] = b;
        });

        // conteo de citas confirmadas por barbero
        const conteo = {};
        citasData.forEach((c) => {
          if (c.estado !== "confirmada") return;
          const barberoId = c.barbero || c.barbero_id;
          if (!barberoId) return;

          if (!conteo[barberoId]) {
            conteo[barberoId] = { id: barberoId, total: 0 };
          }
          conteo[barberoId].total += 1;
        });

        const ranking = Object.values(conteo)
          .map((item) => ({
            ...item,
            barber: indexBarberos[item.id],
          }))
          .filter((item) => item.barber)
          .sort((a, b) => b.total - a.total)
          .slice(0, 3);

        setRankingBarberos(ranking);
      } catch (err) {
        console.error("Error cargando datos de home:", err);
      } finally {
        setLoadingCitas(false);
      }
    }

    cargarDatos();
  }, [user]);

  async function handleAceptarSolicitud(id) {
    try {
      await axios.post(`/solicitudes/${id}/aceptar/`);
      const res = await axios.get("/solicitudes/");
      setSolicitudes(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRechazarSolicitud(id) {
    try {
      await axios.post(`/solicitudes/${id}/rechazar/`);
      const res = await axios.get("/solicitudes/");
      setSolicitudes(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  // -------- Próxima cita (confirmada) ----------
  let proximaCita = null;
  if (citas.length > 0) {
    const futuras = citas
      .filter((c) => c.estado === "confirmada" && c.fecha && c.hora)
      .map((c) => ({
        ...c,
        datetime: new Date(`${c.fecha}T${c.hora}`),
      }))
      .filter((c) => !isNaN(c.datetime.getTime()));

    futuras.sort((a, b) => a.datetime - b.datetime);
    proximaCita = futuras[0] || null;
  }

  // ---------------- SIN SESIÓN -----------------
  if (!user) {
    return (
      <div className="container mt-5 landing">
        <div className="row g-4 align-items-center">
          <div className="col-lg-7">
            <div className="card-glass p-4 p-lg-5">
              <h1 className="mb-3">Panel de reservas para barberías</h1>
              <p className="text-soft fs-5">
                Conecta barberos y clientes. Administra horarios, confirma citas
                y evita dobles reservas.
              </p>

              <div className="row mt-4 g-3">
                <div className="col-md-6">
                  <div className="landing-tag">✅ Clientes reservan fácil</div>
                </div>
                <div className="col-md-6">
                  <div className="landing-tag">
                    💈 Barberos con agenda ordenada
                  </div>
                </div>
              </div>

              <p className="text-soft mt-4 mb-0">
                Inicia sesión para gestionar tus citas o regístrate como
                barbero.
              </p>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card-glass p-4">
              <h4>¿Cómo te ayuda esta plataforma?</h4>
              <ul className="mt-3 text-soft">
                <li>
                  <strong>Clientes:</strong> ver servicios y agendar.
                </li>
                <li className="mt-2">
                  <strong>Barberos:</strong> configurar horarios y revisar citas.
                </li>
                <li className="mt-2">
                  <strong>Barbería:</strong> menos sobrecupos.
                </li>
              </ul>
            </div>

            <div className="card-glass p-3 mt-3">
              <h6 className="mb-2">¿Nuevo aquí?</h6>
              <p className="text-soft mb-1">• Regístrate como cliente.</p>
              <p className="text-soft mb-0">
                • O postula en “Únete al equipo” si eres barbero.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- PERFIL (CON SESIÓN) -----------------
  return (
    <div className="container mt-4">
      <div className="row g-4">
        {/* IZQUIERDA: Perfil */}
        <div className="col-lg-3">
          <div className="card-glass p-3 profile-sidebar">
            <div className="d-flex flex-column align-items-center">
              <div className="profile-avatar mb-3">
                {user.foto_perfil_url ? (
                  <img
                    src={user.foto_perfil_url}
                    alt="Foto de perfil"
                    className="profile-avatar-img"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="profile-avatar-iniciales">
                    {getInitials(user)}
                  </span>
                )}
              </div>
              <h4 className="mb-0">
                {user.first_name || user.last_name
                  ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
                  : user.username}
              </h4>

              <span className="text-soft">{formatRole(user.rol)}</span>
            </div>

            <hr className="my-3" />

            <div className="profile-info">
              <p className="mb-1">
                <strong>Usuario:</strong> {user.username}
              </p>

              {user.email && (
                <p className="mb-1">
                  <strong>Correo:</strong> {user.email}
                </p>
              )}

              {user.telefono && (
                <p className="mb-1">
                  <strong>Teléfono:</strong> {user.telefono || "No registrado"}
                </p>
              )}

              {user.sexo && (
                <p className="mb-1">
                  <strong>Sexo:</strong> {user.sexo || "No registrado"}
                </p>
              )}

              {user.ubicacion && (
                <p className="mb-1">
                  <strong>Ubicación:</strong> {user.ubicacion || "No registrada"}
                </p>
              )}

              {esBarbero && (
                <>
                  <p className="mb-1">
                    <strong>Inicio jornada:</strong>{" "}
                    {user.hora_inicio_jornada || "—"}
                  </p>
                  <p className="mb-1">
                    <strong>Fin jornada:</strong>{" "}
                    {user.hora_fin_jornada || "—"}
                  </p>
                </>
              )}
            </div>

            <div className="mt-3 d-grid">
              <Link
                to="/perfil/editar"
                className="btn btn-outline-soft btn-sm"
              >
                Editar perfil
              </Link>
            </div>
          </div>
        </div>

        {/* CENTRO: próxima cita + resumen de citas + panel cliente / barbero */}
        <div className="col-lg-6">
          {/* Toggle solo para ADMIN */}
          {user.rol === "admin" && (
            <div className="d-flex justify-content-end mb-2 gap-2">
              <button
                type="button"
                className={
                  "btn btn-sm " +
                  (modoVistaAdmin === "cliente"
                    ? "btn-primary"
                    : "btn-outline-soft")
                }
                onClick={() => setModoVistaAdmin("cliente")}
              >
                Versión cliente
              </button>
              <button
                type="button"
                className={
                  "btn btn-sm " +
                  (modoVistaAdmin === "barbero"
                    ? "btn-primary"
                    : "btn-outline-soft")
                }
                onClick={() => setModoVistaAdmin("barbero")}
              >
                Versión barbero
              </button>
            </div>
          )}

          {verComoCliente ? (
            // 🔹 Vista cliente
            <PanelCitasCliente />
          ) : (
            // 🔹 Vista barbero/admin
            <>
              {/* Próxima cita arriba del resumen */}
              {proximaCita && (
                <div className="card-glass p-3 mb-3">
                  <h4 className="mb-2">Tu próxima cita</h4>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{proximaCita.servicio_nombre}</strong>
                      <div className="text-soft small">
                        {proximaCita.fecha} · {proximaCita.hora}
                      </div>
                      {proximaCita.cliente_nombre && (
                        <div className="text-soft small">
                          Cliente: {proximaCita.cliente_nombre}
                        </div>
                      )}
                    </div>
                    {puedeVerDetalleCita && (
                      <button
                        className="btn btn-primary btn-sm px-3"
                        onClick={() => navigate(`/citas/${proximaCita.id}`)}
                      >
                        {proximaCita.estado.toUpperCase()}
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="card-glass p-3">
                <h3 className="mb-3">Resumen de citas</h3>

                {loadingCitas ? (
                  <p className="text-soft">Cargando citas...</p>
                ) : citas.length === 0 ? (
                  <p className="text-soft">Aún no tienes citas registradas.</p>
                ) : (
                  <ul className="list-unstyled mb-0">
                    {citas.slice(0, 6).map((cita) => (
                      <li
                        key={cita.id}
                        className="d-flex justify-content-between py-2 border-bottom border-soft"
                      >
                        <div>
                          <strong>{cita.servicio_nombre}</strong>
                          <div className="text-soft small">
                            {cita.fecha} · {cita.hora}
                          </div>
                        </div>

                        {puedeVerDetalleCita ? (
                          <button
                            className="btn btn-primary btn-sm px-3"
                            onClick={() => navigate(`/citas/${cita.id}`)}
                          >
                            {cita.estado.toUpperCase()}
                          </button>
                        ) : (
                          <span className="badge bg-primary">
                            {cita.estado.toUpperCase()}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Solicitudes de cita SOLO para barbero (o admin viendo como barbero, si quisieras podrías cambiar la condición) */}
              {verComoBarbero && esBarbero && (
                <div className="card-glass p-3 mt-3">
                  <h3 className="mb-3">Solicitudes de cita</h3>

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
                              <td className="text-capitalize">{s.estado}</td>
                              <td className="text-end">
                                {s.estado === "pendiente" ? (
                                  <>
                                    <button
                                      className="btn btn-success btn-sm me-2"
                                      onClick={() =>
                                        handleAceptarSolicitud(s.id)
                                      }
                                    >
                                      Aceptar
                                    </button>
                                    <button
                                      className="btn btn-danger btn-sm"
                                      onClick={() =>
                                        handleRechazarSolicitud(s.id)
                                      }
                                    >
                                      Rechazar
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-soft">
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
            </>
          )}
        </div>

        {/* DERECHA: barberos populares */}
        <div className="col-lg-3">
          <div className="card-glass p-3">
            <h5 className="mb-2">Barberos populares</h5>

            {rankingBarberos.length === 0 ? (
              <p className="text-soft small mb-0">
                Aún no hay barberos con citas confirmadas.
              </p>
            ) : (
              <ul className="list-unstyled mb-0 text-soft small">
                {rankingBarberos.map((item, idx) => {
                  const b = item.barber;
                  const nombre =
                    (b.first_name || b.last_name
                      ? `${b.first_name || ""} ${b.last_name || ""}`.trim()
                      : b.username) || "Barbero";

                  return (
                    <li key={item.id} className="mb-1">
                      <button
                        type="button"
                        className="btn btn-link p-0 text-start text-decoration-none text-soft"
                        onClick={() => navigate(`/barberos/${b.id}`)}
                      >
                        <strong>
                          #{idx + 1} {nombre}
                        </strong>{" "}
                        –{" "}
                        {item.total === 1
                          ? "1 cita confirmada"
                          : `${item.total} citas confirmadas`}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
