// src/pages/LegalesPage.jsx
import React from "react";

export default function LegalesPage() {
  return (
    <div className="container py-5">
      <div className="card-glass p-4 mb-4">
        <h2 className="mb-3">Términos y condiciones</h2>
        <p className="text-soft">
          El uso de nuestra plataforma implica la aceptación de las condiciones
          de servicio: el cliente debe proporcionar información verdadera, revisar
          la hora y fecha de su reserva y hacer uso adecuado del sistema.
        </p>
        <p className="text-soft mb-0">
          Los precios, servicios y disponibilidad pueden cambiar sin previo
          aviso. Nos reservamos el derecho de modificar o cancelar citas en caso
          necesario.
        </p>
      </div>

      <div className="card-glass p-4">
        <h2 className="mb-3">Aviso legal</h2>
        <p className="text-soft">
          La barbería opera bajo la normativa legal vigente, cumpliendo con las
          regulaciones comerciales, sanitarias y de protección al consumidor.
        </p>
        <p className="text-soft mb-0">
          Para obtener información adicional como razón social, dirección o datos
          de contacto oficiales, puedes comunicarte directamente con nosotros.
        </p>
      </div>
    </div>
  );
}
