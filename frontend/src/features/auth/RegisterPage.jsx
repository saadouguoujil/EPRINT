import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Printer } from "lucide-react";
import toast from "react-hot-toast";
import client from "../../shared/api/client";
import Button from "../../shared/components/Button";

const fields = [
  { name: "nom", label: "Nom" },
  { name: "prenom", label: "Prénom" },
  { name: "pseudo", label: "Nom d'utilisateur" },
  { name: "profession", label: "Profession" },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ nom: "", prenom: "", pseudo: "", mdp: "", profession: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await client.post("/auth/register", form);
      toast.success("Compte créé, vous pouvez vous connecter");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center">
            <Printer className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">EPRINT</span>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-card border border-gray-100">
          <h1 className="text-lg font-semibold text-gray-900 mb-1">Créer un compte</h1>
          <p className="text-sm text-gray-500 mb-6">Rejoignez la console de supervision EPRINT</p>

          {fields.map((f) => (
            <div key={f.name} className="mb-3">
              <label className="block text-xs font-medium text-gray-600 mb-1.5">{f.label}</label>
              <input
                name={f.name} value={form[f.name]} onChange={handleChange}
                required={f.name !== "profession"}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
              />
            </div>
          ))}

          <div className="mb-6">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Mot de passe</label>
            <input
              type="password" name="mdp" value={form.mdp} onChange={handleChange} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Création..." : "Créer mon compte"}
          </Button>

          <p className="text-sm text-gray-500 text-center mt-6">
            Déjà un compte ?{" "}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">Se connecter</Link>
          </p>
        </form>
      </div>
    </div>
  );
}