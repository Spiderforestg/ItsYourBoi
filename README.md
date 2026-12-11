# ItsYourBoi
- A study extension for Chromium and Firefox to help you focus, with a gamified feel.

## A Quick Overview:
- Meet, Name, and Customize your pet!
- Orginize tasks effectively!
- Focus with the pomodoro method!
- Study with Flashcards!
- Earn Exp and Coins from being productive!
- Focus better with background lofi music!
- Use Coins in the Shop!
- Feed your Pet for boosts!
- Built in games for breaks!
- More to come!

## Lofi radio

Open the radio beside Boi to play the bundled lofi tracks. Playback is owned by an
extension background context, so closing the popup does not stop the music. Chromium
uses an offscreen document; Firefox uses its background page.

## Pomodoro timer

Open **Focus** from the extension popup. Start with 25 minutes of focus,
a 5-minute short break, and a 15-minute long break after every four completed
focus sessions. Each next session waits for you to press Start.

- Pause, resume, reset, skip, or switch session types.
- Adjust each session length in Settings. Saving resets the current timer.
- Track finished focus sessions and focused minutes.
- The timer continues when the popup closes. A browser notification announces completion.
- Timer state syncs across devices signed into the same Chrome account or the same Firefox account. Chrome and Firefox do not sync with each other.
- Skipped and reset sessions do not earn progress. Statistics are lifetime totals.

## Shop

Open **SHOP** from Pet Home to browse clothes, food, and hats. Scroll within the
item list or use the category filters. Completed focus earns **1 gold per minute**;
existing completed focus minutes count too. Test XP changes pet level but earns no
gold. Each item shows its price and required level. Purchases deduct gold and save
to your bag; clothes and hats can be owned once, while food can be bought repeatedly.
Use **+100 TEST GOLD** next to the Shop balance to add spendable gold without
changing focus time or pet level. Test gold is saved locally.

Open **FEED** and drag food from the bag onto your owl. You can also select a
food item and then select the owl. Each feeding uses one item from the bag.

The extension stores the bag and spending in local Chrome storage. It copies any
previously synced purchases on first use. Focus totals still use the timer’s
sync storage. The web preview uses local storage and Web Locks to serialize bag
changes between tabs. Reload the extension after updating.

### Try it locally

1. Download or clone this branch.
2. Open `chrome://extensions` (or `edge://extensions`) and enable Developer mode.
3. Choose **Load unpacked** and select the repository folder containing `manifest.json`.
4. Open the extension, then **Pomodoro Timer**. Use **Open in tab** for a larger view.
5. After pulling changes, click **Reload** on the extension card.

The extension uses `storage`, `alarms`, and `notifications`; Chromium also uses the
`offscreen` permission to keep radio playback alive outside the popup.
Timer state is stored in the browser's synced extension storage; existing local timer data is copied there the first time the updated extension runs.
No host permissions, accounts, or build step are required. Browser/OS notification
settings may suppress alerts. Alarms can arrive late during sleep or browser shutdown;
on return the expired session completes once and the next session waits to start.
See [Chrome's alarm behavior](https://developer.chrome.com/docs/extensions/reference/api/alarms).

For a web preview, run `python3 -m http.server 8000` in the repository and open
`http://localhost:8000/src/pomodoro.html`. Preview mode uses local storage and needs
an open tab to display completion; background notifications require the extension.

### Tests

With Node.js 22 or later, run `npm test`. No dependencies need installing.
The suite covers timer transitions and a mocked extension worker including alarm
recovery, popup closure, persistence, notifications, and simultaneous messages.

Manual extension check: set focus to 1 minute, start, close the popup, and reopen
after a minute. Check that exactly one focus session is credited, the short break
is ready but paused, and a completion notification appears if notifications are allowed.
Also check pause/resume, resetting, all session modes, task persistence, and a long
break after four focus sessions.

For radio playback, start a track, close the popup, then reopen it and confirm the
track is still playing and the controls reflect its state. Check this in Chromium
and Firefox.