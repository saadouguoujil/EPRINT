import { Link } from "react-router-dom";
import { Printer } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="max-w-5xl mx-auto px-6 py-10 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary-600 flex items-center justify-center">
            <Printer className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-gray-700">EPRINT</span>
        </div>
        <p className="text-xs text-gray-400">© 2026 EPRINT — Console de gestion d'imprimantes</p>
        <div className="flex gap-5">
          <Link to="/contact" className="text-xs text-gray-500 hover:text-primary-600">Contact</Link>
          <Link to="/login" className="text-xs text-gray-500 hover:text-primary-600">Connexion</Link>
        </div>
      </div>
    </footer>
  );
}