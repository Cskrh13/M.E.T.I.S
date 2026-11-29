const STORAGE_KEY="master-suivi-state-v1";
function read(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'{"progression":{},"cours":{}}');}catch{return {progression:{},cours:{}};}}
function write(data){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}
export function getProgress(id){return read().progression?.[id]||"non_acquise";}
export async function setKnowledgeStatus(id,status){const data=read();data.progression??={};data.progression[id]=status;write(data);}
export function getCourseOverrides(){return read().cours||{};}
export async function setCourseOverride(id,course){const data=read();data.cours??={};data.cours[id]=course;write(data);}
export function exportProgress(){
  const data=read();
  const blob=new Blob([JSON.stringify({application:"master-suivi",version:1,exportedAt:new Date().toISOString(),progression:data.progression||{},cours:data.cours||{}},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="sauvegarde-master.json";a.click();URL.revokeObjectURL(url);
}
export async function importProgress(file){
  if(!file)throw new Error("Aucun fichier sélectionné.");
  const parsed=JSON.parse(await file.text());
  if(!parsed||typeof parsed!=="object")throw new Error("Format de sauvegarde invalide.");
  const data=read();
  const incoming=parsed.progression||{};
  for(const [id,status] of Object.entries(incoming)){if(["acquise","non_acquise"].includes(status))data.progression[id]=status;}
  if(parsed.cours&&typeof parsed.cours==="object")Object.assign(data.cours,parsed.cours);
  write(data);
}
