"use strict";
const { contextBridge, ipcRenderer } = require("electron");
/* جسر صغير وآمن: قراءة ملف القرآن المضمَّن مباشرة من القرص (احتياطًا إن تعذّر fetch) */
contextBridge.exposeInMainWorld("desktop", {
  isDesktop: true,
  readQuran: () => ipcRenderer.invoke("quran:read")
});
