import { useState } from "react";

interface GroupeFormProps{
    onAjouter: (groupe: {
        nom:string;
        niveau:string;
        effectif:number;
    }) =>void;

}
 
 function GroupeForm({onAjouter}: GroupeFormProps) {
    const [nom, setNom] = useState("");
    const [niveau, setNiveau] = useState("");
     const [effectif, setEffectif] = useState("");

     const handleSubmit= (e: React.FormEvent) => {
        e.preventDefault();
           onAjouter({
      nom,
      niveau,
      effectif: Number(effectif),
    });

    setNom("");
    setNiveau("");
    setEffectif("");
  };

   return (
    <form onSubmit={handleSubmit}>
      <h2>Ajouter un groupe</h2>

      <input
        type="text"
        placeholder="Nom du groupe"
        value={nom}
        onChange={(e) => setNom(e.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Niveau"
        value={niveau}
        onChange={(e) => setNiveau(e.target.value)}
        required
      />

      <input
        type="number"
        placeholder="Effectif"
        value={effectif}
        onChange={(e) => setEffectif(e.target.value)}
        min="1"
        required
      />

      <button type="submit">Enregistrer</button>
    </form>
  );
}

export default GroupeForm;
     
 