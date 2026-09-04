import { Link, Outlet, useLocation } from "react-router-dom";

export default function AdminHomePage() {
  const location = useLocation();

  const tabs = [
    {
      path: "/admin/users",
      label: "Utilisateurs",
    },
    {
      path: "/admin/backups",
      label: "Sauvegarde mensuelle",
    },
    {
      path: "/admin/status",
      label: "Statut du système",
    },
    { 
      path: "/admin/discovery",
      label: "Découverte réseau" },
  ];

  const isRoot = location.pathname === "/admin";

  return (
    <div>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex gap-6">
            {tabs.map((tab) => (
              <Link
                key={tab.path}
                to={tab.path}
                className={`text-sm font-medium ${
                  location.pathname === tab.path
                    ? "text-primary-600"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {isRoot ? (
        <div className="p-8 text-gray-500">
          Choisissez une section ci-dessus.
        </div>
      ) : (
        <Outlet />
      )}
    </div>
  );
}
