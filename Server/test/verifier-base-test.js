
export function verifierBaseTest() {
  const adresse = process.env.DATABASE_URL;

  if (!adresse) {
    throw new Error(
      "DATABASE_URL est obligatoire pour les tests."
    );
  }

  const nomBase = new URL(adresse).pathname.slice(1);

  if (nomBase !== "richcook_test") {
    throw new Error(
      "Tests refusés : la base doit être richcook_test."
    );
  }
}
