import { createContext, useContext, useState } from "react";
import client from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("eprint_user");

      if (!stored) {
        return null;
      }

      return JSON.parse(stored);
    } catch (error) {
      console.error("Erreur lecture utilisateur :", error);
      localStorage.removeItem("eprint_user");
      localStorage.removeItem("eprint_token");
      return null;
    }
  });

  async function login(pseudo, mdp) {
    console.log("Tentative de connexion :", pseudo);

    const response = await client.post("/auth/login", {
      pseudo,
      mdp,
    });

    console.log("Réponse login :", response.data);

    const { token, user } = response.data;

    if (!token || !user) {
      throw new Error("Réponse de connexion invalide");
    }

    localStorage.setItem("eprint_token", token);
    localStorage.setItem("eprint_user", JSON.stringify(user));

    setUser(user);

    console.log("Utilisateur connecté :", user);
    console.log("Rôle :", user.role);

    return user;
  }

  function logout() {
    localStorage.removeItem("eprint_token");
    localStorage.removeItem("eprint_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
