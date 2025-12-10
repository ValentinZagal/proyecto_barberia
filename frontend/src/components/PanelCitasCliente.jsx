import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function PanelCitasCliente() {
  const [citas, setCitas] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function cargarDatos() {
      try {
        setLoading(true);
        setError("");

        const [citasRes, solicitudesRes] = await Promise.all([
          api.get("/citas/"),
          api.get("/solicitudes/"),
        ]);

        setCitas(citasRes.data || []);
        setSolicitudes(solicitudesRes.data || []);
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar tus citas.");
      } finally {
        setLoading(false);
      }
    }

    cargarDatos();
  }, []);

  const proximaCita = (() => {
    if (!citas.length) return null;

    const copia = [...citas].sort((a, b) => {
      const aKey = `${a.fecha} ${a.hora}`;
      const bKey = `${b.fecha} ${b.hora}`;
      return aKey.localeCompare(bKey);
    });

    return copia.find(
      (c) => c.estado === "confirmada" || c.estado === "pendiente"
    );
  })();

  if (loading) {
    return (
      <div className="card-glass p-3">
        <p className="text-soft mb-0">Cargando tus citas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-glass p-3">
        <p className="text-danger mb-0">{error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="card-glass p-3 mb-4">
        <h4 className="mb-3">Tu próxima cita</h4>

        {!proximaCita ? (
          <p className="text-soft mb-0">
            Aún no tienes una próxima cita agendada.
          </p>
        ) : (
          <>
            <h5 className="mb-1">
              {proximaCita.servicio_nombre || "Servicio"}
            </h5>
            <p className="mb-1">
              {proximaCita.fecha} · {proximaCita.hora}
            </p>
            <p className="mb-2 small text-soft">
              Estado:{" "}
              <span className="badge bg-primary text-uppercase">
                {proximaCita.estado}
              </span>
            </p>

            <button
              className="btn btn-sm btn-outline-primary"
              onClick={() => navigate(`/citas/${proximaCita.id}`)}
            >
              Ver detalles
            </button>
          </>
        )}
      </div>

      <div className="card-glass p-3 mb-4">
        <h4 className="mb-3">Resumen de citas</h4>

        {citas.length === 0 ? (
          <p className="text-soft mb-0">Aún no tienes citas registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-cyber align-middle">
              <thead>
                <tr>
                  <th>Servicio</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {citas.map((cita) => (
                  <tr key={cita.id}>
                    <td>{cita.servicio_nombre}</td>
                    <td>{cita.fecha}</td>
                    <td>{cita.hora}</td>
                    <td>
                      <span className="badge bg-primary text-uppercase">
                        {cita.estado}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => navigate(`/citas/${cita.id}`)}
                      >
                        Ver detalles
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card-glass p-3">
        <h4 className="mb-3">Solicitudes de cita</h4>

        {solicitudes.length === 0 ? (
          <p className="text-soft mb-0">No tienes solicitudes de cita.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-cyber align-middle">
              <thead>
                <tr>
                  <th>Barbero</th>
                  <th>Servicio</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {solicitudes.map((s) => (
                  <tr key={s.id}>
                    <td>{s.barbero_nombre}</td>
                    <td>{s.servicio_nombre}</td>
                    <td>{s.fecha}</td>
                    <td>{s.hora}</td>
                    <td className="text-capitalize">{s.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
