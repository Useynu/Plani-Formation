import "./Dashboard.css";

interface DashboardProps {
  nombreFormateurs: number;
  nombreSalles: number;
  nombreGroupes: number;
  nombreCours: number;
}

function Icone({
  type,
}: {
  type: "formateurs" | "salles" | "groupes" | "cours";
}) {
  const icones = {
    formateurs: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 8v6M23 11h-6" />
      </>
    ),
    salles: (
      <>
        <path d="M3 21h18" />
        <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
        <path d="M9 7h2M14 7h2M9 11h2M14 11h2M10 21v-5h4v5" />
      </>
    ),
    groupes: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M3 21v-2a6 6 0 0 1 12 0v2" />
        <path d="M16 15a5 5 0 0 1 5 5v1" />
      </>
    ),
    cours: (
      <>
        <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 1 4 17.5z" />
        <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" />
        <path d="M8 7h8M8 11h8" />
      </>
    ),
  };

  return (
    <svg
      className="statistique-icone-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icones[type]}
    </svg>
  );
}

function Dashboard({
  nombreFormateurs,
  nombreSalles,
  nombreGroupes,
  nombreCours,
}: DashboardProps) {
  const statistiques = [
    {
      titre: "Formateurs",
      nombre: nombreFormateurs,
      description: "Formateurs enregistrés",
      type: "formateurs" as const,
      classe: "stat-formateurs",
      code: "01",
    },
    {
      titre: "Salles",
      nombre: nombreSalles,
      description: "Salles enregistrées",
      type: "salles" as const,
      classe: "stat-salles",
      code: "02",
    },
    {
      titre: "Groupes",
      nombre: nombreGroupes,
      description: "Groupes enregistrés",
      type: "groupes" as const,
      classe: "stat-groupes",
      code: "03",
    },
    {
      titre: "Cours",
      nombre: nombreCours,
      description: "Cours programmés",
      type: "cours" as const,
      classe: "stat-cours",
      code: "04",
    },
  ];

  return (
    <div className="dashboard">
      <section className="dashboard-entete">
        <div className="dashboard-titre">
          <span className="dashboard-surtitre">
            ESPACE ADMINISTRATEUR
          </span>

          <h1>Tableau de bord</h1>

          <p>
            Bienvenue sur Plani-Formation. Voici un aperçu de votre
            centre de formation.
          </p>
        </div>

        <div className="dashboard-badge">
          <span className="badge-point"></span>
          <span>Vue générale</span>
        </div>
      </section>

      <section className="dashboard-bienvenue">
        <div className="bienvenue-contenu">
          <span className="bienvenue-surtitre">
            PLANI-FORMATION
          </span>

          <h2>Gérez votre centre en toute simplicité.</h2>

          <p>
            Retrouvez vos formateurs, vos salles, vos groupes et
            vos cours depuis un seul espace.
          </p>
        </div>

        <div className="bienvenue-decoration">
          <div className="decoration-cercle">
            <span>PF</span>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-entete">
          <div>
            <span className="section-surtitre">VOS INDICATEURS</span>
            <h2>Vue d'ensemble</h2>
          </div>

          <span className="section-information">
            Statistiques générales
          </span>
        </div>

        <div className="statistiques">
          {statistiques.map((statistique) => (
            <article
              className={`carte ${statistique.classe}`}
              key={statistique.type}
            >
              <div className="carte-haut">
                <div className="carte-icone">
                  <Icone type={statistique.type} />
                </div>

                <span className="carte-code">
                  {statistique.code}
                </span>
              </div>

              <div className="carte-contenu">
                <span className="carte-label">
                  {statistique.titre}
                </span>

                <p className="carte-nombre">
                  {statistique.nombre}
                </p>

                <span className="carte-description">
                  {statistique.description}
                </span>
              </div>

              <div className="carte-bas"></div>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-resume">
        <div className="resume-icone">✓</div>

        <div>
          <h3>Votre espace de gestion</h3>
          <p>
            Toutes vos ressources sont centralisées dans
            Plani-Formation pour faciliter votre organisation.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;