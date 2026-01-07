let tasks = [], nextId = 1;

const $ = id => document.getElementById(id);

const form = $('taskForm'),
  titleInput = $('title'),
  subjectInput = $('subject'),
  dueInput = $('due'),
  priorityInput = $('priority'),
  notesInput = $('notes'),
  taskBody = $('taskBody'),
  countText = $('countText'),
  statusMsg = $('statusMsg'),
  filterSubject = $('filterSubject'),
  searchText = $('searchText'),
  clearBtn = $('clearBtn'),
  sizeBox = $('sizeBox'),
  tipCard = $('tipCard'),
  tipText = $('tipText'),
  titleHint = $('titleHint');

const inputs = [titleInput, subjectInput, dueInput, priorityInput, notesInput];

const setStatus = t => statusMsg.textContent = t;

function formatDate(v){
  if(!v) return '';
  const d = new Date(v);
  if(Number.isNaN(d.getTime())) return v;
  const y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}

function validateTitle(){
  const v = titleInput.value.trim();
  const ok = v.length >= 3;
  titleHint.textContent = ok ? 'Required' : 'Title must be at least 3 characters';
  titleHint.classList.toggle('bad', !ok);
  return ok;
}

function render(){
  const s = filterSubject.value, q = searchText.value.trim().toLowerCase();
  const filtered = tasks.filter(t => (s === 'All' || t.subject === s) && (q === '' || t.title.toLowerCase().includes(q)));

  countText.textContent = `${filtered.length} task${filtered.length === 1 ? '' : 's'}`;
  taskBody.innerHTML = '';

  if(!filtered.length){
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="7">No tasks found.</td>`;
    taskBody.appendChild(tr);
    return;
  }

  filtered.forEach((t, i) => {
    const tr = document.createElement('tr');
    const pr = t.priority === 'High' ? 'high' : (t.priority === 'Medium' ? 'med' : 'low');
    const st = t.done ? 'done' : pr;
    const stLabel = t.done ? 'Done' : 'Active';

    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>
        <div>${t.title}</div>
        ${t.notes ? `<div class="muted" style="font-size:12px; margin-top:4px;">${t.notes}</div>` : ''}
      </td>
      <td>${t.subject}</td>
      <td>${formatDate(t.due)}</td>
      <td><span class="pill ${pr}">${t.priority}</span></td>
      <td><span class="pill ${st}">${stLabel}</span></td>
      <td>
        <div class="rowActions">
          <button class="linkBtn good" data-action="toggle" data-id="${t.id}">${t.done ? 'Undo' : 'Done'}</button>
          <button class="linkBtn" data-action="edit" data-id="${t.id}">Edit</button>
          <button class="linkBtn danger" data-action="delete" data-id="${t.id}">Delete</button>
        </div>
      </td>
    `;
    taskBody.appendChild(tr);
  });
}

function resetForm(){
  form.reset();
  titleHint.textContent = 'Required';
  titleHint.classList.remove('bad');
}

const getById = id => tasks.find(t => t.id === id);

function updateSizeBox(){
  sizeBox.textContent = `Width: ${window.innerWidth} px, Height: ${window.innerHeight} px`;
}

window.addEventListener('load', () => { updateSizeBox(); render(); setStatus('Ready.'); });
window.addEventListener('resize', updateSizeBox);

titleInput.addEventListener('keyup', validateTitle);

inputs.forEach(el => {
  el.addEventListener('focus', () => el.classList.add('focusedField'));
  el.addEventListener('blur', () => el.classList.remove('focusedField'));
});

tipCard.addEventListener('mouseover', () => {
  tipCard.classList.add('hovered');
  tipText.textContent = 'Nice. Now add a task and keep going.';
});
tipCard.addEventListener('mouseout', () => {
  tipCard.classList.remove('hovered');
  tipText.textContent = 'Move your mouse over this card.';
});

form.addEventListener('submit', e => {
  e.preventDefault();

  const okTitle = validateTitle();
  const title = titleInput.value.trim(), subject = subjectInput.value, due = dueInput.value, priority = priorityInput.value, notes = notesInput.value.trim();

  if(!okTitle || !subject || !due || !priority){ setStatus('Please fill all required fields.'); return; }

  tasks.unshift({ id: nextId++, title, subject, due, priority, notes, done: false });
  render();
  resetForm();
  setStatus('Task added.');
});

clearBtn.addEventListener('click', () => {
  if(!tasks.length){ alert('There is nothing to clear.'); return; }
  if(!confirm('Clear all tasks?')) return;
  tasks = [];
  render();
  setStatus('All tasks cleared.');
});

filterSubject.addEventListener('change', render);
searchText.addEventListener('keyup', render);

taskBody.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if(!btn) return;

  const action = btn.getAttribute('data-action');
  const id = Number(btn.getAttribute('data-id'));
  const t = getById(id);
  if(!t) return;

  if(action === 'toggle'){
    t.done = !t.done;
    render();
    setStatus(t.done ? 'Marked as done.' : 'Marked as active.');
    return;
  }

  if(action === 'delete'){
    if(!confirm('Delete this task?')) return;
    tasks = tasks.filter(x => x.id !== id);
    render();
    setStatus('Task deleted.');
    return;
  }

  if(action === 'edit'){
    const newTitle = prompt('Edit title:', t.title);
    if(newTitle === null) return;
    const v = newTitle.trim();
    if(v.length < 3){ alert('Title must be at least 3 characters.'); return; }
    t.title = v;
    render();
    setStatus('Task updated.');
  }
});
