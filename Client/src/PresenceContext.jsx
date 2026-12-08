import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";

const PresenceContext = createContext({ enLigne: {}, versionMembres: 0 });

// Présence des membres (US-16) et notifications d'arrivée / de départ.
export function PresenceProvider({ page, children }) {
  const { utilisateur } = useAuth();
  const socketRef = useRef(null);
  const [enLigne, setEnLigne] = useState({});
  const [versionMembres, setVersionMembres] = useState(0);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!utilisateur?.id) {
      return;
    }

    const socket = io(window.location.origin, { withCredentials: true });
    const minuteries = new Set();
    let compteur = 0;
    socketRef.current = socket;

    function notifier(texte) {
      const id = ++compteur;
      setNotifications((actuelles) => [...actuelles, { id, texte }]);

      const minuterie = setTimeout(() => {
        minuteries.delete(minuterie);
        setNotifications((actuelles) => actuelles.filter((n) => n.id !== id));
      }, 5000);
      minuteries.add(minuterie);
    }

    socket.on("connect", () => socket.emit("presence:suivre"));
    socket.on("disconnect", () => setEnLigne({}));

    socket.on("presence:liste", ({ cuisineId, membres }) => {
      setEnLigne((actuel) => ({ ...actuel, [cuisineId]: membres }));
    });

    socket.on("presence:arrivee", (e) => {
      if (e.utilisateurId !== utilisateur.id) {
        notifier(`${e.nom} est en ligne dans « ${e.cuisineNom} ».`);
      }
    });

    socket.on("presence:depart", (e) => {
      if (e.utilisateurId !== utilisateur.id) {
        notifier(`${e.nom} est hors ligne dans « ${e.cuisineNom} ».`);
      }
    });

    socket.on("membre:rejoint", (e) => {
      setVersionMembres((v) => v + 1);
      notifier(`${e.nom} a rejoint la cuisine « ${e.cuisineNom} ».`);
    });

    socket.on("membre:retire", (e) => {
      setVersionMembres((v) => v + 1);

      if (e.utilisateurId === utilisateur.id) {
        setEnLigne((actuel) => ({ ...actuel, [e.cuisineId]: [] }));
        notifier(`Vous avez été retiré de la cuisine « ${e.cuisineNom} ».`);
        return;
      }

      setEnLigne((actuel) => ({
        ...actuel,
        [e.cuisineId]: (actuel[e.cuisineId] || []).filter(
          (m) => m.id !== e.utilisateurId,
        ),
      }));
      notifier(`${e.nom} a quitté la cuisine « ${e.cuisineNom} ».`);
    });

    return () => {
      minuteries.forEach(clearTimeout);
      socket.disconnect();
      socketRef.current = null;
      setEnLigne({});
      setNotifications([]);
    };
  }, [utilisateur?.id]);

  // Prend en compte une cuisine créée ou rejointe depuis la connexion.
  useEffect(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("presence:suivre");
    }
  }, [page]);

  return (
    <PresenceContext.Provider value={{ enLigne, versionMembres }}>
      {children}

      <div
        className="rc-stack rc-stack-8"
        role="status"
        aria-live="polite"
        style={{ position: "fixed", right: 16, bottom: 16, zIndex: 1100, maxWidth: 360 }}
      >
        {notifications.map((n) => (
          <div key={n.id} className="rc-card rc-card--pad" style={{ background: "white" }}>
            {n.texte}
          </div>
        ))}
      </div>
    </PresenceContext.Provider>
  );
}

export function usePresence() {
  return useContext(PresenceContext);
}
