const snmp = require("net-snmp");
const session = snmp.createSession("172.16.70.3", "public");

session.walk("1.3.6.1.2.1.43.8.2.1", (varbinds) => {
  varbinds.forEach((vb) => {
    console.log(vb.oid, "=", vb.value?.toString());
  });
}, (error) => {
  if (error) console.error("Erreur:", error.message);
  session.close();
});