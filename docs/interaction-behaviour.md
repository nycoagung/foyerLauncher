# Interaction behaviour

## Home

- Dock: Left/Right scrolls the apps without wrapping. Up enters the top-right controls, starting with Art Mode or the last selected control. Left/Right moves between Art Mode, All apps and Settings. Down or Back returns to the selected app. The clock is at the top left.
- List: Up/Down scrolls the apps without wrapping. Right enters the bottom-right controls, aligned with the clock above. Up/Down moves between Art Mode, All apps and Settings. Left or Back returns to the selected app. The list fades at both ends as it scrolls.
- OK opens the selected item. Focus alone never launches an app.
- Holding OK on a Home app for about 0.6 seconds picks it up where it is, without opening it. Along the row (Left/Right in Dock, Up/Down in List) moves it; OK places it and saves the order; Up in Dock or Right in List takes it off Home into Recently removed; Back puts it back. Nothing is saved until OK or the removal. While an app is held, a bar of remote keys (arrows Move, OK Place, arrow Remove, Back Cancel) sits centred above the Dock, or on the right under the clock in List (lower when a long app name is in the way), and arrows on the app itself show which way it can go. With the Recently used order an app can be removed this way but not moved; the bar says so and names the setting that allows moving. A short OK opens the app when the button is released. Leaving the launcher while an app is held puts it back.
- Icons-only apps and controls reveal their names when focused. App presentation and control presentation are independent.
- Back from the app list or Dock opens a choice to stay or open Samsung Home.
- A panel keeps focus within its own controls. Back closes one panel at a time.
- Returning to the running launcher keeps the selected app or panel item. There is no auto-return timer. Held OK and Back keys act once until the key is released; on a Home app a held OK picks the app up instead.

## Settings and appearance

Settings opens a grouped overview: Background, Layout, Typography, Focus, Clock, Weather (Android only), Apps on Home, Samsung (Google TV on Android) and About. OK opens a group. Appearance groups use a two-pane screen with visible choices on the left and the committed Home preview on the right.

| Group | Choices |
| --- | --- |
| Background | Photo, Light, Dark; Wallpaper and Rotation when Photo is active. On Android, Wallpaper → Photos chooses FoyerLauncher's photographs or Google ambient |
| Layout | List or Dock; independent Text, Icons or Both choices for apps and Home controls; App order As arranged or Recently used |
| Typography | Manrope, Neue Montreal, Mori, Pangram Sans, Geist, Roboto and Newsreader, when available; App name size Small, Medium or Large |
| Focus | Type or Glass; Soft, Frost or Clear tint material; Photo appearance Auto, Light or Dark (inactive without a Photo background) |
| Clock | 12-hour or 24-hour; Date under the clock Off or On; Dim Home when idle Off, After 5 minutes or After 15 minutes |
| Weather | On or Off; °C or °F; Location from Automatic, Time zone or City, with a row to choose the city. Android only; units and location are inactive while weather is off |
| Apps on Home | Membership and arrangement editor |
| Samsung | Samsung Home and TV settings |
| About | Version and What's New, Privacy Policy, and links shown as QR codes |

Up/Down moves between rows. Left/Right moves between choices in a horizontal row. Focus alone changes neither the preview nor saved preferences in these appearance groups. Wallpaper has its own temporary photo preview, described below. OK applies the focused value. A checkmark identifies the applied value; the filled plate identifies remote focus. Applying the current value does not write again.

Material applies to a photographic Dock, or Glass focus on a photographic List. Inactive material choices remain visible with an explanation and are skipped during navigation. Their stored value is retained. Wallpaper and rotation are also inactive on flat backgrounds.

A font or photo change applies only after its resources are ready and storage succeeds. A load or storage failure keeps the previous appearance and checkmark, with a Try again action. Back cancels a pending change, leaves the group and keeps completed changes. Late load callbacks cannot apply a cancelled choice. There is no Save button. Returning to a group restores its last choice focus; returning to Settings restores its category focus. Rotation is nested within Background, and Back returns to its Rotation row.

The selected font applies to Home app names, the clock and Home controls, including Newsreader. Settings, All apps, the Home editor and status text retain Manrope. The preview shows the committed Home appearance and its clock continues to update. Pangram faces are available in a local build when their files are present in `.local/`; their binaries are not included in the public source. An unavailable optional face is omitted. If the baseline font is slow or missing, Home remains usable with a local fallback and can recover when the font loads.

## Streaming apps

