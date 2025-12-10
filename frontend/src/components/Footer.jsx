import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">

        <div className="footer-column">
          <h4>¿QUIÉNES SOMOS?</h4>
          <ul>
            <li>
              <Link to="/quienes-somos">Nuestra historia</Link>
            </li>
            <li>
              <Link to="/quienes-somos#mision">Misión y visión</Link>
            </li>
            <li>
              <Link to="/quienes-somos#equipo">Nuestro equipo</Link>
            </li>
            <li>
              <Link to="/registro-barbero">Únete al equipo</Link>
            </li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>POLÍTICAS</h4>
          <ul>
            <li>
              <Link to="/politicas#privacidad">Privacidad</Link>
            </li>
            <li>
              <Link to="/politicas#cancelacion">Cancelación de citas</Link>
            </li>
            <li>
              <Link to="/politicas#datos">Uso de datos personales</Link>
            </li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>LEGALES</h4>
          <ul>
            <li>
              <Link to="/legales#terminos">Términos y condiciones</Link>
            </li>
            <li>
              <Link to="/legales#aviso">Aviso legal</Link>
            </li>
          </ul>
        </div>

        <div className="footer-column footer-column-wide">
          <h4>CONTACTO Y HORARIO</h4>
          <ul>
            <li>
              <Link to="/contacto#form">Déjanos tus comentarios</Link>
            </li>
            <li>
              <a href="mailto:contacto@barberia.com">contacto@barberia.com</a>
            </li>
            <li>
              <span>WhatsApp: +56 9 1234 5678</span>
            </li>
          </ul>

          <div className="footer-schedule">
            <Link to="/citas" className="schedule-link">
              Ver horarios disponibles →
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
