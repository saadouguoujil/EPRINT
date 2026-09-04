const snmp = require("net-snmp");

const RESEAU = "172.16.70";      // les 3 premiers octets
const DEBUT = 1;
const FIN = 254;
const COMMUNITY = "public";
const TIMEOUT = 1000;             // court, pour scanner vite

function testerAdresse(ip) {
  return new Promise((resolve) => {
    const session = snmp.createSession(ip, COMMUNITY, { timeout: TIMEOUT });

    session.get(["1.3.6.1.2.1.1.1.0"], (error, varbinds) => {
      session.close();

      if (error || !varbinds || snmp.isVarbindError(varbinds[0])) {
        resolve(null);
        return;
      }

      resolve({
        ip,
        description: varbinds[0].value.toString(),
      });
    });
  });
}

async function scannerReseau() {
  console.log(`Scan du réseau ${RESEAU}.${DEBUT} à ${RESEAU}.${FIN}...`);
  console.log("Ça peut prendre 2-3 minutes selon la taille du réseau.\n");

  const resultats = [];
  const BATCH_SIZE = 20; // scanner par paquets pour ne pas saturer le réseau

  for (let i = DEBUT; i <= FIN; i += BATCH_SIZE) {
    const batch = [];
    for (let j = i; j < Math.min(i + BATCH_SIZE, FIN + 1); j++) {
      batch.push(testerAdresse(`${RESEAU}.${j}`));
    }

    const reponses = await Promise.all(batch);
    reponses.forEach((r) => {
      if (r) {
        resultats.push(r);
        console.log(`✓ Trouvé : ${r.ip} — ${r.description}`);
      }
    });
  }

  console.log(`\n${resultats.length} appareil(s) SNMP trouvé(s) :`);
  console.table(resultats);

  // Filtre uniquement ceux qui ressemblent à des imprimantes
  const imprimantes = resultats.filter((r) =>
    /printer|laserjet|bizhub|officejet|imprimante|mfp/i.test(r.description)
  );

  console.log(`\n${imprimantes.length} imprimante(s) identifiée(s) :`);
  console.table(imprimantes);

  return imprimantes;
}

scannerReseau();