import { Link, useLocation, useNavigate } from "react-router-dom";
import { Printer, LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const links = [
    {
      path: "/dashboard",
      label: "Tableau de bord",
    },
    {
      path: "/alertes",
      label: "Alertes",
    },
    {
      path: "/historique",
      label: "Historique",
    },
  ];

  if (user?.role === "ADMINISTRATEUR") {
    links.push({
      path: "/admin",
      label: "Administration",
    });
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          
          {/* Logo */}
          <Link
            to="/dashboard"
            className="flex items-center gap-2"
          >
            <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center">
              <Printer className="w-5 h-5 text-white" />
            </div>

            <span className="text-xl font-bold text-gray-900">
              EPRINT
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-5">
            {links.map((link) => {
              const active =
                location.pathname === link.path ||
                location.pathname.startsWith(`${link.path}/`);

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium transition-colors ${
                    active
                      ? "text-primary-600"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Utilisateur + déconnexion */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.prenom} {user?.nom}
              </p>

              <p className="text-xs text-gray-500">
                {user?.role === "ADMINISTRATEUR"
                  ? "Administrateur"
                  : "Utilisateur"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Contenu */}
      <main>{children}</main>
    </div>
  );
}
