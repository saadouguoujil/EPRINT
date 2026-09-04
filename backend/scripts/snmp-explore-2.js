const snmp = require("net-snmp");

const IP = "172.16.10.6";
const COMMUNITY = "public";

const oidsGeneraux = {
  description: "1.3.6.1.2.1.1.1.0",
  nomHote: "1.3.6.1.2.1.1.5.0",
  uptime: "1.3.6.1.2.1.1.3.0",
};

console.log(`\nTest SNMP de ${IP}...\n`);

const session = snmp.createSession(IP, COMMUNITY, {
  timeout: 5000,
  retries: 1,
});

session.get(Object.values(oidsGeneraux), (error, varbinds) => {
  if (error) {
    console.error("❌ Erreur SNMP :", error.message);
    session.close();
    return;
  }

  const keys = Object.keys(oidsGeneraux);

  varbinds.forEach((vb, index) => {
    if (snmp.isVarbindError(vb)) {
      console.log(`❌ ${keys[index]} : ${snmp.varbindError(vb)}`);
    } else {
      console.log(`✅ ${keys[index]} (${vb.oid}) = ${vb.value}`);
    }
  });

  session.close();
});
