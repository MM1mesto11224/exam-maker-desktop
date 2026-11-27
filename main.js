"use strict";
const { app, BrowserWindow, Menu, protocol, shell, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const { resolveWebPath, mimeFor } = require("./lib/serve");

const WEB = path.join(__dirname, "web");
const START_URL = "app://exam/index.html";

/* بروتوكول app:// يجعل الصفحة تعمل كموقع حقيقي: fetch وIndexedDB وlocalStorage تعمل بثبات
   (مع file:// يفشل fetch لملف القرآن، وهذا كان سبب فشل الاستيراد). */
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }
]);

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 900, minHeight: 600, show: false,
    autoHideMenuBar: true, backgroundColor: "#eef3f5",
    icon: path.join(WEB, "icons", "icon-512.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.once("ready-to-show", () => win.show());
  win.loadURL(START_URL);

  // الروابط الخارجية (واتساب، Tanzil…) تُفتح في المتصفح لا داخل النافذة
  const external = url => /^(https?:|mailto:)/i.test(url);
  win.webContents.setWindowOpenHandler(({ url }) => { if (external(url)) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("app://")) { e.preventDefault(); if (external(url)) shell.openExternal(url); } });

  // قائمة نقر يمين للنسخ واللصق في المحرّر
  win.webContents.on("context-menu", (_e, p) => {
    if (!p.isEditable && !p.selectionText) return;
    Menu.buildFromTemplate([
      { label: "تراجع", role: "undo", enabled: p.isEditable }, { label: "إعادة", role: "redo", enabled: p.isEditable }, { type: "separator" },
      { label: "قص", role: "cut", enabled: p.isEditable }, { label: "نسخ", role: "copy" }, { label: "لصق", role: "paste", enabled: p.isEditable },
      { type: "separator" }, { label: "تحديد الكل", role: "selectAll" }
    ]).popup();
  });

  // تكبير/تصغير وملء الشاشة
  win.webContents.on("before-input-event", (e, i) => {
    if (i.type !== "keyDown") return;
    const wc = win.webContents;
    if (i.key === "F11") { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (i.control && (i.key === "=" || i.key === "+")) { wc.setZoomLevel(wc.getZoomLevel() + 0.5); e.preventDefault(); }
    else if (i.control && i.key === "-") { wc.setZoomLevel(wc.getZoomLevel() - 0.5); e.preventDefault(); }
    else if (i.control && i.key === "0") { wc.setZoomLevel(0); e.preventDefault(); }
  });

  // حفظ Word / Excel / JSON: نافذة «حفظ باسم» المعتادة، ثم إظهار الملف في المجلد
  win.webContents.session.on("will-download", (_e, item) => {
    item.once("done", (_ev, state) => { if (state === "completed") shell.showItemInFolder(item.getSavePath()); });
  });
  win.on("closed", () => { win = null; });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.setAppUserModelId("com.exammaker.desktop");
  Menu.setApplicationMenu(null);

  app.whenReady().then(() => {
    protocol.handle("app", async req => {
      const file = resolveWebPath(WEB, req.url);
      if (!file) return new Response("Forbidden", { status: 403 });
      try {
        const data = await fs.promises.readFile(file);
        return new Response(data, { headers: { "content-type": mimeFor(file), "cache-control": "no-store" } });
      } catch (e) { return new Response("Not found", { status: 404 }); }
    });
    ipcMain.handle("quran:read", () => fs.promises.readFile(path.join(WEB, "data", "quran-uthmani.txt")));
    createWindow();
    app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  });
  app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
}
