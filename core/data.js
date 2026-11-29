const files = [
  ["UE1","EC11.json"],["UE1","EC12.json"],["UE1","EC13.json"],
  ["UE2","EC22.json"],["UE3","EC31.json"],["UE4","EC41.json"],
  ["UE4","EC42.json"],["UE5","EC51.json"]
];
export async function loadCurriculum(){
  const grouped={};
  for(const [ue,file] of files){
    const response=await fetch(`./data/${ue}/${file}`);
    if(!response.ok)throw new Error(`Fichier introuvable : data/${ue}/${file}`);
    const ec=await response.json();
    (grouped[ue]??=[]).push(ec);
  }
  const names={
    UE1:"Psychologie",
    UE2:"Didactique et discipline",
    UE3:"Politiques éducatives et inclusives",
    UE4:"Personnaliser son parcours",
    UE5:"Mémoire de recherche"
  };
  return Object.keys(names).map(id=>({id,nom:names[id],ecs:grouped[id]||[]}));
}
