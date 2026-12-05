const STORAGE_KEY = "spas_data_v1";
const defaultData = { students: [], subjects: [], grades: {} };
let data = loadData();
let editing = null;
let dialogType = null;

function loadData() {
  try { return { ...defaultData, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
  catch { return structuredClone(defaultData); }
}
function saveData() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); renderAll(); }
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function toast(message) {
  const el = document.getElementById("toast"); el.textContent = message; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2200);
}
function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`));
  document.querySelectorAll(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  const titles = {dashboard:"Dashboard",students:"Students",subjects:"Subjects",grades:"Grade Matrix",analysis:"Analysis & Reports"};
  document.getElementById("page-title").textContent = titles[name] || "Dashboard";
  renderAll();
}
document.querySelectorAll(".nav-link").forEach(b => b.addEventListener("click", () => showView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => showView(b.dataset.goto)));

function openDialog(type, record = null) {
  dialogType = type; editing = record ? record.id : null;
  const isStudent = type === "student";
  document.getElementById("dialog-title").textContent = `${record ? "Edit" : "Add"} ${isStudent ? "student" : "subject"}`;
  const fields = isStudent
    ? `<label>Student ID<input name="id" required maxlength="25" placeholder="e.g. 2026-00001" value="${escapeHTML(record?.id || "")}" ${record ? "readonly" : ""}></label>
       <label>Full name<input name="name" required maxlength="80" placeholder="e.g. Juan Dela Cruz" value="${escapeHTML(record?.name || "")}"></label>
       <label>Year / Section<input name="section" maxlength="40" placeholder="e.g. BSIT 2-1" value="${escapeHTML(record?.section || "")}"></label>`
    : `<label>Subject code<input name="id" required maxlength="20" placeholder="e.g. MATH018" value="${escapeHTML(record?.id || "")}" ${record ? "readonly" : ""}></label>
       <label>Subject name<input name="name" required maxlength="80" placeholder="e.g. Linear Algebra" value="${escapeHTML(record?.name || "")}"></label>
       <label>Weight (%)<input name="weight" type="number" min="0" max="100" step="0.01" required placeholder="e.g. 30" value="${record?.weight ?? ""}"></label>`;
  document.getElementById("dialog-fields").innerHTML = fields;
  document.getElementById("dialog-error").textContent = "";
  document.getElementById("record-dialog").showModal();
}
document.getElementById("record-form").addEventListener("submit", e => {
  if (e.submitter?.value !== "save") return;
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const id = String(form.get("id") || "").trim();
  const name = String(form.get("name") || "").trim();
  const error = document.getElementById("dialog-error");
  if (!id || !name) { error.textContent = "Please complete the required fields."; return; }
  if (!editing && (dialogType === "student" ? data.students : data.subjects).some(x => x.id.toLowerCase() === id.toLowerCase())) {
    error.textContent = "That ID or code already exists."; return;
  }
  if (dialogType === "student") {
    const item = { id, name, section: String(form.get("section") || "").trim() };
    if (editing) data.students = data.students.map(x => x.id === editing ? item : x); else data.students.push(item);
  } else {
    const weight = Number(form.get("weight"));
    if (!Number.isFinite(weight) || weight < 0 || weight > 100) { error.textContent = "Weight must be from 0 to 100."; return; }
    const item = { id, name, weight };
    if (editing) data.subjects = data.subjects.map(x => x.id === editing ? item : x); else data.subjects.push(item);
  }
  document.getElementById("record-dialog").close(); saveData(); toast("Record saved successfully.");
});
document.getElementById("add-student").addEventListener("click", () => openDialog("student"));
document.getElementById("quick-add").addEventListener("click", () => { showView("students"); openDialog("student"); });
document.getElementById("add-subject").addEventListener("click", () => openDialog("subject"));

function removeRecord(type, id) {
  if (!confirm(`Delete this ${type}? This action cannot be undone.`)) return;
  if (type === "student") { data.students = data.students.filter(x => x.id !== id); delete data.grades[id]; }
  else { data.subjects = data.subjects.filter(x => x.id !== id); Object.values(data.grades).forEach(row => delete row[id]); }
  saveData(); toast("Record deleted.");
}
function renderStudents() {
  const query = (document.getElementById("student-search")?.value || "").toLowerCase();
  const list = data.students.filter(s => `${s.id} ${s.name} ${s.section}`.toLowerCase().includes(query));
  document.getElementById("students-table").innerHTML = list.map(s => `<tr><td><strong>${escapeHTML(s.id)}</strong></td><td>${escapeHTML(s.name)}</td><td>${escapeHTML(s.section || "—")}</td><td><button class="action-btn" data-edit-student="${escapeHTML(s.id)}">Edit</button><button class="action-btn delete" data-delete-student="${escapeHTML(s.id)}">Delete</button></td></tr>`).join("");
  document.getElementById("students-empty").style.display = list.length ? "none" : "block";
  document.getElementById("recent-students").innerHTML = data.students.length ? data.students.slice(-4).reverse().map(s => `<div class="analysis-row"><span>${escapeHTML(s.name)} <small class="muted">· ${escapeHTML(s.id)}</small></span><strong>${escapeHTML(s.section || "Student")}</strong></div>`).join("") : "No student records yet. Add your first student to begin.";
  document.querySelectorAll("[data-edit-student]").forEach(b => b.onclick = () => openDialog("student", data.students.find(x => x.id === b.dataset.editStudent)));
  document.querySelectorAll("[data-delete-student]").forEach(b => b.onclick = () => removeRecord("student", b.dataset.deleteStudent));
}
document.getElementById("student-search").addEventListener("input", renderStudents);

function renderSubjects() {
  document.getElementById("subjects-table").innerHTML = data.subjects.map(s => `<tr><td><strong>${escapeHTML(s.id)}</strong></td><td>${escapeHTML(s.name)}</td><td>${Number(s.weight).toFixed(2).replace(/\.00$/,"")}%</td><td><button class="action-btn" data-edit-subject="${escapeHTML(s.id)}">Edit</button><button class="action-btn delete" data-delete-subject="${escapeHTML(s.id)}">Delete</button></td></tr>`).join("");
  document.getElementById("subjects-empty").style.display = data.subjects.length ? "none" : "block";
  const total = data.subjects.reduce((sum,s) => sum + Number(s.weight),0);
  document.getElementById("weight-total").textContent = `Total weight: ${total.toFixed(2)}%`;
  document.getElementById("weight-status").textContent = Math.abs(total-100)<0.001 ? "Valid — weights total 100%." : "Weights must total 100% to calculate weighted grades.";
  document.querySelectorAll("[data-edit-subject]").forEach(b => b.onclick = () => openDialog("subject", data.subjects.find(x => x.id === b.dataset.editSubject)));
  document.querySelectorAll("[data-delete-subject]").forEach(b => b.onclick = () => removeRecord("subject", b.dataset.deleteSubject));
}
function gradeValue(studentId, subjectId) { return data.grades?.[studentId]?.[subjectId] ?? ""; }
function renderMatrix(targetId) {
  const target = document.getElementById(targetId);
  if (!data.students.length || !data.subjects.length) { target.innerHTML = ""; return; }
  target.innerHTML = `<thead><tr><th>STUDENT</th>${data.subjects.map(s=>`<th>${escapeHTML(s.id)}</th>`).join("")}</tr></thead><tbody>${data.students.map(st=>`<tr><td>${escapeHTML(st.name)}</td>${data.subjects.map(s=>`<td>${escapeHTML(gradeValue(st.id,s.id) === "" ? "—" : Number(gradeValue(st.id,s.id)).toFixed(2))}</td>`).join("")}</tr>`).join("")}</tbody>`;
}
function renderGradeInputs() {
  const table = document.getElementById("grade-matrix");
  const empty = document.getElementById("grades-empty");
  if (!data.students.length || !data.subjects.length) { table.innerHTML = ""; empty.style.display = "block"; return; }
  empty.style.display = "none";
  table.innerHTML = `<thead><tr><th>STUDENT</th>${data.subjects.map(s=>`<th>${escapeHTML(s.id)}<br><small>${escapeHTML(s.name)}</small></th>`).join("")}</tr></thead><tbody>${data.students.map(st=>`<tr><td>${escapeHTML(st.name)}<br><small class="muted">${escapeHTML(st.id)}</small></td>${data.subjects.map(s=>`<td><input class="grade-input" type="number" min="1" max="5" step="0.25" placeholder="—" data-student="${escapeHTML(st.id)}" data-subject="${escapeHTML(s.id)}" value="${escapeHTML(gradeValue(st.id,s.id))}"></td>`).join("")}</tr>`).join("")}</tbody>`;
}
document.getElementById("save-grades").addEventListener("click", () => {
  const next = structuredClone(data.grades || {});
  for (const input of document.querySelectorAll(".grade-input")) {
    const raw = input.value.trim(), {student,subject} = input.dataset;
    if (!next[student]) next[student] = {};
    if (raw === "") { delete next[student][subject]; continue; }
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 1 || value > 5 || Math.abs(value*4-Math.round(value*4))>0.00001) {
      toast(`Invalid grade for ${student} / ${subject}. Use 1.00–5.00 in 0.25 increments.`); input.focus(); return;
    }
    next[student][subject] = value;
  }
  data.grades = next; saveData(); toast("Grades saved.");
});

function validWeights() { return data.subjects.length > 0 && Math.abs(data.subjects.reduce((a,s)=>a+Number(s.weight),0)-100)<0.001; }
function studentWeighted(st) {
  if (!validWeights()) return null;
  let sum=0, used=0;
  for (const s of data.subjects) {
    const value = gradeValue(st.id,s.id);
    if (value === "") return null;
    sum += Number(value) * Number(s.weight)/100; used++;
  }
  return used === data.subjects.length ? sum : null;
}
function renderAnalysis() {
  const ranked = data.students.map(s=>({student:s,grade:studentWeighted(s)})).filter(x=>x.grade!==null).sort((a,b)=>a.grade-b.grade);
  document.getElementById("ranking-table").innerHTML = ranked.map((x,i)=>`<tr><td>${i+1}</td><td>${escapeHTML(x.student.name)}</td><td><strong>${x.grade.toFixed(3)}</strong></td></tr>`).join("");
  document.getElementById("ranking-empty").style.display = ranked.length ? "none" : "block";
  const subjectRows = data.subjects.map(s=>{
    const vals = data.students.map(st=>gradeValue(st.id,s.id)).filter(v=>v!=="").map(Number);
    return {subject:s,avg:vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null,count:vals.length};
  }).filter(x=>x.avg!==null);
  document.getElementById("subject-analysis").innerHTML = subjectRows.length ? subjectRows.map(x=>`<div class="analysis-row"><span>${escapeHTML(x.subject.name)} <small class="muted">(${x.count} grades)</small></span><strong>${x.avg.toFixed(3)}</strong></div>`).join("") : "No grades entered yet.";
  renderMatrix("analysis-matrix");
  const averages = ranked.map(x=>x.grade);
  document.getElementById("stat-average").textContent = averages.length ? (averages.reduce((a,b)=>a+b,0)/averages.length).toFixed(3) : "—";
  document.getElementById("stat-top").textContent = ranked[0]?.student.name || "—";
  document.getElementById("stat-top-grade").textContent = ranked[0] ? `Weighted grade: ${ranked[0].grade.toFixed(3)}` : "Add complete grades and valid weights";
}
function renderDashboardStats() {
  document.getElementById("stat-students").textContent = data.students.length;
  document.getElementById("stat-subjects").textContent = data.subjects.length;
}
function renderAll() { renderStudents(); renderSubjects(); renderGradeInputs(); renderAnalysis(); renderDashboardStats(); }
document.getElementById("export-report").addEventListener("click", () => {
  const rows = [["Rank","Student ID","Student Name","Weighted Grade"]];
  data.students.map(s=>({s,g:studentWeighted(s)})).filter(x=>x.g!==null).sort((a,b)=>a.g-b.g).forEach((x,i)=>rows.push([i+1,x.s.id,x.s.name,x.g.toFixed(3)]));
  if (rows.length===1) { toast("No complete student grades to export."); return; }
  const csv = rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a"); a.href=url; a.download="SPAS-Student-Report.csv"; a.click(); URL.revokeObjectURL(url);
});
renderAll();
