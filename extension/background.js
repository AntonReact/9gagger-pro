const { runtime, tabs, windows } = globalThis.browser ?? globalThis.chrome;
const postSites = runtime.getManifest().content_scripts[0].matches;
let audioUpdate = Promise.resolve();

function setTabAudio(tabId, active) {
  // Loading and discarded tabs may not have a content script to receive this.
  return tabs.sendMessage(tabId, { type: "9gagger-audio-tab", active }, { frameId: 0 }).catch(() => {});
}

async function updateAudioTab() {
  const [[activeTab], postTabs] = await Promise.all([
    tabs.query({ active: true, lastFocusedWindow: true }),
    tabs.query({ url: postSites })
  ]);
  const activeId = activeTab?.id;
  await Promise.all(postTabs.filter(({ id }) => id !== activeId).map(({ id }) => setTabAudio(id, false)));
  if (postTabs.some(({ id }) => id === activeId)) await setTabAudio(activeId, true);
}

function scheduleAudioUpdate() {
  audioUpdate = audioUpdate.then(updateAudioTab).catch(console.error);
}

runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== "9gagger-audio-ready" || !sender.tab) return;
  scheduleAudioUpdate();
  respond(true);
});
tabs.onActivated.addListener(scheduleAudioUpdate);
windows.onFocusChanged.addListener(scheduleAudioUpdate);
