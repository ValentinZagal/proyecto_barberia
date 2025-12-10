import { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../AuthContext";

export default function NavbarBarber() {
  const auth = useContext(AuthContext);
  const user = auth?.user || null;
  const logout = auth?.logout || (() => {});

  const location = useLocation();
  const [open, setOpen] = useState(false);

  function isActive(path) {
    return location.pathname === path ? "active" : "";
  }

  function toggleMenu() {
    setOpen((prev) => !prev);
  }

  function closeMenu() {
    setOpen(false);
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-main">
      <div className="container">
        <Link className="navbar-brand navbar-brand-main" to="/" onClick={closeMenu}>
          <span className="logo-dot" />
          Barbería · Reservas
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={toggleMenu}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          id="navBarber"
          className={`collapse navbar-collapse ${open ? "show" : ""}`}
        >
          {user && (
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">

              <li className="nav-item">
                <Link
                  className={`nav-link ${isActive("/")}`}
                  to="/"
                  onClick={closeMenu}
                >
                  Inicio
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  className={`nav-link ${isActive("/servicios")}`}
                  to="/servicios"
                  onClick={closeMenu}
                >
                  Servicios
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  className={`nav-link ${isActive("/citas")}`}
                  to="/citas"
                  onClick={closeMenu}
                >
                  Citas
                </Link>
              </li>

              {(user.rol === "admin" || user.rol === "programador") && (
                <li className="nav-item">
                  <Link
                    className={`nav-link ${isActive("/admin/clientes")}`}
                    to="/admin/clientes"
                    onClick={closeMenu}
                  >
                    Clientes
                  </Link>
                </li>
              )}
            </ul>
          )}

          <ul className="navbar-nav ms-auto">

            {user ? (
              <>
                <li className="nav-item me-2">
                  <span className="nav-link text-soft">
                    {user.username} · <span className="chip">{user.rol}</span>
                  </span>
                </li>
                <li className="nav-item">
                  <button
                    className="btn btn-outline-soft"
                    onClick={() => {
                      closeMenu();
                      logout();
                    }}
                  >
                    Salir
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <Link
                  className="btn btn-primary-main"
                  to="/login"
                  onClick={closeMenu}
                >
                  Ingresar
                </Link>
              </li>
            )}

          </ul>

        </div>
      </div>
    </nav>
  );
}
