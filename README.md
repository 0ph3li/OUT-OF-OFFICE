# OUT OF OFFICE

**office siren womenswear · showroom, 47th floor, porta nuova, milano**
*dressed for the meeting. gone before it ends.*

A concept website for a womenswear label that dresses the office siren: pinstripe, sheer shirts, slingback kitten heels, thin metal glasses, a pencil skirt at 5:59. The fashion and the photos are 2004 (Sex and the City, The Devil Wears Prada, a pink Razr); the site is today: cream, rounded glass windows, one pink accent, huge photos, a lot of motion.

Every page is a piece of office software, taken literally: the collection is an **inbox**, the column is an **internal memo** with HR's comments, the fitting is a **calendar invite**, the about page is **HR**, the bag is an **expense report**. A glossy 2004 taskbar with a real clock is the navigation on every page.

concept, design & code by **ghostly.grl** ♥

---

## the idea

> *moda 2004, sito di oggi.*

- **one world:** everything sits on cream; every photo and widget is a rounded glass window; the only colour is pink.
- **the office, literally:** each page borrows one office object (outlook, word with track changes, a calendar, a staff badge, a spreadsheet) and turns it into a fashion page.
- **the voice:** everyone at the company is in a meeting, HR is always reading, nobody replies all, and the day ends at 17:59.
- **y2k as accents, not as a costume:** the taskbar, glowing spaced titles, glass pills, msn chat bubbles that type, a sparkle trail ✦, the old arrow cursor with a tooltip.

## pages

| page | file | the office object |
|---|---|---|
| home | `index.html` | the desktop: loader, hero, the column, collection, campaign, a widget dashboard |
| the collection | `inbox.html` | outlook 2004: eight pieces, eight emails |
| the column | `memo.html` | an internal memo, with HR's comments and track changes |
| 1:1 fitting | `meeting.html` | a calendar invite for conference room 47B |
| who we are | `hr.html` | human resources: your badge, the annual review, the org chart |
| your bag | `expenses.html` | an expense report: a spreadsheet, a receipt, an approval chain |

The taskbar at the bottom is the nav: the pink orb opens a start menu, the tray shows the real time and your status (*in a meeting* on weekdays 10–18, *out of office* otherwise, or whenever you turn your automatic replies on).

### home

