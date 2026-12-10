import { useEffect, useRef, useState } from "react";
import "./Auth.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

// Clé publique du site reCAPTCHA
const RECAPTCHA_SITE_KEY =
  "6LdwKkQuAAAAAAHHX2mOSb5yhmXGmSxmQFcnUcw5";

// Déclaration de l'API Google reCAPTCHA Enterprise
declare global {
  interface Window {
    grecaptcha?: {
      enterprise: {
        ready: (callback: () => void) => void;

        render: (
          container: HTMLElement,
          parameters: {
            sitekey: string;
            callback: (token: string) => void;
            "expired-callback"?: () => void;
            "error-callback"?: () => void;
          }
        ) => number;

        reset: (widgetId?: number) => void;
      };
    };
  }
}

interface RegisterProps {
  onAllerConnexion: () => void;
}

// Charger Google une seule fois, même avec React StrictMode
let recaptchaPromise: Promise<void> | null = null;

function chargerRecaptcha(): Promise<void> {
  if (window.grecaptcha?.enterprise) {
    return Promise.resolve();
  }

  if (recaptchaPromise) {
    return recaptchaPromise;
  }

  recaptchaPromise = new Promise((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(
      'script[src*="recaptcha/enterprise.js"]'
    );

    const verifierAPI = () => {
      let tentatives = 0;

      const verifier = () => {
        if (window.grecaptcha?.enterprise) {
          resolve();
          return;
        }

        tentatives++;

        if (tentatives >= 100) {
          reject(
            new Error("L'API Google reCAPTCHA ne répond pas.")
          );
          return;
        }

        setTimeout(verifier, 100);
      };

      verifier();
    };

    if (script) {
      if (script.dataset.loaded === "true") {
        verifierAPI();
      } else {
        script.addEventListener("load", verifierAPI, {
          once: true,
        });

        script.addEventListener(
          "error",
          () => reject(
            new Error("Impossible de charger Google reCAPTCHA.")
          ),
          { once: true }
        );
      }

      return;
    }

    script = document.createElement("script");

    script.src =
      "https://www.google.com/recaptcha/enterprise.js?render=explicit&hl=fr";

    script.async = true;
    script.defer = true;

    script.onload = () => {
      script!.dataset.loaded = "true";
      verifierAPI();
    };

    script.onerror = () => {
      recaptchaPromise = null;

      reject(
        new Error("Impossible de charger le service CAPTCHA de Google.")
      );
    };

    document.head.appendChild(script);
  });

  return recaptchaPromise;
}

