// src/pages/QuienesSomosPage.jsx
import React from "react";

export default function QuienesSomosPage() {
  return (
    <div className="container py-5">
      <div className="card-glass p-4 mb-4">
        <h2 className="mb-3">¿Quiénes somos?</h2>
        <p className="text-soft">
          Somos una barbería enfocada en ofrecer un servicio profesional,
          moderno y cercano, donde cada cliente recibe una experiencia única
          diseñada especialmente para él. Valoramos la buena atención, la
          comodidad y el detalle en cada corte.
        </p>
        <p className="text-soft mb-0">
          Gracias a nuestro sistema de reservas en línea, garantizamos un
          proceso rápido, claro y ordenado, reduciendo tiempos de espera y
          mejorando la experiencia general de nuestros clientes.
        </p>
      </div>

      <div className="card-glass p-4 mb-4">
        <h2 className="mb-3">Nuestra misión</h2>
        <p className="text-soft">
          Nuestra misión es brindar servicios de barbería con excelencia,
          puntualidad y respeto por el tiempo de cada cliente. Combinamos
          técnicas modernas, atención personalizada y un ambiente cómodo para
          crear resultados de alta calidad.
        </p>
        <p className="text-soft mb-0">
          A través de nuestro sistema digital, buscamos ofrecer una experiencia
          simple, intuitiva y confiable desde la reserva hasta el resultado final.
        </p>
      </div>

      <div className="card-glass p-4">
        <h2 className="mb-3">Nuestro equipo</h2>
        <p className="text-soft">
          Contamos con barberos comprometidos, experimentados y apasionados por
          su oficio. Cada uno se capacita de forma constante para mantenerse al
          día con nuevas técnicas, estilos y tendencias.
        </p>
        <p className="text-soft mb-0">
          Nuestro equipo se caracteriza por el respeto, la comunicación clara y
          la búsqueda constante de la perfección en cada servicio.
        </p>
      </div>
    </div>
  );
}
