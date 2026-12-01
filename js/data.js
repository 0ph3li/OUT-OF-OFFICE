/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — the drop (fall / winter 26)
   concept, design & code by ghostly.grl ♥

   the collection arrives as an inbox: every piece is an email,
   with a sender, a subject and one attachment (the piece).
   img: img/PIECES/<slug>.png (cut out) + <slug>-worn.jpg
   cat: top / bottom / acc · flag: "hi" = high priority
   ═══════════════════════════════════════════════════════════════ */
window.OO_PIECES = [
  { slug: 'the-long-meeting', att: 'the_long_meeting.skirt', name: 'the long meeting', kind: 'long pencil skirt, grey chalk-stripe wool', cat: 'bottom', flag: '', sizes: '34–44', price: 160,
    from: 'the board', time: 'mon 09:00', subj: "this could have been an email", pre: "it wasn't. it runs to the ankle.", tag: 'runs to the ankle',
    body: "the 9am runs long, and so does the skirt. grey chalk-stripe wool, high waist with belt loops, a slit at the back for the walk out. long enough for the board, open enough for the lift.",
    spec: 'high waist · belt loops · back slit · lined' },
  { slug: 'full-transparency', att: 'full_transparency.shirt', name: 'full transparency', kind: 'sheer white wrap shirt, gathered at the waist', cat: 'top', flag: '', sizes: '34–46', price: 165,
    from: 'communications', time: 'mon 11:47', subj: "a note on full transparency", pre: "we have nothing to hide. clearly.", tag: 'nothing to hide',
    body: "a white shirt you can see through, buttoned on the bias so it wraps and gathers at the waist. pointed collar, long cuffs. wear it over black. or don't, and see who reads it.",
    spec: 'sheer voile · bias buttons · long cuffs' },
  { slug: 'action-items', att: 'action_items.vest', name: 'action items', kind: 'grey halter waistcoat, four bows', cat: 'top', flag: '', sizes: '34–44', price: 130,
    from: 'your manager', time: 'tue 10:15', subj: "4 action items before friday", pre: "one bow each. untie in any order.", tag: '4 bows, 0 buttons',
    body: "a fitted grey waistcoat that ties behind the neck and closes with four little bows instead of buttons. open back, no shirt required. four action items, all of them optional.",
    spec: 'halter neck · four bow ties · open back' },
  { slug: 'back-to-back', att: 'back_to_back.heel', name: 'back to back', kind: 'pointed slingback kitten heel, black patent', cat: 'acc', flag: 'hi', sizes: '35–41', price: 210,
    from: 'calendar', time: 'tue 14:00', subj: "you have back-to-back meetings", pre: "5 cm. you'll make both.", tag: '5 cm, both meetings',
    body: "black patent slingbacks, the toe as pointed as a deadline, a 5 cm heel. made for walking from the 2pm to the 3pm, and out of the building at 5:59.",
    spec: 'patent leather · 5 cm kitten heel · buckled strap' },
  { slug: 'bottom-line', att: 'bottom_line.trouser', name: 'bottom line', kind: 'low-rise flare trouser, black pinstripe', cat: 'bottom', flag: '', sizes: '34–46', price: 175,
    from: 'finance', time: 'wed 16:30', subj: "re: re: re: the bottom line", pre: "it sits lower than forecast.", tag: 'lower than forecast',
    body: "black pinstripe, low on the hip and flared to the floor, the way 2004 left it. hook fastening, a pressed crease. the bottom line is lower than anyone projected.",
    spec: 'low rise · flared · pressed crease' },
  { slug: 'read-receipt', att: 'read_receipt.glasses', name: 'read receipt', kind: 'rectangle glasses, thin black metal', cat: 'acc', flag: '', sizes: 'one', price: 95,
    from: 'IT department', time: 'thu 09:30', subj: "read receipt requested", pre: "she read it. she didn't reply.", tag: 'read, never replied',
    body: "narrow rectangle frames in thin black metal, clear lenses. you read everything. you answer nothing. one size, and a case that closes with a click.",
    spec: 'metal frame · clear lens · spring hinges' },
  { slug: 'take-home', att: 'take_home.bag', name: 'take home', kind: 'slouchy black leather tote, belted', cat: 'acc', flag: '', sizes: 'one', price: 260,
    from: 'payroll', time: 'fri 13:58', subj: "your take-home this month", pre: "fits a laptop, a cosmo and spare shoes.", tag: 'takes the office home',
    body: "soft black leather, big enough to take the office home and never bring it back. long handles, a belt that cinches it shut, a buckle that swings. what you take home is your business.",
    spec: 'soft calf leather · belted · long handles' },
  { slug: 'high-priority', att: 'high_priority.knit', name: 'high priority', kind: 'sleeveless ribbed turtleneck, black', cat: 'top', flag: 'hi', sizes: '34–44', price: 110,
    from: 'reception', time: 'fri 17:58', subj: "! high priority", pre: "high neck. bare arms. leave now.", tag: 'flagged !',
    body: "black rib knit, high at the neck, cut away at the shoulders. the most important thing in your inbox, flagged red. under the waistcoat, over everything else.",
    spec: 'rib knit · high neck · sleeveless' }
];
