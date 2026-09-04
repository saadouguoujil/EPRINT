import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { sendContactMessage } from "./contactApi";
import Button from "../../shared/components/Button";
import PublicNav from "../../shared/components/PublicNav";
import PublicFooter from "../../shared/components/PublicFooter";

export default function ContactForm() {
  const [form, setForm] = useState({ nom: "", email: "", sujet: "", contenu: "" });
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await sendContactMessage(form);
      setStatus("success");
      setForm({ nom: "", email: "", sujet: "", contenu: "" });
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.response?.data?.message || "Erreur lors de l'envoi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <PublicNav />

      <div className="max-w-lg mx-auto py-16 px-6 flex-1 w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Contactez-nous</h1>
        <p className="text-gray-500 text-sm mb-8">
          Une question, une démo à demander ? Écrivez-nous, on vous répond rapidement.
        </p>

        {status === "success" ? (
          <div className="bg-green-50 border border-green-100 text-green-700 p-5 rounded-xl flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Message envoyé</p>
              <p className="text-sm text-green-600 mt-0.5">Merci, nous revenons vers vous rapidement.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-card border border-gray-100 space-y-4">
            {status === "error" && <p className="text-red-600 text-sm">{errorMsg}</p>}
            {[
              { name: "nom", label: "Votre nom", type: "text" },
              { name: "email", label: "Votre email", type: "email" },
              { name: "sujet", label: "Sujet", type: "text" },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">{f.label}</label>
                <input
                  name={f.name} type={f.type} value={form[f.name]} onChange={handleChange} required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Message</label>
              <textarea
                name="contenu" value={form.contenu} onChange={handleChange} required rows={5}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Envoi..." : "Envoyer"}
            </Button>
          </form>
        )}
      </div>

      <PublicFooter />
    </div>
  );
}