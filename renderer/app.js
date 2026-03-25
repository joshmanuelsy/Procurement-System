'use strict';

let isEdit = false;
let delId  = null;

document.addEventListener('DOMContentLoaded', () => {
  setDate(); bindNav(); bindButtons(); loadRecent(); loadAll();
});

function setDate() {
  const el = document.getElementById('side-date');
  if (!el) return;
  const d = new Date();
  el.innerHTML =
    d.toLocaleDateString('en-PH', { weekday: 'long' }) + '<br>' +
    d.toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' });
}

function bindNav() {
  document.querySelectorAll('.navbtn').forEach(btn =>
    btn.addEventListener('click', () => nav(btn.dataset.p))
  );
}

function nav(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.navbtn').forEach(b => b.classList.remove('active'));
  document.getElementById('p-' + page)?.classList.add('active');
  document.querySelector(`.navbtn[data-p="${page}"]`)?.classList.add('active');
  if (page === 'requests') loadAll();
  if (page === 'dashboard') loadRecent();
}

function bindButtons() {
  document.getElementById('btn-min')  ?.addEventListener('click', () => api.winMin());
  document.getElementById('btn-max')  ?.addEventListener('click', () => api.winMax());
  document.getElementById('btn-close')?.addEventListener('click', () => api.winClose());

  document.getElementById('btn-export')?.addEventListener('click', doExport);
  document.getElementById('btn-add-dash')?.addEventListener('click', openAdd);
  document.getElementById('btn-add-req') ?.addEventListener('click', openAdd);

  document.getElementById('btn-view-records')  ?.addEventListener('click', openRecordsWindow);
  document.getElementById('btn-view-records-2')?.addEventListener('click', openRecordsWindow);

  document.getElementById('btn-view-all')?.addEventListener('click', () => nav('requests'));

  document.getElementById('btn-print-pr') ?.addEventListener('click', () => openPrintForm('PR'));
  document.getElementById('btn-print-rfs')?.addEventListener('click', () => openPrintForm('RFS'));

  document.getElementById('modal-x')     ?.addEventListener('click', closeModal);
  document.getElementById('modal-cancel')?.addEventListener('click', closeModal);
  document.getElementById('btn-save')    ?.addEventListener('click', saveReq);
  document.getElementById('modal-ov')    ?.addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

  document.getElementById('del-x')      ?.addEventListener('click', closeDel);
  document.getElementById('del-cancel') ?.addEventListener('click', closeDel);
  document.getElementById('del-ov')     ?.addEventListener('click', e => { if (e.target === e.currentTarget) closeDel(); });

  document.getElementById('form-modal-x')  ?.addEventListener('click', closeFormModal);
  document.getElementById('form-modal-ov') ?.addEventListener('click', e => { if (e.target === e.currentTarget) closeFormModal(); });

  document.getElementById('records-close')?.addEventListener('click', closeRecordsWindow);
  document.getElementById('records-ov')   ?.addEventListener('click', e => { if (e.target === e.currentTarget) closeRecordsWindow(); });

  document.getElementById('srch-inp') ?.addEventListener('input', loadAll);
  document.getElementById('flt-type') ?.addEventListener('change', loadAll);
  document.getElementById('flt-status')?.addEventListener('change', loadAll);
}

