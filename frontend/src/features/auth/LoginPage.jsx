import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Printer,
  Lock,
  User,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../shared/hooks/useAuth";
import Button from "../../shared/components/Button";


export default function LoginPage() {

  const [pseudo, setPseudo] = useState("");
  const [mdp, setMdp] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();


  async function handleSubmit(e) {

    e.preventDefault();

    if (!pseudo.trim() || !mdp) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }

    setLoading(true);

    try {

      const user = await login(
        pseudo.trim(),
        mdp
      );

      console.log("LOGIN USER :", user);
      console.log("LOGIN ROLE :", user.role);


      toast.success(
        `Bienvenue, ${user.prenom}`
      );


      const role = String(user.role || "")
        .trim()
        .toUpperCase();


      if (role === "ADMINISTRATEUR") {

        console.log(
          "Redirection administrateur vers /admin/status"
        );

        navigate(
          "/admin/status",
          { replace: true }
        );

      } else {

        console.log(
          "Redirection utilisateur vers /dashboard"
        );

        navigate(
          "/dashboard",
          { replace: true }
        );
      }

    } catch (error) {

      console.error(
        "Erreur connexion :",
        error
      );

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Impossible de se connecter.";

      toast.error(message);

    } finally {

      setLoading(false);

    }
  }


  return (

    <div className="min-h-screen flex items-center justify-center bg-surface px-4">

      <div className="w-full max-w-sm">

        {/* Logo */}

        <div className="flex items-center justify-center gap-2 mb-8">

          <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center">

            <Printer className="w-5 h-5 text-white" />

          </div>

          <span className="text-xl font-bold text-gray-900">
            EPRINT
          </span>

        </div>


        {/* Formulaire */}

        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-2xl shadow-card border border-gray-100"
        >

          <h1 className="text-lg font-semibold text-gray-900 mb-1">
            Connexion
          </h1>

          <p className="text-sm text-gray-500 mb-6">
            Accédez à votre console de supervision
          </p>


          {/* Pseudo */}

          <div className="mb-4">

            <label
              htmlFor="pseudo"
              className="block text-xs font-medium text-gray-600 mb-1.5"
            >
              Nom d'utilisateur
            </label>

            <div className="relative">

              <User
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
              />

              <input
                id="pseudo"
                name="pseudo"
                type="text"
                value={pseudo}
                onChange={(e) =>
                  setPseudo(e.target.value)
                }
                required
                autoFocus
                autoComplete="username"
                placeholder="Votre nom d'utilisateur"
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
              />

            </div>

          </div>


          {/* Mot de passe */}

          <div className="mb-6">

            <label
              htmlFor="mdp"
              className="block text-xs font-medium text-gray-600 mb-1.5"
            >
              Mot de passe
            </label>

            <div className="relative">

              <Lock
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
              />

              <input
                id="mdp"
                name="mdp"
                type="password"
                value={mdp}
                onChange={(e) =>
                  setMdp(e.target.value)
                }
                required
                autoComplete="current-password"
                placeholder="Votre mot de passe"
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
              />

            </div>

          </div>


          {/* Bouton */}

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >

            {loading
              ? "Connexion..."
              : "Se connecter"
            }

          </Button>


          {/* Inscription */}

          <p className="text-sm text-gray-500 text-center mt-6">

            Pas encore de compte ?{" "}

            <Link
              to="/register"
              className="text-primary-600 font-medium hover:underline"
            >
              S'inscrire
            </Link>

          </p>

        </form>

      </div>

    </div>
  );
}
