import { useState } from "react";

interface Formateur {
  id: number;
  nom: string;
  prenom: string;
}

interface Salle {
  id: number;
  nom: string;
}

interface Groupe {
  id: number;
  nom: string;
}

interface Cours {
  id: number;
  intitule: string;
  date_debut: string;
  date_fin: string;
  formateur_id: number;
  salle_id: number;
  groupe_id: number;
  statut: string;
}

interface CoursListeProps {
  cours: Cours[];
  formateurs: Formateur[];
  salles: Salle[];
  groupes: Groupe[];
  onSupprimer: (id: number) => void;
  onModifier: (
    id: number,
    cours: {
      intitule: string;
      date_debut: string;
      date_fin: string;
    }
  ) => void;
}

function formaterDate(date: string): string {
  return new Date(date).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CoursListe({
  cours,
  formateurs,
  salles,
  groupes,
  onSupprimer,
  onModifier,
}: CoursListeProps) {
  const [recherche, setRecherche] = useState("");
  const [filtreFormateur, setFiltreFormateur] = useState("");
  const [filtreSalle, setFiltreSalle] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");

  const coursFiltres = cours
    .filter((c) =>
      c.intitule.toLowerCase().includes(recherche.toLowerCase())
    )
    .filter(
      (c) =>
        filtreFormateur === "" ||
        c.formateur_id === Number(filtreFormateur)
    )
    .filter(
      (c) =>
        filtreSalle === "" ||
        c.salle_id === Number(filtreSalle)
    )
    .filter(
      (c) =>
        filtreStatut === "" || c.statut === filtreStatut
    );

  return (
    <div className="cours-container">

      <div className="cours-header">
        <div>
          <div className="cours-filtres">

            <input
              type="text"
              placeholder="Rechercher un cours..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />

            <select
              value={filtreFormateur}
              onChange={(e) => setFiltreFormateur(e.target.value)}
            >
              <option value="">Tous les formateurs</option>

              {formateurs.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nom} {f.prenom}
                </option>
              ))}
            </select>

            <select
              value={filtreSalle}
              onChange={(e) => setFiltreSalle(e.target.value)}
            >
              <option value="">Toutes les salles</option>

              {salles.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nom}
                </option>
              ))}
            </select>

            <select
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
            >
              <option value="">Tous les statuts</option>
              <option value="PLANIFIE">Planifié</option>
              <option value="ANNULE">Annulé</option>
            </select>

            <button
              type="button"
              className="btn-annuler"
              onClick={() => {
                setRecherche("");
                setFiltreFormateur("");
                setFiltreSalle("");
                setFiltreStatut("");
              }}
            >
              Réinitialiser les filtres
            </button>

          </div>

          <h2>Gestion des cours</h2>
          <p>Consultez et gérez les cours de formation.</p>
        </div>

        <span className="cours-total">
          {coursFiltres.length} cours affiché(s)
        </span>
      </div>

      {cours.length === 0 ? (
        <div className="cours-vide">
          <h3>Aucun cours disponible</h3>
          <p>Les cours ajoutés apparaîtront ici.</p>
        </div>
      ) : (
        <div className="cours-grid">

          {coursFiltres.length === 0 ? (
            <div className="cours-vide">
              <h3>Aucun résultat trouvé</h3>
              <p>
                Essayez de modifier votre recherche ou vos filtres.
              </p>
            </div>
          ) : (
            coursFiltres.map((c) => {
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
                <div className="cours-card" key={c.id}>

                  <div className="cours-card-header">
                    <div>
                      <span className="cours-reference">
                        COURS #{c.id}
                      </span>

                      <h3>{c.intitule}</h3>
                    </div>

                    <span
                      className={
                        c.statut === "PLANIFIE"
                          ? "statut-planifie"
                          : "statut-annule"
                      }
                    >
                      {c.statut}
                    </span>
                  </div>

                  <div className="cours-dates">
                    <div>
                      <span>DATE DE DÉBUT</span>
                      <strong>
                        {formaterDate(c.date_debut)}
                      </strong>
                    </div>

                    <div>
                      <span>DATE DE FIN</span>
                      <strong>
                        {formaterDate(c.date_fin)}
                      </strong>
                    </div>
                  </div>

                  <div className="cours-informations">

                    <div className="cours-info">
                      <span className="cours-icone">👨‍🏫</span>
                      <div>
                        <small>FORMATEUR</small>
                        <strong>
                          {formateur
                            ? `${formateur.nom} ${formateur.prenom}`
                            : "Inconnu"}
                        </strong>
                      </div>
                    </div>

                    <div className="cours-info">
                      <span className="cours-icone">🏫</span>
                      <div>
                        <small>SALLE</small>
                        <strong>
                          {salle ? salle.nom : "Inconnue"}
                        </strong>
                      </div>
                    </div>

                    <div className="cours-info">
                      <span className="cours-icone">👥</span>
                      <div>
                        <small>GROUPE</small>
                        <strong>
                          {groupe ? groupe.nom : "Inconnu"}
                        </strong>
                      </div>
                    </div>

                  </div>

                  <div className="cours-actions">

                    <button
                      className="btn-modifier"
                      onClick={() => {
                        const nouvelIntitule = prompt(
                          "Nouvel intitulé :",
                          c.intitule
                        );

                        if (nouvelIntitule === null) return;

                        const nouvelleDateDebut = prompt(
                          "Nouvelle date de début :",
                          c.date_debut
                        );

                        if (nouvelleDateDebut === null) return;

                        const nouvelleDateFin = prompt(
                          "Nouvelle date de fin :",
                          c.date_fin
                        );

                        if (nouvelleDateFin === null) return;

                        onModifier(c.id, {
                          intitule: nouvelIntitule,
                          date_debut: nouvelleDateDebut,
                          date_fin: nouvelleDateFin,
                        });
                      }}
                    >
                      Modifier
                    </button>

                    <button
                      className="btn-supprimer"
                      onClick={() => onSupprimer(c.id)}
                    >
                      Supprimer
                    </button>

                  </div>

                </div>
              );
            })
          )}

        </div>
      )}

    </div>
  );
}

export default CoursListe;