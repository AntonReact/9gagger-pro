const enabled = document.querySelector("#enabled");
const controls = document.querySelector("#controls");
const hideSoundToggle = document.querySelector("#hideSoundToggle");
const audioUnmuted = document.querySelector("#audioUnmuted");
const volume = document.querySelector("#volume");
const volumeValue = document.querySelector("#volume-value");
const videoSettings = document.querySelector("#video-settings");
const error = document.querySelector("#error");

function updateVolumeLabel() {
  volumeValue.textContent = `${volume.value}%`;
  volume.setAttribute("aria-valuetext", volumeValue.textContent);
}

function render(saved) {
  enabled.checked = saved.enabled;
  controls.checked = saved.controls;
  hideSoundToggle.checked = saved.hideSoundToggle;
  audioUnmuted.checked = !saved.audioMuted;
  volume.value = saved.volume;
  videoSettings.disabled = !saved.enabled;
  enabled.disabled = false;
  updateVolumeLabel();
}

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

async function save(key, value) {
  error.hidden = true;
  try {
    await settingsStorage.local.set({ [key]: value });
  } catch {
    showError("Couldn’t save. Open the popup again to retry.");
    enabled.disabled = true;
    videoSettings.disabled = true;
  }
}

enabled.addEventListener("change", () => {
  videoSettings.disabled = !enabled.checked;
  save("enabled", enabled.checked);
});
controls.addEventListener("change", () => save("controls", controls.checked));
hideSoundToggle.addEventListener("change", () => save("hideSoundToggle", hideSoundToggle.checked));
audioUnmuted.addEventListener("change", () => save("audioMuted", !audioUnmuted.checked));
volume.addEventListener("input", () => {
  updateVolumeLabel();
  save("volume", volume.valueAsNumber);
});

settingsStorage.local.get(defaultSettings).then(render).catch(() => {
  showError("Couldn’t load settings. Open the popup again to retry.");
});
