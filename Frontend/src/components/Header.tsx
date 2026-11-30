import "./Header.css";

function Header() {
  return (
    <header className="site-header">
      <div className="header-titre">
        <h1>Plani-Formation</h1>
        <p>Gestion des plannings de formation</p>
      </div>

      <nav>
        <ul>
          <li><a href="#accueil">Accueil</a></li>
          <li><a href="#formateurs">Formateurs</a></li>
          <li><a href="#salles">Salles</a></li>
          <li><a href="#groupes">Groupes</a></li>
          <li><a href="#cours">Cours</a></li>
        </ul>
      </nav>
    </header>
  );
}

export default Header;