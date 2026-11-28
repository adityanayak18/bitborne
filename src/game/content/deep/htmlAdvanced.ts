import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens, web } from '../kit.ts';

/** The science-fair page, from broken (0) to fully accessible (6). Every version is complete. */
function fair(step: number) {
  const logo = step >= 3 ? '<a href="/"><img src="logo.png" alt="Science Club home"></a>' : '<img src="logo.png">';
  const menu = step >= 4 ? '<button aria-expanded="false" aria-controls="menu">Menu</button>' : '<div onclick="openMenu()">Menu</div>';
  const title = step >= 2 ? '<h1>Science Fair</h1>' : '<div class="big">Science Fair</div>';
  const photo = step >= 3 ? '<img src="fair.jpg" alt="Children showing a volcano model" width="800" height="500">' : '<img src="fair.jpg">';
  const text = step >= 2 ? '<p>Join us on Friday!</p>' : '<div class="text">Join us on Friday!</div>';
  const form = step >= 5
    ? '<form>\n    <label for="email">Email</label>\n    <input id="email" type="email" autocomplete="email" required>\n    <button aria-label="Join">✓</button>\n  </form>'
    : '<input placeholder="Email">\n  <div class="btn" onclick="join()">✓</div>';
  if (step === 0) return `<div class="top">\n  ${logo}\n  ${menu}\n</div>\n${title}\n${photo}\n${text}\n${form.replace(/\n {2}/g, '\n')}`;
  const footer = step >= 6 ? '\n<footer>\n  <p>Questions? <a href="/contact">Contact the Science Club</a></p>\n</footer>' : '';
  return `<header>\n  ${logo}\n  ${menu}\n</header>\n<main>\n  ${title}\n  ${photo}\n  ${text}\n  ${form}\n</main>${footer}`;
}

