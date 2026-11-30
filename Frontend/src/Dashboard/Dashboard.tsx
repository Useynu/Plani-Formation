import "./Dashboard.css";

interface DashboardProps {
  nombreFormateurs: number;
  nombreSalles: number;
  nombreGroupes: number;
  nombreCours: number;
}

function Dashboard({
  nombreFormateurs,
  nombreSalles,
  nombreGroupes,
  nombreCours,
}: DashboardProps) {
  return (
    <div className="dashboard">
      <h2>Tableau de bord</h2>
      <p>Bienvenue sur Plani-Formation !</p>

      <div className="statistiques">

        <div className="carte">
          <h3>Formateurs</h3>
          <p>{nombreFormateurs}</p>
        </div>

        <div className="carte">
          <h3>Salles</h3>
          <p>{nombreSalles}</p>
        </div>

        <div className="carte">
          <h3>Groupes</h3>
          <p>{nombreGroupes}</p>
        </div>

        <div className="carte">
          <h3>Cours</h3>
          <p>{nombreCours}</p>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;