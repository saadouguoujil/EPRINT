import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import { fetchUsers, updateUserRole, deleteUser } from "./adminApi";
import Card from "../../shared/components/Card";
import Badge from "../../shared/components/Badge";
import EmptyState from "../../shared/components/EmptyState";
import Skeleton from "../../shared/components/Skeleton";

export default function UsersManagementPage() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useQuery({ queryKey: ["admin-users"], queryFn: fetchUsers });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => updateUserRole(id, role),
    onSuccess: () => {
      toast.success("Rôle mis à jour");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteUser(id),
    onSuccess: () => {
      toast.success("Compte supprimé");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  function confirmDelete(u) {
    toast((t) => (
      <div className="flex items-center gap-3">
        <span className="text-sm">Supprimer {u.pseudo} ?</span>
        <button
          onClick={() => { deleteMutation.mutate(u.id); toast.dismiss(t.id); }}
          className="text-red-600 text-xs font-semibold"
        >
          Confirmer
        </button>
        <button onClick={() => toast.dismiss(t.id)} className="text-gray-400 text-xs">Annuler</button>
      </div>
    ));
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Gestion des utilisateurs</h1>
      <p className="text-sm text-gray-500 mb-6">{users?.length ?? 0} comptes enregistrés</p>

      {isLoading && <Skeleton className="h-64 w-full rounded-xl" />}

      {users && users.length === 0 && (
        <EmptyState icon={Users} title="Aucun utilisateur" />
      )}

      {users && users.length > 0 && (
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="px-5 py-3 font-medium">Nom</th>
                <th className="px-5 py-3 font-medium">Pseudo</th>
                <th className="px-5 py-3 font-medium">Profession</th>
                <th className="px-5 py-3 font-medium">Rôle</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">{u.nom} {u.prenom}</td>
                  <td className="px-5 py-3 text-gray-500">{u.pseudo}</td>
                  <td className="px-5 py-3 text-gray-500">{u.profession || "—"}</td>
                  <td className="px-5 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => roleMutation.mutate({ id: u.id, role: e.target.value })}
                      className="border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
                    >
                      <option value="UTILISATEUR">Utilisateur</option>
                      <option value="ADMINISTRATEUR">Administrateur</option>
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => confirmDelete(u)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}