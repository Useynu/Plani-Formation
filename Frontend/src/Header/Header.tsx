import { useState } from "react";
import "./Header.css";

type Notification = {
  id: number;
  message: string;
  date: string;
};

function Header({ notifications }: { notifications: Notification[] }) {
  const [notificationsOuvertes, setNotificationsOuvertes] = useState(false);
  const [notificationsLues, setNotificationsLues] = useState(0);

  const dateActuelle = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const nombreNotificationsNonLues = Math.max(
    0,
    notifications.length - notificationsLues
  );

  const ouvrirNotifications = () => {
    const ouverture = !notificationsOuvertes;

    setNotificationsOuvertes(ouverture);

    if (ouverture) {
      setNotificationsLues(notifications.length);
    }
  };

  return (
    <header className="header-app">

      {/* TITRE */}
      <div className="header-titre">
        <h2>Bienvenue sur Plani-Formation</h2>
        <p>Gérez facilement vos activités de formation.</p>
      </div>

      {/* INFORMATIONS */}
      <div className="header-informations">

        {/* DATE */}
        <div className="header-date">
          📅 {dateActuelle}
        </div>

        {/* NOTIFICATIONS */}
        <div className="notification-container">

          <button
            className="header-notification"
            onClick={ouvrirNotifications}
            title="Notifications"
            aria-label="Afficher les notifications"
          >
            🔔

            {nombreNotificationsNonLues > 0 && (
              <span className="notification-badge">
                {nombreNotificationsNonLues}
              </span>
            )}
          </button>

          {notificationsOuvertes && (
            <div className="notification-panel">

              <div className="notification-entete">
                <h3>Notifications</h3>
                <span>{notifications.length}</span>
              </div>

              {notifications.length === 0 ? (
                <p className="notification-vide">
                  Aucune notification pour le moment.
                </p>
              ) : (
                <div className="notification-liste">
                  {notifications.map((notification) => (
                    <div
                      className="notification-item"
                      key={notification.id}
                    >
                      <strong>{notification.message}</strong>
                      <p>{notification.date}</p>
                    </div>
                  ))}
                </div>
              )}

              <button
                className="notification-fermer"
                onClick={() => setNotificationsOuvertes(false)}
              >
                Fermer
              </button>

            </div>
          )}
        </div>

        {/* PROFIL ADMINISTRATEUR */}
        <div className="header-profil">

          <div className="profil-avatar">
            A
          </div>

          <div className="profil-informations">
            <strong>Administrateur</strong>
            <small>Gestionnaire</small>
          </div>

        </div>

      </div>
    </header>
  );
}

export default Header;