let activeAudioTab = false;
let manualAudioVideo;
let audioListeners;
let audioFrame;

function visibleArea(video) {
  const { left, right, top, bottom } = video.getBoundingClientRect();
  const width = Math.max(0, Math.min(right, window.innerWidth) - Math.max(left, 0));
  const height = Math.max(0, Math.min(bottom, window.innerHeight) - Math.max(top, 0));
  return width * height;
}

function chooseAudioVideo() {
  if (!activeAudioTab || document.hidden) return;
  if (manualAudioVideo && managedVideos.has(manualAudioVideo) && visibleArea(manualAudioVideo)) {
    return manualAudioVideo;
  }
  manualAudioVideo = undefined;
  if (settings.audioMuted) return;

  let winner;
  let largestArea = 0;
  for (const video of managedVideos.keys()) {
    if (!video.isConnected || video.paused || video.ended) continue;
    const area = visibleArea(video);
    if (area > largestArea) {
      winner = video;
      largestArea = area;
    }
  }
  return winner;
}

function setVideoMuted(video, state, muted) {
  state.appliedMuted = muted;
  if (video.muted !== muted) video.muted = muted;
}

function updateAudio() {
  if (!audioListeners) return;
  const selected = chooseAudioVideo();
  managedVideos.forEach((state, video) => {
    if (video !== selected) setVideoMuted(video, state, true);
  });
  if (selected) {
    const state = managedVideos.get(selected);
    setVideoMuted(selected, state, state.userMuted);
  }
}

function onVolumeChange({ target: video }) {
  const state = managedVideos.get(video);
  if (!state || video.muted === state.appliedMuted) return;
  state.originalMuted = video.muted;
  state.userMuted = video.muted;
  if (!video.muted && activeAudioTab && !document.hidden) manualAudioVideo = video;
  updateAudio();
}

function onPlaybackChange({ target: video, type }) {
  if (!managedVideos.has(video)) return;
  if (manualAudioVideo === video && (type === "pause" || type === "ended")) {
    manualAudioVideo = undefined;
  }
  updateAudio();
}

function scheduleAudioFrame() {
  if (audioFrame !== undefined) return;
  audioFrame = window.requestAnimationFrame(() => {
    audioFrame = undefined;
    updateAudio();
  });
}

function startAudio() {
  audioListeners = new AbortController();
  const listeners = { capture: true, signal: audioListeners.signal };
  document.addEventListener("volumechange", onVolumeChange, listeners);
  for (const type of ["play", "pause", "ended"]) {
    document.addEventListener(type, onPlaybackChange, listeners);
  }
  document.addEventListener("visibilitychange", updateAudio, listeners);
  window.addEventListener("scroll", scheduleAudioFrame, listeners);
  window.addEventListener("resize", scheduleAudioFrame, listeners);
  updateAudio();
  extensionApi.runtime.sendMessage({ type: "9gagger-audio-ready" }).catch(console.error);
}

function stopAudio() {
  audioListeners?.abort();
  audioListeners = undefined;
  activeAudioTab = false;
  manualAudioVideo = undefined;
  if (audioFrame !== undefined) window.cancelAnimationFrame(audioFrame);
  audioFrame = undefined;
}

function restoreAudio(video, state) {
  if (manualAudioVideo === video) manualAudioVideo = undefined;
  if (video.muted === state.appliedMuted) video.muted = state.originalMuted;
}

extensionApi.runtime.onMessage.addListener((message, _sender, respond) => {
  if (message?.type !== "9gagger-audio-tab" || !audioListeners) return;
  activeAudioTab = message.active;
  updateAudio();
  respond(true);
});
