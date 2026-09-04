const snmp = require("net-snmp");
const pool = require("../config/db");

function testerAdresse(ip, community = "public", timeout = 1000) {
  return new Promise((resolve) => {
    const session = snmp.createSession(ip, community, { timeout });

    session.get(["1.3.6.1.2.1.1.1.0"], (error, varbinds) => {
      session.close();
      if (error || !varbinds || snmp.isVarbindError(varbinds[0])) {
        resolve(null);
        return;
      }
      resolve({ ip, description: varbinds[0].value.toString() });
    });
  });
}

async function scanNetwork(req, res) {
  try {
    const { reseau = "172.16.70", debut = 1, fin = 254 } = req.body;
    const resultats = [];
    const BATCH_SIZE = 20;

    for (let i = debut; i <= fin; i += BATCH_SIZE) {
      const batch = [];
      for (let j = i; j < Math.min(i + BATCH_SIZE, fin + 1); j++) {
        batch.push(testerAdresse(`${reseau}.${j}`));
      }
      const reponses = await Promise.all(batch);
      reponses.forEach((r) => { if (r) resultats.push(r); });
    }

    // Vérifie lesquelles sont déjà enregistrées
    const [existantes] = await pool.query("SELECT adresse_ip FROM imprimante");
    const ipsExistantes = new Set(existantes.map((e) => e.adresse_ip));

    const avecStatut = resultats.map((r) => ({
      ...r,
      dejaEnregistree: ipsExistantes.has(r.ip),
    }));

    res.json({ trouvees: avecStatut.length, resultats: avecStatut });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors du scan", error: err.message });
  }
}

// --- Ajouter une imprimante découverte au système ---
async function addPrinter(req, res) {
  try {
    const { nom, adresse_ip, modele } = req.body;
    if (!nom || !adresse_ip) {
      return res.status(400).json({ message: "nom et adresse_ip requis" });
    }

    const [existing] = await pool.query(
      "SELECT id FROM imprimante WHERE adresse_ip = ?", [adresse_ip]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "Cette imprimante est déjà enregistrée" });
    }

    const [result] = await pool.query(
      "INSERT INTO imprimante (nom, adresse_ip, modele) VALUES (?, ?, ?)",
      [nom, adresse_ip, modele || null]
    );

    res.status(201).json({ message: "Imprimante ajoutée", id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

module.exports = { scanNetwork, addPrinter };