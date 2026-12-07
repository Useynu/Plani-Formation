import { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  Home,
  GraduationCap,
  Building2,
  Users,
  BookOpen,
  CalendarDays,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import "./Sidebar.css";

type SidebarProps = {
  onDeconnexion?: () => void;
};

function Sidebar({ onDeconnexion }: SidebarProps) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  const fermerMenu = () => {
    setMenuOuvert(false);
  };

  const liens = [
    { to: "/dashboard", icon: Home, label: "Tableau de bord" },
    { to: "/formateurs", icon: GraduationCap, label: "Formateurs" },
    { to: "/salles", icon: Building2, label: "Salles" },
    { to: "/groupes", icon: Users, label: "Groupes" },
    { to: "/cours", icon: BookOpen, label: "Cours" },
    { to: "/planning", icon: CalendarDays, label: "Planning" },
  ];

  return (
    <>
      {/* BOUTON HAMBURGER */}
      <button
  type="button"
  className={`menu-toggle ${menuOuvert ? "menu-toggle-ouvert" : ""}`}
  onClick={() => setMenuOuvert((ancien) => !ancien)}
  aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
  aria-expanded={menuOuvert}
>
  {menuOuvert ? (
    <X color="#003b70" size={28} strokeWidth={3.5} />
  ) : (
    <Menu color="#ffffff" size={28} strokeWidth={3.5} />
  )}
</button>

      {/* FOND SOMBRE */}
      {menuOuvert && (
        <div className="sidebar-overlay" onClick={fermerMenu}></div>
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${menuOuvert ? "sidebar-ouvert" : ""}`}>
        {/* LOGO */}
        <div className="sidebar-logo">
          <div className="logo-icon">PF</div>

          <div>
            <h2>
              Plani<span>Formation</span>
            </h2>
            <p>GESTION DES FORMATIONS</p>
          </div>
        </div>

        {/* NAVIGATION */}
        <div className="sidebar-menu">
          <p className="menu-titre">ESPACE ADMINISTRATEUR</p>

          <nav>
            {liens.map((lien) => {
              const Icone = lien.icon;

              return (
                <NavLink
                  key={lien.to}
                  to={lien.to}
                  className={({ isActive }) =>
                    `menu-link ${isActive ? "menu-link-actif" : ""}`
                  }
                  onClick={fermerMenu}
                >
                  <span className="menu-icon">
                    <Icone size={21} strokeWidth={1.8} />
                  </span>

                  <span className="menu-label">{lien.label}</span>

                  <span className="menu-indicateur"></span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* PIED DU SIDEBAR */}
        <div className="sidebar-footer">
          <div className="footer-identite">
            <div className="footer-logo">PF</div>

            <div className="footer-info">
              <strong>Plani-Formation</strong>
              <small>Administration · Version 1.0</small>
            </div>
          </div>

          {/* DECONNEXION */}
          <button
            type="button"
            className="btn-deconnexion-sidebar"
            onClick={() => {
              fermerMenu();
              onDeconnexion?.();
            }}
          >
            <span className="deconnexion-icon">
              <LogOut size={20} strokeWidth={2} />
            </span>

            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;