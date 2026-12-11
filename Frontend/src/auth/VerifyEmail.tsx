import { useEffect, useState, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [message, setMessage] = useState(
    "Vérification de votre adresse e-mail..."
  );

  const [chargement, setChargement] = useState(true);
  const [succes, setSucces] = useState(false);

  const verificationLancee = useRef(false);

  useEffect(() => {
    if (verificationLancee.current) {
      return;
    }

    verificationLancee.current = true;

    const verifierEmail = async () => {
      const token = searchParams.get("token");

      if (!token) {
        setMessage("Lien de vérification invalide ou incomplet.");
        setChargement(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/auth/verify-email?token=${encodeURIComponent(token)}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const resultat = await response.json();

        if (!response.ok) {
          throw new Error(
            resultat.message ||
              "Impossible de vérifier votre adresse e-mail."
          );
        }

        setMessage(
          "Félicitations ! Votre adresse e-mail a été vérifiée avec succès."
        );

        setSucces(true);

      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Une erreur est survenue pendant la vérification."
        );

        setSucces(false);

      } finally {
        setChargement(false);
      }
    };

    verifierEmail();

  }, [searchParams]);

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h2>Vérification de votre compte</h2>

        <p>{message}</p>

        {chargement && (
          <p>
            Veuillez patienter pendant la vérification...
          </p>
        )}

        {!chargement && succes && (
          <>
            <p>
              Votre compte Plani-Formation est maintenant activé.
            </p>

            <p>
              Vous pouvez désormais vous connecter pour accéder
              à votre espace personnel.
            </p>

            <button
              type="button"
              className="auth-button"
              onClick={() =>
                navigate("/login", { replace: true })
              }
            >
              Accéder à la connexion
            </button>
          </>
        )}

        {!chargement && !succes && (
          <button
            type="button"
            className="auth-button"
            onClick={() => navigate("/login")}
          >
            Retour à la connexion
          </button>
        )}

      </div>
    </div>
  );
}

export default VerifyEmail;