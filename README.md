# 9GAGGER Pro

9GAGGER Pro adds native video controls, a global volume slider, and single-video audio to 9GAG posts in Chrome and Firefox. The default is enabled with controls on, volume at 100%, and videos muted. Settings apply across open 9GAG tabs and to posts loaded as you scroll.

**Hide 9GAG mute button** is on by default. This hides 9GAG’s button so you can use the browser’s native video controls. **Unmute videos by default** is off. Turn it on to hear the most visible playing post in the active 9GAG tab. Manually unmute a post with the player to switch sound to it. Changing the volume slider preserves the selected audio source. Turning the extension off restores the video settings it changed, and turning it back on reapplies your saved settings.

## Local installation

- **Chrome** — Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the [extension folder](extension). [Chrome installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)
- **Firefox** — Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select [extension/manifest.json](extension/manifest.json). Firefox removes temporary add-ons on restart. [Firefox installation guide](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Your_first_WebExtension#installing)

Reload any 9GAG tabs that were already open when you installed the extension. Click **9GAGGER Pro** in the browser's Extensions menu to open the settings.

## Smoke check

Open [test/smoke.html](test/smoke.html) in a browser. It uses local feed and post fixtures to check native controls, volume, audio selection, lazy loading, and rollback.

The toolbar icon uses the [9GAG mark via Simple Icons](https://www.dashboardicons.com/icons/external/simpleicons/9gag). The popup title uses [Bebas Neue](https://github.com/dharmatype/Bebas-Neue) lettering, the typeface documented for [9GAG’s original wordmark](https://commons.wikimedia.org/wiki/File:9gag_logo_old.svg).
