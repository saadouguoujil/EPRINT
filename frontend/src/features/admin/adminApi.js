import client from "../../shared/api/client";

export const fetchUsers = async () => (await client.get("/admin/users")).data;
export const updateUserRole = async (id, role) => (await client.put(`/admin/users/${id}/role`, { role })).data;
export const deleteUser = async (id) => (await client.delete(`/admin/users/${id}`)).data;

export const fetchBackups = async () => (await client.get("/admin/backups")).data;
export const createBackup = async () => (await client.post("/admin/backups")).data;
export const fetchBackupById = async (id) => (await client.get(`/admin/backups/${id}`)).data;

export const fetchHourlyBackups = async (date) =>
  (await client.get("/admin/backups-horaires", { params: { date } })).data;
export const fetchHourlyBackupById = async (id) =>
  (await client.get(`/admin/backups-horaires/${id}`)).data;
export const triggerHourlyBackup = async () =>
  (await client.post("/admin/backups-horaires/trigger")).data;