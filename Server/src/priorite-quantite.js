export function determinerPriorite(demandeA, demandeB, quantiteDisponible) {
  const quantiteA = Number(demandeA.quantiteDemandee);
  const quantiteB = Number(demandeB.quantiteDemandee);
  const disponible = Number(quantiteDisponible);

  const progressionA = Number(demandeA.progressionRecette);
  const progressionB = Number(demandeB.progressionRecette);

  // Vérification des données
  if (
    !Number.isFinite(quantiteA) ||
    !Number.isFinite(quantiteB) ||
    !Number.isFinite(disponible) ||
    quantiteA <= 0 ||
    quantiteB <= 0 ||
    disponible < 0
  ) {
    return {
      statut: "erreur",
      message: "Quantité invalide.",
    };
  }

  if (
    !Number.isFinite(progressionA) ||
    !Number.isFinite(progressionB) ||
    progressionA < 0 ||
    progressionA > 100 ||
    progressionB < 0 ||
    progressionB > 100
  ) {
    return {
      statut: "erreur",
      message: "Progression de recette invalide.",
    };
  }

  // Il y en a assez pour les deux personnes.
  if (quantiteA + quantiteB <= disponible) {
    return {
      statut: "disponible",
      prioritaire: null,
      message: "La quantité est suffisante pour les deux utilisateurs.",
    };
  }

  // Une seule des deux demandes peut être satisfaite.
  // On regarde d'abord la progression.
  if (progressionA > progressionB) {
    return {
      statut: "priorite",
      prioritaire: "A",
      message:
        "L'utilisateur A est prioritaire car sa recette est plus avancée.",
    };
  }

  if (progressionB > progressionA) {
    return {
      statut: "priorite",
      prioritaire: "B",
      message:
        "L'utilisateur B est prioritaire car sa recette est plus avancée.",
    };
  }

  // Même progression : on regarde l'heure de début.
  const debutA = new Date(demandeA.dateDebutRecette).getTime();
  const debutB = new Date(demandeB.dateDebutRecette).getTime();

  if (!Number.isFinite(debutA) || !Number.isFinite(debutB)) {
    return {
      statut: "erreur",
      message: "Date de début de recette invalide.",
    };
  }

  if (debutA < debutB) {
    return {
      statut: "priorite",
      prioritaire: "A",
      message:
        "L'utilisateur A est prioritaire car il a commencé sa recette avant.",
    };
  }

  if (debutB < debutA) {
    return {
      statut: "priorite",
      prioritaire: "B",
      message:
        "L'utilisateur B est prioritaire car il a commencé sa recette avant.",
    };
  }

  // Même progression + même heure de début.
  return {
    statut: "conflit",
    prioritaire: null,
    message:
      "Quantité insuffisante : les deux utilisateurs ont la même priorité.",
  };
}