The nine default apps keep their known native IDs. Other installed consumer apps can also be added to Home. Launching uses the public `tizen.application.launch` API with the app's native ID. Missing apps and denied launches produce a real error. No web player, placeholder success page or account credential is embedded.

## All apps

The panel reads `tizen.application.getAppsInfo` on entry and shows the filtered consumer apps alphabetically. Samsung's visibility flag alone also exposes system utilities, so EP packages, background services, ad players, account utilities, placeholders and duplicates are omitted. Known brands use bundled marks. Other apps use their local installed icon, with initials as a fallback.

The five-column grid scrolls with remote focus. OK launches an app; its On Home badge shows membership. Up from the first row reaches Apps on Home, which opens the editor. An API failure shows a retry and keeps saved Home choices. Browser previews report that installed-app discovery and launching require the TV.

## Apps on Home

Open the editor from Settings or All apps. On Home shows the current order on the left. Not on Home shows Recently removed first, followed by other installed apps on the right. Home holds one to twelve apps; with more than nine, the On Home column scrolls with focus. On Android the TV's inputs (HDMI 1 and so on) are listed with the apps in All apps and the editor, so an input can be put on Home; OK on it switches the TV to that input.

- Reorder: OK on an app name picks it up. Up/Down moves it. OK places it and saves the order. Back puts an unplaced app back without saving that move.
- Remove: Right from an app name reaches its remove button (a minus icon). The line under the title says what OK will do. OK saves the removal and moves focus to the same app in Recently removed. The app stays installed.
- Add: each app in Not on Home shows a plus icon, filled when focused. OK adds it and saves. A recently removed app returns to its previous position within the editing session; another app is added at the end. Focus follows the app to its remove button, so another OK can reverse the addition.
- Undo reverses a completed addition, removal or reorder from the current editing session. Done or Back closes the editor and keeps completed changes. Undo history ends when the editor closes.

Removing the last Home app or adding a thirteenth app is prevented. A failed storage write keeps the committed choices and order, with a retry message. Saved native app IDs and names survive a restart or a failed catalogue refresh.

## Art Mode and Samsung screens

Art Mode sends an application control to the installed `org.tizen.art-app`, with `mode=fullscreen` and `requester=mobile`. This aims to enter native Art Mode with its current artwork, without toggling power or changing the selected artwork.

