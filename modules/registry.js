window.DWA_MODS = window.DWA_MODS || {
  version: "1.0",
  items: {},
  register(name, initFn) {
    this.items[name] = initFn;
    try {
      initFn();
    } catch (err) {
      console.warn("[DWA_MODS] Error in module:", name, err);
    }
  }
};
