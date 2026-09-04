const express = require("express");

const router = express.Router();

const {
  getOverview,
  getAlertes,
  getHistoriqueConsommables,
  getHistoriquePlateau,
  getPlateau,
  getConsommables,
  getImpressions,
  importDonnees,
} = require("../controllers/statsController");

// Dashboard
router.get("/overview", getOverview);

// Alertes
router.get("/alertes", getAlertes);

// Historique toners / consommables
router.get("/historique/consommables", getHistoriqueConsommables);

// Historique papier
router.get("/historique/plateau", getHistoriquePlateau);

// États détaillés
router.get("/plateau", getPlateau);
router.get("/consommables", getConsommables);
router.get("/impressions", getImpressions);

// Import manuel
router.post("/import", importDonnees);

module.exports = router;
