import { useEffect, useState } from "react";
import "./Planning.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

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

type PlanningProps = {
  cours: Cours[];
  formateurs: {
    id: number;
    nom: string;
    prenom: string;
  }[];
  salles: {
    id: number;
    nom: string;
  }[];
  groupes: {
    id: number;
    nom: string;
  }[];
};

function Planning({ formateurs, salles, groupes }: PlanningProps) {
  const [dateActuelle, setDateActuelle] = useState(new Date());
  const [coursSemaine, setCoursSemaine] = useState<Cours[]>([]);
  const [coursSelectionne, setCoursSelectionne] = useState<Cours | null>(null);

  const [formateurFiltre, setFormateurFiltre] = useState("");
  const [salleFiltre, setSalleFiltre] = useState("");
  const [groupeFiltre, setGroupeFiltre] = useState("");

  const [chargement, setChargement] = useState(false);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);

  const [intitule, setIntitule] = useState("");
  const [formateurId, setFormateurId] = useState("");
  const [salleId, setSalleId] = useState("");
  const [groupeId, setGroupeId] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  // Calcul du lundi de la semaine
  const debutSemaine = new Date(dateActuelle);
  debutSemaine.setHours(0, 0, 0, 0);

  debutSemaine.setDate(
    dateActuelle.getDate() - ((dateActuelle.getDay() + 6) % 7)
  );

  // Calcul du dimanche
  const finSemaine = new Date(debutSemaine);
  finSemaine.setDate(debutSemaine.getDate() + 6);

  // Dates pour l'API
  const debutAPI = debutSemaine.toISOString().split("T")[0];

  const finAPI = new Date(finSemaine);
  finAPI.setDate(finAPI.getDate() + 1);

  const finAPIString = finAPI.toISOString().split("T")[0];

  // Récupérer les cours de la semaine
  useEffect(() => {
    const chargerCoursSemaine = async () => {
      setChargement(true);

      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          throw new Error(
            "Vous devez vous connecter pour consulter le planning."
          );
        }

        const response = await fetch(
          `${API_URL}/cours/planning?debut=${debutAPI}&fin=${finAPIString}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          const erreur = await response.json();

          throw new Error(
            erreur.message || "Erreur lors du chargement du planning."
          );
        }

        const donnees: Cours[] = await response.json();
        setCoursSemaine(donnees);
      } catch (error) {
        console.error("Erreur planning :", error);
        setCoursSemaine([]);
      } finally {
        setChargement(false);
      }
    };

    chargerCoursSemaine();
  }, [debutAPI, finAPIString]);

  // Filtrer les cours
  const coursFiltres = coursSemaine.filter((c) => {
    const correspondFormateur =
      formateurFiltre === "" ||
      c.formateur_id === Number(formateurFiltre);

    const correspondSalle =
      salleFiltre === "" ||
      c.salle_id === Number(salleFiltre);

    const correspondGroupe =
      groupeFiltre === "" ||
      c.groupe_id === Number(groupeFiltre);

    return correspondFormateur && correspondSalle && correspondGroupe;
  });

  // Création des 7 jours
  const joursSemaine = Array.from({ length: 7 }, (_, index) => {
    const jour = new Date(debutSemaine);
    jour.setDate(debutSemaine.getDate() + index);
    return jour;
  });

  // Semaine précédente
  const semainePrecedente = () => {
    const nouvelleDate = new Date(dateActuelle);
    nouvelleDate.setDate(dateActuelle.getDate() - 7);
    setDateActuelle(nouvelleDate);
  };

  // Semaine suivante
  const semaineSuivante = () => {
    const nouvelleDate = new Date(dateActuelle);
    nouvelleDate.setDate(dateActuelle.getDate() + 7);
    setDateActuelle(nouvelleDate);
  };

  // Aujourd'hui
  const revenirAujourdhui = () => {
    setDateActuelle(new Date());
  };

  // Vérifier si deux dates correspondent au même jour
  const memeJour = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  // Formater une heure
  const formaterHeure = (date: string) => {
    return new Date(date).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Trouver le nom du formateur
  const obtenirFormateur = (id: number) => {
    const formateur = formateurs.find((f) => f.id === id);

    return formateur
      ? `${formateur.prenom} ${formateur.nom}`
      : "Formateur inconnu";
  };

  // Trouver le nom de la salle
  const obtenirSalle = (id: number) => {
    return salles.find((s) => s.id === id)?.nom || "Salle inconnue";
  };

  // Trouver le nom du groupe
  const obtenirGroupe = (id: number) => {
    return groupes.find((g) => g.id === id)?.nom || "Groupe inconnu";
  };

  // Enregistrer un nouveau cours
  const enregistrerCours = async () => {
    if (
      !intitule.trim() ||
      !formateurId ||
      !salleId ||
      !groupeId ||
      !dateDebut ||
      !dateFin
    ) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);

    if (
      isNaN(debut.getTime()) ||
      isNaN(fin.getTime()) ||
      fin.getTime() <= debut.getTime()
    ) {
      alert("La date de fin doit être postérieure à la date de début.");
      return;
    }

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Vous devez vous connecter.");
      }

      const reponse = await fetch(`${API_URL}/cours`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          intitule: intitule.trim(),
          date_debut: debut.toISOString(),
          date_fin: fin.toISOString(),
          formateur_id: Number(formateurId),
          salle_id: Number(salleId),
          groupe_id: Number(groupeId),
          statut: "PLANIFIE",
        }),
      });

      const resultat = await reponse.json();

      if (!reponse.ok) {
        const messageErreur = Array.isArray(resultat.message)
          ? resultat.message.join(", ")
          : resultat.message || "Erreur lors de l'enregistrement du cours.";

        throw new Error(messageErreur);
      }

      alert("Cours enregistré avec succès !");

      // Réinitialiser le formulaire
      setIntitule("");
      setFormateurId("");
      setSalleId("");
      setGroupeId("");
      setDateDebut("");
      setDateFin("");
      setFormulaireOuvert(false);

      // Recharger le planning
      const nouvelleReponse = await fetch(
        `${API_URL}/cours/planning?debut=${debutAPI}&fin=${finAPIString}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (nouvelleReponse.ok) {
        const nouveauxCours: Cours[] = await nouvelleReponse.json();
        setCoursSemaine(nouveauxCours);
      }
    } catch (error) {
      console.error("Erreur enregistrement :", error);

      alert(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de l'enregistrement."
      );
    }
  };

  // Afficher les cours d'un jour
  const obtenirCoursDuJour = (jour: Date) => {
    return coursFiltres.filter((cours) => {
      return memeJour(new Date(cours.date_debut), jour);
    });
  };

  return (
    <div className="planning-container">
      <div className="planning-header">
        <div>
          <h2>Planning hebdomadaire</h2>
          <p>Consultez et gérez les cours de la semaine.</p>
        </div>

        <button
          className="btn-ajouter-cours"
          onClick={() => setFormulaireOuvert(!formulaireOuvert)}
        >
          {formulaireOuvert ? "Fermer le formulaire" : "+ Ajouter un cours"}
        </button>
      </div>

      {/* Navigation du planning */}
      <div className="planning-navigation">
        <button className="btn-modifier" onClick={semainePrecedente}>
          ← Semaine précédente
        </button>

        <button className="btn-annuler" onClick={revenirAujourdhui}>
          Aujourd'hui
        </button>

        <button className="btn-modifier" onClick={semaineSuivante}>
          Semaine suivante →
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {formulaireOuvert && (
        <div className="planning-formulaire">
          <h3>Ajouter un nouveau cours</h3>

          <div className="form-group">
            <label>Intitulé du cours</label>
            <input
              type="text"
              value={intitule}
              onChange={(e) => setIntitule(e.target.value)}
              placeholder="Exemple : Développement Web"
            />
          </div>

          <div className="form-group">
            <label>Formateur</label>
            <select
              value={formateurId}
              onChange={(e) => setFormateurId(e.target.value)}
            >
              <option value="">Choisir un formateur</option>

              {formateurs.map((formateur) => (
                <option key={formateur.id} value={formateur.id}>
                  {formateur.prenom} {formateur.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Salle</label>
            <select
              value={salleId}
              onChange={(e) => setSalleId(e.target.value)}
            >
              <option value="">Choisir une salle</option>

              {salles.map((salle) => (
                <option key={salle.id} value={salle.id}>
                  {salle.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Groupe</label>
            <select
              value={groupeId}
              onChange={(e) => setGroupeId(e.target.value)}
            >
              <option value="">Choisir un groupe</option>

              {groupes.map((groupe) => (
                <option key={groupe.id} value={groupe.id}>
                  {groupe.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Date et heure de début</label>
            <input
              type="datetime-local"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Date et heure de fin</label>
            <input
              type="datetime-local"
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
            />
          </div>

          <div className="planning-formulaire-actions">
            <button
              className="btn-enregistrer"
              onClick={enregistrerCours}
            >
              Enregistrer
            </button>

            <button
              className="btn-annuler"
              onClick={() => setFormulaireOuvert(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Filtres */}
      <div className="planning-filtres">
        <h3>Filtrer le planning</h3>

        <div className="filtres-group">
          <select
            value={formateurFiltre}
            onChange={(e) => setFormateurFiltre(e.target.value)}
          >
            <option value="">Tous les formateurs</option>

            {formateurs.map((formateur) => (
              <option key={formateur.id} value={formateur.id}>
                {formateur.prenom} {formateur.nom}
              </option>
            ))}
          </select>

          <select
            value={salleFiltre}
            onChange={(e) => setSalleFiltre(e.target.value)}
          >
            <option value="">Toutes les salles</option>

            {salles.map((salle) => (
              <option key={salle.id} value={salle.id}>
                {salle.nom}
              </option>
            ))}
          </select>

          <select
            value={groupeFiltre}
            onChange={(e) => setGroupeFiltre(e.target.value)}
          >
            <option value="">Tous les groupes</option>

            {groupes.map((groupe) => (
              <option key={groupe.id} value={groupe.id}>
                {groupe.nom}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Affichage du planning */}
      {chargement ? (
        <p className="planning-chargement">Chargement du planning...</p>
      ) : (
        <div className="planning-semaine">
          {joursSemaine.map((jour, index) => {
            const coursDuJour = obtenirCoursDuJour(jour);

            return (
              <div className="planning-jour" key={index}>
                <div className="planning-jour-header">
                  <h3>
                    {jour.toLocaleDateString("fr-FR", {
                      weekday: "long",
                    })}
                  </h3>

                  <span>
                    {jour.toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </span>
                </div>

                <div className="planning-jour-contenu">
                  {coursDuJour.length === 0 ? (
                    <p className="aucun-cours">Aucun cours prévu</p>
                  ) : (
                    coursDuJour.map((cours) => (
                      <div
                        className="planning-cours"
                        key={cours.id}
                        onClick={() => setCoursSelectionne(cours)}
                      >
                        <strong>{cours.intitule}</strong>

                        <p>
                          {formaterHeure(cours.date_debut)} -{" "}
                          {formaterHeure(cours.date_fin)}
                        </p>

                        <p>
                          Formateur : {obtenirFormateur(cours.formateur_id)}
                        </p>

                        <p>Salle : {obtenirSalle(cours.salle_id)}</p>

                        <p>Groupe : {obtenirGroupe(cours.groupe_id)}</p>

                        <span className="cours-statut">
                          {cours.statut}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Détails du cours sélectionné */}
      {coursSelectionne && (
        <div className="planning-modal">
          <div className="planning-modal-contenu">
            <h3>Détails du cours</h3>

            <p>
              <strong>Intitulé :</strong> {coursSelectionne.intitule}
            </p>

            <p>
              <strong>Début :</strong>{" "}
              {new Date(coursSelectionne.date_debut).toLocaleString("fr-FR")}
            </p>

            <p>
              <strong>Fin :</strong>{" "}
              {new Date(coursSelectionne.date_fin).toLocaleString("fr-FR")}
            </p>

            <p>
              <strong>Formateur :</strong>{" "}
              {obtenirFormateur(coursSelectionne.formateur_id)}
            </p>

            <p>
              <strong>Salle :</strong>{" "}
              {obtenirSalle(coursSelectionne.salle_id)}
            </p>

            <p>
              <strong>Groupe :</strong>{" "}
              {obtenirGroupe(coursSelectionne.groupe_id)}
            </p>

            <p>
              <strong>Statut :</strong> {coursSelectionne.statut}
            </p>

            <button
              className="btn-annuler"
              onClick={() => setCoursSelectionne(null)}
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Planning;