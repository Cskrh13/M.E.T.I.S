const files = [
  ["UE1", "EC11.json"], ["UE1", "EC12.json"], ["UE1", "EC13.json"],
  ["UE2", "EC22.json"], ["UE3", "EC31.json"], ["UE4", "EC41.json"],
  ["UE4", "EC42.json"], ["UE5", "EC51.json"]
];

const names = {
  UE1: "Psychologie",
  UE2: "Didactique et discipline",
  UE3: "Politiques éducatives et inclusives",
  UE4: "Personnaliser son parcours",
  UE5: "Mémoire de recherche"
};

export async function loadCurriculum() {
  const loaded = await Promise.all(files.map(async ([ue, file]) => {
    // Résolution depuis ce module : fonctionne aussi lorsque le site est publié
    // dans un sous-répertoire GitHub Pages (nom-utilisateur.github.io/projet/).
    const url = new URL(`../data/${ue}/${file}`, import.meta.url);
    let response;
    try {
      response = await fetch(url);
    } catch (error) {
      throw new Error(`Impossible de joindre data/${ue}/${file}. Vérifie que le dossier data est bien publié avec le site. (${error.message})`);
    }
    if (!response.ok) {
      throw new Error(`Chargement de data/${ue}/${file} impossible (HTTP ${response.status}).`);
    }
    let ec;
    try {
      ec = await response.json();
    } catch {
      throw new Error(`Le fichier data/${ue}/${file} ne contient pas un JSON valide.`);
    }
    if (!ec || typeof ec !== "object" || !ec.id || !Array.isArray(ec.cours)) {
      throw new Error(`Structure invalide dans data/${ue}/${file} : les champs id et cours[] sont requis.`);
    }
    return { ue, ec };
  }));

  const grouped = {};
  for (const { ue, ec } of loaded) (grouped[ue] ??= []).push(ec);
  return Object.keys(names).map(id => ({ id, nom: names[id], ecs: grouped[id] || [] }));
}
