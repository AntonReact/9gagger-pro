const extensionApi = globalThis.browser ?? globalThis.chrome;
const settingsStorage = extensionApi.storage;
const defaultSettings = {
  enabled: true,
  controls: true,
  hideSoundToggle: true,
  audioMuted: true,
  volume: 100
};
