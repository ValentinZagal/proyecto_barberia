// src/pages/ContactoPage.jsx
import React, { useState } from "react";
import api from "../api/axios";

export default function ContactoPage() {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    mensaje: "",
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    alert("Mensaje enviado correctamente.");
    setForm({ nombre: "", correo: "", mensaje: "" });
  }

  return (
    <div className="container py-5">
      <div className="card-glass p-4 mx-auto" style={{ maxWidth: "700px" }}>
        <h2 className="mb-1 text-center">Contacto</h2>
        <h4 className="text-soft mb-4 text-center">Déjanos tus comentarios</h4>

        <form onSubmit={handleSubmit} className="contact-form">

          <label className="form-label mt-3">Nombre</label>
          <input
            type="text"
            name="nombre"
            className="form-control input-cyber"
            value={form.nombre}
            onChange={handleChange}
            required
          />

          <label className="form-label mt-3">Correo electrónico</label>
          <input
            type="email"
            name="correo"
            className="form-control input-cyber"
            value={form.correo}
            onChange={handleChange}
            required
          />

          <label className="form-label mt-3">Mensaje</label>
          <textarea
            name="mensaje"
            className="form-control input-cyber"
            rows={5}
            value={form.mensaje}
            onChange={handleChange}
            required
          />

          <div className="text-end mt-4">
            <button className="btn btn-primary px-4" type="submit">
              Enviar
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}