| screen | what happens |
|---|---|
| loader | OUT OF OFFICE glows in letter by letter, *clocking in…* → *clocked in ♥*, then **"how do you want to come in?"** with sound or in silence |
| hero | a huge photo in a rounded window, the spaced glowing title (the letters lean toward the cursor, the glow pulses on the bass), glass pills, chat bubbles that type, a *now playing* pill and an msn-style ticker |
| the column | *I couldn't help but wonder: when did the office become the runway?* word by word; a cut-out girl steps down into the next section |
| collection | mono COLLECTION title, filters, the featured piece, cut-out cards that tilt with a glossy sheen |
| campaign | *Say hello to overtime.* glass frames fly in from the edges and drift with the mouse at different depths |
| your day | a dashboard of widgets: notifications that keep coming, rings that fill, a profile, and the real music player |
| after hours | the worn OUT OF OFFICE poster and a prompt-bar newsletter (*HR has been cc'd*) |

### the collection · `inbox.html`

The fall / winter 26 collection arrived overnight as eight emails. Every piece is a message from someone in the company, with one attachment: the piece.

| piece | sent by | subject |
|---|---|---|
| the long meeting · long chalk-stripe pencil skirt | the board | this could have been an email |
| full transparency · sheer white wrap shirt | communications | a note on full transparency |
| action items · grey halter waistcoat, four bows | your manager | 4 action items before friday |
| back to back · black patent slingback kitten heel | calendar | you have back-to-back meetings |
| bottom line · low-rise pinstripe flare | finance | re: re: re: the bottom line |
| read receipt · thin black metal glasses | IT department | read receipt requested |
| take home · slouchy belted leather tote | payroll | your take-home this month |
| high priority · sleeveless ribbed turtleneck | reception | ! high priority |

- the INBOX title decodes, the unread count lands, a mailbox card tracks your **road to inbox zero**
- **messages:** one email per screen; the subject types itself, **the attachment downloads** and the piece pops out of it and floats, turning toward the cursor; reading it for a moment marks it read; **reply = add to bag**, forward copies the link
- **outlook:** the 2004 three-pane window (folders, the list in bold with red flags, the reading pane), ↑ ↓ to move, and every toolbar button answers back
- **automatic replies:** a real switch; on, the whole site says *out of office*
- `inbox.html#the-long-meeting` (any piece) opens straight on that message

### the column · `memo.html`

- a routing slip (to: everyone on floor 47, cc: HR *unfortunately*, today's real date), a CONFIDENTIAL stamp that thumps onto it, *initial here*
- the column: the words ink in as you read; **HR highlights five phrases and comments in the margin** (*please define "sheer". asking for the whole department.*); resolve them one by one
- **dress code, revised:** `dress_code_v2_FINAL_final.doc` with track changes on: each old rule is struck out and the new one types itself over it, and every revision is a piece (*reply to every email within 24 hours* → *flag it red. reply never.*); final showing markup / final / original, accept all
- back issues (memo 02 keeps redrafting its own title) and a **reply-all thread** you can add to: someone always answers

### 1:1 fitting · `meeting.html`

- a giant 1:1, the real next free hour, and an outlook reminder you can snooze (it always comes back)
- the agenda, minute by minute, with a red now-line walking down it as you scroll
- **the calendar:** the real next working days, 10:00–17:59, filled with other people's pointless meetings (*sync about the sync*, *a call that could be an email*); the free hours glow pink
- **the invite:** your bag is already ticked; send it and it's accepted, drops into the calendar, and **add to calendar** downloads a real `.ics` with a 15-minute reminder; propose a new time or cancel
- conference room 47B as a spec sheet: *capacity 1 (you)*, *projector: no. you are the presentation.*

### who we are · `hr.html`

- a giant HR and **your staff badge on a lanyard**: drag it, throw it (HR asks you not to), a spring brings it back and it keeps swaying
- the face and the name on the badge are **blurred, so anyone can be employee 0047**; hover the name and it comes into focus
- **the annual review** of the brand itself: tailoring ★★★★★, punctuality ★, reply-all ☆☆☆☆☆ (*we consider this leadership*)
- the org chart with msn statuses, the benefits (*a pension in slingbacks*), and **a leave request that always comes back APPROVED**

### your bag · `expenses.html`

- the giant total and a claim summary (*tax: €0, it's a business expense*)
- **`expenses_fw26.xls`:** a real little spreadsheet: select a cell and the formula bar shows it (`=D2*E2`, `=SUM(F2:F6)`), change quantities, remove lines, claim the pieces still in your inbox
- a **thermal receipt** that prints out of a slot as you scroll (*no refunds after 17:59*)
- **submit for approval:** collect it at your 1:1 fitting (your real booking), at your desk or at the lift at 17:59; you → your manager → finance → HR, an APPROVED stamp and an order number. No card, no checkout: you pay when you collect it.

## music · *music for leaving at 5:59*

Fourteen songs from 2004 (and one office anthem), as their official 30-second iTunes previews with their real covers: Toxic, Since U Been Gone, Lose My Breath, Hollaback Girl, Yeah!, Milkshake, Goodies, Pieces of Me, Rumors, Get Right, Push the Button, Don't Cha, Pon de Replay, and 9 to 5.

- the loader's *sound / silence* choice is what lets the browser start the music
- a real player in the dashboard, a speaker with a live equalizer in the taskbar, the *now playing* pill and the ticker
- a Web Audio analyser drives every equalizer, the hero glow and a soft pulse on the hero photo
- the song and the second carry over from page to page; space bar plays and pauses

## things to find

- the taskbar clock is real, and so is your status
- the chat bubbles type their next line, msn dots first
- photos open like windows; cards tilt; sparkles ✦ trail the cursor
- notifications from HR arrive while you browse
- *clock out* in the start menu: *it's now safe to turn off your computer*
- ↑↑↓↓←→←→ b a: **casual friday**
- in the console: `OO.help()`

## run it

No build step. Serve the folder with any static server and open it:

```bash
python3 -m http.server 5880
```

then go to `http://localhost:5880`. The pages work on their own (opening `index.html` directly works too, but the music and the page checks are happier on a server). Everything you do (bag, bookings, leave requests, automatic replies, replies) stays in your browser's `localStorage`, under keys starting with `ooo-`. Nothing is sent anywhere.

## structure

```
index.html          home
inbox.html          the collection
memo.html           the column
meeting.html        the 1:1 fitting
hr.html             who we are
expenses.html       your bag
css/style.css       shared: tokens, glass, slots, pills, bubbles, taskbar, start menu, cursor, balloons, footer
css/<page>.css      one per page
js/main.js          the shared engine (window.OO): storage, slots, lenis, taskbar + clock, bag, cursor, balloons
js/sound.js         the music, shared by every page + the sparkle trail
js/data.js          the collection: names, senders, subjects, copy, prices
js/music.js         the playlist
js/<page>.js        one per page
audio/              30-second previews
img/                the photos (see img/README.md for every slot)
favicon.svg         the OOO orb
VIBES/              the moodboard
```

## stack

Plain HTML, CSS and JavaScript · [GSAP](https://gsap.com) 3.12.5 + ScrollTrigger · [Lenis](https://github.com/darkroomengineering/lenis) 1.1.13 · Web Audio API · Inter Tight, Bodoni Moda, IBM Plex Mono (Google Fonts) · Lucida Grande for the 2004 bits. Responsive down to a phone.

## credits

Design, copy and code by ghostly.grl. Photos are editorial and moodboard references collected for this concept; music previews and covers are the official iTunes previews. All of them belong to their owners and are used here for a non-commercial portfolio piece.

---

*a concept, not a real label. HR has been informed.*
