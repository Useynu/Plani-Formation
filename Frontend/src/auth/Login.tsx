import { useState } from 'react';
import './Auth.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function Login({
  onConnexionReussie,
  onAllerInscription,
}: {
  onConnexionReussie: () => void;
  onAllerInscription: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Erreur de connexion');
        return;
      }

      localStorage.setItem('access_token', data.access_token);

      onConnexionReussie();

      alert('Connexion réussie !');
    } catch (error) {
      alert('Impossible de contacter le serveur.');
    }
  };

  const handleForgotPassword = async () => {
    const email = prompt('Saisissez votre adresse e-mail :');

    if (!email) return;

    try {
      await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      alert('Si cette adresse existe, un lien de réinitialisation sera envoyé.');
    } catch (error) {
      alert('Impossible de contacter le serveur.');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleLogin}>
        <h1>Connexion</h1>
        <p>Bienvenue sur Plani-Formation</p>

        <label>Email</label>
        <input
          type="email"
          placeholder="Votre adresse email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Mot de passe</label>
        <input
          type="password"
          placeholder="Votre mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="button"
          className="btn-forgot"
          onClick={handleForgotPassword}
        >
          Mot de passe oublié ?
        </button>

        <button type="submit">Se connecter</button>

        <button
          type="button"
          className="btn-inscription"
          onClick={onAllerInscription}
        >
          Créer un compte
        </button>
      </form>
    </div>
  );
}

export default Login;