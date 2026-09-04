import { Link, useLocation } from "react-router-dom";
import { Printer } from "lucide-react";
import clsx from "clsx";

export default function PublicNav() {
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-10 flex justify-between items-center px-8 py-4 border-b border-gray-100 bg-white/80 backdrop-blur-sm">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
          <Printer className="w-4 h-4 text-white" />
        </div>
        <span className="text-lg font-bold text-gray-900">EPRINT</span>
      </Link>

      <div className="flex items-center gap-6">
        <Link
          to="/contact"
          className={clsx(
            "text-sm font-medium",
            location.pathname === "/contact" ? "text-primary-600" : "text-gray-600 hover:text-primary-600"
          )}
        >
          Contact
        </Link>
        <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-primary-600">
          Se connecter
        </Link>
        <Link
          to="/register"
          className="text-sm font-medium bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          S'inscrire
        </Link>
      </div>
    </nav>
  );
}