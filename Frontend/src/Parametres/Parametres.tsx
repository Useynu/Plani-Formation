import { useEffect, useState } from "react";
import "./Parametres.css";

type Utilisateur = {
  userId: number;
  nom: string;
  prenom: string;
  email: string;
};

type ParametresProps = {
  utilisateur: Utilisateur | null;
  onUtilisateurModifie: (infos: {
    nom: string;
    prenom: string;
    email: string;
  }) => void;
};

const API_URL = "http://localhost:3000";

function Parametres({
  utilisateur,
  onUtilisateurModifie,
}: ParametresProps) {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");

  const [ancienMotDePasse, setAncienMotDePasse] = useState("");
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
  const [confirmationMotDePasse, setConfirmationMotDePasse] =
    useState("");

  const [messageProfil, setMessageProfil] = useState("");
  const [messageMotDePasse, setMessageMotDePasse] = useState("");

  const [chargementProfil, setChargementProfil] = useState(false);
  const [chargementMotDePasse, setChargementMotDePasse] =
    useState(false);

  // CHARGER LES INFORMATIONS DU PROFIL

  useEffect(() => {
    if (utilisateur) {
      setNom(utilisateur.nom);
      setPrenom(utilisateur.prenom);
      setEmail(utilisateur.email);
    }
  }, [utilisateur]);

  // RÉCUPÉRER LE TOKEN

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}`,
    "Content-Type": "application/json",
  });

  // MODIFIER LE PROFIL

  const modifierProfil = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessageProfil("");
    setChargementProfil(true);

    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          nom,
          prenom,
          email,
        }),
      });

      const resultat = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(resultat.message)
            ? resultat.message.join(", ")
            : resultat.message || "Erreur lors de la modification."
        );
      }

      onUtilisateurModifie({
        nom: resultat.nom,
        prenom: resultat.prenom,
        email: resultat.email,
      });

      setMessageProfil("Profil modifié avec succès !");
    } catch (error) {
      setMessageProfil(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur."
      );
    } finally {
      setChargementProfil(false);
    }
  };

  // CHANGER LE MOT DE PASSE

  const changerMotDePasse = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setMessageMotDePasse("");

    if (nouveauMotDePasse !== confirmationMotDePasse) {
      setMessageMotDePasse(
        "Les deux nouveaux mots de passe ne correspondent pas."
      );
      return;
    }

    if (nouveauMotDePasse.length < 8) {
      setMessageMotDePasse(
        "Le nouveau mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    setChargementMotDePasse(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/change-password`,
        {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            currentPassword: ancienMotDePasse,
            newPassword: nouveauMotDePasse,
          }),
        }
      );

      const resultat = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(resultat.message)
            ? resultat.message.join(", ")
            : resultat.message || "Erreur lors du changement du mot de passe."
        );
      }

      setMessageMotDePasse(resultat.message);

      setAncienMotDePasse("");
      setNouveauMotDePasse("");
      setConfirmationMotDePasse("");
    } catch (error) {
      setMessageMotDePasse(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur."
      );
    } finally {
      setChargementMotDePasse(false);
    }
  };

  return (
    <div className="parametres-page">

      <div className="parametres-entete">
        <span>CONFIGURATION DU COMPTE</span>
        <h1>Paramètres</h1>
        <p>
          Gérez vos informations personnelles et la sécurité de votre compte.
        </p>
      </div>

      {/* INFORMATIONS PERSONNELLES */}

      <div className="parametres-carte">
        <div className="parametres-carte-entete">
          <div className="parametres-icone">👤</div>

          <div>
            <h2>Informations personnelles</h2>
            <p>Modifiez les informations de votre compte.</p>
          </div>
        </div>

        <form onSubmit={modifierProfil}>
          <div className="parametres-formulaire-grille">

            <div className="parametres-champ">
              <label>Nom</label>
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            <div className="parametres-champ">
              <label>Prénom</label>
              <input
                type="text"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                required
              />
            </div>

            <div className="parametres-champ champ-large">
              <label>Adresse e-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

          </div>

          {messageProfil && (
            <div className="parametres-message">
              {messageProfil}
            </div>
          )}

          <button
            type="submit"
            className="parametres-bouton"
            disabled={chargementProfil}
          >
            {chargementProfil
              ? "Enregistrement..."
              : "Enregistrer les modifications"}
          </button>
        </form>
      </div>

      {/* SÉCURITÉ DU COMPTE */}

      <div className="parametres-carte">
        <div className="parametres-carte-entete">
          <div className="parametres-icone">🔒</div>

          <div>
            <h2>Sécurité du compte</h2>
            <p>Modifiez votre mot de passe pour sécuriser votre compte.</p>
          </div>
        </div>

        <form onSubmit={changerMotDePasse}>

          <div className="parametres-champ">
            <label>Ancien mot de passe</label>
            <input
              type="password"
              value={ancienMotDePasse}
              onChange={(e) => setAncienMotDePasse(e.target.value)}
              placeholder="Saisissez votre ancien mot de passe"
              required
            />
          </div>

          <div className="parametres-champ">
            <label>Nouveau mot de passe</label>
            <input
              type="password"
              value={nouveauMotDePasse}
              onChange={(e) => setNouveauMotDePasse(e.target.value)}
              placeholder="Minimum 8 caractères"
              minLength={8}
              required
            />
          </div>

          <div className="parametres-champ">
            <label>Confirmer le nouveau mot de passe</label>
            <input
              type="password"
              value={confirmationMotDePasse}
              onChange={(e) =>
                setConfirmationMotDePasse(e.target.value)
              }
              placeholder="Confirmez votre nouveau mot de passe"
              minLength={8}
              required
            />
          </div>

          {messageMotDePasse && (
            <div className="parametres-message">
              {messageMotDePasse}
            </div>
          )}

          <button
            type="submit"
            className="parametres-bouton"
            disabled={chargementMotDePasse}
          >
            {chargementMotDePasse
              ? "Modification..."
              : "Modifier le mot de passe"}
          </button>

        </form>
      </div>

    </div>
  );
}

export default Parametres;