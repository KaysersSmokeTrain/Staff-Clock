const STORAGE_KEY = 'kaysers_staff_clock_records_v1';

function getRecords() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function record(action) {
  const staffName = document.getElementById('staffName').value.trim();
  const location = document.getElementById('location').value.trim();
  const message = document.getElementById('message');

  if (!staffName) {
    message.textContent = 'Please enter your staff name first.';
    message.className = 'message error';
    return;
  }

  const now = new Date();
  const entry = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    staffName,
    location,
    action,
    date: now.toLocaleDateString('en-AU'),
    time: now.toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    timestamp: now.toISOString()
  };

  const records = getRecords();
  records.push(entry);
  saveRecords(records);

  message.textContent = `${staffName} - ${action} saved at ${entry.time}`;
  message.className = 'message success';
}

function renderRecords() {
  const body = document.getElementById('recordsBody');
  if (!body) return;

  const query = (document.getElementById('search')?.value || '').toLowerCase();
  const records = getRecords()
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .filter(r => `${r.staffName} ${r.location} ${r.action}`.toLowerCase().includes(query));

  body.innerHTML = records.map(r => `
    <tr>
      <td>${escapeHtml(r.date)}</td>
      <td>${escapeHtml(r.time)}</td>
      <td>${escapeHtml(r.staffName)}</td>
      <td><strong>${escapeHtml(r.action)}</strong></td>
      <td>${escapeHtml(r.location || '-')}</td>
    </tr>
  `).join('') || '<tr><td colspan="5" class="empty">No records yet.</td></tr>';
}

function exportCSV() {
  const records = getRecords().sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const rows = [
    ['Date', 'Time', 'Staff', 'Action', 'Location/Event', 'Timestamp'],
    ...records.map(r => [r.date, r.time, r.staffName, r.action, r.location || '', r.timestamp])
  ];

  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'kaysers-staff-time-records.csv';
  link.click();
}

function clearRecords() {
  const ok = confirm('Are you sure you want to clear all staff records on this device?');
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  renderRecords();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