function Register({ onAllerConnexion }: RegisterProps) {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // CAPTCHA
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaPret, setCaptchaPret] = useState(false);

  // Chargement et messages
  const [chargement, setChargement] = useState(false);
  const [inscriptionEnvoyee, setInscriptionEnvoyee] =
    useState(false);
  const [erreur, setErreur] = useState("");

  const captchaRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);

  // ==========================================
  // CHARGEMENT DU CAPTCHA GOOGLE
  // ==========================================

  useEffect(() => {
    let actif = true;

    const afficherCaptcha = async () => {
      try {
        setErreur("");

        // Attendre le chargement de Google
        await chargerRecaptcha();

        if (!actif || !captchaRef.current) {
          return;
        }

        const enterprise = window.grecaptcha?.enterprise;

        if (!enterprise) {
          throw new Error(
            "L'API Google reCAPTCHA est indisponible."
          );
        }

        // Attendre que l'API soit prête
        enterprise.ready(() => {
          if (!actif || !captchaRef.current) {
            return;
          }

          if (widgetId.current !== null) {
            return;
          }

          try {
            const id = enterprise.render(
              captchaRef.current,
              {
                sitekey: RECAPTCHA_SITE_KEY,

                // CAPTCHA validé
                callback: (token: string) => {
                  setCaptchaToken(token);
                  setErreur("");
                },

                // CAPTCHA expiré
                "expired-callback": () => {
                  setCaptchaToken("");

                  setErreur(
                    "Le CAPTCHA a expiré. Veuillez recommencer."
                  );
                },

                // Erreur CAPTCHA
                "error-callback": () => {
                  setCaptchaToken("");

                  setErreur(
                    "Une erreur est survenue lors du CAPTCHA."
                  );
                },
              }
            );

            widgetId.current = id;

            setCaptchaPret(true);
          } catch (error) {
            console.error(
              "Erreur affichage CAPTCHA :",
              error
            );

            setErreur(
              "Impossible d'afficher le CAPTCHA."
            );
          }
        });
      } catch (error) {
        console.error("Erreur chargement CAPTCHA :", error);

        if (actif) {
          setErreur(
            error instanceof Error
              ? error.message
              : "Impossible de charger Google reCAPTCHA."
          );
        }
      }
    };

    afficherCaptcha();

    return () => {
      actif = false;
    };
  }, []);

  // ==========================================
  // INSCRIPTION
  // ==========================================

  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setErreur("");

    // Vérifier les champs
    if (
      !nom.trim() ||
      !prenom.trim() ||
      !email.trim() ||
      !password
    ) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }

    // Vérifier le mot de passe
    if (password.length < 8) {
      setErreur(
        "Le mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    // Vérifier le CAPTCHA
    if (!captchaToken) {
      setErreur(
        "Veuillez cocher la case Je ne suis pas un robot."
      );
      return;
    }

    try {
      setChargement(true);

      const response = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            nom: nom.trim(),
            prenom: prenom.trim(),
            email: email.trim().toLowerCase(),
            password,
            recaptchaToken: captchaToken,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message ||
              "Une erreur est survenue pendant l'inscription."
        );
      }

      // Inscription réussie
      setInscriptionEnvoyee(true);
    } catch (error) {
      console.error("Erreur inscription :", error);

      setErreur(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur."
      );

      // Réinitialiser le jeton
      setCaptchaToken("");

      // Réinitialiser le CAPTCHA Google
      if (
        widgetId.current !== null &&
        window.grecaptcha?.enterprise
      ) {
        window.grecaptcha.enterprise.reset(
          widgetId.current
        );
      }
    } finally {
      setChargement(false);
    }
  };

  // ==========================================
  // INSCRIPTION RÉUSSIE
  // ==========================================

  if (inscriptionEnvoyee) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div style={{ textAlign: "center" }}>
            <h2>Vérifiez votre adresse e-mail</h2>

            <p>
              Votre demande d'inscription a bien été reçue.
            </p>

            <p>
              Un e-mail de vérification a été envoyé à :
            </p>

            <strong>{email}</strong>

            <p>
              Ouvrez cet e-mail et cliquez sur le lien
              de vérification pour finaliser la création
              de votre compte.
            </p>

            <p>
              Votre compte ne sera créé définitivement
              qu'après la confirmation de votre adresse e-mail.
            </p>

            <button
              type="button"
              onClick={onAllerConnexion}
              className="auth-button"
            >
              Aller à la connexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // FORMULAIRE D'INSCRIPTION
  // ==========================================

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Inscription</h2>

        <p>Créez votre compte Plani-Formation</p>

        {erreur && (
          <div className="auth-error">
            {erreur}
          </div>
        )}

        <form
          onSubmit={handleRegister}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            gap: "15px",
            width: "100%",
          }}
        >
          {/* NOM */}

          <div className="form-group">
            <label htmlFor="nom">Nom</label>

            <input
              id="nom"
              type="text"
              placeholder="Votre nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>

          {/* PRÉNOM */}

          <div className="form-group">
            <label htmlFor="prenom">Prénom</label>

            <input
              id="prenom"
              type="text"
              placeholder="Votre prénom"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
            />
          </div>

          {/* EMAIL */}

          <div className="form-group">
            <label htmlFor="email">
              Adresse e-mail
            </label>

            <input
              id="email"
              type="email"
              placeholder="exemple@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* MOT DE PASSE */}

          <div className="form-group">
            <label htmlFor="password">
              Mot de passe
            </label>

            <input
              id="password"
              type="password"
              placeholder="Minimum 8 caractères"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          {/* CAPTCHA GOOGLE */}

          <div className="captcha-container">
            <label>
              Vérification de sécurité
            </label>

            <div
              ref={captchaRef}
              style={{
                marginTop: "12px",
                minHeight: "78px",
                display: "flex",
                justifyContent: "flex-start",
                alignItems: "center",
              }}
            />

            {!captchaPret && (
              <small>
                Chargement du CAPTCHA...
              </small>
            )}
          </div>

          {/* BOUTON INSCRIPTION */}

          <button
            type="submit"
            className="auth-button"
            disabled={chargement || !captchaPret}
          >
            {chargement
              ? "Inscription en cours..."
              : "Créer mon compte"}
          </button>
        </form>

        <p>Vous avez déjà un compte ?</p>

        <button
          type="button"
          onClick={onAllerConnexion}
          className="auth-link"
        >
          Se connecter
        </button>
      </div>
    </div>
  );
}

export default Register;