import { useEffect, useState } from "react";

import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

// COMPOSANTS
import FormateurForm from "./components/Formateurfrom";
import Message from "./components/Message";

import SalleForm from "./Salles/SalleForm";
import SalleList from "./Salles/SalleListe";

import GroupeForm from "./Groupe/GroupeForm";
import GroupeList from "./Groupe/GroupeListe";

import CoursForm from "./Cours/CoursForm";
import CoursListe from "./Cours/CoursListe";

import Dashboard from "./Dashboard/Dashboard";
import Sidebar from "./Sidebar/Sidebar";
import Planning from "./Planning/Planning";
import Header from "./Header/Header";

import Login from "./auth/Login";
import Register from "./auth/Register";
import ResetPassword from "./auth/ResetPassword";
import VerifyEmail from "./auth/VerifyEmail";

import Parametres from "./Parametres/Parametres";

import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

// TYPES

type Formateur = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
};

type Salle = {
  id: number;
  nom: string;
  capacite: number;
  equipement: string;
};

type Groupe = {
  id: number;
  nom: string;
  niveau: string;
  effectif: number;
};

type Cours = {
  id: number;
  intitule: string;
  date_debut: string;
  date_fin: string;
  formateur_id: number;
  salle_id: number;
  groupe_id: number;
  statut: string;
};

type Notification = {
  id: number;
  message: string;
  date: string;
  lue: boolean;
};

type UtilisateurConnecte = {
  userId: number;
  nom: string;
  prenom: string;
  email: string;
};

