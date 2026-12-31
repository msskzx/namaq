---
title: "The phone's language makes React Native swap every left and right"
summary: "The store build counts as an Arabic app, so React Native turned on its own right-to-left and swapped left and right in our styles; the app now switches that off before the first screen."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The first TestFlight build drew Home's section names against the edge of the screen, while the same source in Expo Go kept their room."
approach: "Our screens set `direction: 'rtl'` themselves and use left and right as the real sides. When React Native itself is right-to-left (`I18nManager.isRTL`), its layout also turns paddingRight into the end side, right into left, and the corner radii with them (`swapLeftAndRightInYogaStyleProps`). On iPhone it is right-to-left when the app runs in Arabic, which the store build does because of `CFBundleDevelopmentRegion: ar`; on Android when the phone's language is Arabic. Expo Go runs in English, so nothing was swapped there. `plugins/withPhoneDirectionOff.js` calls `allowRTL(false)` in the native start, before the first screen, and `index.ts` calls it too."
outcome: "solved"
conditions: "React Native 0.88 Fabric, iOS and Android. `allowRTL` is stored on the phone and read at the next start, so from JavaScript alone (Expo Go, or an update to an older build) the first launch is still swapped."
evidence: "mobile/plugins/withPhoneDirectionOff.js, mobile/index.ts"
implication: "To see the fault, launch the app in a simulator with `-RCTI18nUtil_forceRTL YES`; that flag wins over `allowRTL(false)`, so check the fix with `-AppleLanguages \"(ar)\"` instead. Do not set `android:supportsRtl` to false instead: Android then ignores the direction our own views ask for."
date: "2026-12-31"
topics: ["mobile"]
---

The owner saw it in the first minute of the first TestFlight build: names
without room beside the screen's edge. Build and Expo Go ran the same source
and the same library versions, so the difference had to be in how the app was
started. A web build never shows it, because the browser has no `I18nManager`
direction.

## Tried

- `swapLeftAndRightInRTL(false)`: stops the swap but leaves the rest of React Native right-to-left (the side a back swipe starts from), so the store build would still differ from Expo Go.
