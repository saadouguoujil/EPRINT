import React, { useEffect, useState } from "react";

import AlertList from "./components/AlertList";
import AlertsSection from "./components/AlertsSection";
import AlertSummaryCard from "./components/AlertSummaryCard";
import ConsumableStatusCard from "./components/ConsumableStatusCard";
import PaperHistory from "./components/PaperHistory";
import PrintStatusCard from "./components/PrintStatusCard";
import TonerHistory from "./components/TonerHistory";
import TrayStatusCard from "./components/TrayStatusCard";

import {
  fetchOverview,
  fetchAlertes,
  fetchPlateaux,
  fetchConsommables,
  fetchTonerHistory,
  fetchPaperHistory,
  fetchImpressions,
} from "./statsApi";

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);

  const [alertes, setAlertes] = useState([]);

  const [plateaux, setPlateaux] = useState([]);

  const [consommables, setConsommables] = useState([]);

  const [tonerHistory, setTonerHistory] = useState([]);

  const [paperHistory, setPaperHistory] = useState([]);

  const [impressions, setImpressions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  // ==========================================================
  // CHARGEMENT DU DASHBOARD
  // ==========================================================

  async function loadDashboard() {
    try {
      setLoading(true);
      setError(null);

      const results = await Promise.all([
        fetchOverview(),
        fetchAlertes(),
        fetchPlateaux(),
        fetchConsommables(),
        fetchTonerHistory(),
        fetchPaperHistory(),
        fetchImpressions(),
      ]);

      // ======================================================
      // DEBUG
      // ======================================================

      console.log(
        "========================================"
      );

      console.log(
        "[Dashboard] Données reçues du backend"
      );

      console.log(
        "OVERVIEW :",
        results[0]
      );

      console.log(
        "ALERTES :",
        results[1]
      );

      console.log(
        "PLATEAUX :",
        results[2]
      );

      console.log(
        "CONSOMMABLES :",
        results[3]
      );

      console.log(
        "HISTORIQUE TONERS :",
        results[4]
      );

      console.log(
        "HISTORIQUE PAPIER :",
        results[5]
      );

      console.log(
        "IMPRESSIONS :",
        results[6]
      );

      console.log(
        "COMPTEUR TOTAL :",
        results[0]?.compteurPages
      );

      console.log(
        "========================================"
      );

      // ======================================================
      // STOCKAGE DES DONNÉES
      // ======================================================

      setOverview(
        results[0] || null
      );

      setAlertes(
        Array.isArray(results[1])
          ? results[1]
          : []
      );

      setPlateaux(
        Array.isArray(results[2])
          ? results[2]
          : []
      );

      setConsommables(
        Array.isArray(results[3])
          ? results[3]
          : []
      );

      setTonerHistory(
        Array.isArray(results[4])
          ? results[4]
          : []
      );

      setPaperHistory(
        Array.isArray(results[5])
          ? results[5]
          : []
      );

      setImpressions(
        Array.isArray(results[6])
          ? results[6]
          : []
      );

    } catch (err) {
      console.error(
        "[Dashboard] Erreur chargement :",
        err
      );

      console.error(
        "[Dashboard] Réponse serveur :",
        err?.response?.data
      );

      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Impossible de charger les données du tableau de bord."
      );

    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // CHARGEMENT INITIAL
  // ==========================================================

  useEffect(() => {
    loadDashboard();
  }, []);

  // ==========================================================
  // RAFRAÎCHISSEMENT AUTOMATIQUE
  // ==========================================================

  useEffect(() => {
    const interval = setInterval(() => {
      loadDashboard();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ==========================================================
  // CHARGEMENT
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">

        <div className="max-w-7xl mx-auto">

          <div className="mb-8">

            <h1 className="text-2xl font-bold text-gray-900">
              Tableau de bord — EPRINT
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Chargement des données...
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <LoadingCard />
            <LoadingCard />
            <LoadingCard />

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">

            <LoadingCard />
            <LoadingCard />

          </div>

        </div>

      </div>
    );
  }

  // ==========================================================
  // ERREUR
  // ==========================================================

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">

        <div className="max-w-7xl mx-auto">

          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord — EPRINT
          </h1>

          <div className="mt-8 bg-white border border-red-200 rounded-xl p-6">

            <h2 className="text-lg font-semibold text-red-700">
              Impossible de charger le tableau de bord
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              {error}
            </p>

            <button
              type="button"
              onClick={loadDashboard}
              className="
                mt-5
                px-4
                py-2
                bg-blue-600
                text-white
                rounded-lg
                hover:bg-blue-700
                transition
              "
            >
              Réessayer
            </button>

          </div>

        </div>

      </div>
    );
  }

  // ==========================================================
  // DASHBOARD
  // ==========================================================

  return (
    <div className="min-h-screen bg-gray-50 p-8">

      <div className="max-w-7xl mx-auto">

        {/* ================================================== */}
        {/* EN-TÊTE */}
        {/* ================================================== */}

        <div className="mb-8">

          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord — EPRINT
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Supervision des imprimantes, impressions et consommables
          </p>

        </div>

        {/* ================================================== */}
        {/* RÉSUMÉ */}
        {/* ================================================== */}

        <section className="mb-6">

          <AlertSummaryCard
            alertes={alertes}
            overview={overview}
          />

        </section>

        {/* ================================================== */}
        {/* ALERTES */}
        {/* ================================================== */}

        <section
          className="
            grid
            grid-cols-1
            lg:grid-cols-2
            gap-6
            mb-6
          "
        >

          <AlertsSection
            alertes={alertes}
          />

          <AlertList
            alertes={alertes}
          />

        </section>

        {/* ================================================== */}
        {/* ÉTAT DES IMPRIMANTES */}
        {/* ================================================== */}

        <section
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-3
            gap-6
            mb-6
          "
        >

          {/* ----------------------------------------------- */}
          {/* IMPRESSIONS */}
          {/* ----------------------------------------------- */}

          <PrintStatusCard
            data={impressions}
            overview={overview}
          />

          {/* ----------------------------------------------- */}
          {/* BACS PAPIER */}
          {/* ----------------------------------------------- */}

          <TrayStatusCard
            data={plateaux}
          />

          {/* ----------------------------------------------- */}
          {/* TONERS */}
          {/* ----------------------------------------------- */}

          <ConsumableStatusCard
            data={consommables}
          />

        </section>

        {/* ================================================== */}
        {/* HISTORIQUES */}
        {/* ================================================== */}

        <section
          className="
            grid
            grid-cols-1
            xl:grid-cols-2
            gap-6
          "
        >

          <TonerHistory
            data={tonerHistory}
          />

          <PaperHistory
            data={paperHistory}
          />

        </section>

      </div>

    </div>
  );
}

// ============================================================
// CARTE DE CHARGEMENT
// ============================================================

function LoadingCard() {
  return (
    <div
      className="
        bg-white
        border
        border-gray-200
        rounded-xl
        p-6
        animate-pulse
      "
    >

      <div
        className="
          h-4
          bg-gray-200
          rounded
          w-1/3
        "
      />

      <div
        className="
          h-8
          bg-gray-200
          rounded
          w-1/2
          mt-4
        "
      />

      <div
        className="
          h-3
          bg-gray-200
          rounded
          w-2/3
          mt-4
        "
      />

    </div>
  );
}
