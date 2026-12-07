import { useState } from 'react';

interface Groupe {
  id: number;
  nom: string;
  niveau: string;
  effectif: number;
}

interface GroupeListeProps {
  groupes: Groupe[];
  onSupprimer: (id: number) => void;
  onModifier: (
    id: number,
    groupe: {
      nom: string;
      niveau: string;
      effectif: number;
    }
  ) => void;
}

function GroupeListe({ groupes, onSupprimer, onModifier }: GroupeListeProps) {
  const [groupeEnCours, setGroupeEnCours] = useState<number | null>(null);

  const [nom, setNom] = useState('');
  const [niveau, setNiveau] = useState('');
  const [effectif, setEffectif] = useState('');

  // Préparer les informations du groupe à modifier
  const commencerModification = (groupe: Groupe) => {
    setGroupeEnCours(groupe.id);
    setNom(groupe.nom);
    setNiveau(groupe.niveau);
    setEffectif(String(groupe.effectif));
  };

  // Enregistrer les nouvelles informations
  const enregistrerModification = (id: number) => {
    onModifier(id, {
      nom,
      niveau,
      effectif: Number(effectif),
    });

    setGroupeEnCours(null);
  };

  return (
    <div>
      <h2>Liste des groupes</h2>

      {groupes.map((groupe) => (
        <div key={groupe.id}>

          {groupeEnCours === groupe.id ? (
            <>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Nom du groupe"
              />

              <input
                value={niveau}
                onChange={(e) => setNiveau(e.target.value)}
                placeholder="Niveau"
              />

              <input
                type="number"
                min="1"
                value={effectif}
                onChange={(e) => setEffectif(e.target.value)}
                placeholder="Effectif"
              />

              <button
                className="btn-enregistrer"
                onClick={() => enregistrerModification(groupe.id)}
              >
                Enregistrer
              </button>

              <button
                className="btn-annuler"
                onClick={() => setGroupeEnCours(null)}
              >
                Annuler
              </button>
            </>
          ) : (
            <>
              <h3>{groupe.nom}</h3>
              <p>Niveau : {groupe.niveau}</p>
              <p>Effectif : {groupe.effectif}</p>

              <button
                className="btn-modifier"
                onClick={() => commencerModification(groupe)}
              >
                Modifier
              </button>

              <button
                className="btn-supprimer"
                onClick={() => onSupprimer(groupe.id)}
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

export default GroupeListe;
