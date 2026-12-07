import { useState } from "react";
import "./Header.css";

type Notification = {
  id: number;
  message: string;
  date: string;
  lue?: boolean;
};

type Utilisateur = {
  userId: number;
  nom: string;
  prenom: string;
  email: string;
};

interface HeaderProps {
  notifications: Notification[];
  utilisateur: Utilisateur | null;
  onDeconnexion: () => void;
  onMonProfil: () => void;
  onParametres: () => void;
  onMarquerCommeLue?: (id: number) => void;
}

function Header({
  notifications,
  utilisateur,
  onDeconnexion,
  onMonProfil,
  onParametres,
  onMarquerCommeLue,
}: HeaderProps) {
  const [notificationsOuvertes, setNotificationsOuvertes] =
    useState(false);

  const [menuProfilOuvert, setMenuProfilOuvert] = useState(false);

  const dateActuelle = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Calcul du nombre de notifications non lues
  const nombreNotificationsNonLues = notifications.filter(
    (notification) => !notification.lue
  ).length;

  // Ouvrir ou fermer les notifications
  const ouvrirNotifications = () => {
    setNotificationsOuvertes(!notificationsOuvertes);
    setMenuProfilOuvert(false);
  };

  // Ouvrir ou fermer le menu du profil
  const ouvrirMenuProfil = () => {
    setMenuProfilOuvert(!menuProfilOuvert);
    setNotificationsOuvertes(false);
  };

  return (
    <header className="header-app">

      {/* PARTIE GAUCHE */}
      <div className="header-titre">
        <h2>Bienvenue sur Plani-Formation</h2>
        <p>Gérez facilement vos activités de formation.</p>
      </div>

      {/* PARTIE DROITE */}
      <div className="header-informations">

        {/* DATE */}
        <div className="header-date">
          {dateActuelle}
        </div>

        {/* NOTIFICATIONS */}
        <div className="notification-container">

          <button
            type="button"
            className="header-notification"
            onClick={ouvrirNotifications}
            aria-label="Afficher les notifications"
            title="Notifications"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>

            {nombreNotificationsNonLues > 0 && (
              <span className="notification-badge">
                {nombreNotificationsNonLues > 99
                  ? "99+"
                  : nombreNotificationsNonLues}
              </span>
            )}
          </button>

          {/* PANNEAU DES NOTIFICATIONS */}
          {notificationsOuvertes && (
            <div className="notification-panel">

              <div className="notification-entete">
                <h3>Notifications</h3>

                <button
                  type="button"
                  className="notification-fermer"
                  onClick={() => setNotificationsOuvertes(false)}
                >
                  ×
                </button>
              </div>

              {notifications.length === 0 ? (
                <div className="notification-vide">
                  <p>Aucune notification pour le moment.</p>
                </div>
              ) : (
                <div className="notification-liste">

                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`notification-item ${
                        notification.lue ? "notification-lue" : "notification-non-lue"
                      }`}
                    >
                      <div className="notification-contenu">
                        <span className="notification-point"></span>

                        <div>
                          <p>{notification.message}</p>
                          <small>{notification.date}</small>
                        </div>
                      </div>

                      {!notification.lue && onMarquerCommeLue && (
                        <button
                          type="button"
                          className="notification-marquer"
                          onClick={() =>
                            onMarquerCommeLue(notification.id)
                          }
                        >
                          Marquer comme lue
                        </button>
                      )}
                    </div>
                  ))}

                </div>
              )}

            </div>
          )}

        </div>

        {/* PROFIL UTILISATEUR */}
        <div className="profil-container">

          <button
            type="button"
            className="header-profil"
            onClick={ouvrirMenuProfil}
          >
            <div className="profil-avatar">
              {utilisateur?.prenom?.charAt(0).toUpperCase() || "A"}
            </div>

            <div className="profil-informations">
              <strong>
                {utilisateur
                  ? `${utilisateur.prenom} ${utilisateur.nom}`
                  : "Administrateur"}
              </strong>

              <small>Gestionnaire</small>
            </div>

            <span className="profil-fleche">
              {menuProfilOuvert ? "▲" : "▼"}
            </span>
          </button>

          {/* MENU DU PROFIL */}
          {menuProfilOuvert && (
            <div className="profil-menu">

              <button
                type="button"
                onClick={() => {
                  setMenuProfilOuvert(false);
                  onMonProfil();
                }}
              >
                Mon profil
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuProfilOuvert(false);
                  onParametres();
                }}
              >
                Paramètres
              </button>

              <hr />

              <button
                type="button"
                className="profil-deconnexion"
                onClick={onDeconnexion}
              >
                Déconnexion
              </button>

            </div>
          )}

        </div>

      </div>
    </header>
  );
}

export default Header;