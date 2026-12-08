import { useState } from 'react';
import './Auth.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function ResetPassword() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');

  const reinitialiser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          newPassword,
        }),
      });

      const resultat = await response.json();

      if (!response.ok) {
        setMessage(resultat.message || 'Erreur lors de la réinitialisation.');
        return;
      }

      setMessage(resultat.message || 'Mot de passe réinitialisé avec succès.');
    } catch (error) {
      console.error(error);
      setMessage('Impossible de contacter le serveur.');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={reinitialiser}>
        <h1>Nouveau mot de passe</h1>

        <p>Choisissez un nouveau mot de passe sécurisé.</p>

        <label>Nouveau mot de passe</label>
        <input
          type="password"
          placeholder="Saisissez votre nouveau mot de passe"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />

        <label>Confirmer le mot de passe</label>
        <input
          type="password"
          placeholder="Confirmez votre mot de passe"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <button type="submit">
          Réinitialiser le mot de passe
        </button>

        <p>{message}</p>
      </form>
    </div>
  );
}

export default ResetPassword;