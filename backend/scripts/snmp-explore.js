const snmp = require("net-snmp");

const session = snmp.createSession("172.16.70.3", "public");

const oidsGeneraux = {
  description: "1.3.6.1.2.1.1.1.0",
  nomHote: "1.3.6.1.2.1.1.5.0",
  tonerDescription: "1.3.6.1.2.1.43.11.1.1.6.1.1",
  tonerNiveauActuel: "1.3.6.1.2.1.43.11.1.1.9.1.1",
  tonerCapaciteMax: "1.3.6.1.2.1.43.11.1.1.8.1.1",
  bacPapierDescription: "1.3.6.1.2.1.43.8.2.1.13.1.1",
  bacPapierNiveau: "1.3.6.1.2.1.43.8.2.1.10.1.1",
  bacPapierCapacite: "1.3.6.1.2.1.43.8.2.1.9.1.1",
  compteurPagesTotal: "1.3.6.1.2.1.43.10.2.1.4.1.1",
};

session.get(Object.values(oidsGeneraux), (error, varbinds) => {
  if (error) {
    console.error("Erreur:", error.message);
  } else {
    const keys = Object.keys(oidsGeneraux);
    varbinds.forEach((vb, i) => {
      const valeur = snmp.isVarbindError(vb) ? "ERREUR (OID non supporté)" : vb.value.toString();
      console.log(`${keys[i]} (${vb.oid}) = ${valeur}`);
    });
  }
  session.close();
});