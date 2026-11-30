import { useState } from 'react';

interface SalleFormProps {
  onAjouter: (salle: {
    nom: string;
    capacite: number;
    equipement: string;
  }) => void;
}

function SalleForm({ onAjouter }: SalleFormProps) {
  const [nom, setNom] = useState('');
  const [capacite, setCapacite] = useState('');
  const [equipement, setEquipement] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onAjouter({
      nom,
      capacite: Number(capacite),
      equipement,
    });

    setNom('');
    setCapacite('');
    setEquipement('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Ajouter une salle</h2>

      <input
        type="text"
        placeholder="Nom de la salle"
        value={nom}
        onChange={(e) => setNom(e.target.value)}
        required
      />

      <input
        type="number"
        placeholder="Capacité"
        value={capacite}
        onChange={(e) => setCapacite(e.target.value)}
        min="1"
        required
      />

      <input
        type="text"
        placeholder="Équipements (projecteur, tableau...)"
        value={equipement}
        onChange={(e) => setEquipement(e.target.value)}
      />

      <button type="submit">Enregistrer</button>
    </form>
  );
}

export default SalleForm;