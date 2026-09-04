import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Wifi, WifiOff, RadioTower } from "lucide-react";
import client from "../../shared/api/client";
import Card from "../../shared/components/Card";
import Badge from "../../shared/components/Badge";
import Skeleton from "../../shared/components/Skeleton";
import clsx from "clsx";

const fetchConfig = async () => {
  const response = await client.get("/config");
  return response.data;
};

const updateMode = async (mode) => {
  const response = await client.put("/config/mode", { mode });
  return response.data;
};

const statutConfig = {
  EN_LIGNE: {
    variant: "success",
    icon: Wifi,
    label: "En ligne",
  },

  SIMULEE: {
    variant: "warning",
    icon: RadioTower,
    label: "Simulée",
  },

  HORS_LIGNE: {
    variant: "danger",
    icon: WifiOff,
    label: "Hors ligne",
  },
};

export default function SystemStatusPage() {
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["config"],
    queryFn: fetchConfig,
    refetchInterval: 10000,
  });

  const mutation = useMutation({
    mutationFn: updateMode,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["config"],
      });
    },
  });

  // ---------------------------------------------------------
  // Chargement
  // ---------------------------------------------------------

  if (isLoading) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  // ---------------------------------------------------------
  // Erreur API
  // ---------------------------------------------------------

  if (isError) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Statut du système
        </h1>

        <p className="text-sm text-gray-500 mb-6">
          Connexion aux imprimantes physiques et mode de fonctionnement
        </p>

        <Card>
          <div className="p-2">
            <h2 className="text-lg font-semibold text-red-600 mb-2">
              Impossible de récupérer la configuration
            </h2>

            <p className="text-sm text-gray-600 mb-4">
              Le serveur backend n'a pas pu fournir les informations
              du système.
            </p>

            <p className="text-xs text-red-500 bg-red-50 rounded-lg p-3 break-words">
              {error?.message || "Erreur inconnue"}
            </p>

            <button
              type="button"
              onClick={() =>
                queryClient.invalidateQueries({
                  queryKey: ["config"],
                })
              }
              className="mt-4 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700"
            >
              Réessayer
            </button>
          </div>
        </Card>
      </div>
    );
  }

  // ---------------------------------------------------------
  // Normalisation des données
  // ---------------------------------------------------------

  const configuration = data?.configuration || {};

  const mode = configuration.mode || "auto";

  const imprimantes = Array.isArray(data?.imprimantes)
    ? data.imprimantes
    : [];

  // ---------------------------------------------------------
  // Affichage
  // ---------------------------------------------------------

  return (
    <div className="p-8 max-w-4xl mx-auto">

      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        Statut du système
      </h1>

      <p className="text-sm text-gray-500 mb-6">
        Connexion aux imprimantes physiques et mode de fonctionnement
      </p>

      {/* -------------------------------------------------- */}
      {/* MODE DE FONCTIONNEMENT */}
      {/* -------------------------------------------------- */}

      <Card className="mb-8">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">
          Mode de fonctionnement
        </h2>

        <div className="flex flex-wrap gap-2">

          {[
            {
              key: "auto",
              label: "Auto (recommandé)",
            },
            {
              key: "reel",
              label: "Réel forcé",
            },
            {
              key: "simulation",
              label: "Simulation forcée",
            },
          ].map((m) => (

            <button
              key={m.key}
              type="button"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(m.key)}
              className={clsx(
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors",

                mode === m.key
                  ? "bg-primary-600 text-white"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100",

                mutation.isPending &&
                  "opacity-50 cursor-not-allowed"
              )}
            >
              {m.label}
            </button>

          ))}

        </div>

        <p className="text-xs text-gray-400 mt-3">
          En mode Auto, le système bascule en simulation si
          l'imprimante réelle est injoignable, et revient au réel
          dès qu'elle répond à nouveau.
        </p>

        {mutation.isError && (
          <p className="mt-3 text-sm text-red-600">
            Impossible de modifier le mode :
            {" "}
            {mutation.error?.message || "Erreur inconnue"}
          </p>
        )}

        {mutation.isSuccess && (
          <p className="mt-3 text-sm text-green-600">
            Mode de fonctionnement mis à jour.
          </p>
        )}
      </Card>

      {/* -------------------------------------------------- */}
      {/* IMPRIMANTES */}
      {/* -------------------------------------------------- */}

      <h2 className="text-sm font-semibold text-gray-700 mb-3">
        Imprimantes
      </h2>

      {imprimantes.length === 0 ? (

        <Card>
          <p className="text-sm text-gray-500">
            Aucune imprimante disponible.
          </p>
        </Card>

      ) : (

        <div className="space-y-3">

          {imprimantes.map((imp) => {

            const s =
              statutConfig[imp?.dernier_statut] ||
              statutConfig.HORS_LIGNE;

            const Icon = s.icon;

            return (
              <Card
                key={imp.id}
                className="flex items-center justify-between"
              >

                <div className="flex items-center gap-4">

                  <div
                    className={clsx(
                      "w-10 h-10 rounded-lg flex items-center justify-center",

                      s.variant === "success" &&
                        "bg-green-50",

                      s.variant === "warning" &&
                        "bg-amber-50",

                      s.variant === "danger" &&
                        "bg-red-50"
                    )}
                  >
                    <Icon
                      className={clsx(
                        "w-4 h-4",

                        s.variant === "success" &&
                          "text-green-600",

                        s.variant === "warning" &&
                          "text-amber-600",

                        s.variant === "danger" &&
                          "text-red-500"
                      )}
                    />
                  </div>

                  <div>

                    <p className="font-medium text-gray-900">
                      {imp?.nom || "Imprimante inconnue"}
                    </p>

                    <p className="text-xs text-gray-400 font-mono">
                      {imp?.adresse_ip || "Adresse inconnue"}
                    </p>

                  </div>

                </div>

                <div className="text-right">

                  <Badge variant={s.variant}>
                    {s.label}
                  </Badge>

                  <p className="text-xs text-gray-400 mt-1">

                    {imp?.derniere_verification
                      ? new Date(
                          imp.derniere_verification
                        ).toLocaleTimeString("fr-FR")
                      : "Jamais vérifiée"}

                  </p>

                </div>

              </Card>
            );
          })}

        </div>

      )}

    </div>
  );
}