/** HTML Advanced, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const htmlAdvancedDeep: Deepening = {
  title: 'HTML Advanced in 14 Days',
  summary: 'Pages that work for everyone and load fast: keyboard access, accessible names, ARIA, forms that help, popovers and dialogs, many languages, ending with a full accessibility repair.',
  extra: {
    1: {
      slides: [slide('Colour must never be the only way you show something. Add words or an icon too, for people who can’t tell the colours apart.', undefined, '<p class="error">✗ Please type your email</p>')],
      tasks: [
        quiz('Colour only', 'A form marks wrong fields only by turning them red. What else should it do?', undefined, ['Add a text message saying what is wrong', 'Make them redder', 'Use green instead', 'Nothing'], 0, 'About 1 in 12 boys can’t tell red and green apart.'),
        quiz('Link text', 'Which link text is best for screen-reader users?', undefined, ['Download the timetable (PDF)', 'Click here', 'Here', 'More'], 0, 'Screen-reader users often list all links: "click here" says nothing.'),
        web('Clear link', 'Change the link text from click here to read the safety rules.', 'html', '<p>Before you start, <a href="/rules">click here</a>.</p>', '', '<p>Before you start, <a href="/rules">read the safety rules</a>.</p>',
          [{ label: 'clear link text', selector: 'a[href="/rules"]', text: 'read the safety rules' }], ['Say where the link goes.']),
      ],
    },
    2: {
      slides: [slide('<link rel="icon"> sets the tab icon. Put <meta charset> first, so the browser reads the rest of the page correctly.', undefined, '<meta charset="utf-8">\n<title>Space Club</title>\n<link rel="icon" href="rocket.png">')],
      tasks: [
        quiz('Tab icon', 'Which tag sets the small icon on the browser tab?', undefined, ['<link rel="icon" href="icon.png">', '<img rel="tab">', '<meta name="icon">', '<icon>'], 0, 'It is a link to the icon file.'),
        quiz('Theme colour', 'What does <meta name="theme-color" content="#2e7d32"> change?', undefined, ['The colour of the browser bar on many phones', 'The page background', 'Every link', 'Nothing'], 0, 'Mobile browsers tint their toolbar with it.'),
        lines('Head order', 'Put the head in a sensible order.', ['<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', '<title>Space Club</title>', '<link rel="icon" href="rocket.png">'], ['<title>Space Club</meta>'],
          'charset first, so everything after it is read with the right letters.'),
      ],
    },
    3: {
      slides: [slide('<meter> shows a value in a known range, like a battery level. <progress> shows how far a task has got.', undefined, '<meter min="0" max="1" value="0.7">70%</meter>\n<progress max="100" value="30">30%</progress>')],
      tasks: [
        quiz('Meter or progress?', 'Which shows a phone’s battery level?', undefined, ['<meter>', '<progress>', '<range>', '<input>'], 0, 'A battery level is a measurement, not a task in progress.'),
        quiz('Open at the start', 'Which attribute makes <details> start open?', undefined, ['open', 'expanded', 'show', 'visible'], 0, '<details open> shows its content straight away.'),
        web('Battery', 'After the word Battery:, add <meter min="0" max="1" value="0.7"> with 70% inside it.', 'html', '<p>Battery: </p>', '', '<p>Battery: <meter min="0" max="1" value="0.7">70%</meter></p>',
          [{ label: 'a meter at 0.7', selector: 'p meter', attr: ['value', '0.7'] }], ['<meter min="0" max="1" value="0.7">70%</meter>']),
      ],
    },
    4: {
      slides: [slide('aria-expanded says whether the thing a button controls is open, and aria-controls says which element that is. Update aria-expanded whenever it opens or closes.', undefined, '<button aria-expanded="false" aria-controls="menu">Menu</button>\n<ul id="menu" hidden>…</ul>')],
      tasks: [
        quiz('Open or closed', 'A menu button controls a closed menu. What should it have?', undefined, ['aria-expanded="false"', 'aria-open="no"', 'hidden', 'role="closed"'], 0, 'Screen readers say "collapsed".'),
        quiz('Decoration', 'An emoji is only decoration next to the word Settings. What hides it from screen readers?', undefined, ['aria-hidden="true"', 'alt=""', 'hidden="false"', 'role="img"'], 0, 'aria-hidden hides it from assistive technology but not from view.'),
        web('Toggle button', 'Give the button aria-expanded="false" and aria-controls="menu".', 'html', '<button>Menu</button>\n<ul id="menu" hidden><li>Home</li></ul>', '', '<button aria-expanded="false" aria-controls="menu">Menu</button>\n<ul id="menu" hidden><li>Home</li></ul>',
          [{ label: 'expanded', selector: 'button', attr: ['aria-expanded', 'false'] }, { label: 'controls', selector: 'button', attr: ['aria-controls', 'menu'] }], ['Two attributes on the button.']),
      ],
    },
    5: {
      slides: [slide('When an input is wrong, connect its error message with aria-describedby and set aria-invalid="true", so screen readers read the message with the field.', undefined,
        '<input id="email" type="email" aria-invalid="true" aria-describedby="email-err">\n<p id="email-err">Please type a full email address.</p>')],
      tasks: [
        quiz('Connect the error', 'Which attribute connects an input to its error message?', undefined, ['aria-describedby', 'aria-label', 'for', 'aria-error'], 0, 'It points at the id of the message.'),
        quiz('Wrong value', 'How do you tell screen readers an input has a wrong value?', undefined, ['aria-invalid="true"', 'class="error"', 'A red border', 'required'], 0, 'A class or colour is invisible to a screen reader.'),
        web('Show the error', 'Mark the input aria-invalid="true" and connect it to the error with aria-describedby="email-err".', 'html', '<label for="email">Email</label>\n<input id="email" type="email">\n<p id="email-err">Please type a full email address.</p>', '',
          '<label for="email">Email</label>\n<input id="email" type="email" aria-invalid="true" aria-describedby="email-err">\n<p id="email-err">Please type a full email address.</p>',
          [{ label: 'invalid', selector: '#email', attr: ['aria-invalid', 'true'] }, { label: 'described by the error', selector: '#email', attr: ['aria-describedby', 'email-err'] }], ['Both attributes go on the input.']),
      ],
    },
    6: {
      slides: [slide('A transcript is the words of audio or video written out. It helps deaf people, people somewhere quiet, and search engines.')],
      tasks: [
        quiz('Transcripts', 'Who does a podcast transcript help?', undefined, ['Deaf people, people in quiet places, and search engines', 'Only deaf people', 'Nobody', 'Only robots'], 0, 'Text works for many more people than sound alone.'),
        quiz('Busy charts', 'Where should a long description of a chart go?', undefined, ['In the page text next to it (or linked from it)', 'In a 500-word alt', 'In the file name', 'Nowhere'], 0, 'alt should be short; the details belong in the page.'),
        web('Chart summary', 'Wrap the chart and its summary in a <figure>, turning the summary paragraph into a <figcaption>.', 'html', '<img src="chart.png" alt="Bar chart of pets in our class">\n<p>Cats: 12, dogs: 9, fish: 4.</p>', '',
          '<figure>\n  <img src="chart.png" alt="Bar chart of pets in our class">\n  <figcaption>Cats: 12, dogs: 9, fish: 4.</figcaption>\n</figure>',
          [{ label: 'chart in a figure', selector: 'figure img' }, { label: 'the summary', selector: 'figure figcaption', text: 'Cats: 12' }], ['<figure> around both; <p> becomes <figcaption>.']),
      ],
    },
  },
  days: [
    // ───────────────────────── Keyboard ─────────────────────────
    {
      title: 'Keyboard and focus', key: 8,
      lesson: [
        slide('Many people use only a keyboard. Links, buttons and form controls can be reached with Tab by default.', { kind: 'boxes', boxes: [['Tab', 'next control'], ['Shift + Tab', 'previous control'], ['Enter', 'follow a link or press a button'], ['Space', 'press a button or tick a box']] }),
        slide('tabindex="0" adds an element to the Tab order. tabindex="-1" makes it focusable only by code (like a heading you move focus to). Never use positive numbers: they scramble the order.', undefined,
          '<div role="button" tabindex="0">Custom button</div>\n<h2 tabindex="-1" id="results">Results</h2>'),
        slide('The Tab order follows the HTML order, so write the HTML in the order things are used. inert makes part of the page unreachable, for example behind an open dialog.', undefined, '<main inert>…</main>\n<dialog open>…</dialog>'),
      ],
      tasks: [
        quiz('Reachable', 'Which can a keyboard reach with Tab without any extra attribute?', undefined, ['<a href="/">', '<div>', '<p>', '<span>'], 0, 'Links with an href, buttons and inputs are focusable.',
          { teach: { text: 'Use real buttons and links; they work with the keyboard for free.', code: '<button>Save</button>\n<a href="/help">Help</a>' } }),
        quiz('Minus one', 'What does tabindex="-1" do?', undefined, ['Makes it focusable by code but skipped by Tab', 'Removes the element', 'Puts it first in the Tab order', 'Nothing'], 0, 'Useful for moving focus to a heading or a dialog.'),
        quiz('Positive numbers', 'Why avoid tabindex="5"?', undefined, ['It makes the Tab order jump around confusingly', 'It is not allowed', 'It hides the element', 'It disables it'], 0, 'Positive values pull elements out of their natural place.'),
        quiz('The order', 'What decides the normal Tab order?', undefined, ['The order of elements in the HTML', 'Their size', 'Their colour', 'Alphabetical order'], 0, 'That’s why HTML order matters.'),
        spot('Unreachable', 'Keyboard users can’t reach one of these. Tap it.', '<button>Save</button>\n<span onclick="share()">Share</span>\n<a href="/help">Help</a>', 2, 'A span can’t be focused. Use a real <button>.'),
        tokens('Into the Tab order', 'Make the custom control reachable with Tab.', ['<div', 'role="button"', 'tabindex="0"', '>Play</div>'], ['tabindex="1"', 'focus="true"'], '0 means "in the normal order".'),
        web('A real button', 'Replace the clickable <div> with a real <button> that says Start (keep the class and onclick).', 'html', '<div class="btn" onclick="start()">Start</div>', '', '<button class="btn" onclick="start()">Start</button>',
          [{ label: 'a button', selector: 'button', text: 'Start' }, { label: 'no fake button', selector: 'div.btn', count: 0 }], ['Change both the opening and closing tags.']),
        web('Focus target', 'Give the results heading tabindex="-1" so code can move focus to it.', 'html', '<h2 id="results">Results</h2>', '', '<h2 id="results" tabindex="-1">Results</h2>', [{ label: 'tabindex -1', selector: '#results', attr: ['tabindex', '-1'] }], ['tabindex="-1"']),
        web('No jumping', 'Remove the positive tabindex values so the Tab order follows the page.', 'html', '<input name="a" tabindex="3">\n<input name="b" tabindex="1">\n<input name="c" tabindex="2">', '', '<input name="a">\n<input name="b">\n<input name="c">',
          [{ label: 'no tabindex left', selector: '[tabindex]', count: 0 }, { label: 'three inputs', selector: 'input', count: 3 }], ['Delete every tabindex attribute.']),
        web('Freeze the page', 'While the dialog is open, make <main> inert, and give the dialog’s heading tabindex="-1".', 'html',
          '<main>\n  <h1>Shop</h1>\n  <button>Buy</button>\n</main>\n<dialog open>\n  <h2>Are you sure?</h2>\n  <button>Yes</button>\n</dialog>', '',
          '<main inert>\n  <h1>Shop</h1>\n  <button>Buy</button>\n</main>\n<dialog open>\n  <h2 tabindex="-1">Are you sure?</h2>\n  <button>Yes</button>\n</dialog>',
          [{ label: 'main is inert', selector: 'main[inert]' }, { label: 'heading can take focus', selector: 'dialog h2', attr: ['tabindex', '-1'] }], ['<main inert>', '<h2 tabindex="-1">'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Accessible names ─────────────────────────
    {
      title: 'Accessible names', key: 9,
      lesson: [
        slide('Every control needs an accessible name: what a screen reader says for it. It comes from the first of these that exists.', { kind: 'list', name: 'where the name comes from', items: ['aria-labelledby="id"', 'aria-label="…"', '<label> or alt', 'the text inside'] }),
        slide('Prefer visible text. aria-label is for controls with no words, like an icon button.', undefined, '<button aria-label="Close">✕</button>'),
        slide('aria-labelledby points at text already on the page, so the name always matches what people see.', undefined, '<h2 id="cart-title">Your cart</h2>\n<section aria-labelledby="cart-title">…</section>'),
        slide('An image that is a link gets its name from its alt, so the alt should say where the link goes.', undefined, '<a href="/"><img src="logo.png" alt="Bitborne home"></a>'),
      ],
      tasks: [
        quiz('Icon button', 'A button shows only ✕. How does a screen reader know what it does?', undefined, ['aria-label="Close"', 'A title somewhere on the page', 'Its class name', 'It can’t'], 0, 'aria-label gives it a name.',
          { teach: { text: 'Every button, link and input needs a name a screen reader can say.', code: '<button aria-label="Close">✕</button>' } }),
        quiz('Which wins?', 'A button has the text Save and aria-label="Store file". What is its name?', undefined, ['Store file', 'Save', 'Save Store file', 'Nothing'], 0, 'aria-label beats the text inside, which is why it should match what people see.'),
        quiz('Linked logo', 'What should the alt of a logo that links home say?', undefined, ['Where it goes, like "Bitborne home"', 'logo', 'Image of logo.png', 'Nothing'], 0, 'The alt becomes the link’s name.'),
        quiz('labelledby', 'What does aria-labelledby point to?', undefined, ['The id of text that names this element', 'A CSS class', 'A file', 'A colour'], 0, 'It reuses visible text as the name.'),
        spot('Nameless', 'A screen reader says only "button" for one of these. Tap it.', '<button>Search</button>\n<button><img src="mic.svg" alt=""></button>', 2,
          'Its only content is an image with empty alt, so it has no name. Use alt="Voice search" or aria-label on the button.'),
        tokens('Name an icon', 'Name the bin button Delete.', ['<button', 'aria-label="Delete"', '>', '🗑', '</button>'], ['title="Delete"', 'alt="Delete"'], 'Buttons don’t have alt; use aria-label.'),
        web('Close button', 'Give the ✕ button aria-label="Close".', 'html', '<button>✕</button>', '', '<button aria-label="Close">✕</button>', [{ label: 'named Close', selector: 'button', attr: ['aria-label', 'Close'] }], ['aria-label="Close"']),
        web('Home logo', 'Give the logo image the alt text Bitborne home.', 'html', '<a href="/"><img src="logo.png" alt=""></a>', '', '<a href="/"><img src="logo.png" alt="Bitborne home"></a>', [{ label: 'alt', selector: 'a img', attr: ['alt', 'Bitborne home'] }], ['alt="Bitborne home"']),
        web('Name the section', 'Give the heading id="cart-title", and name the section with aria-labelledby pointing at it.', 'html', '<section>\n  <h2>Your cart</h2>\n</section>', '', '<section aria-labelledby="cart-title">\n  <h2 id="cart-title">Your cart</h2>\n</section>',
          [{ label: 'heading id', selector: 'h2#cart-title' }, { label: 'section named by it', selector: 'section', attr: ['aria-labelledby', 'cart-title'] }], ['id on the h2, aria-labelledby on the section.']),
        web('Player controls', 'Name the three icon buttons Play, Pause and Next, and make their div a group: role="group" with aria-label="Player".', 'html', '<div>\n  <button>▶</button>\n  <button>⏸</button>\n  <button>⏭</button>\n</div>', '',
          '<div role="group" aria-label="Player">\n  <button aria-label="Play">▶</button>\n  <button aria-label="Pause">⏸</button>\n  <button aria-label="Next">⏭</button>\n</div>',
          [{ label: 'named group', selector: 'div[role="group"]', attr: ['aria-label', 'Player'] }, { label: 'Play', selector: 'button[aria-label="Play"]' }, { label: 'Pause', selector: 'button[aria-label="Pause"]' }, { label: 'Next', selector: 'button[aria-label="Next"]' }],
          ['Four aria-labels: one on the div, one on each button.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Loading fast ─────────────────────────
    {
      title: 'Loading fast: scripts and hints', key: 13,
      lesson: [
        slide('A plain <script> stops the page being built until it has downloaded and run. defer downloads it alongside and runs it once the page is ready; async runs it the moment it arrives.', {
          kind: 'boxes', boxes: [['<script src>', 'blocks the page'], ['defer', 'in order, after the page is built'], ['async', 'as soon as it arrives, in any order']],
        }),
        slide('Hints let the browser start early: preconnect opens a connection to another site, preload fetches a file you will certainly need soon.', undefined, '<link rel="preconnect" href="https://fonts.example.com">\n<link rel="preload" href="hero.jpg" as="image">'),
        slide('fetchpriority="high" marks the most important image. Images further down can load lazily.', undefined, '<img src="hero.jpg" alt="…" fetchpriority="high" width="1200" height="600">'),
      ],
      tasks: [
        quiz('Blocking', 'Why is a plain <script src> in the head slow?', undefined, ['The page stops being built until the script downloads and runs', 'Scripts are always slow', 'It runs twice', 'It can’t be cached'], 0, 'Nothing below it appears until it’s done.',
          { teach: { text: 'defer lets the page build while the script downloads.', code: '<script src="app.js" defer></script>' } }),
        quiz('In order', 'Two scripts must run in order after the page is built. Which attribute?', undefined, ['defer', 'async', 'neither', 'lazy'], 0, 'defer keeps their order; async doesn’t.'),
        quiz('Any order', 'Which suits an independent visitor-counter script whose order doesn’t matter?', undefined, ['async', 'defer', 'type="text"', 'none'], 0, 'It can run whenever it arrives.'),
        quiz('preconnect', 'What does <link rel="preconnect"> do?', undefined, ['Opens a connection to another site early', 'Downloads the whole site', 'Blocks other sites', 'Prints the page'], 0, 'It saves the handshake time later.'),
        quiz('Modules', 'How does <script type="module"> behave by default?', undefined, ['Like defer', 'Like async', 'It blocks the page', 'It never runs'], 0, 'Module scripts are deferred automatically.'),
        spot('Slow start', 'Tap the line that makes the page show up late.', '<head>\n  <title>Game</title>\n  <script src="big-game.js"></script>\n</head>', 3, 'Add defer so the page can be built while it downloads.'),
        tokens('Deferred script', 'Load app.js without blocking the page.', ['<script', 'src="app.js"', 'defer', '>', '</script>'], ['async="false"', 'lazy'], 'defer is all it takes.'),
        lines('A fast head', 'Order the head for speed.', ['<meta charset="utf-8">', '<title>Shop</title>', '<link rel="preconnect" href="https://cdn.example.com">', '<link rel="stylesheet" href="style.css">', '<script src="shop.js" defer></script>'], ['<script src="shop.js"></script>'],
          'charset first; hints early; scripts deferred.'),
        web('Main picture first', 'Give the hero image fetchpriority="high".', 'html', '<img src="hero.jpg" alt="Kids at the science fair" width="1200" height="600">', '', '<img src="hero.jpg" alt="Kids at the science fair" width="1200" height="600" fetchpriority="high">',
          [{ label: 'high priority', selector: 'img', attr: ['fetchpriority', 'high'] }], ['fetchpriority="high"']),
        web('Top and bottom', 'The first image is the important one; the other two are far down the page. Give the first fetchpriority="high" and the other two loading="lazy".', 'html',
          '<img src="top.jpg" alt="Our stall" width="800" height="400">\n<img src="b.jpg" alt="Robot arm" width="400" height="300">\n<img src="c.jpg" alt="Prize table" width="400" height="300">', '',
          '<img src="top.jpg" alt="Our stall" width="800" height="400" fetchpriority="high">\n<img src="b.jpg" alt="Robot arm" width="400" height="300" loading="lazy">\n<img src="c.jpg" alt="Prize table" width="400" height="300" loading="lazy">',
          [{ label: 'first is high', selector: 'img:first-of-type', attr: ['fetchpriority', 'high'] }, { label: 'two lazy', selector: 'img[loading="lazy"]', count: 2 }], ['High priority for the first, lazy for the rest.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Popovers ─────────────────────────
    {
      title: 'Popovers and dialogs', key: 11,
      lesson: [
        slide('The popover attribute turns an element into a pop-up that a button can open and close, with no JavaScript at all.', undefined, '<button popovertarget="tip">What is this?</button>\n<div id="tip" popover>A popover appears on top of everything.</div>'),
        slide('A popover closes with Escape or a click outside. popovertargetaction="hide" or "show" makes a button only close or only open it.', undefined, '<button popovertarget="tip" popovertargetaction="hide">Close</button>'),
        slide('<dialog> is for bigger questions. A form inside it with method="dialog" closes the dialog when submitted, and the pressed button’s value tells you the answer.', undefined,
          '<dialog id="confirm">\n  <form method="dialog">\n    <p>Delete this drawing?</p>\n    <button value="no">Keep it</button>\n    <button value="yes">Delete</button>\n  </form>\n</dialog>'),
      ],
      tasks: [
        quiz('Connecting', 'What connects a button to the popover it opens?', undefined, ['popovertarget="id-of-the-popover"', 'href="#id"', 'onclick', 'for="id"'], 0, 'No JavaScript needed.',
          { teach: { text: 'popover on the element, popovertarget on the button.', code: '<button popovertarget="tip">?</button>\n<div id="tip" popover>Hello!</div>' } }),
        quiz('Closing', 'How can a visitor close an open popover?', undefined, ['Press Escape or click outside it', 'Only by reloading the page', 'They can’t', 'Double-click it'], 0, 'This "light dismiss" comes for free.'),
        quiz('method="dialog"', 'What happens when a form with method="dialog" is submitted?', undefined, ['The dialog closes', 'The page reloads', 'The data is emailed', 'Nothing'], 0, 'It closes the dialog instead of sending data.'),
        quiz('Small tip', 'Which suits a small tip that appears on top of the page and closes when you click away?', undefined, ['A popover', 'A dialog with a form', 'An iframe', 'A table'], 0, 'Popovers are made for that.'),
        spot('Wrong target', 'The Help button opens nothing. Tap the button that points at the wrong id.', '<button popovertarget="help">Help</button>\n<div id="info" popover>Ask a teacher.</div>', 1, 'popovertarget must match the popover’s id: info.'),
        tokens('Open a popover', 'Make a button that opens the popover with the id menu.', ['<button', 'popovertarget="menu"', '>', 'Menu', '</button>'], ['popover="menu"', 'target="menu"'], 'popovertarget names the popover’s id.'),
        web('A hint', 'Make the div a popover and point the button at it.', 'html', '<button>Hint</button>\n<div id="hint">Try a loop!</div>', '', '<button popovertarget="hint">Hint</button>\n<div id="hint" popover>Try a loop!</div>',
          [{ label: 'popover', selector: '#hint[popover]' }, { label: 'button points at it', selector: 'button', attr: ['popovertarget', 'hint'] }], ['popover on the div; popovertarget="hint" on the button.']),
        web('Close button', 'Inside the popover, add a Close button that only hides it.', 'html', '<div id="hint" popover>Try a loop!</div>', '', '<div id="hint" popover>Try a loop!\n  <button popovertarget="hint" popovertargetaction="hide">Close</button>\n</div>',
          [{ label: 'hide button', selector: '#hint button[popovertargetaction="hide"]' }, { label: 'targets the popover', selector: '#hint button', attr: ['popovertarget', 'hint'] }], ['popovertarget="hint" popovertargetaction="hide"']),
        web('Confirm dialog', 'In the dialog, wrap a <form method="dialog"> around the question and two buttons: Keep (value="no") and Delete (value="yes").', 'html', '<dialog id="confirm">\n  <p>Delete this drawing?</p>\n</dialog>', '',
          '<dialog id="confirm">\n  <form method="dialog">\n    <p>Delete this drawing?</p>\n    <button value="no">Keep</button>\n    <button value="yes">Delete</button>\n  </form>\n</dialog>',
          [{ label: 'dialog form', selector: 'dialog form[method="dialog"]' }, { label: 'two buttons', selector: 'dialog form button', count: 2 }, { label: 'Delete says yes', selector: 'button[value="yes"]', text: 'Delete' }], ['<form method="dialog"> inside the dialog.']),
        web('Help menu', 'Build a Help button that opens a popover with id="help", holding two links and a Close button that hides it.', 'html', '<!-- the help menu -->\n', '',
          '<button popovertarget="help">Help</button>\n<div id="help" popover>\n  <a href="/faq">Questions</a>\n  <a href="/contact">Contact us</a>\n  <button popovertarget="help" popovertargetaction="hide">Close</button>\n</div>',
          [{ label: 'opener', selector: 'button[popovertarget="help"]' }, { label: 'the popover', selector: '#help[popover]' }, { label: 'two links', selector: '#help a', count: 2 }, { label: 'close button', selector: '#help button[popovertargetaction="hide"]' }],
          ['Opener outside, popover with links and a hide button inside.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Inputs that help ─────────────────────────
    {
      title: 'Inputs that help you type', key: 10,
      lesson: [
        slide('autocomplete tells the browser what an input is for, so it can fill it in from saved details. That helps everyone, and especially people who find typing hard.', {
          kind: 'boxes', boxes: [['autocomplete="name"', 'full name'], ['autocomplete="email"', 'email'], ['autocomplete="new-password"', 'a new password'], ['autocomplete="postal-code"', 'postcode']],
        }),
        slide('inputmode picks the on-screen keyboard without changing the input type: numeric for a PIN, email for an @ key.', undefined, '<input name="pin" inputmode="numeric" autocomplete="one-time-code">'),
        slide('enterkeyhint changes the label on a phone’s Enter key (search, next, send). spellcheck="false" stops red lines under codes and usernames.', undefined, '<input type="search" enterkeyhint="search">\n<input name="user" spellcheck="false">'),
      ],
      tasks: [
        quiz('Fill it in', 'Which attribute lets the browser fill in a saved email address?', undefined, ['autocomplete="email"', 'fill="email"', 'type="auto"', 'name="auto"'], 0, 'autocomplete values are a fixed list the browser understands.',
          { teach: { text: 'autocomplete, inputmode and enterkeyhint make forms easier, especially on phones.', code: '<input name="email" type="email" autocomplete="email">' } }),
        quiz('PIN keyboard', 'Which shows a number keyboard for a PIN while keeping a text input?', undefined, ['inputmode="numeric"', 'type="number"', 'keyboard="123"', 'pattern="numbers"'], 0, 'type="number" adds arrows and drops leading zeros; inputmode only changes the keyboard.'),
        quiz('New password', 'Which autocomplete value fits a "choose a password" box?', undefined, ['new-password', 'current-password', 'password', 'off'], 0, 'Browsers then offer to create a strong one.'),
        quiz('Enter key', 'What does enterkeyhint="send" change?', undefined, ['The label on the phone’s Enter key', 'The form address', 'The input type', 'The font'], 0, 'It only changes the key’s label.'),
        spot('Spelling lines', 'Usernames get red spelling lines. Tap the input to fix.', '<input name="email" type="email" autocomplete="email">\n<input name="username" autocomplete="username">', 2, 'Add spellcheck="false" to the username input.'),
        tokens('Code box', 'Make a code box with a number keyboard that can fill in a texted code.', ['<input', 'name="code"', 'inputmode="numeric"', 'autocomplete="one-time-code"', '>'], ['type="number"', 'autocomplete="code"'], 'one-time-code is the value for texted codes.'),
        web('Name and email', 'Add autocomplete="name" to the name input and autocomplete="email" to the email input.', 'html', '<form>\n  <input name="name">\n  <input name="email" type="email">\n</form>', '',
          '<form>\n  <input name="name" autocomplete="name">\n  <input name="email" type="email" autocomplete="email">\n</form>',
          [{ label: 'name', selector: 'input[name="name"]', attr: ['autocomplete', 'name'] }, { label: 'email', selector: 'input[name="email"]', attr: ['autocomplete', 'email'] }], ['One autocomplete on each input.']),
        web('PIN box', 'Give the PIN input inputmode="numeric".', 'html', '<input name="pin">', '', '<input name="pin" inputmode="numeric">', [{ label: 'numeric keyboard', selector: 'input[name="pin"]', attr: ['inputmode', 'numeric'] }], ['inputmode="numeric"']),
        web('Search key', 'Give the search box enterkeyhint="search".', 'html', '<input type="search" name="q">', '', '<input type="search" name="q" enterkeyhint="search">', [{ label: 'search key', selector: 'input[type="search"]', attr: ['enterkeyhint', 'search'] }], ['enterkeyhint="search"']),
        web('Sign-up form', 'Help every field: name → autocomplete="name", email → autocomplete="email", password → autocomplete="new-password", username → spellcheck="false".', 'html',
          '<form>\n  <input name="name">\n  <input name="email" type="email">\n  <input name="username">\n  <input name="password" type="password">\n</form>', '',
          '<form>\n  <input name="name" autocomplete="name">\n  <input name="email" type="email" autocomplete="email">\n  <input name="username" spellcheck="false">\n  <input name="password" type="password" autocomplete="new-password">\n</form>',
          [{ label: 'name', selector: 'input[name="name"]', attr: ['autocomplete', 'name'] }, { label: 'email', selector: 'input[name="email"]', attr: ['autocomplete', 'email'] },
            { label: 'new password', selector: 'input[name="password"]', attr: ['autocomplete', 'new-password'] }, { label: 'no spellcheck', selector: 'input[name="username"]', attr: ['spellcheck', 'false'] }],
          ['One attribute per input.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Languages ─────────────────────────
    {
      title: 'Pages in many languages', key: 12,
      lesson: [
        slide('Set lang on <html>, and on any part in a different language, so screen readers pronounce it right and translators know what it is.', undefined, '<p>My favourite word is <span lang="es">mariposa</span>.</p>'),
        slide('dir="rtl" sets right-to-left text for languages like Arabic and Hebrew. <bdi> keeps a name that could be in either direction from scrambling the line around it.', undefined, '<p dir="rtl" lang="ar">مرحبا</p>\n<li>Winner: <bdi>إيمان</bdi> – 5 points</li>'),
        slide('translate="no" stops translation tools changing names and code. <ruby> puts small pronunciation guides above characters, as in Japanese and Chinese.', undefined, '<p>Run <code translate="no">npm start</code> to begin.</p>\n<ruby>漢<rt>kan</rt>字<rt>ji</rt></ruby>'),
      ],
      tasks: [
        quiz('Pronunciation', 'Why put lang="es" on a Spanish word?', undefined, ['Screen readers pronounce it in Spanish', 'It turns it red', 'It translates it', 'Links need it'], 0, 'The screen reader switches voice for that word.',
          { teach: { text: 'lang names the language of the page or of any part of it.', code: '<span lang="fr">bonjour</span>' } }),
        quiz('Right to left', 'Which attribute sets right-to-left text?', undefined, ['dir="rtl"', 'lang="rtl"', 'align="right"', 'rtl="true"'], 0, 'dir is the direction; lang is the language.'),
        quiz('Not translated', 'Which keeps a product name from being translated?', undefined, ['translate="no"', 'lang="none"', 'notranslate="true"', 'dir="ltr"'], 0, 'Translation tools skip it.'),
        quiz('Ruby', 'What goes inside <rt> in a <ruby>?', undefined, ['The small pronunciation text', 'The big character', 'A translation', 'A link'], 0, 'rt = ruby text.'),
        spot('Wrong attribute', 'Tap the line that uses the wrong attribute for a language.', '<p lang="fr">Bonjour</p>\n<p dir="de">Guten Tag</p>', 2, 'dir is for direction. German needs lang="de".'),
        tokens('A French word', 'Mark croissant as French.', ['<span', 'lang="fr"', '>', 'croissant', '</span>'], ['dir="fr"', 'language="fr"'], 'lang="fr" on a span.'),
        web('Mixed language', 'Mark the Spanish word mariposa with a <span lang="es">.', 'html', '<p>My favourite word is mariposa.</p>', '', '<p>My favourite word is <span lang="es">mariposa</span>.</p>',
          [{ label: 'Spanish word', selector: 'span[lang="es"]', text: 'mariposa' }], ['<span lang="es">mariposa</span>']),
        web('Right to left', 'Give the Arabic paragraph dir="rtl" and lang="ar".', 'html', '<p>مرحبا بالعالم</p>', '', '<p dir="rtl" lang="ar">مرحبا بالعالم</p>',
          [{ label: 'right to left', selector: 'p', attr: ['dir', 'rtl'] }, { label: 'Arabic', selector: 'p', attr: ['lang', 'ar'] }], ['dir="rtl" lang="ar"']),
        web('Keep the code', 'Add translate="no" to the code element.', 'html', '<p>Type <code>console.log</code> to print.</p>', '', '<p>Type <code translate="no">console.log</code> to print.</p>', [{ label: 'not translated', selector: 'code', attr: ['translate', 'no'] }],
          ['translate="no" on <code>.']),
        web('Scoreboard', 'Wrap each player’s name in <bdi>, and mark the Japanese name with lang="ja".', 'html', '<ul>\n  <li>Sam: 10</li>\n  <li>إيمان: 8</li>\n  <li>さくら: 7</li>\n</ul>', '',
          '<ul>\n  <li><bdi>Sam</bdi>: 10</li>\n  <li><bdi>إيمان</bdi>: 8</li>\n  <li><bdi lang="ja">さくら</bdi>: 7</li>\n</ul>',
          [{ label: 'three names isolated', selector: 'li bdi', count: 3 }, { label: 'Japanese name', selector: 'bdi[lang="ja"]', text: 'さくら' }], ['<bdi> around each name only, not the score.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: fix a broken page', key: 14,
      lesson: [
        slide('Project: a real accessibility repair. The science fair page below works with a mouse, but not for keyboard or screen-reader users. You will fix it step by step.', undefined, fair(0)),
        slide('Work from the biggest problems to the smallest.', { kind: 'list', name: 'the plan', items: ['landmarks: header and main', 'real headings and paragraphs', 'images described', 'a real menu button', 'a labelled form', 'a footer with clear links'] }),
        slide('Test like a real user: unplug the mouse and use Tab, Enter and Space. If you get stuck, so will they.'),
      ],
      tasks: [
        quiz('Where to start', 'An audit finds many problems. Which do you fix first?', undefined, ['Things that stop people completely, like controls the keyboard can’t reach', 'Colours', 'Font sizes', 'Comments in the code'], 0,
          'A blocked user can’t do anything; a small styling issue just annoys.', { teach: 'Fix what blocks people first, then what confuses them.' }),
        web('Step 1: landmarks', 'Change the top div into a <header>, and wrap everything after it in <main>.', 'html', fair(0), '', fair(1),
          [{ label: 'header with the logo', selector: 'header img' }, { label: 'main', selector: 'main p, main div.text' }, { label: 'no top div', selector: 'div.top', count: 0 }], ['<div class="top"> becomes <header>.', '<main> around the rest.']),
        web('Step 2: real text tags', 'Turn the big title div into an <h1>, and the text div into a <p>.', 'html', fair(1), '', fair(2),
          [{ label: 'h1', selector: 'main h1', text: 'Science Fair' }, { label: 'paragraph', selector: 'main p', text: 'Join us' }, { label: 'no fake heading', selector: 'div.big', count: 0 }], ['Swap the tags; drop the classes.']),
        quiz('Logo alt', 'The logo will link to the home page. What should its alt say?', undefined, ['Where the link goes: "Science Club home"', 'logo', 'Image of logo.png', 'Nothing'], 0, 'The alt is the link’s name.'),
        web('Step 3: images', 'Wrap the logo in a link to / and give it alt="Science Club home". Give the photo alt text plus width="800" and height="500".', 'html', fair(2), '', fair(3),
          [{ label: 'logo link', selector: 'header a[href="/"] img', attr: ['alt', 'Science Club home'] }, { label: 'photo alt', selector: 'main img', attr: ['alt', '*'] }, { label: 'photo size', selector: 'main img', attr: ['width', '800'] }],
          ['<a href="/"><img … alt="Science Club home"></a>', 'Describe what the photo shows.']),
        web('Step 4: the menu', 'Replace the Menu div with a real <button> that has aria-expanded="false" and aria-controls="menu".', 'html', fair(3), '', fair(4),
          [{ label: 'menu button', selector: 'header button', text: 'Menu' }, { label: 'expanded', selector: 'header button', attr: ['aria-expanded', 'false'] }, { label: 'controls', selector: 'header button', attr: ['aria-controls', 'menu'] }],
          ['<button aria-expanded="false" aria-controls="menu">Menu</button>']),
        spot('Placeholder only', 'Tap the input with no real label.', '<label for="name">Name</label>\n<input id="name">\n<input placeholder="Email">', 3, 'A placeholder vanishes when you type and isn’t a label. Add a <label>.'),
        web('Step 5: the form', 'Replace the email box and the ✓ div with a <form>: a <label for="email">, an input with id="email", type="email", autocomplete="email" and required, and <button aria-label="Join">✓</button>.', 'html', fair(4), '', fair(5),
          [{ label: 'label', selector: 'form label[for="email"]' }, { label: 'email input', selector: 'form input#email[type="email"][required]' }, { label: 'autocomplete', selector: '#email', attr: ['autocomplete', 'email'] },
            { label: 'named button', selector: 'form button', attr: ['aria-label', 'Join'] }, { label: 'no fake button', selector: 'div.btn', count: 0 }],
          ['A real form with a label, a proper input and a real button.']),
        quiz('Test it', 'What is the quickest real test of keyboard access?', undefined, ['Put the mouse away and use the page with Tab, Enter and Space', 'Look at the colours', 'Read the HTML out loud', 'Zoom out'], 0, 'If you can do everything without a mouse, so can keyboard users.'),
        web('Step 6: the finished page', 'After </main>, add a <footer> with a <p> containing a link to /contact with the clear text Contact the Science Club.', 'html', fair(5), '', fair(6),
          [{ label: 'header and main', selector: 'header + main' }, { label: 'heading', selector: 'main h1' }, { label: 'images described', selector: 'img[alt]', count: 2 }, { label: 'menu button', selector: 'header button[aria-expanded]' },
            { label: 'labelled form', selector: 'form label[for="email"]' }, { label: 'clear footer link', selector: 'footer a[href="/contact"]', text: 'Contact the Science Club' }],
          ['<footer><p>Questions? <a href="/contact">Contact the Science Club</a></p></footer>'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 9, 2, 13, 3, 11, 4, 5, 10, 6, 12, 14, 7],
};
