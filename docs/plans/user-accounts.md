# Accounts, syncing, the profile page and social features

Agreed (owner, 2026-12-23): release 1 has no login. Login, syncing and the profile page are release 2, built with
the website. Everything below this section is a proposal from the planning that day. The owner has not reviewed
the details, so ask before building any of them.

Already ruled: the app never requires a login, saves and notes are private, and a profile shows no statistics,
counts or streaks. Saving to a file and loading it back was rejected (owner, 2026-12-23), because people forget
to do it.

## Why not in release 1

- Release 1 is one app on iPhone and iPad, so there is little to sync.
- The notes would move from the device to a server. European law treats data that reveals religious belief as
  [a special category](https://www.legislation.gov.uk/eur/2016/679/article/9/data.html) that needs explicit consent.
- An app transferred to another developer team must
  [move its Apple logins within 60 days](https://developer.apple.com/documentation/signinwithapple/transferring-your-apps-and-users-to-another-team).
- Waiting loses nothing: saves made in release 1 join the account at the first login.

Someone who loses a device with no backup still loses their notes until login exists.

## Before release 1 ships

- Test an iCloud backup and restore on a real iPhone, and check that «مدونتي» comes back. The saves are in the app's
  Documents folder, which [iCloud Backup includes by default](https://developer.apple.com/documentation/foundation/optimizing-your-app-s-data-for-icloud-backup).
- From release day a saved id keeps its meaning, or its rename is recorded. The ruling of 2026-12-12 against a list of
  renamed ids rested on nobody having saved anything.

The stored format needs no change. Syncing can compare a device's saves with the last copy it sent, which also shows
what was deleted.

## Login

Apple and Google. Beside Google's login, [App Review guideline 4.8](https://developer.apple.com/app-store/review/guidelines/)
asks for one that hides the email and does not track people, which Apple's own login does. Facebook's login adds
another company's code for little gain.

![The login window and the account page](../screenshots/user-accounts/login-dark.png)

## Syncing

| Case | What happens |
| --- | --- |
| Synced | Saves, «ما نسيته», «تأملاتي», what the person memorises, interests, missed quiz questions, the «فاصلة» |
| Kept on the device | Settings, downloads, the prayer location, recent searches |
| No internet | The app works as before and sends the changes later |
| Saves made before the first login | Added to the account, nothing removed |
| Different saves on two devices | Both kept |
| A save deleted on one device | Deleted on the others |
| One note edited on two devices | The newer text is kept with the older text under it |
| Logging out | The saves stay on the device |
| Another person logs in on the device | The app asks before adding the saves to their account |

The Cloudflare worker in `party/` would hold the accounts and saves in a D1 database. An earlier version of this plan
used a hosted login provider and the website's PostgreSQL database.

Syncing through the person's own iCloud needs no login and no server, but it works only on Apple devices, so the
website and Android would still need an account.

## What accounts require

- [Deletion of the account and its data inside the app](https://developer.apple.com/support/offering-account-deletion-in-your-app/).
  Google Play also asks for [a web page for it](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en).
- Revoking the person's Apple login when they delete the account.
- Consent before the first sync, and a parent's consent for [children under 16, or the lower age a country sets](https://gdpr-text.com/en/read/article-8/).
- `shared/privacy.ts`, `docs/store-privacy.md` and `ios.privacyManifests` updated in the same change. The policy has to
  say that the notes can technically be read on the server.
- A test account for App Review.

## Profile page

Built with login. Without one it mostly repeats «مدونتي» and the settings page. Three layouts, the first recommended:

1. One page «صفحتي» replaces settings: the name, «مدونتي», interests, what the person memorises, downloads, settings.
2. «مدونتي» is the page, with the name above it and settings in its top bar.
3. A window over home with five rows that open the existing pages.

![One page, in three states](../screenshots/user-accounts/one-page-dark.png)

![The saves page](../screenshots/user-accounts/saves-page-dark.png)

![A window over home](../screenshots/user-accounts/window-dark.png)

## Social features

| Feature | Needs a login | Suggestion |
| --- | --- | --- |
| Open a group quiz from an invite link | No | Release 2 |
| Send a friend the same quiz questions | No | Later |
| A teacher sets a quiz for a circle and sees the answers | Yes | Later, with its own plan |
| Friends list | Yes | No: it leads to comparing people |
| Public profile | Yes | No: saves and notes are private |
| Messages between people | Yes | No: other apps do this |
| Publishing «تأملاتي» | Yes | No: it puts unsourced words about the Quran beside sourced ones |

The invite link would open a page on the Cloudflare worker, which opens the quiz in the app or offers the download.
Opening the app from a link needs a store or development build.

![What an invited friend sees](../screenshots/user-accounts/invite-dark.png)

Messages and published notes fall under guideline 1.2: a filter, reports answered in good time, blocking, and published
contact details. That is daily work for a person.
