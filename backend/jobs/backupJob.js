const cron = require("node-cron");
const { createHourlyBackup, createMonthlyBackup } = require("../services/backupService");

function startBackupJobs() {
  // Sauvegarde horaire : toutes les heures, à la minute 0 (ex: 09h00, 10h00, 11h00...)
  cron.schedule("0 * * * *", async () => {
    try {
      const result = await createHourlyBackup();
      console.log(`[Backup horaire] Créé (id ${result.id}, ${result.nbEntrees} entrées) à ${new Date().toLocaleString("fr-FR")}`);
    } catch (err) {
      console.error("[Backup horaire] Échec :", err.message);
    }
  });

  // Sauvegarde mensuelle automatique : le 1er de chaque mois à 00h05
  cron.schedule("5 0 1 * *", async () => {
    try {
      const result = await createMonthlyBackup(null); // admin_id null = automatique
      console.log(`[Backup mensuel] Créé automatiquement pour ${result.mois}`);
    } catch (err) {
      console.error("[Backup mensuel automatique] Échec :", err.message);
    }
  });

  console.log("Jobs de sauvegarde démarrés (horaire toutes les heures, mensuel le 1er du mois)");
}

module.exports = { startBackupJobs };