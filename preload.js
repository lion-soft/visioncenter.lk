
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("visionUpdater", {
  onUpdateAvailable: (callback) =>
    ipcRenderer.on("update-available", (_, data) => callback(data)),

  onDownloadProgress: (callback) =>
    ipcRenderer.on("download-progress", (_, data) => callback(data)),

  onUpdateDownloaded: (callback) =>
    ipcRenderer.on("update-downloaded", (_, data) => callback(data)),

  onUpdateError: (callback) =>
    ipcRenderer.on("update-error", (_, message) => callback(message)),

  installUpdate: () =>
    ipcRenderer.send("install-update")
});
