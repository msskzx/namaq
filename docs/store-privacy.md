# Store privacy answers

The policy text is in `shared/privacy.ts`. The app's privacy page and the public page both read it.
The answers below must say the same thing as that text and as `ios.privacyManifests` in `mobile/app.json`.
A change to what the app sends or keeps updates all three.

"Data Not Collected" is not a true answer for Namaq. `expo-updates` sends a random installation number each time
the app opens, and Expo stores it with the request
([Expo's store declarations](https://docs.expo.dev/eas-update/store-privacy-declarations/)). The group quiz server
keeps a game for two hours after its last activity (`IDLE_MS` in `shared/party/rules.ts`). Apple counts data as
collected when it is kept longer than it takes to answer the request
([App privacy details](https://developer.apple.com/support/app-privacy-on-the-app-store)).

## Contact

The contact is the app's email (owner, 2026-12-29), `CONTACT_EMAIL` in `shared/privacy.ts`. The privacy policy and the front page both read it.
The store's support URL is the front page, `https://namaq.msskzx.workers.dev/`, built by `party/src/homePage.ts`.

## App Store Connect, App Privacy

Privacy policy URL: `https://namaq.msskzx.workers.dev/privacy`, served by the group quiz worker (owner, 2026-12-22).
It goes live when the change merges. The URL is required for every app. Privacy choices URL: optional, leave it empty.

"Do you or your third-party partners collect data from this app?" Yes. Select these four types.

| Data type | What it is here | Purposes | Linked to the user | Tracking |
| --- | --- | --- | --- | --- |
| Identifiers, Device ID | Expo's random installation number | App Functionality, Analytics | No | No |
| Diagnostics, Crash Data | The error that stopped the app from opening, and the ids of failed updates | App Functionality | No | No |
| Identifiers, User ID | The group quiz name and random player number | App Functionality | Yes | No |
| User Content, Gameplay Content | Group quiz answers and score | App Functionality | Yes | No |

The first two rows are Expo's own published answers. The last two are our reading of Apple's definitions, on the
careful side: a player may type a real name, so the name, answers and score count as linked.

Leave these out, because the data never leaves the device or no server keeps it for us:

- Location. `mobile/src/lib/prayer.ts` rounds it and uses it on the device.
- Audio Data. `mobile/src/components/recite/useVoiceRecite.ts` passes the microphone stream to a model on the device and stores nothing.
- Photos. The app only adds to the library.
- Bookmarks, reflections and memorisation marks. They stay in the device's database.
- Book downloads. The app asks Namaq's Cloudflare worker for a file by its name and sends nothing about the reader. The worker keeps no logs (`observability` in `party/wrangler.toml`).

The policy's sentence on processors rests on [Expo's terms](https://expo.dev/terms), section 3.2, which make Expo a
processor of user data under the EU standard contractual clauses and let it use aggregated data for its own products, and on
[Cloudflare's data processing addendum](https://www.cloudflare.com/cloudflare-customer-dpa/), which is part of its
self-serve agreement.

## Google Play, Data safety

Google's form needs its own answers when the Android build is prepared. The same data applies: Device or other IDs and
Crash logs for Expo, and the group quiz name, player number and answers. All of it is collected, none is shared, and
all of it is encrypted in transit.

## Apple's rules for the policy

[Guideline 5.1.1(i)](https://developer.apple.com/app-store/review/guidelines/) asks for a link in App Store Connect
and inside the app. The policy must name the data, how it is collected and every use, confirm that third parties protect
it equally, and explain retention, deletion and how to withdraw consent. `shared/privacy.ts` has a section for each.