// ── RECENT TABLE ──
async function loadRecent() {
  const rows = (await api.getRequests({})).slice(0, 10);
  const tbody = document.getElementById('recent-body');
  if (!tbody) return;
  if (!rows.length) { tbody.innerHTML = emptyRow(7, 'No requests yet'); return; }
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${chip(r.type)}</td>
      <td style="font-family:monospace;font-size:12px">${r.number || '—'}</td>
      <td style="font-size:12px;color:#8492a6;white-space:nowrap">${fmtDate(r.date)}</td>
      <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.details || '—'}</td>
      <td style="font-variant-numeric:tabular-nums;font-weight:500">${r.amount ? '₱' + fmtNum(r.amount) : '—'}</td>
      <td>${pill(r.status)}</td>
      <td><div class="act-btns">
        <button class="btn-ed" data-id="${r.id}" title="Edit">✏</button>
        <button class="btn-rm" data-id="${r.id}" title="Delete">🗑</button>
        <button class="btn-print" data-id="${r.id}" title="Print Form">🖨️</button>
      </div></td>
    </tr>`).join('');
  bindTableActions(tbody);
}

// ── ALL REQUESTS TABLE ──
async function loadAll() {
  const rows = await api.getRequests({
    search: document.getElementById('srch-inp')?.value  || '',
    type:   document.getElementById('flt-type')?.value  || '',
    status: document.getElementById('flt-status')?.value || '',
  });
  const tbody = document.getElementById('all-body');
  const foot  = document.getElementById('tbl-foot');
  if (!tbody) return;
  if (!rows.length) { tbody.innerHTML = emptyRow(10, 'No entries match your filters'); if (foot) foot.textContent = ''; return; }
  tbody.innerHTML = rows.map((r, i) => `
    <tr>
      <td style="color:#aab;font-size:12px">${i + 1}</td>
      <td>${chip(r.type)}</td>
      <td style="font-family:monospace;font-size:12px">${r.number || '—'}</td>
      <td style="font-size:12px;color:#8492a6;white-space:nowrap">${fmtDate(r.date)}</td>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(r.details)}">${r.details || '—'}</td>
      <td style="font-variant-numeric:tabular-nums;font-weight:500">${r.amount ? '₱' + fmtNum(r.amount) : '—'}</td>
      <td>${r.requester || '—'}</td>
      <td style="font-size:12px;color:#8492a6">${r.fund_source || '—'}</td>
      <td>${pill(r.status)}</td>
      <td><div class="act-btns">
        <button class="btn-ed" data-id="${r.id}" title="Edit">✏</button>
        <button class="btn-rm" data-id="${r.id}" title="Delete">🗑</button>
        <button class="btn-print" data-id="${r.id}" title="Print Form">🖨️</button>
      </div></td>
    </tr>`).join('');
  bindTableActions(tbody);
  if (foot) foot.textContent = `${rows.length} entr${rows.length === 1 ? 'y' : 'ies'}`;
}

function bindTableActions(tbody) {
  tbody.querySelectorAll('.btn-ed').forEach(btn =>
    btn.addEventListener('click', () => openEdit(parseInt(btn.dataset.id)))
  );
  tbody.querySelectorAll('.btn-rm').forEach(btn =>
    btn.addEventListener('click', () => askDel(parseInt(btn.dataset.id)))
  );
  tbody.querySelectorAll('.btn-print').forEach(btn =>
    btn.addEventListener('click', () => printRequest(parseInt(btn.dataset.id)))
  );
}

// ── HELPERS ──
function chip(t) {
  return t === 'PR'
    ? '<span class="chip chip-pr">PR</span>'
    : '<span class="chip chip-rfs">RFS</span>';
}
function pill(s) {
  if (!s) return '';
  const l = s.toLowerCase();
  let c = 'p-def';
  if      (l.includes('complet'))                                         c = 'p-ok';
  else if (l.includes('cancel'))                                          c = 'p-can';
  else if (l.includes('process') || l.includes('deliver') || l.includes('qrtr')) c = 'p-prog';
  else if (l.includes('pending') || l.includes('no update'))              c = 'p-pend';
  return `<span class="pill ${c}">${s}</span>`;
}
function fmtDate(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return d; }
}
function fmtNum(n) { return Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2 }); }
function esc(s)    { return (s || '').replace(/"/g, '&quot;'); }
function gv(id)    { return document.getElementById(id)?.value || ''; }
function sv(id, v) { const el = document.getElementById(id); if (el) el.value = v ?? ''; }
function emptyRow(cols, msg) {
  return `<tr><td colspan="${cols}"><div class="empty"><p>📭 ${msg}</p></div></td></tr>`;
}
function cell(v) { return `<td>${v || '—'}</td>`; }

// ── RECORDS WINDOW ──
async function openRecordsWindow() {
  const rows = await api.getRequests({});
  const tbody = document.getElementById('rec-tbody');
  if (!tbody) return;

  const pr  = rows.filter(r => r.type === 'PR');
  const rfs = rows.filter(r => r.type === 'RFS');

  function buildDataRows(list) {
    if (!list.length) return `<tr class="data-row"><td colspan="24" style="text-align:center;color:#8492a6;padding:14px;">No entries</td></tr>`;
    return list.map((r, i) => `
      <tr class="data-row">
        <td style="text-align:center;color:#8492a6;font-size:10px;">${i + 1}</td>
        <td>${chip(r.type)}</td>
        <td style="font-family:monospace;font-size:10px;">${r.number || '—'}</td>
        <td style="font-size:10px;color:#64748b;">${fmtDate(r.date)}</td>
        <td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;" title="${esc(r.details)}">${r.details || '—'}</td>
        <td style="text-align:right;">${r.amount ? '₱' + fmtNum(r.amount) : '—'}</td>
        <td style="text-align:right;color:#64748b;">${r.revised_amount ? '₱' + fmtNum(r.revised_amount) : '—'}</td>
        ${cell(r.requester)}
        ${cell(r.fund_source)}
        ${cell(r.submitted_online)}
        ${cell(r.forwarded_ro)}
        ${cell(r.received_to)}
        ${cell(r.received_fas)}
        ${cell(r.fas_supplies_del)}
        ${cell(r.fas_tracked_recv)}
        ${cell(r.pc_rfq_processed)}
        ${cell(r.pc_sales_invoice)}
        ${cell(r.ro_rfq_submitted)}
        ${cell(r.ro_po_received)}
        ${cell(r.ro_po_submitted)}
        ${cell(r.ro_supplies_del)}
        ${cell(r.ro_iar_billing)}
        <td>${pill(r.status)}</td>
        <td>
          <div class="act-btns">
            <button class="btn-ed rec-edit" data-id="${r.id}" title="Edit">✏</button>
            <button class="btn-rm rec-del"  data-id="${r.id}" title="Delete">🗑</button>
          </div>
        </td>
      </tr>`).join('');
  }

  tbody.innerHTML = `
    <tr class="cat-pr"><td colspan="24">📋 PURCHASE REQUESTS (PR) — ${pr.length} entr${pr.length===1?'y':'ies'}</td></tr>
    ${buildDataRows(pr)}
    <tr class="spacer"><td colspan="24"></td></tr>
    <tr class="cat-rfs"><td colspan="24">🔧 REQUESTS FOR SERVICE (RFS) — ${rfs.length} entr${rfs.length===1?'y':'ies'}</td></tr>
    ${buildDataRows(rfs)}
  `;

  tbody.querySelectorAll('.rec-edit').forEach(btn =>
    btn.addEventListener('click', () => { closeRecordsWindow(); openEdit(parseInt(btn.dataset.id)); })
  );
  tbody.querySelectorAll('.rec-del').forEach(btn =>
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this entry?')) return;
      await api.deleteRequest(parseInt(btn.dataset.id));
      toast('Entry deleted.', '🗑'); loadRecent(); loadAll(); openRecordsWindow();
    })
  );

  const el = document.getElementById('rec-summary');
  if (el) el.textContent = `${rows.length} total · ${pr.length} PR · ${rfs.length} RFS`;

  document.getElementById('records-ov').classList.add('open');
}

function closeRecordsWindow() {
  document.getElementById('records-ov').classList.remove('open');
}

// ── OPEN ADD ──
function openAdd() {
  isEdit = false;
  sv('edit-id', '');
  document.getElementById('modal-title').textContent = 'New Request';
  document.getElementById('btn-save').textContent = 'Save Entry';
  [
    'f-num','f-req','f-det','f-amt','f-rev','f-fund','f-sub-online',
    'f-fro','f-rto','f-rfas',
    'f-fas-sup','f-fas-trk',
    'f-pc-rfq','f-pc-inv',
    'f-ro-rfq','f-ro-por','f-ro-pos','f-ro-sup','f-ro-iar'
  ].forEach(id => sv(id, ''));
  sv('f-type',   'PR');
  sv('f-status', 'Pending');
  sv('f-date',   new Date().toISOString().split('T')[0]);
  document.getElementById('modal-ov').classList.add('open');
}

// ── OPEN EDIT ──
async function openEdit(id) {
  const r = await api.getRequestById(id);
  if (!r) return;
  isEdit = true;
  sv('edit-id', id);
  document.getElementById('modal-title').textContent = 'Edit Request';
  document.getElementById('btn-save').textContent = 'Update Entry';

  sv('f-type',       r.type);
  sv('f-num',        r.number);
  sv('f-date',       r.date);
  sv('f-req',        r.requester);
  sv('f-det',        r.details);
  sv('f-amt',        r.amount);
  sv('f-rev',        r.revised_amount);
  sv('f-fund',       r.fund_source);
  sv('f-sub-online', r.submitted_online);
  sv('f-fro',        r.forwarded_ro);
  sv('f-rto',        r.received_to);
  sv('f-rfas',       r.received_fas);
  sv('f-fas-sup',    r.fas_supplies_del);
  sv('f-fas-trk',    r.fas_tracked_recv);
  sv('f-pc-rfq',     r.pc_rfq_processed);
  sv('f-pc-inv',     r.pc_sales_invoice);
  sv('f-ro-rfq',     r.ro_rfq_submitted);
  sv('f-ro-por',     r.ro_po_received);
  sv('f-ro-pos',     r.ro_po_submitted);
  sv('f-ro-sup',     r.ro_supplies_del);
  sv('f-ro-iar',     r.ro_iar_billing);
  sv('f-status',     r.status);

  document.getElementById('modal-ov').classList.add('open');
}

function closeModal() { document.getElementById('modal-ov').classList.remove('open'); }

// ── SAVE ──
async function saveReq() {
  const details = gv('f-det').trim();
  if (!details) { toast('Please enter a description.', '⚠️'); return; }

  const data = {
    type:             gv('f-type'),
    number:           gv('f-num').trim(),
    date:             gv('f-date'),
    requester:        gv('f-req').trim(),
    details,
    amount:           parseFloat(gv('f-amt'))  || 0,
    revised_amount:   parseFloat(gv('f-rev'))  || 0,
    fund_source:      gv('f-fund').trim(),
    submitted_online: gv('f-sub-online').trim(),
    forwarded_ro:     gv('f-fro').trim(),
    received_to:      gv('f-rto').trim(),
    received_fas:     gv('f-rfas').trim(),
    fas_supplies_del: gv('f-fas-sup').trim(),
    fas_tracked_recv: gv('f-fas-trk').trim(),
    pc_rfq_processed: gv('f-pc-rfq').trim(),
    pc_sales_invoice: gv('f-pc-inv').trim(),
    ro_rfq_submitted: gv('f-ro-rfq').trim(),
    ro_po_received:   gv('f-ro-por').trim(),
    ro_po_submitted:  gv('f-ro-pos').trim(),
    ro_supplies_del:  gv('f-ro-sup').trim(),
    ro_iar_billing:   gv('f-ro-iar').trim(),
    status:           gv('f-status'),
  };

  if (isEdit) {
    data.id = parseInt(gv('edit-id'));
    await api.updateRequest(data);
    toast('Request updated!', '✅');
  } else {
    await api.addRequest(data);
    toast('Request saved!', '✅');
  }

  closeModal(); loadRecent(); loadAll();
}

// ── DELETE ──
function askDel(id) {
  delId = id;
  document.getElementById('del-ov').classList.add('open');
  const btn = document.getElementById('btn-del-ok');
  const fresh = btn.cloneNode(true);
  btn.parentNode.replaceChild(fresh, btn);
  fresh.addEventListener('click', async () => {
    await api.deleteRequest(delId);
    closeDel(); loadRecent(); loadAll(); toast('Entry deleted.', '🗑');
  });
}
function closeDel() { document.getElementById('del-ov').classList.remove('open'); delId = null; }

// ── EXPORT ──
async function doExport() {
  const r = await api.exportExcel();
  toast(r.ok ? 'Excel exported!' : 'Export cancelled.', r.ok ? '📊' : 'ℹ️');
}

// ── PRINT FORMS ──
async function openPrintForm(formType) {
  try {
    const result = await api.readPrintForm(formType);
    if (!result.ok) { toast('Form not found: ' + (result.error || ''), '❌'); return; }
    const formModal = document.getElementById('form-modal-content');
    if (formModal) {
      formModal.innerHTML = result.content;
      formModal.querySelectorAll('script').forEach(old => {
        const s = document.createElement('script');
        s.text = old.text;
        document.body.appendChild(s).parentNode.removeChild(s);
      });
      document.getElementById('form-modal-ov').classList.add('open');
    }
  } catch(e) { toast('Error loading form: ' + e.message, '❌'); }
}
function closeFormModal() { document.getElementById('form-modal-ov').classList.remove('open'); }

function waitForElement(selector, timeout = 2000) {
  return new Promise(resolve => {
    if (document.querySelector(selector)) return resolve(document.querySelector(selector));
    const obs = new MutationObserver(() => {
      if (document.querySelector(selector)) { obs.disconnect(); resolve(document.querySelector(selector)); }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => { obs.disconnect(); resolve(null); }, timeout);
  });
}

async function printRequest(id) {
  try {
    const r = await api.getRequestById(id);
    if (!r) { toast('Request not found.', '❌'); return; }
    await openPrintForm(r.type);
    if (r.type === 'PR') {
      const prNo = await waitForElement('#pr-no'); if (prNo) sv('pr-no', r.number);
      const prDate = await waitForElement('#pr-date'); if (prDate) sv('pr-date', r.date);
      const fundSrc = await waitForElement('#fund-src'); if (fundSrc) sv('fund-src', r.fund_source);
      const reqName = await waitForElement('#req-name'); if (reqName) sv('req-name', r.requester);
    } else {
      const rfsNo = await waitForElement('#rfs-no'); if (rfsNo) sv('rfs-no', r.number);
      const rfsDate = await waitForElement('#rfs-date'); if (rfsDate) sv('rfs-date', r.date);
    }
  } catch(e) { toast('Error opening form: ' + e.message, '❌'); }
}

// ── TOAST ──
function toast(msg, icon = '✅') {
  const el = document.getElementById('toast');
  document.getElementById('t-msg').textContent = msg;
  document.getElementById('t-icon').textContent = icon;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3000);
}