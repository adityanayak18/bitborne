import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens, web } from '../kit.ts';

// The hobby page, as it grows step by step in the project.
const TOP = '<h1>Skateboarding</h1>\n<p>Skateboarding is riding and doing tricks on a board with wheels.</p>\n';
const PIC = TOP + '<img src="hobby.jpg" alt="A girl jumping a skateboard over a step">\n';
const TIPS = PIC + '<h2>Top tips</h2>\n<ol>\n  <li>Wear a helmet</li>\n  <li>Learn to stop first</li>\n  <li>Practise on smooth ground</li>\n</ol>\n';
const FACTS = TIPS + '<table>\n  <tr><th>Fact</th><th>Answer</th></tr>\n  <tr><td>Invented</td><td>1950s</td></tr>\n  <tr><td>Wheels</td><td>4</td></tr>\n</table>\n';
const FORM = FACTS + '<form>\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email">\n  <button>Join</button>\n</form>\n';
const PAGE = FORM + '<footer>\n  <p>&copy; 2026 Skate Club</p>\n</footer>';

/** HTML Beginner, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const htmlBeginnerDeep: Deepening = {
  title: 'HTML Basics in 14 Days',
  summary: 'Build real web pages: the page skeleton, text, links, images, lists, tables, forms, boxes and special characters, ending with a full hobby page of your own.',
  extra: {
    1: {
      slides: [slide('Tags can sit inside other tags. That’s called nesting: always close the inner tag before the outer one.', undefined, '<p>I <b>love</b> pizza.</p>')],
      tasks: [
        quiz('Inner first', 'Which line is nested correctly?', undefined, ['<p><b>Hi</b></p>', '<p><b>Hi</p></b>', '<b><p>Hi</b></p>', '<p><b>Hi</p>'], 0, 'The inner tag (<b>) closes first, then the outer one (<p>).'),
        quiz('No closing tag', 'Which tag never needs a closing tag?', undefined, ['<br>', '<p>', '<h1>', '<li>'], 0, '<br> is a line break: there is nothing to put inside it.'),
        web('Two headings', 'Add an <h1> that says My Pets and, below it, an <h2> that says Cats.', 'html', '<!-- add the headings -->\n', '', '<h1>My Pets</h1>\n<h2>Cats</h2>',
          [{ label: 'h1 says My Pets', selector: 'h1', text: 'My Pets' }, { label: 'h2 says Cats', selector: 'h2', text: 'Cats' }], ['<h1>My Pets</h1>', 'Then <h2>Cats</h2>.']),
      ],
    },
    2: {
      slides: [slide('To link to another page on the same website, the href can be just its file name.', undefined, '<a href="about.html">About us</a>')],
      tasks: [
        quiz('Same site', 'Which link opens about.html on the same website?', undefined, ['<a href="about.html">About</a>', '<a src="about.html">About</a>', '<link href="about.html">', '<a>about.html</a>'], 0, 'Links use <a> with href; src is for images.'),
        spot('No description', 'Tap the image a screen reader can’t describe.', '<img src="cat.jpg" alt="A ginger cat asleep">\n<img src="dog.jpg">', 2, 'Every image needs alt text that says what it shows.'),
        web('Clickable picture', 'Make the image a link to https://example.com by wrapping it in <a>.', 'html', '<img src="logo.png" alt="Logo">', '', '<a href="https://example.com"><img src="logo.png" alt="Logo"></a>',
          [{ label: 'a link around the image', selector: 'a[href="https://example.com"] img' }], ['Put the <img> between <a href="…"> and </a>.']),
      ],
    },
    3: {
      slides: [slide('A numbered list can start at another number with start, or count down with reversed.', undefined, '<ol start="5">\n  <li>Fifth</li>\n  <li>Sixth</li>\n</ol>')],
      tasks: [
        quiz('Start at 5', 'What number does the first item show?', '<ol start="5">\n  <li>Wake up</li>\n</ol>', ['5', '1', '0', 'A'], 0, 'start="5" makes the counting begin at 5.'),
        quiz('Inside a list', 'Which tag can sit directly inside a <ul>?', undefined, ['<li>', '<p>', '<ul>', '<h2>'], 0, 'Only <li> items go straight inside a list.'),
        web('Countdown', 'Make a numbered list that counts down: an <ol reversed> with the three items Ready, Steady and Go.', 'html', '<!-- the list -->\n', '', '<ol reversed>\n  <li>Ready</li>\n  <li>Steady</li>\n  <li>Go</li>\n</ol>',
          [{ label: 'a reversed list', selector: 'ol[reversed]' }, { label: 'three items', selector: 'ol li', count: 3 }], ['<ol reversed>', 'Three <li> items inside.']),
      ],
    },
    4: {
      slides: [slide('<strong> means "important" and <em> means "say it with stress". <b> and <i> only change the look. Screen readers care about the meaning.', { kind: 'boxes', boxes: [['<strong>', 'important'], ['<em>', 'stressed'], ['<small>', 'small print'], ['<sub> / <sup>', 'lowered / raised']] })],
      tasks: [
        quiz('Meaning', 'Which tag says a warning is IMPORTANT, not just bold?', undefined, ['<strong>', '<b>', '<big>', '<i>'], 0, '<strong> carries meaning; <b> is only bold.'),
        quiz('Small print', 'Which tag is meant for small print like a copyright note?', undefined, ['<small>', '<tiny>', '<sub>', '<low>'], 0, '<small> is for side comments and small print.'),
        web('Chemistry', 'Write H2O with the 2 lowered, using <sub>.', 'html', '<p>Water is H2O</p>', '', '<p>Water is H<sub>2</sub>O</p>', [{ label: 'a lowered 2', selector: 'p sub', text: '2' }], ['H<sub>2</sub>O']),
      ],
    },
    5: {
      slides: [slide('A <caption> gives a table its name. It goes straight after the opening <table> tag.', undefined, '<table>\n  <caption>Class scores</caption>\n  <tr><th>Name</th><th>Score</th></tr>\n</table>')],
      tasks: [
        quiz('Rows first', 'How is an HTML table built?', undefined, ['Rows (<tr>) with cells inside them', 'Columns with rows inside', 'Cells first, then rows around the table', 'Only <th> cells'], 0, 'HTML tables are built row by row.'),
        quiz('Count the cells', 'How many cells does this table have?', '<table>\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td>3</td><td>4</td></tr>\n</table>', ['4', '2', '6', '8'], 0, 'Two rows of two cells.'),
        web('Name the table', 'Give the table a <caption> that says Bus times.', 'html', '<table>\n  <tr><th>Stop</th><th>Time</th></tr>\n  <tr><td>School</td><td>8:10</td></tr>\n</table>', '',
          '<table>\n  <caption>Bus times</caption>\n  <tr><th>Stop</th><th>Time</th></tr>\n  <tr><td>School</td><td>8:10</td></tr>\n</table>', [{ label: 'caption', selector: 'table caption', text: 'Bus times' }], ['<caption> goes right after <table>.']),
      ],
    },
    6: {
      slides: [slide('An input needs a name to be sent: the name is the label the server reads the value under.', undefined, '<input type="email" name="email">')],
      tasks: [
        quiz('The wrapper', 'Which tag wraps all the inputs that are sent together?', undefined, ['<form>', '<div>', '<input>', '<group>'], 0, 'Everything inside the <form> is sent when it is submitted.'),
        spot('Nothing arrives', 'The server never receives the email address. Tap the line.', '<form action="/join">\n  <input type="email">\n  <button>Join</button>\n</form>', 2, 'Without a name, the input’s value isn’t sent. Add name="email".'),
        web('Search box', 'Inside the form, add a text input named q and a button that says Search.', 'html', '<form action="/search">\n</form>', '', '<form action="/search">\n  <input type="text" name="q">\n  <button>Search</button>\n</form>',
          [{ label: 'input named q', selector: 'form input[name="q"]' }, { label: 'Search button', selector: 'form button', text: 'Search' }], ['<input type="text" name="q">', '<button>Search</button>']),
      ],
    },
  },
  days: [
    // ───────────────────────── The page skeleton ─────────────────────────
    {
      title: 'The page skeleton', key: 8,
      lesson: [
        slide('Every web page has the same skeleton: a doctype line, then <html> holding a <head> (facts about the page) and a <body> (what you see).', undefined,
          '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>My page</title>\n  </head>\n  <body>\n    <h1>Hello!</h1>\n  </body>\n</html>'),
        slide('<title> is the text on the browser tab and in search results. It belongs in the head, never in the body.', { kind: 'boxes', boxes: [['<head>', 'title, meta, links to CSS'], ['<body>', 'headings, text, images, links']] }),
        slide('<meta charset="utf-8"> lets the page show every language and emoji. lang="en" on <html> tells screen readers which language to speak.'),
      ],
      tasks: [
        quiz('Tab text', 'Which tag sets the words on the browser tab?', undefined, ['<title>', '<h1>', '<head>', '<tab>'], 0, 'The <title> shows on the tab and in search results.',
          { teach: { text: 'A page has a <head> (information) and a <body> (content). The <title> goes in the head.', code: '<head>\n  <title>My page</title>\n</head>' } }),
        quiz('What you see', 'Which part of the page do visitors actually see?', undefined, ['<body>', '<head>', '<meta>', '<title>'], 0, 'Everything shown in the window lives in the body.'),
        quiz('First line', 'What is the very first line of an HTML page?', undefined, ['<!doctype html>', '<html>', '<head>', '<body>'], 0, 'The doctype tells the browser this is a modern HTML page.'),
        quiz('Which language?', 'Where does lang="en" go?', undefined, ['On the <html> tag', 'On the <title>', 'On every <p>', 'Inside <meta charset>'], 0, 'It sets the language for the whole page.'),
        lines('Build the skeleton', 'Put the skeleton of a page in order.', ['<!doctype html>', '<html lang="en">', '<head><title>Shop</title></head>', '<body><h1>Shop</h1></body>', '</html>'], ['<body><title>Shop</title></body>'],
          'Doctype, then html, with the head before the body.'),
        spot('Title in the body', 'Tap the line that is in the wrong part of the page.', '<head>\n  <meta charset="utf-8">\n</head>\n<body>\n  <title>My Blog</title>\n  <h1>My Blog</h1>\n</body>', 5, '<title> belongs in the <head>.'),
        tokens('Every language', 'Build the tag that lets the page show any language.', ['<meta', 'charset="utf-8"', '>'], ['<title', 'lang="utf-8"'], 'charset sets how letters are stored; utf-8 covers every language.'),
        web('Body content', 'Add an <h1> saying Welcome and a <p> saying Glad you came.', 'html', '<!-- the page body -->\n', '', '<h1>Welcome</h1>\n<p>Glad you came.</p>',
          [{ label: 'h1 Welcome', selector: 'h1', text: 'Welcome' }, { label: 'the paragraph', selector: 'p', text: 'Glad you came' }], ['<h1>Welcome</h1>', '<p>Glad you came.</p>']),
        quiz('Head or body?', 'Where should <meta charset="utf-8"> go?', undefined, ['In the <head>', 'In the <body>', 'After </html>', 'Inside <title>'], 0, 'It is information about the page, so it lives in the head.'),
        web('An animal card', 'Build a card: an <h2> naming an animal, an <img> with src="animal.jpg" and alt text, and a <p> about it.', 'html', '<!-- your card -->\n', '',
          '<h2>Owl</h2>\n<img src="animal.jpg" alt="A brown owl on a branch">\n<p>Owls can turn their heads almost all the way round.</p>',
          [{ label: 'heading', selector: 'h2' }, { label: 'image file', selector: 'img', attr: ['src', 'animal.jpg'] }, { label: 'alt text', selector: 'img', attr: ['alt', '*'] }, { label: 'paragraph', selector: 'p' }],
          ['Three tags: h2, img, p.', 'alt should describe the picture.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── id and class ─────────────────────────
    {
      title: 'Names for elements: id and class', key: 9,
      lesson: [
        slide('Any tag can carry an id or a class. They don’t change the look by themselves, but CSS and JavaScript use them to find elements.', undefined, '<h1 id="top">News</h1>\n<p class="note">Remember your coat!</p>'),
        slide('An id is unique: only ONE element on the page may have it. A class can be shared by many elements, and one element can have several classes separated by spaces.', { kind: 'boxes', boxes: [['id="menu"', 'one element only'], ['class="card big"', 'two classes']] }),
        slide('title="…" adds a tooltip that appears when you hover. <abbr> with a title explains an abbreviation.', undefined, '<abbr title="HyperText Markup Language">HTML</abbr>'),
      ],
      tasks: [
        quiz('Only one', 'Which may be used on only ONE element per page?', undefined, ['id', 'class', 'title', 'style'], 0, 'ids are unique; classes can repeat.',
          { teach: { text: 'id names one element; class names a group. Both are attributes.', code: '<p id="intro" class="note big">…</p>' } }),
        quiz('Count the classes', 'How many classes does this paragraph have?', '<p class="note warning big">Careful</p>', ['3', '1', '2', '0'], 0, 'Spaces separate class names: note, warning and big.'),
        quiz('Tooltip', 'Which attribute shows a tooltip when you hover?', undefined, ['title', 'alt', 'tip', 'hover'], 0, 'title works on almost any tag.'),
        spot('Twice the same id', 'Tap the line that breaks the rule about ids.', '<h2 id="intro">Hello</h2>\n<p id="intro">Welcome</p>', 2, 'ids must be unique. Use a class for things that repeat.'),
        tokens('A class', 'Make a paragraph with the class tip.', ['<p', 'class="tip"', '>', 'Drink water', '</p>'], ['id="tip"', 'class=tip>'], 'class="…" goes inside the opening tag.'),
        web('Mark the notes', 'Give both paragraphs the class note.', 'html', '<p>Bring a hat.</p>\n<p>Bring water.</p>', '', '<p class="note">Bring a hat.</p>\n<p class="note">Bring water.</p>',
          [{ label: 'two notes', selector: 'p.note', count: 2 }], ['Add class="note" to each <p>.']),
        web('One id', 'Give the h1 the id title.', 'html', '<h1>Space Club</h1>', '', '<h1 id="title">Space Club</h1>', [{ label: 'h1 with id title', selector: 'h1#title' }], ['<h1 id="title">']),
        web('Two classes', 'Give the button two classes: btn and big.', 'html', '<button>Play</button>', '', '<button class="btn big">Play</button>',
          [{ label: 'class btn', selector: 'button.btn' }, { label: 'class big', selector: 'button.big' }], ['class="btn big" (a space between them).']),
        web('Explain NASA', 'Wrap NASA in an <abbr> whose title is National Aeronautics and Space Administration.', 'html', '<p>NASA sends rockets to space.</p>', '',
          '<p><abbr title="National Aeronautics and Space Administration">NASA</abbr> sends rockets to space.</p>',
          [{ label: 'abbr around NASA', selector: 'abbr', text: 'NASA' }, { label: 'the full name', selector: 'abbr', attr: ['title', 'National Aeronautics and Space Administration'] }], ['<abbr title="…">NASA</abbr>']),
        web('A named menu', 'Make a list of three links. Give the <ul> the id menu and every link the class item.', 'html', '<!-- the menu -->\n', '',
          '<ul id="menu">\n  <li><a class="item" href="#home">Home</a></li>\n  <li><a class="item" href="#games">Games</a></li>\n  <li><a class="item" href="#help">Help</a></li>\n</ul>',
          [{ label: 'ul with id menu', selector: 'ul#menu' }, { label: 'three item links', selector: '#menu li a.item', count: 3 }], ['<ul id="menu">', 'Each <li> holds <a class="item" href="…">.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── div and span ─────────────────────────
    {
      title: 'Boxes: div and span', key: 10,
      lesson: [
        slide('<div> is a plain box that groups elements on their own lines. <span> is a plain box inside a line of text. They mean nothing; they let you group and style things.', undefined,
          '<div class="card">\n  <h2>Robot</h2>\n  <p>It beeps <span class="loud">very</span> loudly.</p>\n</div>'),
        slide('Block elements (div, p, h1, ul) start on a new line and stretch across. Inline elements (span, a, strong, img) sit inside the text.', { kind: 'boxes', boxes: [['block', 'div, p, h1, ul'], ['inline', 'span, a, strong, img']] }),
        slide('Use a meaningful tag when there is one (like <button> or <nav>), and div or span only when nothing else fits.'),
      ],
      tasks: [
        quiz('Block or inline?', 'Which of these starts on a new line by itself?', undefined, ['<div>', '<span>', '<a>', '<strong>'], 0, 'div is a block element.',
          { teach: { text: 'div groups blocks; span marks a piece of text.', code: '<div class="card">…</div>\n<p>A <span class="hot">hot</span> day</p>' } }),
        quiz('One word', 'You want to colour one word in a sentence. Which tag wraps it?', undefined, ['<span>', '<div>', '<p>', '<section>'], 0, 'span works inside a line of text.'),
        quiz('Counting boxes', 'How many <div> elements are here?', '<div>\n  <div>A</div>\n  <div>B</div>\n</div>', ['3', '2', '1', '4'], 0, 'One outer div holding two inner ones.'),
        quiz('A better tag', 'Which tag is best for something you click to do an action?', undefined, ['<button>', '<div>', '<span>', '<p>'], 0, 'A real button works with the keyboard and screen readers.'),
        spot('Box in a paragraph', 'Tap the line the browser will break apart.', '<p>\n  Hello\n  <div>World</div>\n</p>', 3, 'A <p> can’t hold a block like <div>. Use a <span>, or close the paragraph first.'),
        lines('A card', 'Build a card box with a heading and a paragraph.', ['<div class="card">', '  <h2>Penguin</h2>', '  <p>Penguins can’t fly.</p>', '</div>'], ['<span class="card">'], 'A div groups the heading and the paragraph.'),
        web('Group them', 'Wrap the heading and the paragraph in a <div> with the class card.', 'html', '<h2>Fox</h2>\n<p>Foxes live in dens.</p>', '', '<div class="card">\n  <h2>Fox</h2>\n  <p>Foxes live in dens.</p>\n</div>',
          [{ label: 'the card', selector: 'div.card' }, { label: 'heading inside', selector: 'div.card h2' }, { label: 'text inside', selector: 'div.card p' }], ['<div class="card"> before, </div> after.']),
        web('Mark one word', 'Wrap the word fast in a <span> with the class hot.', 'html', '<p>Cheetahs are fast.</p>', '', '<p>Cheetahs are <span class="hot">fast</span>.</p>', [{ label: 'span around fast', selector: 'p span.hot', text: 'fast' }],
          ['<span class="hot">fast</span>']),
        web('Two cards', 'Make two div.card boxes, each with an <h3> and a <p>.', 'html', '<!-- two cards -->\n', '',
          '<div class="card">\n  <h3>Lion</h3>\n  <p>Lions live in groups called prides.</p>\n</div>\n<div class="card">\n  <h3>Tiger</h3>\n  <p>Tigers like to swim.</p>\n</div>',
          [{ label: 'two cards', selector: 'div.card', count: 2 }, { label: 'two headings', selector: '.card h3', count: 2 }, { label: 'two paragraphs', selector: '.card p', count: 2 }], ['Write one card, then copy it.']),
        web('Profile box', 'Make a div with the id profile holding: an <img> with src="me.png" and alt text, an <h2> with a name, and a <p> whose age is inside <span class="age">.', 'html', '<!-- the profile -->\n', '',
          '<div id="profile">\n  <img src="me.png" alt="Ada smiling">\n  <h2>Ada</h2>\n  <p>Age: <span class="age">11</span></p>\n</div>',
          [{ label: 'the box', selector: 'div#profile' }, { label: 'image with alt', selector: '#profile img', attr: ['alt', '*'] }, { label: 'name', selector: '#profile h2' }, { label: 'age span', selector: '#profile p span.age' }],
          ['<div id="profile"> around everything.', 'The age goes in <span class="age">.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Special characters ─────────────────────────
    {
      title: 'Special characters and spaces', key: 12,
      lesson: [
        slide('Some characters mean something to HTML, like < and &. To show them as text, write an entity: &lt; for <, &gt; for > and &amp; for &.', { kind: 'boxes', boxes: [['&lt;', '<'], ['&gt;', '>'], ['&amp;', '&'], ['&copy;', '©']] }),
        slide('HTML squashes spaces and line breaks in your code into one space. Use <br> for a line break, or <pre> to keep the spacing exactly.', undefined, '<p>Lots     of     spaces</p>   <!-- shows: Lots of spaces -->\n<pre>Keeps     every     space</pre>'),
        slide('&nbsp; is a space that never breaks the line, handy for things like 10&nbsp;km.'),
      ],
      tasks: [
        quiz('Less than', 'How do you show the < sign as text?', undefined, ['&lt;', '<', '&less;', '\\<'], 0, 'lt stands for "less than".', { teach: { text: 'Entities start with & and end with ;', code: '&lt;  &gt;  &amp;  &copy;' } }),
        quiz('Squashed spaces', 'What does the browser show?', '<p>Hi        there</p>', ['Hi there', 'Hi        there', 'Hithere', 'Hi and there on two lines'], 0, 'Runs of spaces collapse into one.'),
        quiz('Copyright', 'Which entity makes ©?', undefined, ['&copy;', '&c;', '(c)', '&copyright;'], 0, '&copy; is the copyright sign.'),
        quiz('Keep the spacing', 'Which tag keeps every space and line break exactly as typed?', undefined, ['<pre>', '<p>', '<span>', '<br>'], 0, 'pre means "preformatted".'),
        spot('Looks like a tag', 'This should show "x < y", but the browser gets confused. Tap the line.', '<p>Maths:</p>\n<p>x < y</p>', 2, 'A < starts a tag. Write x &lt; y.'),
        tokens('Fish & chips', 'Write the text Fish & chips correctly.', ['Fish', '&amp;', 'chips'], ['&', 'and;'], 'A bare & can be mistaken for the start of an entity.'),
        web('Show a tag', 'Make the paragraph end with the text <h1>, shown as text (not a real heading).', 'html', '<p>The biggest heading is </p>', '', '<p>The biggest heading is &lt;h1&gt;</p>',
          [{ label: 'shows <h1>', selector: 'p', text: '<h1>' }, { label: 'no real heading', selector: 'h1', count: 0 }], ['&lt;h1&gt;']),
        web('Copyright line', 'Add a <p> with the text © 2026 Bitborne, using &copy;.', 'html', '<!-- footer line -->\n', '', '<p>&copy; 2026 Bitborne</p>', [{ label: 'the copyright line', selector: 'p', text: '© 2026 Bitborne' }], ['<p>&copy; 2026 Bitborne</p>']),
        web('A poem', 'Put the poem in <pre> instead of <p> so its line breaks stay.', 'html', '<p>Roses are red,\nViolets are blue,\nHTML is fun,\nAnd so are you.</p>', '',
          '<pre>Roses are red,\nViolets are blue,\nHTML is fun,\nAnd so are you.</pre>', [{ label: 'a pre block', selector: 'pre', text: 'Roses are red' }], ['Swap <p> and </p> for <pre> and </pre>.']),
        web('Maths line', 'Make a paragraph that shows: 5 > 3 & 2 < 4', 'html', '<!-- write it here -->\n', '', '<p>5 &gt; 3 &amp; 2 &lt; 4</p>', [{ label: 'the maths', selector: 'p', text: '5 > 3 & 2 < 4' }],
          ['&gt; for >, &amp; for &, &lt; for <.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── More form controls ─────────────────────────
    {
      title: 'More form controls', key: 11,
      lesson: [
        slide('Checkboxes let you tick any number of options. Radio buttons that share a name let you pick only one.', undefined,
          '<input type="checkbox" id="news" name="news">\n<label for="news">Send me news</label>\n\n<input type="radio" name="size" id="s" value="s"><label for="s">Small</label>\n<input type="radio" name="size" id="l" value="l"><label for="l">Large</label>'),
        slide('<select> makes a drop-down list from <option>s. <textarea> is a box for longer text.', undefined, '<select name="pet">\n  <option>Cat</option>\n  <option>Dog</option>\n</select>\n<textarea name="msg"></textarea>'),
        slide('A button inside a form sends it. type="button" makes a button that sends nothing (for JavaScript), and type="reset" clears the form.', { kind: 'boxes', boxes: [['<button>', 'sends the form'], ['<button type="button">', 'does nothing by itself'], ['<button type="reset">', 'clears the form']] }),
      ],
      tasks: [
        quiz('Pick one', 'Which control lets you choose exactly one option from a few?', undefined, ['Radio buttons with the same name', 'Checkboxes', 'A textarea', 'Two text inputs'], 0, 'Radios in one group allow only one choice.',
          { teach: { text: 'checkbox: tick any. radio: pick one per name. select: a drop-down. textarea: long text.', code: '<input type="radio" name="size" value="s">' } }),
        quiz('Long text', 'Which tag is for typing a long message?', undefined, ['<textarea>', '<input type="long">', '<text>', '<p>'], 0, 'textarea can grow to many lines.'),
        quiz('Options', 'How many choices does this drop-down offer?', '<select>\n  <option>Red</option>\n  <option>Blue</option>\n  <option>Green</option>\n</select>', ['3', '1', '2', '4'], 0, 'One choice per <option>.'),
        quiz('Ticked at the start', 'Which attribute makes a checkbox start ticked?', undefined, ['checked', 'selected', 'on', 'ticked'], 0, 'checked on a checkbox or radio; selected on an <option>.'),
        spot('Not one group', 'You can pick both sizes at once. Tap the line to fix.', '<input type="radio" name="size" value="s"> Small\n<input type="radio" name="sizes" value="l"> Large', 2, 'Radios only form a group when they share the same name.'),
        tokens('A drop-down', 'Build a drop-down named level.', ['<select', 'name="level"', '>', '<option>Easy</option>', '<option>Hard</option>', '</select>'], ['<input', '<list>'], 'select holds options.'),
        web('Agree box', 'In the form, add a checkbox with the id agree and a <label for="agree"> that says I agree.', 'html', '<form>\n</form>', '',
          '<form>\n  <input type="checkbox" id="agree" name="agree">\n  <label for="agree">I agree</label>\n</form>', [{ label: 'checkbox', selector: 'input[type="checkbox"]#agree' }, { label: 'its label', selector: 'label[for="agree"]', text: 'I agree' }],
          ['<input type="checkbox" id="agree">', '<label for="agree">I agree</label>']),
        web('Pick a size', 'Make three radio buttons named size with the values s, m and l.', 'html', '<form>\n</form>', '',
          '<form>\n  <input type="radio" name="size" value="s"> Small\n  <input type="radio" name="size" value="m"> Medium\n  <input type="radio" name="size" value="l"> Large\n</form>',
          [{ label: 'three radios', selector: 'input[type="radio"][name="size"]', count: 3 }, { label: 'a medium one', selector: 'input[name="size"][value="m"]' }], ['Same name="size" on all three.', 'Different value on each.']),
        web('Choose a pet', 'Add a <select> named pet with the options Cat, Dog and Fish.', 'html', '<form>\n</form>', '', '<form>\n  <select name="pet">\n    <option>Cat</option>\n    <option>Dog</option>\n    <option>Fish</option>\n  </select>\n</form>',
          [{ label: 'the select', selector: 'select[name="pet"]' }, { label: 'three options', selector: 'select option', count: 3 }, { label: 'Fish', selector: 'option', text: 'Fish' }], ['<select name="pet"> with three <option>s.']),
        web('Feedback form', 'Build a feedback form with a <textarea> named msg, a <select> named rating with the options 1, 2 and 3, and a button that says Send.', 'html', '<form>\n</form>', '',
          '<form>\n  <textarea name="msg"></textarea>\n  <select name="rating">\n    <option>1</option>\n    <option>2</option>\n    <option>3</option>\n  </select>\n  <button>Send</button>\n</form>',
          [{ label: 'message box', selector: 'form textarea[name="msg"]' }, { label: 'three ratings', selector: 'form select[name="rating"] option', count: 3 }, { label: 'Send button', selector: 'form button', text: 'Send' }],
          ['Three controls inside the form.', 'The button text is Send.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Quotes, definitions, code ─────────────────────────
    {
      title: 'Quotes, definitions and code', key: 13,
      lesson: [
        slide('<blockquote> is a long quote on its own; <q> is a short quote inside a sentence (the browser adds the quote marks). <cite> names a book, film or song.', undefined,
          '<blockquote>\n  <p>Imagination is more important than knowledge.</p>\n</blockquote>\n<p>Coach said <q>practise every day</q>.</p>'),
        slide('A description list pairs terms with meanings: <dl> holds <dt> (the term) and <dd> (its description).', undefined, '<dl>\n  <dt>HTML</dt>\n  <dd>Builds the page</dd>\n  <dt>CSS</dt>\n  <dd>Styles the page</dd>\n</dl>'),
        slide('<code> marks code inside text. Put <code> inside <pre> for a whole block of code.', undefined, '<p>Type <code>print("hi")</code> and press Run.</p>'),
      ],
      tasks: [
        quiz('Glossary', 'Which tags make a list of words and their meanings?', undefined, ['<dl>, <dt>, <dd>', '<ul>, <li>', '<table>, <td>', '<ol>, <li>'], 0, 'd for "description": list, term, description.',
          { teach: { text: 'dl = description list, dt = term, dd = its description.', code: '<dl>\n  <dt>Bug</dt>\n  <dd>A mistake in code</dd>\n</dl>' } }),
        quiz('Short quote', 'Which tag is for a short quote inside a sentence?', undefined, ['<q>', '<blockquote>', '<quote>', '<cite>'], 0, 'q adds quote marks around a short quote.'),
        quiz('The term', 'In a description list, which tag holds the word being explained?', undefined, ['<dt>', '<dd>', '<dl>', '<li>'], 0, 'dt is the term; dd describes it.'),
        quiz('Code', 'Which tag marks code inside a sentence?', undefined, ['<code>', '<pre>', '<script>', '<kbd>'], 0, 'code shows text in a code font; script would run it.'),
        spot('Outside the list', 'Tap the line that is out of place.', '<dl>\n  <dt>Cat</dt>\n</dl>\n<dd>A furry pet</dd>', 4, '<dd> must be inside the <dl>.'),
        lines('One-word glossary', 'Build a glossary with one word.', ['<dl>', '  <dt>Bug</dt>', '  <dd>A mistake in code</dd>', '</dl>'], ['  <li>Bug</li>'], 'Term first, then its description, all inside <dl>.'),
        web('Quote it', 'Put the saying inside a <blockquote>.', 'html', '<p>The best way to learn is to build.</p>', '', '<blockquote>\n  <p>The best way to learn is to build.</p>\n</blockquote>',
          [{ label: 'a blockquote', selector: 'blockquote', text: 'The best way' }], ['<blockquote> around the paragraph.']),
        web('Mini glossary', 'Make a <dl> with two terms, Loop and Variable, each followed by a <dd> meaning.', 'html', '<!-- glossary -->\n', '',
          '<dl>\n  <dt>Loop</dt>\n  <dd>Code that repeats</dd>\n  <dt>Variable</dt>\n  <dd>A named box for a value</dd>\n</dl>',
          [{ label: 'two terms', selector: 'dl dt', count: 2 }, { label: 'two meanings', selector: 'dl dd', count: 2 }, { label: 'Loop', selector: 'dt', text: 'Loop' }], ['dt, dd, dt, dd inside the dl.']),
        web('Code in text', 'Wrap console.log in a <code> tag.', 'html', '<p>Use console.log to print.</p>', '', '<p>Use <code>console.log</code> to print.</p>', [{ label: 'code', selector: 'p code', text: 'console.log' }], ['<code>console.log</code>']),
        web('A code block', 'Show the two lines of code inside <pre><code> … </code></pre> instead of a <p>.', 'html', '<p>let x = 1;\nconsole.log(x);</p>', '', '<pre><code>let x = 1;\nconsole.log(x);</code></pre>',
          [{ label: 'pre with code', selector: 'pre code', text: 'console.log(x)' }], ['Replace <p> with <pre><code> and </p> with </code></pre>.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: my hobby page', key: 14,
      lesson: [
        slide('Project: a complete page about a hobby. You’ll build it piece by piece, using everything from this track.'),
        slide('A real page has a clear top, a body of content and an end.', { kind: 'list', name: 'the plan', items: ['a heading and an introduction', 'a picture with alt text', 'a list of tips', 'a table of facts', 'a sign-up form', 'a footer'] }),
        slide('Check your page after every step. Small steps are much easier to fix than one big one.'),
      ],
      tasks: [
        quiz('Small steps', 'Why build a page in small steps?', undefined, ['Each part can be checked before you move on', 'HTML must be typed in order', 'It loads faster', 'Browsers need it'], 0, 'A mistake is easy to find when you only added a little.',
          { teach: 'Build a little, look at it, then build the next piece.' }),
        web('Step 1: the top', 'Start your page with an <h1> naming your hobby, followed by a <p> introduction.', 'html', '<!-- your hobby page -->\n', '', TOP,
          [{ label: 'heading', selector: 'h1' }, { label: 'intro right after it', selector: 'h1 + p' }], ['<h1>…</h1> then <p>…</p>.']),
        web('Step 2: a picture', 'Below the intro, add an image with src="hobby.jpg" and alt text describing it.', 'html', TOP, '', PIC,
          [{ label: 'image file', selector: 'img', attr: ['src', 'hobby.jpg'] }, { label: 'alt text', selector: 'img', attr: ['alt', '*'] }], ['<img src="hobby.jpg" alt="…">']),
        web('Step 3: tips', 'Add an <h2> that says Top tips and a numbered list of three tips.', 'html', PIC, '', TIPS,
          [{ label: 'Top tips heading', selector: 'h2', text: 'Top tips' }, { label: 'three tips', selector: 'ol li', count: 3 }], ['<h2>Top tips</h2>', '<ol> with three <li>.']),
        quiz('Which list?', 'The tips should be followed in order. Which list fits best?', undefined, ['<ol>', '<ul>', '<dl>', '<table>'], 0, 'Ordered list: the order matters.'),
        web('Step 4: facts', 'Add a table with a header row (Fact, Answer) and two rows of facts.', 'html', TIPS, '', FACTS,
          [{ label: 'two header cells', selector: 'table th', count: 2 }, { label: 'three rows', selector: 'table tr', count: 3 }], ['First row uses <th>.', 'Then two rows of <td>.']),
        web('Step 5: join the club', 'Add a form with an email input (id="email") with its <label>, and a button that says Join.', 'html', FACTS, '', FORM,
          [{ label: 'email input', selector: 'form input[type="email"]#email' }, { label: 'its label', selector: 'label[for="email"]' }, { label: 'Join button', selector: 'form button', text: 'Join' }], ['<label for="email">', '<input type="email" id="email">']),
        spot('Never closed', 'Tap the line with a tag that is never closed.', '<footer>\n  <p>Follow <a href="https://example.com">my blog</p>\n  <p>&copy; 2026 Ada</p>\n</footer>', 2, 'The <a> opens but never closes. Add </a> before </p>.'),
        quiz('Last check', 'Before you share your page, which check matters most for blind visitors?', undefined, ['Every image has alt text and every input has a label', 'The colours are bright', 'It uses lots of divs', 'The title is long'], 0,
          'Screen readers read alt text and labels aloud.'),
        web('The whole page', 'Finish the page with a <footer> holding a © line. The page must have: an h1, an image with alt, an ol of 3 tips, a table with 2 header cells, a labelled email input with a Join button, and the footer.', 'html', FORM, '', PAGE,
          [{ label: 'heading', selector: 'h1' }, { label: 'image alt', selector: 'img', attr: ['alt', '*'] }, { label: 'three tips', selector: 'ol li', count: 3 }, { label: 'table header', selector: 'table th', count: 2 },
            { label: 'labelled email', selector: 'label[for="email"]' }, { label: 'Join', selector: 'form button', text: 'Join' }, { label: 'footer ©', selector: 'footer', text: '©' }],
          ['Add <footer><p>&copy; …</p></footer> at the end.'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 9, 3, 4, 10, 12, 5, 6, 11, 13, 14, 7],
};
