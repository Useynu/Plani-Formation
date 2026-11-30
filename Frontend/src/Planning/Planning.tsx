import { useEffect, useState } from "react";
import "./Planning.css";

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

function Planning({
  formateurs,
  salles,
  groupes,
}: PlanningProps) {
  const [dateActuelle, setDateActuelle] = useState(new Date());

  // Stocker les cours de la semaine
  const [coursSemaine, setCoursSemaine] = useState<Cours[]>([]);

  // Stocker le cours sélectionné pour afficher ses détails
  const [coursSelectionne, setCoursSelectionne] =
    useState<Cours | null>(null);

  // Filtre par formateur
  const [formateurFiltre, setFormateurFiltre] = useState("");
  // Filtre par salle
 const [salleFiltre, setSalleFiltre] = useState("");
 // Filtre par groupe
const [groupeFiltre, setGroupeFiltre] = useState("");
  // Gérer le chargement
  const [chargement, setChargement] = useState(false);

  // Gérer l'ouverture du formulaire
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);

  // États des champs du formulaire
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

  // Préparation des dates pour l'API
  const debutAPI = debutSemaine.toISOString().split("T")[0];

  const finAPI = new Date(finSemaine);
  finAPI.setDate(finAPI.getDate() + 1);

  const finAPIString = finAPI.toISOString().split("T")[0];

  // Récupérer les cours de la semaine depuis l'API
  useEffect(() => {
    const chargerCoursSemaine = async () => {
      setChargement(true);

      try {
        const response = await fetch(
          `http://localhost:3000/cours/planning?debut=${debutAPI}&fin=${finAPIString}`
        );

        if (!response.ok) {
          throw new Error("Erreur lors du chargement du planning.");
        }

        const donnees: Cours[] = await response.json();
        setCoursSemaine(donnees);
      } catch (error) {
        console.error("Erreur :", error);
        setCoursSemaine([]);
      } finally {
        setChargement(false);
      }
    };

    chargerCoursSemaine();
  }, [debutAPI, finAPIString]);

  // Filtrer les cours selon le formateur sélectionné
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
  
  // Création des 7 jours de la semaine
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

  // Revenir à aujourd'hui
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

  // Enregistrer un nouveau cours
  const enregistrerCours = async () => {
    // Vérifier les champs obligatoires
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

    // Convertir les dates en objets Date
    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);

    // Vérifier la validité des dates
    if (
      isNaN(debut.getTime()) ||
      isNaN(fin.getTime()) ||
      fin.getTime() <= debut.getTime()
    ) {
      alert("La date de fin doit être postérieure à la date de début.");
      return;
    }

    // Convertir les dates au format ISO pour NestJS
    const debutISO = debut.toISOString();
    const finISO = fin.toISOString();

    try {
      const reponse = await fetch("http://localhost:3000/cours", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          intitule: intitule.trim(),
          date_debut: debutISO,
          date_fin: finISO,
          formateur_id: Number(formateurId),
          salle_id: Number(salleId),
          groupe_id: Number(groupeId),
          statut: "PLANIFIE",
        }),
      });

      const resultat = await reponse.json();

      if (!reponse.ok) {
        throw new Error(
          Array.isArray(resultat.message)
            ? resultat.message.join(", ")
            : resultat.message || "Erreur lors de l'enregistrement."
        );
      }

      // Ajouter le cours au planning
      setCoursSemaine((anciens) => [...anciens, resultat]);

      alert("Cours enregistré avec succès !");

      // Vider les champs
      setIntitule("");
      setFormateurId("");
      setSalleId("");
      setGroupeId("");
      setDateDebut("");
      setDateFin("");

      // Fermer le formulaire
      setFormulaireOuvert(false);
    } catch (erreur) {
      alert(
        erreur instanceof Error
          ? erreur.message
          : "Une erreur est survenue."
      );
    }
  };

  return (
    <div className="planning-container">
      <h2>📅 Planning des formations</h2>

      <p>Consultez les cours programmés.</p>

      {/* Bouton pour ouvrir le formulaire */}
      <button
        type="button"
        className="btn-ajouter-cours"
        onClick={() => setFormulaireOuvert(true)}
      >
        + Ajouter un cours
      </button>

      {/* Filtre par formateur */}
      <div className="filtre-formateur">
        <label htmlFor="formateur-filtre">
          Filtrer par formateur :
        </label>

        <select
          id="formateur-filtre"
          value={formateurFiltre}
          onChange={(e) => setFormateurFiltre(e.target.value)}
        >
          <option value="">Tous les formateurs</option>

          {formateurs.map((f) => (
            <option key={f.id} value={f.id}>
              {f.prenom} {f.nom}
            </option>
          ))}
        </select>
      </div>
      
     {/* Filtre par salle */}
<div className="filtre-formateur">
  <label htmlFor="salle-filtre">
    Filtrer par salle :
  </label>

  <select
    id="salle-filtre"
    value={salleFiltre}
    onChange={(e) => setSalleFiltre(e.target.value)}
  >
    <option value="">Toutes les salles</option>

    {salles.map((s) => (
      <option key={s.id} value={s.id}>
        {s.nom}
      </option>
    ))}
  </select>
</div>

{/* Filtre par groupe */}
<div className="filtre-formateur">
  <label htmlFor="groupe-filtre">
    Filtrer par groupe :
  </label>

  <select
    id="groupe-filtre"
    value={groupeFiltre}
    onChange={(e) => setGroupeFiltre(e.target.value)}
  >
    <option value="">Tous les groupes</option>

    {groupes.map((g) => (
      <option key={g.id} value={g.id}>
        {g.nom}
      </option>
    ))}
  </select>
</div>


      {/* Formulaire d'ajout d'un cours */}
      {formulaireOuvert && (
        <div className="formulaire-cours">
          <h3>Ajouter un cours</h3>

          <label htmlFor="intitule">Intitulé du cours</label>
          <input
            id="intitule"
            type="text"
            placeholder="Ex : Développement Web"
            value={intitule}
            onChange={(e) => setIntitule(e.target.value)}
          />

          <label htmlFor="formateur-cours">Formateur</label>
          <select
            id="formateur-cours"
            value={formateurId}
            onChange={(e) => setFormateurId(e.target.value)}
          >
            <option value="">Choisir un formateur</option>

            {formateurs.map((f) => (
              <option key={f.id} value={f.id}>
                {f.prenom} {f.nom}
              </option>
            ))}
          </select>

          <label htmlFor="salle">Salle</label>
          <select
            id="salle"
            value={salleId}
            onChange={(e) => setSalleId(e.target.value)}
          >
            <option value="">Choisir une salle</option>

            {salles.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom}
              </option>
            ))}
          </select>

          <label htmlFor="groupe">Groupe</label>
          <select
            id="groupe"
            value={groupeId}
            onChange={(e) => setGroupeId(e.target.value)}
          >
            <option value="">Choisir un groupe</option>

            {groupes.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nom}
              </option>
            ))}
          </select>

          <label htmlFor="date-debut">Date et heure de début</label>
          <input
            id="date-debut"
            type="datetime-local"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
          />

          <label htmlFor="date-fin">Date et heure de fin</label>
          <input
            id="date-fin"
            type="datetime-local"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
          />

          <button
            type="button"
            onClick={enregistrerCours}
          >
            Enregistrer
          </button>

          <button
            type="button"
            onClick={() => setFormulaireOuvert(false)}
          >
            Annuler
          </button>
        </div>
      )}

      {/* Navigation entre les semaines */}
      <div className="navigation-semaine">
        <button onClick={semainePrecedente}>
          ← Semaine précédente
        </button>

        <button onClick={revenirAujourdhui}>
          Aujourd'hui
        </button>

        <h3>
          Du {debutSemaine.toLocaleDateString("fr-FR")}
          {" au "}
          {finSemaine.toLocaleDateString("fr-FR")}
        </h3>

        <button onClick={semaineSuivante}>
          Semaine suivante →
        </button>
      </div>

      {/* Affichage du chargement */}
      {chargement && (
        <p>Chargement des cours...</p>
      )}

      {/* Calendrier hebdomadaire */}
      <div className="calendrier-semaine">
        {joursSemaine.map((jour) => {
          // Récupérer les cours du jour selon le filtre
          const coursDuJour = coursFiltres
            .filter((c) => memeJour(new Date(c.date_debut), jour))
            .sort(
              (a, b) =>
                new Date(a.date_debut).getTime() -
                new Date(b.date_debut).getTime()
            );

          return (
            <div
              className={`jour-calendrier ${
                memeJour(jour, new Date()) ? "jour-aujourdhui" : ""
              }`}
              key={jour.toISOString()}
            >
              <h3>
                {jour.toLocaleDateString("fr-FR", {
                  weekday: "long",
                })}
              </h3>

              <p>
                {jour.toLocaleDateString("fr-FR", {
                  day: "2-digit",
                  month: "2-digit",
                })}
              </p>

              {/* Cours programmés dans cette journée */}
              {coursDuJour.length === 0 ? (
                <p className="aucun-cours">
                  Aucun cours
                </p>
              ) : (
                coursDuJour.map((c) => {
                  const formateur = formateurs.find(
                    (f) => f.id === c.formateur_id
                  );

                  const salle = salles.find(
                    (s) => s.id === c.salle_id
                  );

                  const groupe = groupes.find(
                    (g) => g.id === c.groupe_id
                  );

                  return (
                    <div
                      className={`cours-calendrier ${
                        c.statut === "ANNULE"
                          ? "cours-annule"
                          : c.statut === "PLANIFIE"
                          ? "cours-planifie"
                          : "cours-attente"
                      }`}
                      key={c.id}
                      onClick={() => setCoursSelectionne(c)}
                      style={{ cursor: "pointer" }}
                    >
                      <strong>{c.intitule}</strong>

                      <p>
                        🕒{" "}
                        {new Date(c.date_debut).toLocaleTimeString(
                          "fr-FR",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}

                        {" - "}

                        {new Date(c.date_fin).toLocaleTimeString(
                          "fr-FR",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </p>

                      <p>
                        👨‍🏫{" "}
                        {formateur
                          ? `${formateur.prenom} ${formateur.nom}`
                          : "Non renseigné"}
                      </p>

                      <p>
                        🏫 {salle?.nom || "Non renseignée"}
                      </p>

                      <p>
                        👥 {groupe?.nom || "Non renseigné"}
                      </p>

                      <span className="planning-statut">
                        {c.statut}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>

      {/* Fenêtre des détails du cours sélectionné */}
      {coursSelectionne && (
        <div className="details-cours">
          <h3>Détails du cours</h3>

          <p>
            <strong>Intitulé :</strong>{" "}
            {coursSelectionne.intitule}
          </p>

          <p>
            <strong>Formateur :</strong>{" "}
            {formateurs.find(
              (f) => f.id === coursSelectionne.formateur_id
            )
              ? `${formateurs.find((f) => f.id === coursSelectionne.formateur_id)?.prenom} ${formateurs.find((f) => f.id === coursSelectionne.formateur_id)?.nom}`
              : "Non renseigné"}
          </p>

          <p>
            <strong>Salle :</strong>{" "}
            {salles.find(
              (s) => s.id === coursSelectionne.salle_id
            )?.nom || "Non renseignée"}
          </p>

          <p>
            <strong>Groupe :</strong>{" "}
            {groupes.find(
              (g) => g.id === coursSelectionne.groupe_id
            )?.nom || "Non renseigné"}
          </p>

          <p>
            <strong>Date :</strong>{" "}
            {new Date(
              coursSelectionne.date_debut
            ).toLocaleDateString("fr-FR")}
          </p>

          <p>
            <strong>Heure de début :</strong>{" "}
            {new Date(
              coursSelectionne.date_debut
            ).toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>

          <p>
            <strong>Heure de fin :</strong>{" "}
            {new Date(
              coursSelectionne.date_fin
            ).toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>

          <p>
            <strong>Statut :</strong>{" "}
            {coursSelectionne.statut}
          </p>

          <button
            type="button"
            onClick={() => setCoursSelectionne(null)}
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  );
}

export default Planning;