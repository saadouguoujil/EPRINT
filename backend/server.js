require("dotenv").config();

const express = require("express");
const cors = require("cors");

const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const statsRoutes = require("./routes/statsRoutes");
const alertesRoutes = require("./routes/alertesRoutes");
const adminRoutes = require("./routes/adminRoutes");
const historiqueRoutes = require("./routes/historiqueRoutes");
const contactRoutes = require("./routes/contactRoutes");
const configRoutes = require("./routes/configRoutes");
const discoveryRoutes = require("./routes/discoveryRoutes");

const { startPollingJob } = require("./jobs/pollingJob");
const { startBackupJobs } = require("./jobs/backupJob");

const app = express();

// ============================================================
// MIDDLEWARES
// ============================================================

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// ============================================================
// ROUTE DE TEST
// ============================================================

app.get("/api/health", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT 1 + 1 AS result"
    );

    res.json({
      status: "ok",
      db:
        rows[0].result === 2
          ? "connectée"
          : "erreur",
    });
  } catch (err) {
    console.error(
      "[Health] Erreur DB :",
      err.message
    );

    res.status(500).json({
      status: "erreur",
      message: err.message,
    });
  }
});

// ============================================================
// ROUTES API
// ============================================================

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/discovery",
  discoveryRoutes
);

app.use(
  "/api/stats",
  statsRoutes
);

app.use(
  "/api/alertes",
  alertesRoutes
);

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/historique",
  historiqueRoutes
);

app.use(
  "/api/contact",
  contactRoutes
);

app.use(
  "/api/config",
  configRoutes
);

// ============================================================
// ROUTE 404 API
// ============================================================

app.use("/api", (req, res) => {
  res.status(404).json({
    message: "Route API introuvable",
    path: req.originalUrl,
  });
});

// ============================================================
// GESTION DES ERREURS
// ============================================================

app.use((err, req, res, next) => {
  console.error(
    "[Express] Erreur :",
    err
  );

  res.status(500).json({
    message: "Erreur serveur",
    error:
      process.env.NODE_ENV === "production"
        ? undefined
        : err.message,
  });
});

// ============================================================
// DÉMARRAGE DU SERVEUR
// ============================================================

const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Backend EPRINT démarré sur http://localhost:${PORT}`
  );
});

// ============================================================
// JOB DE POLLING SNMP
// ============================================================
//
// IMPORTANT :
// startPollingJob() suffit.
//
// NE PAS appeler pollAllPrinters()
// directement ici.
//
// startPollingJob() s'occupe déjà
// du polling automatique.
// ============================================================

startPollingJob();

// ============================================================
// JOBS DE SAUVEGARDE
// ============================================================

startBackupJobs();
