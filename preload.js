const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Window controls
  winMin: () => ipcRenderer.send('win-min'),
  winMax: () => ipcRenderer.send('win-max'),
  winClose: () => ipcRenderer.send('win-close'),

  // Database operations
  getRequests: (filters) => ipcRenderer.invoke('get-requests', filters),
  getRequestById: (id) => ipcRenderer.invoke('get-request-by-id', id),
  addRequest: (data) => ipcRenderer.invoke('add-request', data),
  updateRequest: (data) => ipcRenderer.invoke('update-request', data),
  deleteRequest: (id) => ipcRenderer.invoke('delete-request', id),

  // Excel export / open
  exportExcel: () => ipcRenderer.invoke('export-excel'),
  openExcel: () => ipcRenderer.invoke('open-excel'),

  // Print forms (read file via main process)
  readPrintForm: (formType) => ipcRenderer.invoke('read-print-form', formType)
});