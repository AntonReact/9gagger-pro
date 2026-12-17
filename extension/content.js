// The feed and permalink layouts use different wrappers for post media.
const postVideoSelector =
  "article .post-list-item__media video, .post-container video, " +
  "article[data-entry-id] video, .video-post video";
const managedVideos = new Map();
let settings;

function restoreControls(video, state) {
  if (state.addedControls && video.getAttribute("controls") === "") {
    video.removeAttribute("controls");
  }
  state.addedControls = false;
}

function restoreVideo(video, state) {
  restoreControls(video, state);
  restoreAudio(video, state);
  if (video.volume === state.appliedVolume) {
    video.volume = state.originalVolume;
  }
  managedVideos.delete(video);
}

function applyControls(video, state) {
  if (!settings.controls) {
    restoreControls(video, state);
  } else if (!video.controls) {
    video.controls = true;
    state.addedControls = true;
  }
}

function applyVolume(video, state) {
  const percent = Number.isFinite(settings.volume) ? settings.volume : defaultSettings.volume;
  const volume = Math.min(100, Math.max(0, percent)) / 100;
  if (video.volume === volume) return;
  if (video.volume !== state.appliedVolume) {
    state.originalVolume = video.volume;
  }
  video.volume = volume;
  state.appliedVolume = volume;
}

function updateVideo(video) {
  const existing = managedVideos.get(video);
  if (!video.isConnected || !video.matches(postVideoSelector)) {
    if (existing) restoreVideo(video, existing);
    return;
  }

  const state = existing ?? { addedControls: false };
  applyControls(video, state);
  if (!existing) {
    state.originalMuted = video.muted;
    state.userMuted = false;
    applyVolume(video, state);
    managedVideos.set(video, state);
  }
}

const observer = new MutationObserver((mutations) => {
  const affectedVideos = new Set();
  for (const mutation of mutations) {
    if (mutation.type === "attributes" && mutation.target.localName === "video") {
      affectedVideos.add(mutation.target);
    }
    for (const node of [...mutation.addedNodes, ...mutation.removedNodes]) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      if (node.localName === "video") affectedVideos.add(node);
      for (const video of node.querySelectorAll("video")) affectedVideos.add(video);
    }
  }
  if (affectedVideos.size) {
    affectedVideos.forEach(updateVideo);
    updateAudio();
  }
});

function applySettings(previous) {
  document.documentElement.toggleAttribute(
    "data-9gagger-hide-sound-toggle",
    settings.enabled && settings.hideSoundToggle
  );
  if (!settings.enabled) {
    observer.disconnect();
    stopAudio();
    managedVideos.forEach((state, video) => restoreVideo(video, state));
  } else if (!previous?.enabled) {
    document.querySelectorAll(postVideoSelector).forEach(updateVideo);
    observer.observe(document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["controls"]
    });
    startAudio();
  } else {
    managedVideos.forEach((state, video) => {
      if (settings.controls !== previous.controls) applyControls(video, state);
      if (settings.volume !== previous.volume) applyVolume(video, state);
      if (settings.audioMuted !== previous.audioMuted) state.userMuted = false;
    });
    if (settings.audioMuted !== previous.audioMuted) {
      manualAudioVideo = undefined;
      updateAudio();
    }
  }
}

const pending = {};
settingsStorage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  const previous = settings && { ...settings };
  for (const key of Object.keys(defaultSettings)) {
    if (changes[key]) {
      (settings ?? pending)[key] = changes[key].newValue ?? defaultSettings[key];
    }
  }
  if (settings) applySettings(previous);
});

settingsStorage.local.get(defaultSettings).then((saved) => {
  settings = { ...saved, ...pending };
  applySettings();
}).catch(console.error);
