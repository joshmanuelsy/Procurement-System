const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs   = require('fs');
const XLSX = require('xlsx');

// ── DATABASE (sql.js) ──
let db, SQL;
const dbPath = () => path.join(app.getPath('userData'), 'requests.db');

function saveDB() {
  const data = db.export();
  fs.writeFileSync(dbPath(), Buffer.from(data));
}

async function initDB() {
  SQL = await require('sql.js')();
  if (fs.existsSync(dbPath())) {
    db = new SQL.Database(fs.readFileSync(dbPath()));
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS requests (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      type             TEXT NOT NULL,
      number           TEXT,
      date             TEXT,
      details          TEXT,
      amount           REAL DEFAULT 0,
      revised_amount   REAL DEFAULT 0,
      requester        TEXT,
      fund_source      TEXT,
      submitted_online TEXT,
      forwarded_ro     TEXT,
      received_to      TEXT,
      received_fas     TEXT,
      fas_supplies_del TEXT,
      fas_tracked_recv TEXT,
      pc_rfq_processed TEXT,
      pc_sales_invoice TEXT,
      ro_rfq_submitted TEXT,
      ro_po_received   TEXT,
      ro_po_submitted  TEXT,
      ro_supplies_del  TEXT,
      ro_iar_billing   TEXT,
      status           TEXT DEFAULT 'Pending',
      created_at       TEXT DEFAULT (datetime('now','localtime'))
    );
  `);

  // Safe migration — add new columns if upgrading from old schema
  [
    'submitted_online','fas_supplies_del','fas_tracked_recv',
    'pc_rfq_processed','pc_sales_invoice',
    'ro_rfq_submitted','ro_po_received','ro_po_submitted',
    'ro_supplies_del','ro_iar_billing'
  ].forEach(col => {
    try { db.run(`ALTER TABLE requests ADD COLUMN ${col} TEXT`); } catch(e) {}
  });

  // Seed if empty
  const count = db.exec("SELECT COUNT(*) c FROM requests")[0]?.values[0][0] ?? 0;
  if (count === 0) {
    const ins = db.prepare(`
      INSERT INTO requests
        (type,number,date,details,amount,revised_amount,requester,fund_source,
         submitted_online,forwarded_ro,received_to,received_fas,
         fas_supplies_del,fas_tracked_recv,pc_rfq_processed,pc_sales_invoice,
         ro_rfq_submitted,ro_po_received,ro_po_submitted,ro_supplies_del,ro_iar_billing,status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `);
    [
      ['PR','AKL-2026-01-002','2026-01-05',
       'Gasoline (1st Qrtr)',8500,0,'ERRPanagsagan','General Fund',
       '01/08/2026','N/A','','01/08/2026',
       'N/A','01/08/2026','N/A','',
       'N/A','','','','',
       'To be processed monthly'],
      ['PR','AKL-2026-01-003','2026-01-05',
       'Drinking Water (1st Qrtr)',900,0,'ERRPanagsagan','Petty cash',
       '01/08/2026','N/A','','01/08/2026',
       'N/A','01/08/2026','N/A','',
       'N/A','','','','',
       'To be processed monthly'],
      ['PR','AKL-2026-01-015','2026-01-13',
       'Office Supplies 1st Quarter',25000,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '02/13/2026-1st batch','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-016','2026-01-13',
       'Car Supplies 1st Quarter',16000,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-035','2026-01-13',
       'ICT Supplies 1st Quarter',21000,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-020','2026-04-01',
       'Office Supplies 2nd Quarter',13260,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-029','2026-04-01',
       'ICT Supplies 2nd Quarter',14600,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['RFS','AKL-2026-01-036','2026-04-01',
       'Glass Board',15000,0,'ERRPanagsagan','General Fund',
       '01/15/2026','01/22/2026','','01/15/2026',
       'N/A','01/15/2026','N/A','',
       '01/15/2026','02/02/2026','02/03/2026','02/19/2026','02/23/2026',
       ''],
      ['PR','AKL-2026-01-027','2026-07-01',
       'Office Supplies 3rd Quarter',15890,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-021','2026-07-01',
       'ICT Supplies 3rd Quarter',5100,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-053','2026-07-01',
       'Medicine Supplies',640,0,'ERRPanagsagan','General Fund',
       '01/16/2026','01/22/2026','','01/16/2026',
       '','01/16/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-030','2026-10-01',
       'Office Supplies 4th Quarter',550,0,'ERRPanagsagan','General Fund',
       '01/14/2026','01/22/2026','','01/14/2026',
       '','01/14/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-087','2026-01-20',
       'Vacuum Cleaner',6000,0,'ERRPanagsagan','2026 SETUP PMB',
       '01/20/2026','N/A','','01/20/2026',
       'N/A','01/20/2026','N/A','',
       '01/30/2026','02/27/2026','02/23/2026','03/04/2026','03/10/2026',
       ''],
      ['PR','AKL-2026-01-116','2026-01-22',
       'P-trap, light bulbs',1500,0,'ERRPanagsagan','Petty cash',
       '01/22/2026','N/A','','01/22/2026',
       'N/A','01/22/2026','N/A','02/27/2026',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-117','2026-01-22',
       'Coolant, power steering fluid',1000,0,'ERRPanagsagan','Petty cash',
       '01/22/2026','N/A','','01/22/2026',
       'N/A','01/22/2026','02/23/2026','02/27/2026',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-01-121','2026-01-22',
       'Plane Tickets: DRRG (Jan 26-29, 2026)',13000,0,'DRRGubatanga','DRRG GPC',
       '01/23/2026','N/A','','01/23/2026',
       'N/A','01/23/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-02-157','2026-01-30',
       'Plane Tickets: DRRG (Jan 26-29, 2026)',9000,0,'DRRGubatanga','DRRG GPC',
       '02/02/2026','N/A','','02/02/2026',
       'N/A','02/02/2026','N/A','',
       'N/A','','','','',
       ''],
      ['PR','AKL-2026-02-172','2026-02-02',
       'Meals for Orientation for 2026 UG',3240,2700,'ERRPanagsagan','2026 DOST-SEI in R6',
       'c/o STHDRDS','02/03/2026 thru AUD','02/03/2026','02/05/2026',
       'N/A','02/05/2026','N/A','',
       'N/A','','','02/18/2026','03/06/2026',
       'Cash Advance for liquidation'],
      ['PR','AKL-2026-02-173','2026-02-02',
       'Gasoline for 2026 UG',4800,0,'ERRPanagsagan','2026 DOST-SEI in R6',
       'c/o STHDRDS','02/03/2026 thru AUD','02/03/2026','02/05/2026',
       'N/A','02/05/2026','N/A','',
       'N/A','','','2/21-22/26','03/06/2026',
       'Cash Advance for liquidation'],
      ['PR','AKL-2026-02-182','2026-02-09',
       'Meals for Scholars Volunteer',1500,0,'ERRPanagsagan','2026 DOST-SEI in R6',
       '02/09/2026','N/A','','02/10/2026',
       'N/A','02/10/2026','N/A','',
       'N/A','','','2/21-22/26','03/06/2026',
       'Cash Advance for liquidation'],
      ['RFS','AKL-2026-02-212','2026-02-16',
       'Rental for Hauling for pulled-out Equipment (RF)',30000,0,'ERRPanagsagan','2026 SETUP PMB',
       '02/19/2026','N/A','','02/19/2026',
       'N/A','02/19/2026','N/A','',
       '02/19/2026','03/11/2026','','','',
       ''],
      ['RFS','AKL-2026-02-213','2026-02-06',
       'Maintenance of Aklan PSTO Vehicle (Ford Everest)',9000,0,'JVGubatanga','2026 SETUP PMB',
       '02/19/2026','N/A','','02/19/2026',
       'N/A','02/19/2026','N/A','',
       '02/19/2026','','','','',
       ''],
      ['PR','AKL-2026-02-245','2026-03-03',
       'Snacks for STSS Training',3750,0,'ERRPanagsagan','2026 iSTS',
       '03/04/2026','N/A','','03/04/2026',
       'N/A','03/04/2026','N/A','',
       '03/06/2026','','','','',
       ''],
      ['RFS','AKL-2026-03-275','2026-03-12',
       'Maintenance of DOST Aklan Aircons',10000,0,'ERRPanagsagan','2026 General Fund',
       '03/12/2026','N/A','','03/12/2026',
       'N/A','03/12/2026','N/A','',
       '','','','','',
       ''],
      ['PR','','2026-03-17',
       'Promotional Materials',5000,0,'ERRPanagsagan','2026 AI Fund',
       '03/17/2026','N/A','','',
       '','','','',
       '','','','','',
       ''],
    ].forEach(r => ins.run(r));
    ins.free();
    saveDB();
  }
}

function queryAll(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const out = [];
    while (stmt.step()) out.push(stmt.getAsObject());
    stmt.free();
    return out;
  } catch(e) { console.error(e); return []; }
}
function queryOne(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const r = stmt.step() ? stmt.getAsObject() : null;
    stmt.free();
    return r;
  } catch(e) { console.error(e); return null; }
}

// ── EXCEL BUILDER ──
function buildWorkbook() {
  const rows = queryAll('SELECT * FROM requests ORDER BY date ASC');
  const ws = XLSX.utils.aoa_to_sheet([
    ['TRACKING of REQUESTS – PSTC-AKLAN, DOST Regional Office VI'],
    [],
    ['Request','','','','','','','','DATE RECORD','','','','','','','','','','','','','Status/Remarks'],
    ['Type (PR/RFS)','Number','Date','Details','Amount (PhP)','Revised Amount (PhP)',
     'Requested By:','Fund Source (Petty Cash, Industry, CEST, etc.)',
     'Submitted Online','Forwarded to RO/Through','Received by TO','Received by FAS',
     'Supplies Delivered (FAS)','Tracked Received (FAS)',
     'RFQ Processed','Sales Invoice/ARE',
     'RFQ Submitted','PO Received','PO Submitted','Supplies Delivered','IAR/Billing Submitted',
     'Status/Remarks'],
    ...rows.map(r => [
      r.type, r.number, r.date, r.details, r.amount, r.revised_amount,
      r.requester, r.fund_source,
      r.submitted_online, r.forwarded_ro, r.received_to, r.received_fas,
      r.fas_supplies_del, r.fas_tracked_recv,
      r.pc_rfq_processed, r.pc_sales_invoice,
      r.ro_rfq_submitted, r.ro_po_received, r.ro_po_submitted, r.ro_supplies_del, r.ro_iar_billing,
      r.status
    ])
  ]);
  ws['!cols'] = [
    {wch:10},{wch:16},{wch:12},{wch:36},{wch:12},{wch:14},
    {wch:18},{wch:22},{wch:14},{wch:20},{wch:14},{wch:14},
    {wch:18},{wch:18},{wch:14},{wch:18},
    {wch:14},{wch:12},{wch:12},{wch:16},{wch:28},{wch:30}
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, new Date().getFullYear().toString());
  return wb;
}

// ── WINDOW ──
let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 960, minHeight: 640,
    frame: false, backgroundColor: '#0a0e1a', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
}

app.whenReady().then(async () => {
  await initDB(); createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

// ── IPC ──
ipcMain.handle('get-requests', async (_, f = {}) => {
  let sql = 'SELECT * FROM requests WHERE 1=1'; const p = [];
  if (f.type)   { sql += ' AND type=?'; p.push(f.type); }
  if (f.status) { sql += ' AND status LIKE ?'; p.push(`%${f.status}%`); }
  if (f.search) {
    sql += ' AND (details LIKE ? OR number LIKE ? OR requester LIKE ? OR fund_source LIKE ?)';
    const s = `%${f.search}%`; p.push(s,s,s,s);
  }
  return queryAll(sql + ' ORDER BY id DESC', p);
});

ipcMain.handle('get-request-by-id', async (_, id) => queryOne('SELECT * FROM requests WHERE id=?',[id]));

ipcMain.handle('get-stats', async () => {
  const n = sql => queryOne(sql)?.c ?? 0;
  return {
    total:     n("SELECT COUNT(*) c FROM requests"),
    pr:        n("SELECT COUNT(*) c FROM requests WHERE type='PR'"),
    rfs:       n("SELECT COUNT(*) c FROM requests WHERE type='RFS'"),
    completed: n("SELECT COUNT(*) c FROM requests WHERE status LIKE '%omplet%'"),
    pending:   n("SELECT COUNT(*) c FROM requests WHERE status NOT LIKE '%omplet%' AND status NOT LIKE '%ancel%'"),
    cancelled: n("SELECT COUNT(*) c FROM requests WHERE status LIKE '%ancel%'"),
    totalAmt:  queryOne("SELECT COALESCE(SUM(amount),0) c FROM requests WHERE type='PR'")?.c ?? 0,
    monthly:   queryAll(`SELECT strftime('%Y-%m',date) month,COUNT(*) count,type FROM requests WHERE date>=date('now','-6 months') GROUP BY month,type ORDER BY month`),
  };
});

const FULL_FIELDS = `type,number,date,details,amount,revised_amount,requester,fund_source,
  submitted_online,forwarded_ro,received_to,received_fas,
  fas_supplies_del,fas_tracked_recv,pc_rfq_processed,pc_sales_invoice,
  ro_rfq_submitted,ro_po_received,ro_po_submitted,ro_supplies_del,ro_iar_billing,status`;

const FULL_PARAMS = (d) => [
  d.type,d.number,d.date,d.details,d.amount,d.revised_amount,d.requester,d.fund_source,
  d.submitted_online||'',d.forwarded_ro||'',d.received_to||'',d.received_fas||'',
  d.fas_supplies_del||'',d.fas_tracked_recv||'',d.pc_rfq_processed||'',d.pc_sales_invoice||'',
  d.ro_rfq_submitted||'',d.ro_po_received||'',d.ro_po_submitted||'',d.ro_supplies_del||'',d.ro_iar_billing||'',
  d.status
];

ipcMain.handle('add-request', async (_, d) => {
  db.run(`INSERT INTO requests (${FULL_FIELDS}) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, FULL_PARAMS(d));
  const id = db.exec("SELECT last_insert_rowid() id")[0].values[0][0];
  saveDB();
  return queryOne('SELECT * FROM requests WHERE id=?',[id]);
});

