import { useEffect, useState } from "react";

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
import "./App.css";
import Planning from "./Planning/Planning";
import Header from "./Header/Header";

const API_URL = "http://localhost:3000";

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
};

function App() {
  const [formateurs, setFormateurs] = useState<Formateur[]>([]);
  const [salles, setSalles] = useState<Salle[]>([]);
  const [groupes, setGroupes] = useState<Groupe[]>([]);
  const [cours, setCours] = useState<Cours[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Ajouter une notification
  const ajouterNotification = (message: string) => {
    const nouvelleNotification: Notification = {
      id: Date.now(),
      message: message,
      date: new Date().toLocaleString("fr-FR"),
    };

    setNotifications((anciennes) => [
      nouvelleNotification,
      ...anciennes,
    ]);
  };

  // Charger toutes les données
  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        const [
          formateursResponse,
          sallesResponse,
          groupesResponse,
          coursResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/formateurs`),
          fetch(`${API_URL}/salles`),
          fetch(`${API_URL}/groupes`),
          fetch(`${API_URL}/cours`),
        ]);

        if (
          !formateursResponse.ok ||
          !sallesResponse.ok ||
          !groupesResponse.ok ||
          !coursResponse.ok
        ) {
          throw new Error("Impossible de charger certaines données.");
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
        console.error("Erreur lors du chargement :", error);
      }
    };

    chargerDonnees();
  }, []);

  // Ajouter un formateur
  const ajouterFormateur = async (nouveauFormateur: {
    nom: string;
    prenom: string;
    email: string;
  }) => {
    try {
      const response = await fetch(`${API_URL}/formateurs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nouveauFormateur),
      });
     
      const resultat = await response.json();

      if (!response.ok) {
        alert(resultat.message || "Erreur lors de l'enregistrement du formateur !");
        return;
      }

      const formateurEnregistre: Formateur = resultat;

      setFormateurs((anciens) => [...anciens, formateurEnregistre]);

      alert("Formateur enregistré avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // Supprimer un formateur
  const supprimerFormateur = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer ce formateur ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/formateurs/${id}`, {
        method: "DELETE",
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

      alert(resultat.message || "Formateur supprimé avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // Modifier un formateur
  const modifierFormateur = async (formateur: Formateur) => {
    const nouveauNom = prompt("Nouveau nom :", formateur.nom);
    if (nouveauNom === null) return;

    const nouveauPrenom = prompt("Nouveau prénom :", formateur.prenom);
    if (nouveauPrenom === null) return;

    const nouvelEmail = prompt("Nouvel email :", formateur.email);
    if (nouvelEmail === null) return;

    try {
      const response = await fetch(`${API_URL}/formateurs/${formateur.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom: nouveauNom,
          prenom: nouveauPrenom,
          email: nouvelEmail,
        }),
      });

      if (!response.ok) {
        const erreur = await response.json();
        alert(erreur.message || "Erreur lors de la modification du formateur !");
        return;
      }

      const formateurModifie: Formateur = await response.json();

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

  // Ajouter une salle
  const ajouterSalle = async (nouvelleSalle: {
    nom: string;
    capacite: number;
    equipement: string;
  }) => {
    try {
      const response = await fetch(`${API_URL}/salles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nouvelleSalle),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(resultat.message || "Erreur lors de l'enregistrement de la salle !");
        return;
      }

      const salleEnregistree: Salle = resultat;

      setSalles((anciennes) => [...anciennes, salleEnregistree]);

      alert("Salle enregistrée avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // Modifier une salle
  const modifierSalle = async (
    id: number,
    salle: { nom: string; capacite: number; equipement: string }
  ) => {
    try {
      const response = await fetch(`${API_URL}/salles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(salle),
      });

      if (!response.ok) {
        const erreur = await response.json();
        throw new Error(
          erreur.message || "Erreur lors de la modification de la salle."
        );
      }

      const salleModifiee: Salle = await response.json();

      setSalles((anciennes) =>
        anciennes.map((s) => (s.id === id ? salleModifiee : s))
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

  // Supprimer une salle
  const supprimerSalle = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer cette salle ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/salles/${id}`, {
        method: "DELETE",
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

      alert(resultat.message || "Salle supprimée avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // Ajouter un groupe
  const ajouterGroupe = async (nouveauGroupe: {
    nom: string;
    niveau: string;
    effectif: number;
  }) => {
    try {
      const response = await fetch(`${API_URL}/groupes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nouveauGroupe),
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(resultat.message || "Erreur lors de l'enregistrement du groupe !");
        return;
      }

      const groupeEnregistre: Groupe = resultat;

      setGroupes((anciens) => [...anciens, groupeEnregistre]);

      alert("Groupe enregistré avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // Modifier un groupe
  const modifierGroupe = async (
    id: number,
    groupe: { nom: string; niveau: string; effectif: number }
  ) => {
    try {
      const response = await fetch(`${API_URL}/groupes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(groupe),
      });

      if (!response.ok) {
        const erreur = await response.json();
        throw new Error(
          erreur.message || "Erreur lors de la modification du groupe."
        );
      }

      const groupeModifie: Groupe = await response.json();

      setGroupes((anciens) =>
        anciens.map((g) => (g.id === id ? groupeModifie : g))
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

  // Supprimer un groupe
  const supprimerGroupe = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer ce groupe ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/groupes/${id}`, {
        method: "DELETE",
      });

      const resultat = await response.json();

      if (!response.ok) {
        alert(resultat.message || "Impossible de supprimer ce groupe.");
        return;
      }

      setGroupes((anciens) =>
        anciens.filter((groupe) => groupe.id !== id)
      );

      alert(resultat.message || "Groupe supprimé avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // Ajouter un cours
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
      const response = await fetch(`${API_URL}/cours`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nouveauCours),
      });

      if (!response.ok) {
        const erreur = await response.json();
        alert(erreur.message || "Erreur lors de l'ajout du cours !");
        return;
      }

      const coursEnregistre: Cours = await response.json();

      setCours((anciens) => [...anciens, coursEnregistre]);

      ajouterNotification(
        `Nouveau cours ajouté : ${coursEnregistre.intitule}`
      );

      alert("Cours ajouté avec succès !");
    } catch (error) {
      console.error(error);
      alert("Impossible de contacter le serveur.");
    }
  };

  // Modifier un cours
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coursModifie),
      });

      if (!response.ok) {
        const erreur = await response.json();
        throw new Error(
          erreur.message || "Erreur lors de la modification du cours."
        );
      }

      const resultat: Cours = await response.json();

      setCours((anciens) =>
        anciens.map((c) => (c.id === id ? resultat : c))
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

  // Supprimer un cours
  const supprimerCours = async (id: number) => {
    const confirmation = confirm(
      "Voulez-vous vraiment supprimer ce cours ?"
    );

    if (!confirmation) return;

    try {
      const response = await fetch(`${API_URL}/cours/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const erreur = await response.json();
        alert(erreur.message || "Erreur lors de la suppression du cours.");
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

  // AFFICHAGE
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header notifications={notifications} />

        <section id="accueil">
          <Dashboard
            nombreFormateurs={formateurs.length}
            nombreSalles={salles.length}
            nombreGroupes={groupes.length}
            nombreCours={cours.length}
          />
        </section>

        <section id="formateurs">
          <FormateurForm onAjouter={ajouterFormateur} />

          {formateurs.map((formateur) => (
            <Message
              key={formateur.id}
              nom={formateur.nom}
              prenom={formateur.prenom}
              email={formateur.email}
              onSupprimer={() => supprimerFormateur(formateur.id)}
              onModifier={() => modifierFormateur(formateur)}
            />
          ))}
        </section>

        <section id="salles">
          <SalleForm onAjouter={ajouterSalle} />

          <SalleList
            salles={salles}
            onModifier={modifierSalle}
            onSupprimer={supprimerSalle}
          />
        </section>

        <section id="groupes">
          <GroupeForm onAjouter={ajouterGroupe} />

          <GroupeList
            groupes={groupes}
            onModifier={modifierGroupe}
            onSupprimer={supprimerGroupe}
          />
        </section>

        <section id="cours">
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

          <section id="planning">
            <Planning
              cours={cours}
              formateurs={formateurs}
              salles={salles}
              groupes={groupes}
            />
          </section>
        </section>
      </main>
    </div>
  );
}

export default App;