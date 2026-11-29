import { loadCurriculum } from "./data.js";
import { getProgress, setKnowledgeStatus, getCourseOverrides, setCourseOverride, exportProgress, importProgress } from "./progression.js";

const curriculumEl = document.querySelector("#curriculum");
const noticeEl = document.querySelector("#notice");
let curriculum = [];

function esc(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function allKnowledge() {
  const out=[];
  for (const ue of curriculum) for (const ec of ue.ecs||[]) for (const course of ec.cours||[])
    for (const part of course.parties||[]) for (const k of part.connaissances||[])
      out.push({ue,ec,course,part,k});
  return out;
}
function stats(items) {
  const count=items.length, acquired=items.filter(x=>getProgress(x.k.id)==="acquise").length;
  return {count,acquired,pct:count?Math.round(acquired/count*100):0};
}
function progressMarkup(s) {
  return `<div class="node-meta"><strong>${s.pct}%</strong><div>${s.acquired}/${s.count}</div><div class="mini-track"><div class="mini-fill" style="width:${s.pct}%"></div></div></div>`;
}
function knowledgeRows(part) {
  const ks=part.connaissances||[];
  if(!ks.length) return `<div class="empty-state">Aucune connaissance dans cette partie pour le moment.</div>`;
  return `<div class="knowledge-list">${ks.map(k=>`<label class="knowledge-row"><input type="checkbox" data-knowledge="${esc(k.id)}" ${getProgress(k.id)==="acquise"?"checked":""}><span class="knowledge-text">${esc(k.intitule||k.titre||"Connaissance sans intitulé")}</span></label>`).join("")}</div>`;
}
function render() {
  curriculumEl.innerHTML=curriculum.map(ue=>{
    const ueItems=allKnowledge().filter(x=>x.ue.id===ue.id);
    return `<article class="ue-card tree-node" data-node="ue">
      <button class="ue-toggle" type="button" aria-expanded="false">
        <span class="chevron">›</span><span class="node-main"><span class="node-title">${esc(ue.id)} — ${esc(ue.nom)}</span><span class="node-subtitle">${(ue.ecs||[]).length} élément(s) constitutif(s)</span></span>${progressMarkup(stats(ueItems))}
      </button>
      <div class="ue-content">${(ue.ecs||[]).map(ec=>{
        const ecItems=ueItems.filter(x=>x.ec.id===ec.id);
        return `<section class="ec-card tree-node" data-node="ec">
          <button class="ec-toggle" type="button" aria-expanded="false"><span class="chevron">›</span><span class="node-main"><span class="node-title">${esc(ec.id)} — ${esc(ec.nom)}</span><span class="node-subtitle">${(ec.cours||[]).length} cours</span></span>${progressMarkup(stats(ecItems))}</button>
          <div class="ec-content">${(ec.cours||[]).map(course=>{
            const courseItems=ecItems.filter(x=>x.course.id===course.id);
            return `<section class="course-card tree-node" data-node="course">
              <button class="course-toggle" type="button" aria-expanded="false"><span class="chevron">›</span><span class="node-main"><span class="node-title">${esc(course.titre)}</span><span class="node-subtitle">${(course.parties||[]).length} partie(s)</span></span>${progressMarkup(stats(courseItems))}</button>
              <div class="course-content">${(course.parties||[]).length?(course.parties||[]).map(part=>`<div class="part-card"><h4 class="part-title">${esc(part.titre)}</h4>${knowledgeRows(part)}</div>`).join(""):`<div class="empty-state"><strong>Les parties de ce cours ne sont pas encore renseignées.</strong><br>Tu pourras importer ultérieurement le JSON généré par ton LLM.</div>`}
                <label class="course-import small-button">Importer / mettre à jour ce cours
                  <input type="file" accept=".json,application/json" data-import-course="${esc(ec.id)}" data-course-id="${esc(course.id)}" hidden>
                </label>
              </div>
            </section>`;
          }).join("")||`<div class="empty-state">Aucun cours renseigné dans cet EC.</div>`}</div>
        </section>`;
      }).join("")}</div>
    </article>`;
  }).join("");
  updateDashboard();
}
function updateDashboard(){
  const items=allKnowledge(), s=stats(items);
  document.querySelector("#overallPercent").textContent=`${s.pct} %`;
  document.querySelector("#overallCount").textContent=`${s.acquired} / ${s.count} connaissance(s)`;
  document.querySelector("#overallBar").style.width=`${s.pct}%`;
  document.querySelector("#ueCount").textContent=curriculum.length;
  document.querySelector("#ecCount").textContent=curriculum.reduce((n,u)=>n+(u.ecs||[]).length,0);
  document.querySelector("#courseCount").textContent=curriculum.reduce((n,u)=>n+(u.ecs||[]).reduce((m,e)=>m+(e.cours||[]).length,0),0);
  document.querySelector("#acquiredCount").textContent=s.acquired;
}
function showNotice(message){noticeEl.textContent=message;noticeEl.classList.add("visible");setTimeout(()=>noticeEl.classList.remove("visible"),4200);}
curriculumEl.addEventListener("click",e=>{
  const btn=e.target.closest(".ue-toggle,.ec-toggle,.course-toggle");
  if(btn){const node=btn.closest(".tree-node");node.classList.toggle("is-open");btn.setAttribute("aria-expanded",node.classList.contains("is-open")?"true":"false");}
});
curriculumEl.addEventListener("change",async e=>{
  if(e.target.matches("[data-knowledge]")){
    await setKnowledgeStatus(e.target.dataset.knowledge,e.target.checked?"acquise":"non_acquise");
    const opened=[...curriculumEl.querySelectorAll(".tree-node.is-open")].map(n=>n.dataset.node+":"+n.querySelector(":scope > button .node-title")?.textContent);
    render();
    for(const node of curriculumEl.querySelectorAll(".tree-node")){const key=node.dataset.node+":"+node.querySelector(":scope > button .node-title")?.textContent;if(opened.includes(key)){node.classList.add("is-open");node.querySelector(":scope > button")?.setAttribute("aria-expanded","true");}}
  }
  if(e.target.matches("[data-import-course]")){
    const file=e.target.files?.[0]; if(!file)return;
    try{
      const payload=JSON.parse(await file.text());
      const ue=curriculum.find(u=>(u.ecs||[]).some(ec=>ec.id===e.target.dataset.importCourse));
      const ec=ue.ecs.find(x=>x.id===e.target.dataset.importCourse);
      const course=payload.cours?.[0]||payload.cours||payload.course||payload;
      if(!course.id)course.id=e.target.dataset.courseId;
      if(!course.titre && !course.nom)throw new Error("Le JSON doit contenir un cours avec un titre.");
      course.titre=course.titre||course.nom;
      if(!Array.isArray(course.parties))throw new Error("Le cours doit contenir un tableau parties[].");
      const idx=ec.cours.findIndex(c=>c.id===course.id);
      if(idx>=0)ec.cours[idx]=course;else ec.cours.push(course);
      await setCourseOverride(course.id,{...course,ecId:ec.id});
      render();showNotice("Cours importé et enregistré. Les validations déjà enregistrées sont conservées lorsque les identifiants des connaissances sont identiques.");
    }catch(err){showNotice("Import impossible : "+err.message);}
    e.target.value="";
  }
});
document.querySelector("#exportProgress").addEventListener("click",exportProgress);
document.querySelector("#importProgress").addEventListener("change",async e=>{try{await importProgress(e.target.files[0]);render();showNotice("Progression restaurée.");}catch(err){showNotice("Import impossible : "+err.message);}e.target.value="";});
document.querySelector("#expandAll").addEventListener("click",()=>{curriculumEl.querySelectorAll(".tree-node").forEach(n=>{n.classList.add("is-open");n.querySelector(":scope > button")?.setAttribute("aria-expanded","true");});});
document.querySelector("#collapseAll").addEventListener("click",()=>{curriculumEl.querySelectorAll(".tree-node").forEach(n=>{n.classList.remove("is-open");n.querySelector(":scope > button")?.setAttribute("aria-expanded","false");});});

try {
  curriculum = await loadCurriculum();
  const overrides = getCourseOverrides();
  // Restaurer les cours importés, y compris ceux ajoutés après la création
  // du référentiel initial.
  for (const ue of curriculum) {
    for (const ec of ue.ecs || []) {
      for (const [courseId, savedCourse] of Object.entries(overrides)) {
        if (!savedCourse || (savedCourse.ecId && savedCourse.ecId !== ec.id)) continue;
        const index = (ec.cours || []).findIndex(course => course.id === courseId);
        if (index >= 0) {
          ec.cours[index] = savedCourse;
        } else if (savedCourse.ecId === ec.id) {
          ec.cours.push(savedCourse);
        }
      }
    }
  }
  render();
} catch (err) {
  console.error("Erreur de chargement du référentiel :", err);
  curriculumEl.innerHTML = `<div class="empty-state"><strong>Impossible de charger le référentiel.</strong><br>${esc(err.message)}<br>Vérifie que les dossiers <strong>core</strong> et <strong>data</strong> sont tous deux présents à la racine du site GitHub Pages, puis actualise la page.</div>`;
}
