const opts = { credentials: "include", headers: { "Content-Type": "application/json" } };

async function lireJson(res) {
  const texte = await res.text();
  return texte ? JSON.parse(texte) : null;
}

export async function inscrire({ nom, courriel, motDePasse }) {
  const res = await fetch("/api/inscription", {
    ...opts,
    method: "POST",
    body: JSON.stringify({ nom, courriel, motDePasse }),
  });
  const data = await lireJson(res);
  if (!res.ok) {
    throw new Error(data?.message || "Inscription impossible.");
  }
  return data.utilisateur;
}

export async function connecter({ courriel, motDePasse }) {
  const res = await fetch("/api/connexion", {
    ...opts,
    method: "POST",
    body: JSON.stringify({ courriel, motDePasse }),
  });
  const data = await lireJson(res);
  if (!res.ok) {
    throw new Error(data?.message || "Connexion impossible.");
  }
  return data.utilisateur;
}

export async function deconnecter() {
  await fetch("/api/deconnexion", { ...opts, method: "POST" });
}

export async function moi() {
  const res = await fetch("/api/moi", { credentials: "include" });
  if (!res.ok) {
    return null;
  }
  const data = await lireJson(res);
  return data.utilisateur;
}
