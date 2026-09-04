const { pollPrinter } = require("./services/snmpService");

async function test() {
  try {
    console.log("======================================");
    console.log("TEST COMPLET IMPRIMANTE");
    console.log("IP : 172.16.70.3");
    console.log("======================================");

    const data = await pollPrinter("172.16.70.3");

    console.log("\n========== RÉSULTAT ==========\n");

    console.log("Source :", data.source);
    console.log("IP :", data.ip);
    console.log("Compteur pages :", data.compteurPages);

    console.log("\n--- TONERS ---");

    console.table(data.toners);

    console.log("\n--- BACS PAPIER ---");

    console.table(data.trays);

    console.log("\n======================================");
    console.log("✅ TEST TERMINÉ");
    console.log("======================================");
  } catch (error) {
    console.error("\n❌ ERREUR :", error.message);
    console.error(error);
  }
}

test();
