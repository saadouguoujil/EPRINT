const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { logActivity } = require("./historiqueController");

// ============================================================
// INSCRIPTION
// ============================================================
async function register(req, res) {
  try {
    const {
      nom,
      prenom,
      pseudo,
      mdp,
      profession,
    } = req.body;

    // Vérification des champs obligatoires
    if (!nom || !prenom || !pseudo || !mdp) {
      return res.status(400).json({
        message: "Champs obligatoires manquants",
      });
    }

    // Vérifier si le pseudo existe déjà
    const [existing] = await pool.query(
      "SELECT id FROM compte WHERE pseudo = ?",
      [pseudo]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Ce nom d'utilisateur existe déjà",
      });
    }

    // Hachage du mot de passe
    const hashedMdp = await bcrypt.hash(mdp, 10);

    // Création du compte utilisateur
    const [result] = await pool.query(
      `INSERT INTO compte
        (nom, prenom, pseudo, mdp, profession, role)
       VALUES (?, ?, ?, ?, ?, 'UTILISATEUR')`,
      [
        nom,
        prenom,
        pseudo,
        hashedMdp,
        profession || null,
      ]
    );

    return res.status(201).json({
      message: "Compte créé avec succès",
      id: result.insertId,
    });

  } catch (err) {
    console.error("Erreur register :", err);

    return res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// CONNEXION
// ============================================================
async function login(req, res) {
  try {
    const {
      pseudo,
      mdp,
    } = req.body;

    // Vérification des champs
    if (!pseudo || !mdp) {
      return res.status(400).json({
        message: "Pseudo et mot de passe requis",
      });
    }

    // Recherche du compte
    const [rows] = await pool.query(
      "SELECT * FROM compte WHERE pseudo = ?",
      [pseudo]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: "Identifiants incorrects",
      });
    }

    const compte = rows[0];

    // Vérification du mot de passe
    const match = await bcrypt.compare(
      mdp,
      compte.mdp
    );

    if (!match) {
      return res.status(401).json({
        message: "Identifiants incorrects",
      });
    }

    // Vérification de JWT_SECRET
    if (!process.env.JWT_SECRET) {
      console.error(
        "JWT_SECRET n'est pas défini dans le fichier .env"
      );

      return res.status(500).json({
        message: "Configuration JWT manquante",
      });
    }

    // Création du token JWT
    const token = jwt.sign(
      {
        id: compte.id,
        pseudo: compte.pseudo,
        role: compte.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h",
      }
    );

    // ========================================================
    // HISTORIQUE
    // ========================================================
    // Une erreur dans l'historique ne doit PAS empêcher
    // l'utilisateur de se connecter.
    try {
      await logActivity(
        compte.id,
        "Connexion"
      );
    } catch (err) {
      console.error(
        "Erreur historique connexion :",
        err
      );
    }

    // ========================================================
    // RÉPONSE
    // ========================================================
    return res.json({
      message: "Connexion réussie",

      token,

      user: {
        id: compte.id,
        nom: compte.nom,
        prenom: compte.prenom,
        pseudo: compte.pseudo,
        role: compte.role,
      },
    });

  } catch (err) {
    console.error("Erreur login :", err);

    return res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// CONSULTER LE PROFIL
// ============================================================
async function getProfile(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT
        id,
        nom,
        prenom,
        pseudo,
        profession,
        role,
        created_at
       FROM compte
       WHERE id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Compte introuvable",
      });
    }

    return res.json(rows[0]);

  } catch (err) {
    console.error("Erreur getProfile :", err);

    return res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// MODIFIER LE PROFIL
// ============================================================
async function updateProfile(req, res) {
  try {
    const {
      nom,
      prenom,
      profession,
    } = req.body;

    await pool.query(
      `UPDATE compte
       SET nom = ?,
           prenom = ?,
           profession = ?
       WHERE id = ?`,
      [
        nom,
        prenom,
        profession,
        req.user.id,
      ]
    );

    // Historique : on ne bloque pas la modification
    // si l'historique rencontre une erreur.
    try {
      await logActivity(
        req.user.id,
        "Modification du profil"
      );
    } catch (err) {
      console.error(
        "Erreur historique modification profil :",
        err
      );
    }

    return res.json({
      message: "Profil mis à jour",
    });

  } catch (err) {
    console.error("Erreur updateProfile :", err);

    return res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// SUPPRIMER LE COMPTE
// ============================================================
async function deleteAccount(req, res) {
  try {
    await pool.query(
      "DELETE FROM compte WHERE id = ?",
      [req.user.id]
    );

    return res.json({
      message: "Compte supprimé",
    });

  } catch (err) {
    console.error("Erreur deleteAccount :", err);

    return res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// EXPORTS
// ============================================================
module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  deleteAccount,
};
