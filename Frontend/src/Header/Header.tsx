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

  return (
    <header className="header-app">
      <div className="header-titre">
        <h2>Bienvenue sur Plani-Formation</h2>
        <p>Gérez facilement vos activités de formation.</p>
      </div>

      <div className="header-informations">
        <div className="header-date">📅 {dateActuelle}</div>

        <div className="notification-container">
          <button
            className="header-notification"
         onClick={() => {
             const ouverture = !notificationsOuvertes;

              setNotificationsOuvertes(ouverture);

              if (ouverture) {
             setNotificationsLues(notifications.length);
              }
             }}
            title="Notifications"
          >
            🔔
         {notifications.length - notificationsLues > 0 && (
          <span className="notification-badge">
           {notifications.length - notificationsLues}
          </span>
         )}
          </button>

          {notificationsOuvertes && (
            <div className="notification-panel">
              <h3>Notifications</h3>
            {notifications.length === 0 ? (
            <p className="notification-vide">
              Aucune notification pour le moment.
             </p>
             ) : (
              notifications.map((notification) => (
             <div className="notification-item" key={notification.id}>
             <strong>{notification.message}</strong>
             <p>{notification.date}</p>
             </div>
             ))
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

        <div className="header-profil">
          <div className="profil-avatar">A</div>
          <div>
            <strong>Administrateur</strong>
            <small>Gestionnaire</small>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;