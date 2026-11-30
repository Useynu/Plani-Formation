import { useState } from "react";
import "./Sidebar.css";

function Sidebar() {
  const [menuOuvert, setMenuOuvert] = useState(false);

  const fermerMenu = () => {
    setMenuOuvert(false);
  };

  return (
    <>
      <button
        className="menu-toggle"
        onClick={() => setMenuOuvert(!menuOuvert)}
        aria-label="Ouvrir ou fermer le menu"
      >
        {menuOuvert ? "✕" : "☰"}
      </button>

      {menuOuvert && (
        <div className="sidebar-overlay" onClick={fermerMenu}></div>
      )}

      <aside className={`sidebar ${menuOuvert ? "sidebar-ouvert" : ""}`}>
        <div className="sidebar-logo">
          <h2>
            Plani<span>Formation</span>
          </h2>
          <p>Gestion des formations</p>
        </div>

        <div className="sidebar-menu">
          <p className="menu-titre">MENU PRINCIPAL</p>

          <nav>
            <a href="#accueil" className="menu-link" onClick={fermerMenu}>
              <span>🏠</span> Tableau de bord
            </a>

            <a href="#formateurs" className="menu-link" onClick={fermerMenu}>
              <span>👨‍🏫</span> Formateurs
            </a>

            <a href="#salles" className="menu-link" onClick={fermerMenu}>
              <span>🏫</span> Salles
            </a>

            <a href="#groupes" className="menu-link" onClick={fermerMenu}>
              <span>👥</span> Groupes
            </a>

            <a href="#cours" className="menu-link" onClick={fermerMenu}>
              <span>📚</span> Cours
            </a>

            <a href="#planning" className="menu-link" onClick={fermerMenu}>
              <span>📅</span> Planning
            </a>
          </nav>
        </div>

        <div className="sidebar-footer">
          <p>Plani-Formation</p>
          <small>Version 1.0</small>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;