This mode comes from [research on Samsung's Art app](https://github.com/TheFab21/ha-samsungtv-smart/blob/master/notes/QN55LS03FAFXZA/ART_MODE_DECOMPILED.md), on another Tizen 9 Frame model. It is an internal Samsung contract, not a documented public Art API. Its visible behaviour on this exact firmware must be confirmed on the TV.

Samsung Home explicitly launches the original `com.samsung.tv.csfs` app, independently of the new Home assignment. The earlier `com.samsung.tv.coba.newhome` component did not open Smart Hub visibly and is no longer the escape target. TV settings still uses `com.samsung.tv.coba.setting`. Exact on-device destinations are recorded in docs/tv-status.md; launch callbacks alone are not visual proof. There is no blind power-key fallback.

All calls have bounded response handling. A failure leaves FoyerLauncher usable. No simulated device success views remain. Browser validation cannot confirm the visible Samsung destination.

Photo appearance Auto keeps each photo's measured text inks. Light lays a pale veil over the photo with dark text and white glass, and in List a pale column behind the names; Dark deepens the photo with white text and smoky glass. Both replace the photo's own inks with one set for the whole Home, and leave the Settings panels as they are.

## Preferences and wallpaper

The launcher stores appearance, Home order, recently removed apps, the last launched Home app, wallpaper and rotation locally. List and Dock share these preferences. Preferences are stored under the `foyer.home.v1` key; older-format fields in it are still read. Legacy List maps to Dark + List + Type; Glass Dock and Glass Grid map to Photo + Dock + Glass. App order, wallpaper, rotation and the last Home app are preserved.

The gallery contains 15 bundled wallpapers. Settings → Background → Wallpaper keeps the two-pane Settings frame. Up/Down browses a vertical thumbnail list without wrapping; the right-hand Home preview shows the candidate while the surrounding Settings backdrop stays on the applied photo. OK applies the focused photo and stays in Wallpaper. The tick marks the applied photo and preview status distinguishes unsaved browsing. Back restores the latest applied photo, cancels pending loading and returns to Background’s Wallpaper row. Photo and material assets change as one complete bundle; a failed load restores the applied preview and offers retry. Preview loading waits briefly for remote focus to settle. OK during loading queues application for that photo; another browse move or Back cancels it. Browsing never saves, and repeated OK on the applied photo does not write again.

Settings → Background → Rotation offers Fixed, Each time Home opens, Every minute, Every 5 minutes, Every 15 minutes and Every hour. Each time Home opens advances once when the launcher loads; a return to the already-running launcher does not advance it. Timed rotation counts only visible Photo Home time in either List or Dock. Panels, flat backgrounds and time spent in other apps pause the cycle. Changing the photo or rotation mode starts a new interval.

Launcher wallpaper is separate from native Art Mode. Bundled photos, materials and available fonts are local assets; they do not require a computer or a network download. On Android, Google ambient photos are the exception, streamed as described above.

## Sources

- [Samsung Application API](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/application-api.html): installed-app discovery and application control.
- [Samsung application termination guide](https://developer.samsung.com/smarttv/develop/guides/fundamentals/terminating-applications.html): exiting is not treated as a deterministic Samsung Home route.

On Samsung, the native Home operation and startup configuration are separate from the app. On the reference TV, Home from Netflix was confirmed for that configuration; power-on after Netflix remains provisional. Streaming apps retain their own Back navigation. Netflix did not exit on repeated Back in the observed test, so there was no app-exit destination to verify. No global Back interception or key-filter hook was installed. See [TV status](tv-status.md) for device evidence; this behaviour specification is not an installation or visual-verification record.

## Clock and rendering

Both layouts show the TV's local time without seconds, in 12-hour format with a smaller AM/PM or in 24-hour format (Settings → Clock). It updates at the minute boundary and on return to the launcher. Date under the clock adds a line such as Saturday 28 November.

Recently used (Settings → Layout → App order) shows Home with the app opened last first; apps never opened keep their arranged order after those. Only the display changes: Apps on Home keeps and edits the arranged order, and As arranged returns to it.

Dim Home when idle fades Home to its clock, date and weather over a darkened background after 5 or 15 minutes without a button press while Home is showing. The clock moves to another part of the screen each minute. The first button press only brings Home back. Panels, a held app and time in other apps do not count; wallpaper rotation continues. The TV's own screensaver is separate and may start first.

App name size scales List and Dock names, and the focused name in Icons display, by 0.85, 1 or 1.15 around each name's own centre. Medium is the original design; font metrics are still measured at the design sizes.

On Android, Background → Wallpaper → Photos can switch to Google's ambient-mode Featured photos, streamed at random from the unofficial Chromecast backdrop feed. Nothing is collected: the shell downloads one photo when the wallpaper changes, renders its thumbnail, panel and four materials with the `build-materials.mjs` recipe plus clock and corner ink from its brightness, and prepares the following photo ahead so a change, even every minute, never waits. Only three stay on the TV, in its cache: the photo on screen, the one before it and the next. Rendering runs in the background on the TV (about three seconds a photo), never on the page's animation path. In Google mode the Wallpaper row shows the current photographer and OK streams another photo instead of opening the picker; Rotation and Each time Home opens stream a new photo too. Until the first photo arrives the current wallpaper stays.

On Android, a weather line under the clock shows the current temperature and condition. The shell fetches it, so the page stays offline: the location comes from the TV's internet address once a day (ipwho.is), or, when that is unreachable, from the city of the TV's time zone (Open-Meteo geocoding, matched on the same zone). Open-Meteo then gets coordinates rounded to two decimals, at most every ten minutes. Readings are in °C and converted for display. Today's high and low follow the condition when Open-Meteo reports them. Location from → Time zone skips the internet-address lookup and uses the time zone's city, for a connection that places the TV in the wrong town.

Location from → City uses a city the owner picks. The city row (or City itself, when none is set) opens Weather city: a grid of letters, Space and Delete on the left and up to six matching places on the right. OK on a letter types it; after two letters the shell asks Open-Meteo's place search once typing pauses for half a second. Each new letter clears the places shown until the new ones arrive. Right from the last letter column reaches the results, Left returns to the letters, and OK on a place saves it, returns to Weather and asks for that city's weather. Back leaves without changing anything. The chosen city's name, region, country and coordinates (two decimals) are stored with the preferences. A failed reading shows nothing and retries after two minutes; a reading older than two hours is hidden. Weather → Off stops the requests.

Photographic materials and blurred panel backgrounds are generated before packaging (for Google ambient photos, by the Android shell when each photo arrives) and stay aligned with the full-screen image. Photo colour and contrast metadata are also prepared offline. Navigation does not sample image pixels, run an optics engine or apply live backdrop blur. Flat backgrounds use matching light or dark panel colours. Focus feedback uses transforms and opacity; reduced motion removes animated scaling and movement while retaining opacity feedback.
