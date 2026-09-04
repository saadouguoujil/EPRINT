import client from "../../shared/api/client";

export async function fetchAlertes() {
  const { data } = await client.get("/alertes");
  return data;
}

export async function fetchAlerteById(id) {
  const { data } = await client.get(`/alertes/${id}`);
  return data;
}