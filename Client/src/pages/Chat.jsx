import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../AuthContext.jsx";
import { usePresence } from "../PresenceContext.jsx";

// Fusionne sans doublon : un message peut arriver par l'API et par le socket.
function fusionner(actuels, recus) {
  const parId = new Map([...actuels, ...recus].map((m) => [m.id, m]));
  return [...parId.values()].sort((a, b) => a.id - b.id);
}

export default function Chat({ onNavigate, cuisine }) {
  const { utilisateur } = useAuth();
  const { enLigne } = usePresence();
  const [messages, setMessages] = useState([]);
  const [contenu, setContenu] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const listeRef = useRef(null);
  const presents = enLigne[cuisine?.id] || [];

  useEffect(() => {
    if (!cuisine?.id) {
      return;
    }

    let actif = true;
    const socket = io(window.location.origin, { withCredentials: true });

    async function charger() {
      try {
        const reponse = await fetch(`/api/cuisines/${cuisine.id}/messages`, {
          credentials: "include",
        });
        const donnees = await reponse.json();
        if (!reponse.ok) {
          throw new Error(donnees.erreur || "Impossible de charger les messages.");
        }
        if (actif) {
          setMessages((actuels) => fusionner(actuels, donnees));
          setErreur("");
        }
      } catch (e) {
        if (actif) setErreur(e.message);
      }
    }

    // Recharger à chaque (re)connexion pour ne manquer aucun message.
    socket.on("connect", () => {
      socket.emit("cuisine:join", cuisine.id);
      charger();
    });

    socket.on("message:nouveau", (message) => {
      if (message.cuisineId === cuisine.id) {
        setMessages((actuels) => fusionner(actuels, [message]));
      }
    });

    return () => {
      actif = false;
      socket.emit("cuisine:leave", cuisine.id);
      socket.disconnect();
    };
  }, [cuisine?.id]);

  // Garde le dernier message visible.
  useEffect(() => {
    if (listeRef.current) {
      listeRef.current.scrollTop = listeRef.current.scrollHeight;
    }
  }, [messages]);

  async function envoyer(e) {
    e.preventDefault();
    if (!contenu.trim() || envoiEnCours) {
      return;
    }
    setEnvoiEnCours(true);

    try {
      const reponse = await fetch(`/api/cuisines/${cuisine.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ contenu }),
      });
      const donnees = await reponse.json();
      if (!reponse.ok) {
        throw new Error(donnees.erreur || "Impossible d'envoyer le message.");
      }
      setMessages((actuels) => fusionner(actuels, [donnees]));
      setContenu("");
      setErreur("");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  if (!cuisine) {
    return null;
  }

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">{cuisine.nom}</p>
          <h1 className="rc-title">Chat</h1>
          <p className="rc-subtitle rc-mt-8">
            {presents.length > 0
              ? `En ligne : ${presents.map((m) => m.nom).join(", ")}`
              : "Discutez avec les membres de la cuisine."}
          </p>
        </div>
        <button className="rc-btn rc-btn--outline" type="button" onClick={() => onNavigate("fiche")}>
          Retour à la cuisine
        </button>
      </div>

      {erreur && <div className="rc-alert rc-alert--error rc-mb-16" role="alert">{erreur}</div>}

      <div className="rc-card rc-card--pad">
        <div
          ref={listeRef}
          className="rc-stack rc-stack-8"
          role="log"
          aria-label="Messages"
          style={{ height: "min(55vh, 500px)", overflowY: "auto" }}
        >
          {messages.length === 0 && <p className="rc-muted">Aucun message pour l'instant.</p>}

          {messages.map((message) => {
            const aMoi = message.auteurId === utilisateur?.id;
            return (
              <div
                key={message.id}
                style={{
                  alignSelf: aMoi ? "flex-end" : "flex-start",
                  maxWidth: "80%",
                  padding: "8px 12px",
                  borderRadius: 12,
                  backgroundColor: aMoi ? "rgba(43, 122, 75, 0.12)" : "rgba(0, 0, 0, 0.05)",
                }}
              >
                <div className="rc-tiny">
                  {aMoi ? "Vous" : message.auteurNom} ·{" "}
                  {new Date(message.dateCreation).toLocaleString("fr-CA", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </div>
                <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                  {message.contenu}
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={envoyer} style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <input
            className="rc-input"
            type="text"
            value={contenu}
            maxLength={1000}
            onChange={(e) => setContenu(e.target.value)}
            placeholder="Écrire un message..."
            aria-label="Votre message"
          />
          <button
            className="rc-btn rc-btn--primary"
            type="submit"
            disabled={envoiEnCours || !contenu.trim()}
          >
            Envoyer
          </button>
        </form>
      </div>
    </div>
  );
}