ipcMain.handle('update-request', async (_, d) => {
  db.run(`UPDATE requests SET
    type=?,number=?,date=?,details=?,amount=?,revised_amount=?,requester=?,fund_source=?,
    submitted_online=?,forwarded_ro=?,received_to=?,received_fas=?,
    fas_supplies_del=?,fas_tracked_recv=?,pc_rfq_processed=?,pc_sales_invoice=?,
    ro_rfq_submitted=?,ro_po_received=?,ro_po_submitted=?,ro_supplies_del=?,ro_iar_billing=?,status=?
    WHERE id=?`, [...FULL_PARAMS(d), d.id]);
  saveDB();
  return queryOne('SELECT * FROM requests WHERE id=?',[d.id]);
});

ipcMain.handle('delete-request', async (_, id) => {
  db.run('DELETE FROM requests WHERE id=?',[id]); saveDB(); return {ok:true};
});

ipcMain.handle('export-excel', async () => {
  const { filePath } = await dialog.showSaveDialog(win, {
    title:'Export to Excel',
    defaultPath: path.join(app.getPath('documents'),'Tracking of Requests.xlsx'),
    filters:[{name:'Excel',extensions:['xlsx']}],
  });
  if (!filePath) return {ok:false};
  XLSX.writeFile(buildWorkbook(), filePath);
  shell.showItemInFolder(filePath);
  return {ok:true};
});

ipcMain.handle('open-excel', async () => {
  const filePath = path.join(app.getPath('documents'),'Tracking of Requests.xlsx');
  XLSX.writeFile(buildWorkbook(), filePath);
  shell.openPath(filePath);
  return {ok:true};
});

ipcMain.handle('read-print-form', async (_, formType) => {
  const f = path.join(__dirname,'renderer', formType==='PR'?'purchaserequest.html':'requestservce.html');
  if (!fs.existsSync(f)) return {ok:false,error:'File not found'};
  return {ok:true,content:fs.readFileSync(f,'utf-8')};
});

ipcMain.on('win-min',   () => win.minimize());
ipcMain.on('win-max',   () => win.isMaximized() ? win.unmaximize() : win.maximize());
ipcMain.on('win-close', () => win.close());