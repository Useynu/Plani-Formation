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
      <div className="dashboard-entete">
        <div>
          <span className="dashboard-surtitre">APERÇU GÉNÉRAL</span>
          <h2>Tableau de bord</h2>
          <p>Bienvenue sur Plani-Formation !</p>
        </div>

        <div className="dashboard-badge">
          <span>📊</span>
          Gestion des formations
        </div>
      </div>

      <div className="statistiques">

        <div className="carte carte-formateurs">
          <div className="carte-entete">
            <div className="carte-icone">👨‍🏫</div>
            <span className="carte-label">Formateurs</span>
          </div>

          <p className="carte-nombre">{nombreFormateurs}</p>
          <span className="carte-description">
            Formateurs enregistrés
          </span>
        </div>

        <div className="carte carte-salles">
          <div className="carte-entete">
            <div className="carte-icone">🏫</div>
            <span className="carte-label">Salles</span>
          </div>

          <p className="carte-nombre">{nombreSalles}</p>
          <span className="carte-description">
            Salles disponibles
          </span>
        </div>

        <div className="carte carte-groupes">
          <div className="carte-entete">
            <div className="carte-icone">👥</div>
            <span className="carte-label">Groupes</span>
          </div>

          <p className="carte-nombre">{nombreGroupes}</p>
          <span className="carte-description">
            Groupes enregistrés
          </span>
        </div>

        <div className="carte carte-cours">
          <div className="carte-entete">
            <div className="carte-icone">📚</div>
            <span className="carte-label">Cours</span>
          </div>

          <p className="carte-nombre">{nombreCours}</p>
          <span className="carte-description">
            Cours programmés
          </span>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;