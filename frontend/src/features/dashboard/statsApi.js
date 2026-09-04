import client from "../../shared/api/client";

// ============================================================
// OVERVIEW
// ============================================================

export async function fetchOverview() {
  const response = await client.get("/stats/overview");
  return response.data;
}

// ============================================================
// ALERTES
// ============================================================

export async function fetchAlertes() {
  const response = await client.get("/stats/alertes");
  return response.data;
}

// ============================================================
// DERNIER ÉTAT DES BACS
// ============================================================

export async function fetchPlateaux() {
  const response = await client.get("/stats/plateau");
  return response.data;
}

// ============================================================
// DERNIER ÉTAT DES CONSOMMABLES
// ============================================================

export async function fetchConsommables() {
  const response = await client.get("/stats/consommables");
  return response.data;
}

// ============================================================
// HISTORIQUE TONERS
// ============================================================

export async function fetchTonerHistory() {
  const response = await client.get(
    "/stats/historique/consommables"
  );

  return response.data;
}

// ============================================================
// HISTORIQUE PAPIER
// ============================================================

export async function fetchPaperHistory() {
  const response = await client.get(
    "/stats/historique/plateau"
  );

  return response.data;
}

// ============================================================
// IMPRESSIONS
// ============================================================

export async function fetchImpressions() {
  const response = await client.get(
    "/stats/impressions"
  );

  return response.data;
}

// ============================================================
// IMPORT / POLLING MANUEL
// ============================================================

export async function importDonnees() {
  const response = await client.post(
    "/stats/import"
  );

  return response.data;
}
