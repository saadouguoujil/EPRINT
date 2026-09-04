import client from "../../shared/api/client";

export const fetchToday = async () => (await client.get("/historique/today")).data;
export const fetchByDate = async (date) => (await client.get("/historique", { params: { date } })).data;