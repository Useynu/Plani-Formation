import { useState } from 'react';

type Salle = {
  id: number;
  nom: string;
  capacite: number;
  equipement: string;
};

type SalleListProps = {
  salles: Salle[];
  onSupprimer: (id: number) => void;
  onModifier: (id: number, salle: {
    nom: string;
    capacite: number;
    equipement: string;
  }) => void;
};

function SalleList({ salles, onSupprimer, onModifier }: SalleListProps) {
  const [salleEnCours, setSalleEnCours] = useState<number | null>(null);
  const [nom, setNom] = useState('');
  const [capacite, setCapacite] = useState('');
  const [equipement, setEquipement] = useState('');

  const commencerModification = (salle: Salle) => {
    setSalleEnCours(salle.id);
    setNom(salle.nom);
    setCapacite(String(salle.capacite));
    setEquipement(salle.equipement || '');
  };

  const enregistrerModification = (id: number) => {
    onModifier(id, {
      nom,
      capacite: Number(capacite),
      equipement,
    });

    setSalleEnCours(null);
  };

  return (
    <div>
      <h2>Liste des salles</h2>

      {salles.map((salle) => (
        <div key={salle.id}>
          {salleEnCours === salle.id ? (
            <>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
              />

              <input
                type="number"
                value={capacite}
                onChange={(e) => setCapacite(e.target.value)}
              />

              <input
                value={equipement}
                onChange={(e) => setEquipement(e.target.value)}
              />

              <button
                className="btn-enregistrer"
                onClick={() => enregistrerModification(salle.id)}
              >
                Enregistrer
              </button>

              <button
                className="btn-annuler"
                onClick={() => setSalleEnCours(null)}
              >
                Annuler
              </button>
            </>
          ) : (
            <>
              <h3>{salle.nom}</h3>

              <p>Capacité : {salle.capacite} personnes</p>

              <p>Équipements : {salle.equipement}</p>

              <button
                className="btn-modifier"
                onClick={() => commencerModification(salle)}
              >
                Modifier
              </button>

              <button
                className="btn-supprimer"
                onClick={() => onSupprimer(salle.id)}
              >
                Supprimer
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default SalleList;