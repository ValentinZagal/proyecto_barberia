import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./AuthContext";
import RequireAuth from "./components/RequireAuth";

import NavbarBarber from "./components/NavbarBarber";
import Footer from "./components/Footer";

// Páginas principales
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CitaDetallePage from "./pages/CitaDetallePage";
import BarberoDetallePage from "./pages/BarberoDetallePage";


// Páginas del sistema
import ServiciosPage from "./pages/ServiciosPage";
import CitasPage from "./pages/CitasPage";
import ClientesPage from "./pages/ClientesPage";
import AdminClientesPage from "./pages/AdminClientesPage";

// Páginas informativas
import QuienesSomosPage from "./pages/QuienesSomosPage";
import PoliticasPage from "./pages/PoliticasPage";
import LegalesPage from "./pages/LegalesPage";
import ContactoPage from "./pages/ContactoPage";

// Nueva página: registro exclusivo para barberos
import RegistroBarberoPage from "./pages/RegistroBarberoPage";

import EditProfilePage from "./pages/EditProfilePage";

function PrivateRoute({ children, roles }) {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.rol)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Router>
      <NavbarBarber />

      <main style={{ minHeight: "80vh", padding: "20px" }}>
        <Routes>
          {/* Público */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Registro normal = clientes */}
          <Route path="/register" element={<RegisterPage />} />
          
          <Route path="/citas/:id" element={<RequireAuth><CitaDetallePage /></RequireAuth>}/>


          {/* Registro exclusivo barberos */}
          <Route path="/registro-barbero" element={<RegistroBarberoPage />} />

          {/* Info (footer) */}
          <Route path="/quienes-somos" element={<QuienesSomosPage />} />
          <Route path="/politicas" element={<PoliticasPage />} />
          <Route path="/legales" element={<LegalesPage />} />
          <Route path="/contacto" element={<ContactoPage />} />
          <Route path="/barberos/:id" element={<BarberoDetallePage />} />
    

          <Route path="/perfil/editar" element={<EditProfilePage />} />

          {/* Cliente / Barbero / Admin */}
          <Route
            path="/servicios"
            element={
              <PrivateRoute roles={["cliente", "barbero", "admin", "programador"]}>
                <ServiciosPage />
              </PrivateRoute>
            }
          />

            
          <Route
            path="/citas"
            element={
              <PrivateRoute roles={["cliente", "barbero", "admin", "programador"]}>
                <CitasPage />
              </PrivateRoute>
            }
          />

          {/* Sólo Admin / Programador */}
          <Route
            path="/admin/clientes"
            element={
              <PrivateRoute roles={["admin", "programador"]}>
                <AdminClientesPage />
              </PrivateRoute>
            }
          />

          {/* Barbero, Admin, Programador */}
          <Route
            path="/clientes"
            element={
              <PrivateRoute roles={["barbero", "admin", "programador"]}>
                <ClientesPage />
              </PrivateRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </Router>
  );
}
