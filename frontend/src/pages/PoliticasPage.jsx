// src/pages/PoliticasPage.jsx
import React from "react";

export default function PoliticasPage() {
  return (
    <div className="container py-5">
      <div className="card-glass p-4 mb-4">
        <h2 className="mb-3">Política de privacidad</h2>
        <p className="text-soft">
          La información personal que nos proporcionas se utiliza únicamente
          para gestionar tus reservas, mejorar la plataforma y comunicarnos
          contigo sobre asuntos relacionados con los servicios.
        </p>
        <p className="text-soft mb-0">
          No compartimos tus datos con terceros sin tu consentimiento y
          aplicamos medidas de seguridad para protegerlos contra accesos no
          autorizados.
        </p>
      </div>

      <div className="card-glass p-4 mb-4">
        <h2 className="mb-3">Política de cancelación</h2>
        <p className="text-soft">
          Las cancelaciones o cambios deben realizarse con al menos{" "}
          <strong>2 horas de anticipación</strong>. Esto permite reorganizar la
          agenda de manera justa para clientes y barberos.
        </p>
        <p className="text-soft mb-0">
          Si un cliente no se presenta sin cancelar, la cita podrá marcarse como
          ausencia, lo cual puede influir en futuras reservas.
        </p>
      </div>

      <div className="card-glass p-4">
        <h2 className="mb-3">Uso de datos personales</h2>
        <p className="text-soft">
          Los datos recolectados se almacenan de forma segura y se utilizan solo
          para la gestión interna del servicio. No vendemos información, no la
          compartimos con terceros y aplicamos buenas prácticas de seguridad
          digital.
        </p>
        <p className="text-soft mb-0">
          Al utilizar nuestra plataforma, aceptas el manejo responsable de tus
          datos conforme a esta política.
        </p>
      </div>
    </div>
  );
}
