/* غلاف Electron لتطبيق صانع الامتحانات: يعرض مجلد web كما هو دون تعديل عليه.
   يُقدَّم عبر بروتوكول app:// ليعمل fetch لملف القرآن والتخزين المحلي بشكل سليم. */
const { app, BrowserWindow, Menu, protocol, net, shell, dialog, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");

// لينوكس: تعذّر على بعض التوزيعات (أوبنتو 24 وما بعدها) تشغيل صندوق الحماية للـ AppImage؛ المحتوى محلي بالكامل فلا مخاطرة
if (process.platform === "linux") app.commandLine.appendSwitch("no-sandbox");

protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }
]);

const webDir = app.isPackaged ? path.join(process.resourcesPath, "web") : path.join(__dirname, "..", "web");
const HOME = "app://exam/index.html";
let win = null;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 900, minHeight: 600,
    backgroundColor: "#eef3f5",
    autoHideMenuBar: true,
    icon: path.join(__dirname, "build", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  win.loadURL(HOME);

  // الروابط الخارجية (مثل واتساب) تُفتح في المتصفح، ولا يخرج البرنامج عن صفحته
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("app://exam/")) {
      e.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });
  win.on("closed", () => { win = null; });
}

app.whenReady().then(() => {
  // تقديم ملفات web عبر app://exam/… مع منع الخروج من المجلد
  protocol.handle("app", req => {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p === "/" || p === "") p = "/index.html";
    const file = path.normalize(path.join(webDir, p));
    if (file !== webDir && !file.startsWith(webDir + path.sep)) return new Response("Forbidden", { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });

  // قائمة مختصرة: «تحرير» ضرورية على ماك لعمل نسخ/لصق/تراجع بالاختصارات، ولا تضرّ على غيره
  const isMac = process.platform === "darwin";
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(isMac ? [{ role: "appMenu" }] : []),
    { role: "editMenu" },
    { label: "عرض", submenu: [
      { role: "zoomIn" }, { role: "zoomOut" }, { role: "resetZoom" }, { type: "separator" }, { role: "togglefullscreen" }
    ] }
  ]));

  // حفظ الطباعة الحالية كملف PDF مباشرة (يقرأ #printArea بوسائط الطباعة)
  ipcMain.handle("save-pdf", async (event, name, landscape) => {
    const w = BrowserWindow.fromWebContents(event.sender);
    const safe = String(name || "exam").replace(/[\\/:*?"<>|]+/g, " ").trim() || "exam";
    const { canceled, filePath } = await dialog.showSaveDialog(w, {
      defaultPath: safe + ".pdf", filters: [{ name: "PDF", extensions: ["pdf"] }]
    });
    if (canceled || !filePath) return { ok: false, canceled: true };
    try {
      const data = await w.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true, landscape: !!landscape });
      fs.writeFileSync(filePath, data);
      return { ok: true, path: filePath };
    } catch (e) {
      return { ok: false, error: String(e && e.message || e) };
    }
  });

  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
