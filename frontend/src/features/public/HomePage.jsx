import { Link } from "react-router-dom";
import { Printer, Bell, History, ArrowRight, Gauge, ShieldCheck, Layers } from "lucide-react";
import PublicNav from "../../shared/components/PublicNav";
import PublicFooter from "../../shared/components/PublicFooter";

const features = [
  { icon: Printer, title: "Statistiques temps réel", desc: "Plateau, consommables et impressions en un coup d'œil, mis à jour automatiquement." },
  { icon: Bell, title: "Alertes automatiques", desc: "Seuils critiques détectés et signalés avant la panne, pas après." },
  { icon: History, title: "Historique complet", desc: "Toutes les activités journalières, consultables et filtrables par date." },
  { icon: ShieldCheck, title: "Sauvegarde mensuelle", desc: "Instantané des consommables archivé chaque mois par l'administrateur." },
  { icon: Gauge, title: "Import de données", desc: "Connexion directe aux imprimantes du réseau via SNMP, en temps réel." },
  { icon: Layers, title: "Multi-imprimantes", desc: "Un tableau de bord unique pour superviser tout votre parc." },
];

const stats = [
  { value: "30%", label: "d'économies possibles sur les coûts d'impression" },
  { value: "10+", label: "imprimantes gérées depuis une seule console" },
  { value: "24/7", label: "supervision automatique du parc" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      {/* Hero */}
      <section className="max-w-3xl mx-auto text-center py-24 px-6">
        <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-3 py-1.5 rounded-full">
          Managed Print Services
        </span>
        <h1 className="text-5xl font-bold text-gray-900 mt-6 mb-5 leading-tight tracking-tight">
          Supervisez votre parc d'imprimantes en temps réel
        </h1>
        <p className="text-gray-500 text-lg mb-9 max-w-xl mx-auto">
          Consommables, plateau papier, impressions et alertes automatiques — centralisés dans une
          seule console, connectée directement à vos imprimantes.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/register"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors flex items-center gap-2"
          >
            Commencer gratuitement <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="border border-gray-200 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Demander une démo
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-surface border-y border-gray-100">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-6 py-14">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-primary-600">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Tout ce dont votre équipe IT a besoin</h2>
          <p className="text-gray-500">Une console pensée pour les PME comme pour les grands parcs.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-xl border border-gray-100 hover:shadow-card hover:border-gray-200 transition-all"
            >
              <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-primary-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-primary-600">
        <div className="max-w-3xl mx-auto text-center px-6 py-16">
          <h2 className="text-2xl font-bold text-white mb-3">Prêt à centraliser la gestion de votre parc ?</h2>
          <p className="text-primary-100 mb-8">Créez votre compte en quelques secondes, aucune carte bancaire requise.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-primary-700 px-6 py-3 rounded-lg font-medium hover:bg-primary-50 transition-colors"
          >
            Commencer gratuitement <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}