function App() {
  const navigate = useNavigate();

  // ÉTATS DES DONNÉES

  const [formateurs, setFormateurs] = useState<Formateur[]>([]);
  const [salles, setSalles] = useState<Salle[]>([]);
  const [groupes, setGroupes] = useState<Groupe[]>([]);
  const [cours, setCours] = useState<Cours[]>([]);

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const notificationsEnregistrees =
      localStorage.getItem("notifications");

    if (!notificationsEnregistrees) return [];

    try {
      const donnees = JSON.parse(notificationsEnregistrees);

      return Array.isArray(donnees)
        ? donnees.map((n) => ({
            ...n,
            lue: n.lue ?? false,
          }))
        : [];
    } catch {
      return [];
    }
  });

  const [utilisateur, setUtilisateur] =
    useState<UtilisateurConnecte | null>(null);

  const [estConnecte, setEstConnecte] = useState(
    Boolean(localStorage.getItem("access_token"))
  );

  // RÉCUPÉRER LE TOKEN JWT

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}`,
  });

  // SAUVEGARDER LES NOTIFICATIONS

  useEffect(() => {
    localStorage.setItem(
      "notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // RÉCUPÉRER LE PROFIL DE L'UTILISATEUR CONNECTÉ

  useEffect(() => {
    if (!estConnecte) {
      setUtilisateur(null);
      return;
    }

    const chargerProfil = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/profile`, {
          headers: getAuthHeaders(),
        });

        if (!response.ok) {
          throw new Error("Impossible de récupérer le profil.");
        }

        const donnees = await response.json();

        setUtilisateur({
          userId: donnees.userId,
          nom: donnees.nom ?? "",
          prenom: donnees.prenom ?? "",
          email: donnees.email ?? "",
        });
      } catch (error) {
        console.error(
          "Erreur lors du chargement du profil :",
          error
        );
      }
    };

    chargerProfil();
  }, [estConnecte]);

  // AJOUTER UNE NOTIFICATION

  const ajouterNotification = (message: string) => {
    const nouvelleNotification: Notification = {
      id: Date.now(),
      message,
      date: new Date().toLocaleString("fr-FR"),
      lue: false,
    };

    setNotifications((anciennes) => [
      nouvelleNotification,
      ...anciennes,
    ]);
  };

  // CHARGER TOUTES LES DONNÉES

  useEffect(() => {
    if (!estConnecte) return;

    const chargerDonnees = async () => {
      try {
        const [
          formateursResponse,
          sallesResponse,
          groupesResponse,
          coursResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/formateurs`, {
            headers: getAuthHeaders(),
          }),

          fetch(`${API_URL}/salles`, {
            headers: getAuthHeaders(),
          }),

          fetch(`${API_URL}/groupes`, {
            headers: getAuthHeaders(),
          }),

          fetch(`${API_URL}/cours`, {
            headers: getAuthHeaders(),
          }),
        ]);

        if (
          !formateursResponse.ok ||
          !sallesResponse.ok ||
          !groupesResponse.ok ||
          !coursResponse.ok
        ) {
          throw new Error(
            "Impossible de charger certaines données."
          );
        }

        const [
          formateursData,
          sallesData,
          groupesData,
          coursData,
        ] = await Promise.all([
          formateursResponse.json(),
          sallesResponse.json(),
          groupesResponse.json(),
          coursResponse.json(),
        ]);

        setFormateurs(formateursData);
        setSalles(sallesData);
        setGroupes(groupesData);
        setCours(coursData);
      } catch (error) {
        console.error(
          "Erreur lors du chargement :",
          error
        );
      }
    };

    chargerDonnees();
  }, [estConnecte]);

  // AJOUTER UN FORMATEUR

  const ajouterFormateur = async (nouveauFormateur: {
    nom: string;
    prenom: string;
    email: string;
  }) => {
    try {
      const response = await fetch(`${API_URL}/formateurs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(nouveauFormateur),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(
          resultat.message ||
            "Erreur lors de l'enregistrement du formateur !"
        );
        return;
      }

      const formateurEnregistre: Formateur = resultat;

      setFormateurs((anciens) => [
        ...anciens,
        formateurEnregistre,
      ]);

      alert("Formateur enregistré avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // SUPPRIMER UN FORMATEUR

  const supprimerFormateur = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer ce formateur ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/formateurs/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(
          resultat.message ||
            "Impossible de supprimer ce formateur."
        );
        return;
      }

      setFormateurs((anciens) =>
        anciens.filter((formateur) => formateur.id !== id)
      );

      alert(
        resultat.message ||
          "Formateur supprimé avec succès !"
      );
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // MODIFIER UN FORMATEUR

  const modifierFormateur = async (formateur: Formateur) => {
    const nouveauNom = prompt("Nouveau nom :", formateur.nom);
    if (nouveauNom === null) return;

    const nouveauPrenom = prompt(
      "Nouveau prénom :",
      formateur.prenom
    );
    if (nouveauPrenom === null) return;

    const nouvelEmail = prompt(
      "Nouvel email :",
      formateur.email
    );
    if (nouvelEmail === null) return;

    try {
      const response = await fetch(
        `${API_URL}/formateurs/${formateur.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
          body: JSON.stringify({
            nom: nouveauNom,
            prenom: nouveauPrenom,
            email: nouvelEmail,
          }),
        }
      );

      if (!response.ok) {
        const erreur = await response.json();

        alert(
          erreur.message ||
            "Erreur lors de la modification du formateur !"
        );
        return;
      }

      const formateurModifie: Formateur =
        await response.json();

      setFormateurs((anciens) =>
        anciens.map((f) =>
          f.id === formateur.id ? formateurModifie : f
        )
      );

      alert("Formateur modifié avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // AJOUTER UNE SALLE

  const ajouterSalle = async (nouvelleSalle: {
    nom: string;
    capacite: number;
    equipement: string;
  }) => {
    try {
      const response = await fetch(`${API_URL}/salles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(nouvelleSalle),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(
          resultat.message ||
            "Erreur lors de l'enregistrement de la salle !"
        );
        return;
      }

      const salleEnregistree: Salle = resultat;

      setSalles((anciennes) => [
        ...anciennes,
        salleEnregistree,
      ]);

      alert("Salle enregistrée avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // MODIFIER UNE SALLE

  const modifierSalle = async (
    id: number,
    salle: {
      nom: string;
      capacite: number;
      equipement: string;
    }
  ) => {
    try {
      const response = await fetch(`${API_URL}/salles/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(salle),
      });

      if (!response.ok) {
        const erreur = await response.json();

        throw new Error(
          erreur.message ||
            "Erreur lors de la modification de la salle."
        );
      }

      const salleModifiee: Salle = await response.json();

      setSalles((anciennes) =>
        anciennes.map((s) =>
          s.id === id ? salleModifiee : s
        )
      );

      alert("Salle modifiée avec succès !");
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Impossible de modifier la salle."
      );
    }
  };

  // SUPPRIMER UNE SALLE

  const supprimerSalle = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer cette salle ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/salles/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(
          resultat.message ||
            "Impossible de supprimer cette salle."
        );
        return;
      }

      setSalles((anciennes) =>
        anciennes.filter((salle) => salle.id !== id)
      );

      alert(
        resultat.message || "Salle supprimée avec succès !"
      );
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // AJOUTER UN GROUPE

  const ajouterGroupe = async (nouveauGroupe: {
    nom: string;
    niveau: string;
    effectif: number;
  }) => {
    try {
      const response = await fetch(`${API_URL}/groupes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(nouveauGroupe),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(
          resultat.message ||
            "Erreur lors de l'enregistrement du groupe !"
        );
        return;
      }

      const groupeEnregistre: Groupe = resultat;

      setGroupes((anciens) => [
        ...anciens,
        groupeEnregistre,
      ]);

      alert("Groupe enregistré avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // MODIFIER UN GROUPE

  const modifierGroupe = async (
    id: number,
    groupe: {
      nom: string;
      niveau: string;
      effectif: number;
    }
  ) => {
    try {
      const response = await fetch(`${API_URL}/groupes/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(groupe),
      });

      if (!response.ok) {
        const erreur = await response.json();

        throw new Error(
          erreur.message ||
            "Erreur lors de la modification du groupe."
        );
      }

      const groupeModifie: Groupe = await response.json();

      setGroupes((anciens) =>
        anciens.map((g) =>
          g.id === id ? groupeModifie : g
        )
      );

      alert("Groupe modifié avec succès !");
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Impossible de modifier le groupe."
      );
    }
  };

  // SUPPRIMER UN GROUPE

  const supprimerGroupe = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer ce groupe ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/groupes/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(
          resultat.message ||
            "Impossible de supprimer ce groupe."
        );
        return;
      }

      setGroupes((anciens) =>
        anciens.filter((groupe) => groupe.id !== id)
      );

      alert(
        resultat.message || "Groupe supprimé avec succès !"
      );
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // AJOUTER UN COURS

  const ajouterCours = async (nouveauCours: {
    intitule: string;
    date_debut: string;
    date_fin: string;
    formateur_id: number;
    salle_id: number;
    groupe_id: number;
    statut: string;
  }) => {
    try {
      console.log("Dates envoyées :", {
        debut: nouveauCours.date_debut,
        fin: nouveauCours.date_fin,
      });

      const response = await fetch(`${API_URL}/cours`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(nouveauCours),
      });

      if (!response.ok) {
        const erreur = await response.json();

        console.log(
          "Erreur reçue du serveur :",
          erreur
        );

        alert(
          erreur.message ||
            "Erreur lors de l'ajout du cours !"
        );
        return;
      }

      const coursEnregistre: Cours =
        await response.json();

      setCours((anciens) => [
        ...anciens,
        coursEnregistre,
      ]);

      ajouterNotification(
        `Nouveau cours ajouté : ${coursEnregistre.intitule}`
      );

      alert("Cours ajouté avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // MODIFIER UN COURS

  const modifierCours = async (
    id: number,
    coursModifie: {
      intitule: string;
      date_debut: string;
      date_fin: string;
    }
  ) => {
    try {
      const response = await fetch(`${API_URL}/cours/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(coursModifie),
      });

      if (!response.ok) {
        const erreur = await response.json();

        throw new Error(
          erreur.message ||
            "Erreur lors de la modification du cours."
        );
      }

      const resultat: Cours = await response.json();

      setCours((anciens) =>
        anciens.map((c) =>
          c.id === id ? resultat : c
        )
      );

      alert("Cours modifié avec succès !");
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Impossible de modifier le cours."
      );
    }
  };

  // SUPPRIMER UN COURS

  const supprimerCours = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer ce cours ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/cours/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const erreur = await response.json();

        alert(
          erreur.message ||
            "Erreur lors de la suppression du cours."
        );
        return;
      }

      setCours((anciens) =>
        anciens.filter((c) => c.id !== id)
      );

      alert("Cours supprimé avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de supprimer le cours.");
    }
  };

  // DÉCONNEXION

  const deconnecter = () => {
    localStorage.removeItem("access_token");

    setEstConnecte(false);
    setUtilisateur(null);

    setFormateurs([]);
    setSalles([]);
    setGroupes([]);
    setCours([]);

    navigate("/login");
  };

  // AFFICHAGE AVEC REACT ROUTER

  return (
    <Routes>
      {/* PAGE D'ACCUEIL */}

      <Route
        path="/"
        element={
          <Navigate
            to={estConnecte ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      {/* PAGE DE CONNEXION */}

      <Route
        path="/login"
        element={
          estConnecte ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login
              onConnexionReussie={() => {
                setEstConnecte(true);
                navigate("/dashboard");
              }}
              onAllerInscription={() =>
                navigate("/register")
              }
            />
          )
        }
      />

      {/* PAGE D'INSCRIPTION */}

      <Route
        path="/register"
        element={
          estConnecte ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Register
              onAllerConnexion={() =>
                navigate("/login")
              }
            />
          )
        }
      />

      {/* VÉRIFICATION DE L'ADRESSE E-MAIL */}

      <Route
        path="/verify-email"
        element={<VerifyEmail />}
      />

      {/* RÉINITIALISATION DU MOT DE PASSE */}

      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      {/* PAGES PROTÉGÉES */}

      <Route
        element={
          estConnecte ? (
            <div className="app-layout">
              <Sidebar onDeconnexion={deconnecter} />

              <main className="main-content">
                <Header
                  notifications={notifications}
                  utilisateur={utilisateur}
                  onDeconnexion={deconnecter}
                  onMonProfil={() => navigate("/profil")}
                  onParametres={() =>
                    navigate("/parametres")
                  }
                />

                <Outlet />
              </main>
            </div>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        {/* TABLEAU DE BORD */}

        <Route
          path="/dashboard"
          element={
            <Dashboard
              nombreFormateurs={formateurs.length}
              nombreSalles={salles.length}
              nombreGroupes={groupes.length}
              nombreCours={cours.length}
            />
          }
        />

        {/* FORMATEURS */}

        <Route
          path="/formateurs"
          element={
            <>
              <FormateurForm
                onAjouter={ajouterFormateur}
              />

              {formateurs.map((formateur) => (
                <Message
                  key={formateur.id}
                  nom={formateur.nom}
                  prenom={formateur.prenom}
                  email={formateur.email}
                  onSupprimer={() =>
                    supprimerFormateur(formateur.id)
                  }
                  onModifier={() =>
                    modifierFormateur(formateur)
                  }
                />
              ))}
            </>
          }
        />

        {/* SALLES */}

        <Route
          path="/salles"
          element={
            <>
              <SalleForm onAjouter={ajouterSalle} />

              <SalleList
                salles={salles}
                onModifier={modifierSalle}
                onSupprimer={supprimerSalle}
              />
            </>
          }
        />

        {/* GROUPES */}

        <Route
          path="/groupes"
          element={
            <>
              <GroupeForm onAjouter={ajouterGroupe} />

              <GroupeList
                groupes={groupes}
                onModifier={modifierGroupe}
                onSupprimer={supprimerGroupe}
              />
            </>
          }
        />

        {/* COURS */}

        <Route
          path="/cours"
          element={
            <>
              <CoursForm
                formateurs={formateurs}
                salles={salles}
                groupes={groupes}
                onAjouter={ajouterCours}
              />

              <CoursListe
                cours={cours}
                formateurs={formateurs}
                salles={salles}
                groupes={groupes}
                onModifier={modifierCours}
                onSupprimer={supprimerCours}
              />
            </>
          }
        />

        {/* PLANNING */}

        <Route
          path="/planning"
          element={
            <Planning
              cours={cours}
              formateurs={formateurs}
              salles={salles}
              groupes={groupes}
            />
          }
        />

        {/* PROFIL */}

        <Route
          path="/profil"
          element={
            <div className="profil-page">
              <div className="profil-page-entete">
                <span>ESPACE PERSONNEL</span>

                <h1>Mon profil</h1>

                <p>
                  Consultez les informations de votre compte.
                </p>
              </div>

              <div className="profil-carte">
                <div className="profil-carte-haut">
                  <div className="profil-grand-avatar">
                    {utilisateur
                      ? `${utilisateur.prenom.charAt(0)}${utilisateur.nom.charAt(0)}`.toUpperCase()
                      : "U"}
                  </div>

                  <div className="profil-identite">
                    <h2>
                      {utilisateur
                        ? `${utilisateur.prenom} ${utilisateur.nom}`
                        : "Chargement..."}
                    </h2>

                    <span>Gestionnaire</span>
                  </div>
                </div>

                <div className="profil-separateur"></div>

                <h3>Informations personnelles</h3>

                <div className="profil-informations-grille">
                  <div className="profil-information">
                    <span>Nom</span>

                    <strong>
                      {utilisateur?.nom || "Non renseigné"}
                    </strong>
                  </div>

                  <div className="profil-information">
                    <span>Prénom</span>

                    <strong>
                      {utilisateur?.prenom || "Non renseigné"}
                    </strong>
                  </div>

                  <div className="profil-information profil-information-large">
                    <span>Adresse e-mail</span>

                    <strong>
                      {utilisateur?.email || "Non renseignée"}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          }
        />

        {/* PARAMÈTRES */}

        <Route
          path="/parametres"
          element={
            <Parametres
              utilisateur={utilisateur}
              onUtilisateurModifie={(infos: {
                nom: string;
                prenom: string;
                email: string;
              }) => {
                setUtilisateur((ancien) =>
                  ancien
                    ? { ...ancien, ...infos }
                    : ancien
                );
              }}
            />
          }
        />
      </Route>

      {/* ADRESSE INCONNUE */}

      <Route
        path="*"
        element={
          <Navigate
            to={estConnecte ? "/dashboard" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;