const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("farmIntel", {
  appName: "FarmIntel"
});
