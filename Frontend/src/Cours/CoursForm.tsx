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

interface CoursFormProps {
  formateurs: Formateur[];
  salles: Salle[];
  groupes: Groupe[];
  onAjouter: (cours: {
    intitule: string;
    date_debut: string;
    date_fin: string;
    formateur_id: number;
    salle_id: number;
    groupe_id: number;
    statut: string;
  }) => void;
}

function CoursForm({
  formateurs,
  salles,
  groupes,
  onAjouter,
}: CoursFormProps) {
  const [intitule, setIntitule] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [formateurId, setFormateurId] = useState("");
  const [salleId, setSalleId] = useState("");
  const [groupeId, setGroupeId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !intitule ||
      !dateDebut ||
      !dateFin ||
      !formateurId ||
      !salleId ||
      !groupeId
    ) {
      alert("Veuillez remplir tous les champs !");
      return;
    }

    if (new Date(dateFin) <= new Date(dateDebut)) {
      alert("La date de fin doit être après la date de début !");
      return;
    }

    onAjouter({
      intitule,
      date_debut: dateDebut,
      date_fin: dateFin,
      formateur_id: Number(formateurId),
      salle_id: Number(salleId),
      groupe_id: Number(groupeId),
      statut: "PLANIFIE",
    });

    setIntitule("");
    setDateDebut("");
    setDateFin("");
    setFormateurId("");
    setSalleId("");
    setGroupeId("");
  };

  return (
    <div>
      <h2>Ajouter un cours</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Intitulé du cours"
          value={intitule}
          onChange={(e) => setIntitule(e.target.value)}
        />

        <label>Date de début :</label>
        <input
          type="datetime-local"
          value={dateDebut}
          onChange={(e) => setDateDebut(e.target.value)}
        />

        <label>Date de fin :</label>
        <input
          type="datetime-local"
          value={dateFin}
          onChange={(e) => setDateFin(e.target.value)}
        />

        <label>Formateur :</label>
        <select
          value={formateurId}
          onChange={(e) => setFormateurId(e.target.value)}
        >
          <option value="">Choisir un formateur</option>
          {formateurs.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nom} {f.prenom}
            </option>
          ))}
        </select>

        <label>Salle :</label>
        <select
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

        <label>Groupe :</label>
        <select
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

        <button type="submit">Enregistrer le cours</button>
      </form>
    </div>
  );
}

export default CoursForm;