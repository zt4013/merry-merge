// Merry Merge! 桌面单机版 Electron 入口（100% 本地离线、无外部联网请求）
const path = require('node:path');
const { app, BrowserWindow, Menu, session, shell } = require('electron');

function createWindow() {
  const win = new BrowserWindow({
    width: 1120,
    height: 820,
    minWidth: 420,
    minHeight: 680,
    title: '🎄 合成大圣诞树 · Merry Merge!',
    backgroundColor: '#0b2429',
    icon: path.join(__dirname, '..', 'icons', 'icon-512.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // 彻底屏蔽一切外部网络请求，保证 100% 本地离线零遥测
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const allowed =
      details.url.startsWith('file://') ||
      details.url.startsWith('data:') ||
      details.url.startsWith('blob:');
    callback({ cancel: !allowed });
  });

  // 仅当用户主动点击「发到 X」时通过系统浏览器打开，其余外链一律拦截
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://x.com/intent/tweet')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
