import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens, web } from '../kit.ts';

/** The event page after each project step (every version is a complete page). */
function evt(step: number) {
  const nav = '<header>\n  <nav aria-label="Main">\n    <ul>\n      <li><a href="/">Home</a></li>\n      <li><a href="/events" aria-current="page">Events</a></li>\n    </ul>\n  </nav>\n</header>';
  if (step === 1) return nav;
  let body = '    <h1 itemprop="name">Robot Race 2026</h1>\n';
  if (step >= 3) body += '    <p>On <time itemprop="startDate" datetime="2026-12-04T15:00">Friday 4 December, 3pm</time> at <span itemprop="location">the school hall</span>.</p>\n';
  if (step >= 4) body += '    <img itemprop="image" src="race.jpg" alt="Two robots racing on a track" width="800" height="450">\n';
  if (step >= 5) body += '    <table>\n      <caption>Race times</caption>\n      <thead><tr><th scope="col">Race</th><th scope="col">Time</th></tr></thead>\n      <tbody>\n        <tr><th scope="row">Heats</th><td>3:00</td></tr>\n        <tr><th scope="row">Final</th><td>4:30</td></tr>\n      </tbody>\n    </table>\n';
  if (step >= 6) body += '    <form action="/register">\n      <label for="team">Team name</label>\n      <input id="team" name="team" required>\n      <button>Register</button>\n    </form>\n';
  const footer = step >= 7 ? '\n<footer>\n  <address>Questions: <a href="mailto:robots@example.com">robots@example.com</a></address>\n</footer>' : '';
  return `${nav}\n<main>\n  <article itemscope itemtype="https://schema.org/Event">\n${body}  </article>\n</main>${footer}`;
}

/** HTML Master, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const htmlMasterDeep: Deepening = {
  title: 'HTML Mastery in 14 Days',
  summary: 'Professional HTML: meaning machines can read, structured data, valid markup, advanced forms, security, installable apps and components, ending with an event page search engines understand.',
  extra: {
    1: {
      slides: [slide('<data value="…"> gives a machine-readable value to something people read, like a product code behind a product name.', undefined, '<p>Best seller: <data value="1042">Robot kit</data></p>')],
      tasks: [
        quiz('data', 'What does <data value="1042">Robot kit</data> give machines?', undefined, ['A product code (1042) behind the visible name', 'A price', 'A link', 'Nothing'], 0, 'People see the name; programs read the value.'),
        quiz('Contact block', 'What is <address> for?', undefined, ['Contact details for the page or article’s author', 'Any postal address in a story', 'The page’s URL', 'Email forms'], 0, 'It is specifically for contact information.'),
        web('Product code', 'Wrap Robot kit in <data value="1042">.', 'html', '<p>Best seller: Robot kit</p>', '', '<p>Best seller: <data value="1042">Robot kit</data></p>',
          [{ label: 'value', selector: 'data', attr: ['value', '1042'] }, { label: 'visible name', selector: 'data', text: 'Robot kit' }], ['<data value="1042">Robot kit</data>']),
      ],
    },
    2: {
      slides: [slide('The <search> element marks a site’s search area as a landmark, so screen-reader users can jump straight to it.', undefined, '<search>\n  <form action="/find">…</form>\n</search>')],
      tasks: [
        quiz('Search landmark', 'Which wraps a site search form as a landmark?', undefined, ['<search> (or role="search")', '<find>', '<nav>', '<aside>'], 0, 'It becomes a "search" landmark.'),
        quiz('Only one', 'How many visible <main> elements can a page have?', undefined, ['One', 'Two', 'As many as you like', 'None'], 0, 'main is the one main content area.'),
        web('Search area', 'Wrap the search form in a <search> element.', 'html', '<form action="/find">\n  <input type="search" name="q" aria-label="Search">\n  <button>Go</button>\n</form>', '',
          '<search>\n  <form action="/find">\n    <input type="search" name="q" aria-label="Search">\n    <button>Go</button>\n  </form>\n</search>', [{ label: 'form in a search landmark', selector: 'search form' }], ['<search> before, </search> after.']),
      ],
    },
    3: {
      slides: [slide('<optgroup label="…"> groups the options of a long drop-down under small headings.', undefined, '<select name="food">\n  <optgroup label="Fruit">\n    <option>Apple</option>\n  </optgroup>\n</select>')],
      tasks: [
        quiz('Groups', 'Which tag groups options under a heading inside a <select>?', undefined, ['<optgroup>', '<fieldset>', '<group>', '<legend>'], 0, 'optgroup = option group.'),
        quiz('Three digits', 'Which pattern accepts exactly 3 digits?', undefined, ['\\d{3}', '[3]', '\\d+3', '{3}\\d'], 0, '\\d is a digit and {3} means exactly three.'),
        web('Grouped choices', 'Group the options: <optgroup label="Fruit"> with Apple and Pear, and <optgroup label="Veg"> with Carrot.', 'html', '<select name="food">\n  <option>Apple</option>\n  <option>Pear</option>\n  <option>Carrot</option>\n</select>', '',
          '<select name="food">\n  <optgroup label="Fruit">\n    <option>Apple</option>\n    <option>Pear</option>\n  </optgroup>\n  <optgroup label="Veg">\n    <option>Carrot</option>\n  </optgroup>\n</select>',
          [{ label: 'two groups', selector: 'select optgroup', count: 2 }, { label: 'fruit', selector: 'optgroup[label="Fruit"] option', count: 2 }, { label: 'veg', selector: 'optgroup[label="Veg"] option', text: 'Carrot' }], ['Wrap the options in two optgroups.']),
      ],
    },
    4: {
      slides: [slide('rel="alternate" with hreflang tells search engines about translated versions of a page, so each searcher gets their own language.', undefined, '<link rel="alternate" hreflang="fr" href="https://example.com/fr/">')],
      tasks: [
        quiz('Translations', 'Which tag tells search engines about the French version of a page?', undefined, ['<link rel="alternate" hreflang="fr" href="/fr/">', '<link lang="fr">', '<a href="/fr/">', '<meta lang="fr">'], 0, 'alternate + hreflang.'),
        quiz('Keep it out', 'Which meta stops a page appearing in search results?', undefined, ['<meta name="robots" content="noindex">', '<meta name="search" content="off">', '<meta hidden>', '<title hidden>'], 0, 'Search engines respect robots noindex.'),
        lines('Sharing tags', 'Order the sharing tags for a page.', ['<meta property="og:title" content="Robot Club">', '<meta property="og:description" content="Build robots every Friday">', '<meta property="og:image" content="https://example.com/robot.jpg">'], ['<meta name="og:image" src="robot.jpg">'],
          'Open Graph tags use property= and content=, and the image needs a full address.'),
      ],
    },
    5: {
      slides: [slide('<colgroup> and <col> describe whole columns, for example to style one column or to say a header spans several.', undefined, '<colgroup>\n  <col>\n  <col span="2" class="scores">\n</colgroup>')],
      tasks: [
        quiz('Wide cell', 'What does colspan="3" do?', undefined, ['The cell stretches across 3 columns', 'It makes 3 cells', 'It adds 3 rows', 'It hides 3 columns'], 0, 'The cell takes the space of three.'),
        quiz('Whole columns', 'Which tags group whole columns?', undefined, ['<colgroup> with <col>', '<column>', '<tc>', '<thead>'], 0, 'col describes a column; colgroup holds them.'),
        web('Tall cell', 'Make the first Monday cell span two rows (rowspan="2"), and delete the second Monday cell.', 'html', '<table>\n  <tr><td>Monday</td><td>Maths</td></tr>\n  <tr><td>Monday</td><td>Art</td></tr>\n</table>', '',
          '<table>\n  <tr><td rowspan="2">Monday</td><td>Maths</td></tr>\n  <tr><td>Art</td></tr>\n</table>', [{ label: 'spanning cell', selector: 'td[rowspan="2"]', text: 'Monday' }, { label: 'three cells left', selector: 'td', count: 3 }],
          ['rowspan="2" on the first Monday.', 'Remove the other Monday cell.']),
      ],
    },
    6: {
      slides: [slide('sandbox on an <iframe> blocks scripts, forms and pop-ups inside it, unless you allow them one by one. Every iframe also needs a title.', undefined, '<iframe src="map.html" sandbox title="School map"></iframe>')],
      tasks: [
        quiz('sandbox', 'What does sandbox on an <iframe> do?', undefined, ['Blocks scripts, forms and pop-ups inside it unless you allow them', 'Makes it load faster', 'Adds a border', 'Hides it'], 0, 'It locks the frame down.'),
        quiz('Frame title', 'Why give every <iframe> a title?', undefined, ['Screen readers announce it, so people know what the frame is', 'It shows as a caption', 'It is the address', 'Browsers need it to load'], 0, 'Without it, users hear just "frame".'),
        web('Safe embed', 'Add sandbox and title="Class map" to the iframe.', 'html', '<iframe src="map.html"></iframe>', '', '<iframe src="map.html" sandbox title="Class map"></iframe>',
          [{ label: 'sandboxed', selector: 'iframe[sandbox]' }, { label: 'title', selector: 'iframe', attr: ['title', 'Class map'] }], ['sandbox title="Class map"']),
      ],
    },
  },
  days: [
    // ───────────────────────── Structured data ─────────────────────────
    {
      title: 'Structured data', key: 8,
      lesson: [
        slide('Structured data tells search engines exactly what a page describes (an event, a recipe, a product), so they can show rich results with dates, prices and star ratings.'),
        slide('Microdata adds it to your HTML: itemscope starts a thing, itemtype says what kind, itemprop names each property.', undefined,
          '<div itemscope itemtype="https://schema.org/Event">\n  <h2 itemprop="name">Robot Race</h2>\n  <time itemprop="startDate" datetime="2026-12-04T15:00">Friday 3pm</time>\n</div>'),
        slide('The other way is JSON-LD: the same facts as JSON in a script tag, kept apart from the visible HTML.', undefined, '<script type="application/ld+json">\n{ "@context": "https://schema.org", "@type": "Event", "name": "Robot Race" }\n</script>'),
      ],
      tasks: [
        quiz('Why bother?', 'What does structured data give search engines?', undefined, ['Exact facts about the page, for rich results like dates and ratings', 'Faster loading', 'A new design', 'Nothing'], 0, 'They no longer have to guess.',
          { teach: { text: 'itemscope starts an item, itemtype names its kind, itemprop labels each fact.', code: '<div itemscope itemtype="https://schema.org/Event">\n  <h2 itemprop="name">…</h2>\n</div>' } }),
        quiz('Start an item', 'Which attribute starts a microdata item?', undefined, ['itemscope', 'itemstart', 'scope', 'schema'], 0, 'itemscope says "a new thing starts here".'),
        quiz('Properties', 'Which attribute names a property, like the event’s name?', undefined, ['itemprop', 'itemname', 'property', 'data-prop'], 0, 'itemprop="name", itemprop="startDate"…'),
        quiz('JSON-LD', 'Which script type holds JSON-LD?', undefined, ['application/ld+json', 'text/json', 'module', 'text/schema'], 0, 'Browsers don’t run it; search engines read it.'),
        spot('Missing scope', 'Search engines can’t tell what this describes. Tap the line to fix.', '<div itemtype="https://schema.org/Product">\n  <h2 itemprop="name">Robot kit</h2>\n</div>', 1, 'itemtype needs itemscope on the same element.'),
        tokens('A recipe item', 'Start a microdata item for a Recipe.', ['<div', 'itemscope', 'itemtype="https://schema.org/Recipe"', '>'], ['itemprop="Recipe"', 'schema="Recipe"'], 'itemscope plus itemtype.'),
        web('Mark the event', 'Make the div a schema.org Event: add itemscope and itemtype="https://schema.org/Event".', 'html', '<div>\n  <h2>Robot Race</h2>\n</div>', '', '<div itemscope itemtype="https://schema.org/Event">\n  <h2>Robot Race</h2>\n</div>',
          [{ label: 'itemscope', selector: 'div[itemscope]' }, { label: 'Event type', selector: 'div', attr: ['itemtype', 'https://schema.org/Event'] }], ['Two attributes on the div.']),
        web('Name and date', 'Add itemprop="name" to the heading and itemprop="startDate" to the time.', 'html', '<div itemscope itemtype="https://schema.org/Event">\n  <h2>Robot Race</h2>\n  <time datetime="2026-12-04T15:00">Friday 3pm</time>\n</div>', '',
          '<div itemscope itemtype="https://schema.org/Event">\n  <h2 itemprop="name">Robot Race</h2>\n  <time itemprop="startDate" datetime="2026-12-04T15:00">Friday 3pm</time>\n</div>',
          [{ label: 'name', selector: '[itemscope] h2', attr: ['itemprop', 'name'] }, { label: 'start date', selector: '[itemscope] time', attr: ['itemprop', 'startDate'] }], ['itemprop on each element.']),
        web('A product', 'Mark up the product: itemscope and itemtype="https://schema.org/Product" on the div, itemprop="name" on the heading, itemprop="price" on the span.', 'html', '<div>\n  <h2>Robot kit</h2>\n  <p>Price: £<span>25</span></p>\n</div>', '',
          '<div itemscope itemtype="https://schema.org/Product">\n  <h2 itemprop="name">Robot kit</h2>\n  <p>Price: £<span itemprop="price">25</span></p>\n</div>',
          [{ label: 'product item', selector: 'div[itemscope]', attr: ['itemtype', 'https://schema.org/Product'] }, { label: 'name', selector: 'h2[itemprop="name"]' }, { label: 'price', selector: 'span[itemprop="price"]', text: '25' }], ['Three places get attributes.']),
        web('Rated recipe', 'Make the article a schema.org Recipe with itemprop="name" on its heading. Make the paragraph a nested item: itemprop="aggregateRating" itemscope itemtype="https://schema.org/AggregateRating", with itemprop="ratingValue" on the span.', 'html',
          '<article>\n  <h2>Banana pancakes</h2>\n  <p>Rated <span>4.8</span> stars</p>\n</article>', '',
          '<article itemscope itemtype="https://schema.org/Recipe">\n  <h2 itemprop="name">Banana pancakes</h2>\n  <p itemprop="aggregateRating" itemscope itemtype="https://schema.org/AggregateRating">Rated <span itemprop="ratingValue">4.8</span> stars</p>\n</article>',
          [{ label: 'recipe', selector: 'article[itemscope]', attr: ['itemtype', 'https://schema.org/Recipe'] }, { label: 'name', selector: 'article h2[itemprop="name"]' }, { label: 'rating item', selector: 'p[itemprop="aggregateRating"][itemscope]' },
            { label: 'rating value', selector: '[itemprop="aggregateRating"] [itemprop="ratingValue"]', text: '4.8' }],
          ['An item can be a property of another item.', 'The paragraph gets itemprop, itemscope and itemtype.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Valid HTML ─────────────────────────
    {
      title: 'Valid HTML and how browsers fix it', key: 13,
      lesson: [
        slide('Browsers never stop on HTML errors: they guess a fix and keep going. That hides bugs, so check your HTML with a validator.'),
        slide('Some guesses surprise people. A <p> ends as soon as a block like <div> starts, and interactive things can’t go inside each other.', { kind: 'boxes', boxes: [['<p><div>…</div></p>', 'the p ends before the div'], ['<a><a>…</a></a>', 'the inner link gets moved out'], ['<a><button>…</button></a>', 'not allowed']] }),
        slide('Rules to remember: ids are unique, images need alt, a label’s for must match an id, lists contain only <li>, and table cells stay inside rows.'),
      ],
      tasks: [
        quiz('Silent repairs', 'What does a browser do with broken HTML?', undefined, ['Quietly guesses a fix and keeps going', 'Shows an error page', 'Refuses to load', 'Deletes the page'], 0, 'Which is why bugs can hide for a long time.',
          { teach: { text: 'Valid HTML means the browser doesn’t have to guess.', code: '<!-- check at validator.w3.org -->' } }),
        quiz('A surprise paragraph', 'How many <p> elements does the browser build from <p>Hi<div>there</div></p>?', undefined, ['2: the first p ends at the div, and the stray </p> makes an empty one', '1', '0', '3'], 0,
          'A </p> with no open paragraph creates an empty one.'),
        quiz('Link in a link', 'Is <a href="/a">One <a href="/b">Two</a></a> valid?', undefined, ['No: interactive things can’t be nested', 'Yes', 'Only with target', 'Only in a nav'], 0, 'Which link would a click follow? Neither is clear.'),
        quiz('Inside a button', 'What may go inside a <button>?', undefined, ['Text and an icon image', 'A link', 'Another button', 'An input'], 0, 'Buttons can’t hold other interactive things.'),
        spot('Button in a link', 'Tap the line that breaks the nesting rules.', '<nav>\n  <a href="/shop"><button>Shop</button></a>\n</nav>', 2, 'A button inside a link: use just the link, styled to look like a button.'),
        lines('A valid list', 'Build a valid list whose items hold paragraphs.', ['<ul>', '  <li><p>Bring water</p></li>', '  <li><p>Bring a hat</p></li>', '</ul>'], ['  <p>Bring a hat</p>'], 'Only <li> can be a direct child of a list.'),
        web('Unnest', 'Replace the button inside the link with its text, so only the link remains.', 'html', '<a href="/shop"><button>Shop now</button></a>', '', '<a href="/shop">Shop now</a>',
          [{ label: 'the link', selector: 'a[href="/shop"]', text: 'Shop now' }, { label: 'no button', selector: 'button', count: 0 }], ['Delete <button> and </button>.']),
        web('Fix the list', 'The paragraph is loose inside the <ul>. Make it a proper <li>.', 'html', '<ul>\n  <li>Eggs</li>\n  <p>Milk</p>\n</ul>', '', '<ul>\n  <li>Eggs</li>\n  <li>Milk</li>\n</ul>',
          [{ label: 'two items', selector: 'ul > li', count: 2 }, { label: 'no loose paragraph', selector: 'ul > p', count: 0 }], ['<p> → <li>.']),
        web('Unique ids', 'Two inputs share id="name". Give the second one id="nickname" and point its label at it.', 'html', '<label for="name">Name</label>\n<input id="name">\n<label for="name">Nickname</label>\n<input id="name">', '',
          '<label for="name">Name</label>\n<input id="name">\n<label for="nickname">Nickname</label>\n<input id="nickname">',
          [{ label: 'one id="name"', selector: '[id="name"]', count: 1 }, { label: 'nickname input', selector: 'input#nickname' }, { label: 'its label', selector: 'label[for="nickname"]', text: 'Nickname' }], ['Change both the label’s for and the input’s id.']),
        web('Clean up', 'Fix all three: move the picture div out of the paragraph (and give the paragraph real text), give the image alt text, and make the label’s for match the input.', 'html',
          '<p>Our mascot: <div class="pic"><img src="owl.png"></div></p>\n<label for="mail">Email</label>\n<input id="email" type="email">', '',
          '<div class="pic"><img src="owl.png" alt="Our owl mascot"></div>\n<p>Our mascot is Ollie the owl.</p>\n<label for="email">Email</label>\n<input id="email" type="email">',
          [{ label: 'alt text', selector: 'img', attr: ['alt', '*'] }, { label: 'label matches', selector: 'label[for="email"]' }, { label: 'no empty paragraph', selector: 'p:empty', count: 0 }, { label: 'one real paragraph', selector: 'p', count: 1 }],
          ['A div can’t sit inside a p: put it before the paragraph.', 'for="email" to match the id.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Forms beyond basics ─────────────────────────
    {
      title: 'Forms beyond the basics', key: 10,
      lesson: [
        slide('An input can belong to a form it isn’t inside: give it form="the-form-id". Handy when a layout splits a form apart.', undefined, '<form id="order">…</form>\n<input name="note" form="order">'),
        slide('A button can change where and how its form is sent with formaction, formmethod and formnovalidate.', undefined, '<button>Send</button>\n<button formaction="/draft" formnovalidate>Save draft</button>'),
        slide('A submit button’s name and value are sent too, so one form can do different things. <output for="a b"> shows a result worked out from other inputs.', undefined,
          '<button name="act" value="save">Save</button>\n<button name="act" value="delete">Delete</button>'),
      ],
      tasks: [
        quiz('From outside', 'How can an input outside a <form> still be sent with it?', undefined, ['form="the-form-id" on the input', 'for="the-form-id"', 'It can’t', 'name="form"'], 0, 'The form attribute connects them.',
          { teach: { text: 'form="id" links a control to a form anywhere on the page.', code: '<input name="team" form="signup">' } }),
        quiz('Save a draft', 'Which lets a Save draft button skip the required checks?', undefined, ['formnovalidate', 'novalidate on the input', 'skip', 'required="false"'], 0, 'formnovalidate turns off checking for that button only.'),
        quiz('Which button?', 'How does the server know which of two submit buttons was pressed?', undefined, ['Give each a name and a different value', 'By their colour', 'By their order', 'It can’t'], 0, 'Only the pressed button’s name and value are sent.'),
        quiz('output', 'What is <output> for?', undefined, ['Showing a result calculated from inputs', 'Printing', 'A second form', 'Only error messages'], 0, 'Screen readers announce changes to it.'),
        spot('Left out', 'The note box is outside the form, so it is never sent. Tap the line to fix.', '<form id="order">\n  <button>Order</button>\n</form>\n<textarea name="note"></textarea>', 4, 'Add form="order" to the textarea.'),
        tokens('Draft button', 'Make a button that sends the form to /draft without checking required fields.', ['<button', 'formaction="/draft"', 'formnovalidate', '>Save draft</button>'], ['action="/draft"', 'novalidate'], 'The form… attributes belong on the button.'),
        web('Join the form', 'Connect the outside input to the form with form="signup".', 'html', '<form id="signup">\n  <button>Join</button>\n</form>\n<input name="team">', '', '<form id="signup">\n  <button>Join</button>\n</form>\n<input name="team" form="signup">',
          [{ label: 'connected', selector: 'input[name="team"]', attr: ['form', 'signup'] }], ['form="signup" on the input.']),
        web('Two actions', 'Give both buttons name="act", with value="save" on Save and value="delete" on Delete.', 'html', '<form>\n  <button>Save</button>\n  <button>Delete</button>\n</form>', '',
          '<form>\n  <button name="act" value="save">Save</button>\n  <button name="act" value="delete">Delete</button>\n</form>',
          [{ label: 'save', selector: 'button[name="act"][value="save"]', text: 'Save' }, { label: 'delete', selector: 'button[name="act"][value="delete"]', text: 'Delete' }], ['Same name, different values.']),
        web('Draft', 'Make the second button save a draft: formaction="/draft" and formnovalidate.', 'html', '<form action="/send">\n  <input name="title" required>\n  <button>Send</button>\n  <button>Save draft</button>\n</form>', '',
          '<form action="/send">\n  <input name="title" required>\n  <button>Send</button>\n  <button formaction="/draft" formnovalidate>Save draft</button>\n</form>',
          [{ label: 'draft address', selector: 'button[formaction="/draft"]', text: 'Save draft' }, { label: 'skips checks', selector: 'button[formnovalidate]' }], ['Both attributes on the Save draft button.']),
        web('Calculator', 'Build a form with two number inputs (ids a and b) and an <output name="total" for="a b">.', 'html', '<!-- the calculator -->\n', '',
          '<form>\n  <input type="number" id="a" name="a"> +\n  <input type="number" id="b" name="b"> =\n  <output name="total" for="a b">0</output>\n</form>',
          [{ label: 'two numbers', selector: 'form input[type="number"]', count: 2 }, { label: 'output for a and b', selector: 'form output', attr: ['for', 'a b'] }, { label: 'named total', selector: 'output[name="total"]' }],
          ['for lists the ids it depends on, separated by a space.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Installable apps ─────────────────────────
    {
      title: 'Installable web apps', key: 12,
      lesson: [
        slide('A website can be installed like an app. It needs a web app manifest: a JSON file with its name, icons and colours, linked from the head.', undefined, '<link rel="manifest" href="/app.webmanifest">'),
        slide('Phones also look for an icon and a colour: an apple-touch-icon for iPhones, and theme-color, which can change in dark mode.', undefined,
          '<link rel="apple-touch-icon" href="/icon-180.png">\n<meta name="theme-color" content="#2e7d32">\n<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1b3a1d">'),
        slide('Inside the manifest: name, short_name, start_url, display ("standalone" hides the browser bar) and icons in several sizes.', undefined,
          '{\n  "name": "Bitborne Club",\n  "short_name": "Bitborne",\n  "start_url": "/",\n  "display": "standalone",\n  "icons": [{ "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }]\n}'),
      ],
      tasks: [
        quiz('The manifest', 'Which file makes a website installable like an app?', undefined, ['A web app manifest', 'robots.txt', 'A favicon', 'sitemap.xml'], 0, 'It describes the app to the operating system.',
          { teach: { text: 'Link a manifest and add icons and a theme colour to make a site installable.', code: '<link rel="manifest" href="/app.webmanifest">' } }),
        quiz('Linking it', 'How is the manifest connected to the page?', undefined, ['<link rel="manifest" href="…">', '<script src="manifest">', '<meta name="manifest">', '<a href="manifest">'], 0, 'It’s a link in the head.'),
        quiz('No browser bar', 'Which display value opens the app without the browser bar?', undefined, ['standalone', 'fullpage', 'app', 'hidden'], 0, 'It then looks like a normal app.'),
        quiz('Short name', 'What is short_name used for?', undefined, ['The label under the icon on a home screen', 'The page title', 'The file name', 'Search results'], 0, 'There is only room for a short word there.'),
        quiz('Dark mode', 'How do you give theme-color a different value in dark mode?', undefined, ['A second theme-color meta with media="(prefers-color-scheme: dark)"', 'theme-color-dark', 'It can’t be done', 'Only with CSS'], 0, 'The media attribute picks which one applies.'),
        spot('Wrong rel', 'The app can’t be installed. Tap the line.', '<link rel="icon" href="/favicon.png">\n<link rel="app" href="/app.webmanifest">', 2, 'The manifest link needs rel="manifest".'),
        lines('App head', 'Put the tags that make the site installable.', ['<link rel="manifest" href="/app.webmanifest">', '<link rel="apple-touch-icon" href="/icon-180.png">', '<meta name="theme-color" content="#2e7d32">'], ['<link rel="manifest" src="/app.webmanifest">'],
          'Links use href, not src.'),
        web('Link the manifest', 'Add <link rel="manifest" href="/app.webmanifest">.', 'html', '<!-- head tags go here -->\n', '', '<link rel="manifest" href="/app.webmanifest">', [{ label: 'manifest link', selector: 'link[rel="manifest"]', attr: ['href', '/app.webmanifest'] }],
          ['rel="manifest" href="/app.webmanifest"']),
        web('Phone colours', 'Add a theme-color meta of #2e7d32, and a second one of #1b3a1d for dark mode with media="(prefers-color-scheme: dark)".', 'html', '<!-- colours -->\n', '',
          '<meta name="theme-color" content="#2e7d32">\n<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1b3a1d">',
          [{ label: 'two theme colours', selector: 'meta[name="theme-color"]', count: 2 }, { label: 'dark one', selector: 'meta[name="theme-color"][media="(prefers-color-scheme: dark)"]', attr: ['content', '#1b3a1d'] }], ['Two meta tags; only the second has media.']),
        web('App ready', 'Add all three: the manifest link, an apple-touch-icon link to /icon-180.png, and a theme-color of #2e7d32.', 'html', '<!-- app tags -->\n', '',
          '<link rel="manifest" href="/app.webmanifest">\n<link rel="apple-touch-icon" href="/icon-180.png">\n<meta name="theme-color" content="#2e7d32">',
          [{ label: 'manifest', selector: 'link[rel="manifest"]' }, { label: 'phone icon', selector: 'link[rel="apple-touch-icon"]', attr: ['href', '/icon-180.png'] }, { label: 'theme colour', selector: 'meta[name="theme-color"]', attr: ['content', '#2e7d32'] }],
          ['Two links and a meta.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Security ─────────────────────────
    {
      title: 'Security and privacy in HTML', key: 11,
      lesson: [
        slide('Links that open a new tab should have rel="noopener" so the new page can’t take over yours. noreferrer also hides which page sent the visitor.', undefined, '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Example</a>'),
        slide('Scripts from other sites can be checked with integrity: the browser refuses the file if it has changed. crossorigin is needed for that check.', undefined, '<script src="https://cdn.example.com/lib.js"\n  integrity="sha384-…" crossorigin="anonymous"></script>'),
        slide('An iframe with sandbox blocks scripts, forms and pop-ups unless you allow them one by one. referrerpolicy controls what address is shared.', undefined, '<iframe src="game.html" sandbox="allow-scripts" referrerpolicy="no-referrer" title="Game"></iframe>'),
        slide('Never put passwords or secret keys in HTML, not even in a comment: anyone can read the page source.'),
      ],
      tasks: [
        quiz('New tab', 'Which rel value stops a new tab controlling your page?', undefined, ['noopener', 'nofollow', 'external', 'alternate'], 0, 'Without it, the new page can redirect yours.',
          { teach: { text: 'Lock down what other pages can do: rel="noopener", sandbox, integrity.', code: '<a href="…" target="_blank" rel="noopener noreferrer">' } }),
        quiz('Changed file', 'What does integrity on a script do?', undefined, ['Refuses the file if it has been changed', 'Makes it load faster', 'Hides the code', 'Signs your page'], 0, 'A tampered file has a different fingerprint.'),
        quiz('Partly allowed', 'An iframe has sandbox="allow-scripts". What can it do?', undefined, ['Run scripts, but not submit forms or open pop-ups', 'Everything', 'Nothing at all', 'Only show images'], 0, 'Only what you list is allowed.'),
        quiz('Secrets', 'Where is it safe to keep a secret API key?', undefined, ['On the server, never in the HTML', 'In a hidden input', 'In an HTML comment', 'In a data- attribute'], 0, 'Everything sent to the browser can be read.'),
        spot('Leaked', 'Tap the line that leaks a secret.', '<h1>Weather</h1>\n<!-- key: sk_live_8f2a91 -->\n<div id="forecast"></div>', 2, 'Comments are visible in the page source. Keep keys on the server.'),
        tokens('Safe new tab', 'Make a safe link that opens in a new tab.', ['<a href="https://example.com"', 'target="_blank"', 'rel="noopener noreferrer"', '>Example</a>'], ['rel="opener"', 'target="new"'], 'target opens the tab; rel keeps it safe.'),
        web('Safe link', 'Add rel="noopener noreferrer" to the new-tab link.', 'html', '<a href="https://example.com" target="_blank">Example</a>', '', '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Example</a>',
          [{ label: 'rel', selector: 'a', attr: ['rel', 'noopener noreferrer'] }], ['rel="noopener noreferrer"']),
        web('Locked frame', 'Add sandbox="allow-scripts" and title="Puzzle game" to the iframe.', 'html', '<iframe src="game.html"></iframe>', '', '<iframe src="game.html" sandbox="allow-scripts" title="Puzzle game"></iframe>',
          [{ label: 'sandbox', selector: 'iframe', attr: ['sandbox', 'allow-scripts'] }, { label: 'title', selector: 'iframe', attr: ['title', 'Puzzle game'] }], ['Two attributes on the iframe.']),
        web('No address shared', 'Make the image share no page address: referrerpolicy="no-referrer".', 'html', '<img src="badge.png" alt="Club badge">', '', '<img src="badge.png" alt="Club badge" referrerpolicy="no-referrer">',
          [{ label: 'policy', selector: 'img', attr: ['referrerpolicy', 'no-referrer'] }], ['referrerpolicy="no-referrer"']),
        web('Lock it all down', 'Make both new-tab links safe with rel="noopener noreferrer", and give the chat iframe sandbox and a title.', 'html',
          '<ul>\n  <li><a href="https://a.example" target="_blank">Site A</a></li>\n  <li><a href="https://b.example" target="_blank">Site B</a></li>\n</ul>\n<iframe src="chat.html"></iframe>', '',
          '<ul>\n  <li><a href="https://a.example" target="_blank" rel="noopener noreferrer">Site A</a></li>\n  <li><a href="https://b.example" target="_blank" rel="noopener noreferrer">Site B</a></li>\n</ul>\n<iframe src="chat.html" sandbox title="Class chat"></iframe>',
          [{ label: 'both links safe', selector: 'a[target="_blank"][rel="noopener noreferrer"]', count: 2 }, { label: 'frame sandboxed', selector: 'iframe[sandbox]' }, { label: 'frame titled', selector: 'iframe', attr: ['title', '*'] }],
          ['rel on each link.', 'sandbox and title on the iframe.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Components ─────────────────────────
    {
      title: 'Custom elements and templates', key: 9,
      lesson: [
        slide('You can invent your own tags! A custom element’s name must contain a hyphen, like <star-rating> or <user-card>, so it never clashes with a future HTML tag.', undefined, '<user-card name="Ada"></user-card>'),
        slide('JavaScript teaches the browser what the tag does with customElements.define. Until then the browser treats it like a plain inline element.', undefined,
          'customElements.define("user-card", class extends HTMLElement {\n  connectedCallback() {\n    this.textContent = "Hi " + this.getAttribute("name");\n  }\n});'),
        slide('<template> holds HTML that isn’t shown until code copies it. Inside a component, <slot name="…"> marks where the user’s own content goes, and that content says which slot it fills.', undefined,
          '<user-card>\n  <span slot="title">Ada</span>\n  <span slot="text">Loves robots</span>\n</user-card>'),
      ],
      tasks: [
        quiz('A valid name', 'Which is a valid custom element name?', undefined, ['<star-rating>', '<starrating>', '<StarRating>', '<rating>'], 0, 'It needs a hyphen (and lower case).',
          { teach: { text: 'Custom elements: your own tags with a hyphen, brought to life by JavaScript.', code: '<star-rating value="4"></star-rating>' } }),
        quiz('Before the script', 'How does the browser treat <user-card> before its JavaScript loads?', undefined, ['Like a plain inline element', 'It deletes it', 'It shows an error', 'Like a table'], 0, 'Unknown tags still render their content.'),
        quiz('Template', 'Is the content of a <template> shown on the page?', undefined, ['No, not until code copies it', 'Yes, always', 'Only on hover', 'Only when printed'], 0, 'It’s a stencil, not part of the page.'),
        quiz('Slots', 'What is a <slot> for?', undefined, ['Marking where the user’s content goes inside a component', 'Making a gap', 'Starting a loop', 'Holding CSS'], 0, 'Components arrange content you give them.'),
        spot('No hyphen', 'Tap the custom element whose name isn’t allowed.', '<game-board></game-board>\n<scoreboard></scoreboard>', 2, 'Custom element names need a hyphen: <score-board>.'),
        tokens('Use a component', 'Use a star-rating component with the value 4.', ['<star-rating', 'value="4"', '>', '</star-rating>'], ['<star-rating/>', '<starrating'], 'Custom elements always need a closing tag.'),
        web('Your own tag', 'Add a <user-card> element with name="Ada".', 'html', '<!-- the component -->\n', '', '<user-card name="Ada"></user-card>', [{ label: 'user-card', selector: 'user-card', attr: ['name', 'Ada'] }], ['<user-card name="Ada"></user-card>']),
        web('A template', 'Put the card inside a <template id="card"> so it isn’t shown.', 'html', '<div class="card">\n  <h3>Title</h3>\n</div>', '', '<template id="card">\n  <div class="card">\n    <h3>Title</h3>\n  </div>\n</template>',
          [{ label: 'the template', selector: 'template#card' }, { label: 'nothing shown', selector: 'body > div.card', count: 0 }], ['<template id="card"> around the card.']),
        web('Fill the slots', 'Inside <user-card>, add <span slot="title">Ada</span> and <span slot="text">Loves robots</span>.', 'html', '<user-card></user-card>', '',
          '<user-card>\n  <span slot="title">Ada</span>\n  <span slot="text">Loves robots</span>\n</user-card>', [{ label: 'title slot', selector: 'user-card [slot="title"]', text: 'Ada' }, { label: 'text slot', selector: 'user-card [slot="text"]' }],
          ['The slot attribute names which slot each part fills.']),
        web('Ratings', 'Use three <star-rating> components with values 3, 4 and 5, each with an aria-label like "4 out of 5 stars".', 'html', '<!-- three ratings -->\n', '',
          '<star-rating value="3" aria-label="3 out of 5 stars"></star-rating>\n<star-rating value="4" aria-label="4 out of 5 stars"></star-rating>\n<star-rating value="5" aria-label="5 out of 5 stars"></star-rating>',
          [{ label: 'three ratings', selector: 'star-rating', count: 3 }, { label: 'a five', selector: 'star-rating[value="5"]' }, { label: 'all labelled', selector: 'star-rating[aria-label]', count: 3 }],
          ['Components need accessible names too.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: an event page search engines understand', key: 14,
      lesson: [
        slide('Project: a professional event page. People, screen readers and search engines should all understand it: clear landmarks, structured data, accessible tables and forms.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['a labelled menu', 'an Event item with a name', 'the date, time and place', 'a described photo', 'a timetable', 'a registration form', 'contact details'] }),
        slide('Dates for machines use the format year-month-dayThour:minute, like 2026-12-04T15:00.'),
      ],
      tasks: [
        quiz('Three readers', 'Who should be able to understand the finished page?', undefined, ['People, screen readers and search engines', 'Only people', 'Only search engines', 'Only the designer'], 0, 'Good HTML serves all three at once.',
          { teach: 'Every step adds meaning that people, screen readers and search engines can use.' }),
        web('Step 1: the menu', 'Make a <header> with a <nav aria-label="Main"> list of two links, Home (/) and Events (/events), with Events marked aria-current="page".', 'html', '<!-- the event page -->\n', '', evt(1),
          [{ label: 'labelled nav', selector: 'header nav[aria-label="Main"] ul' }, { label: 'two links', selector: 'nav a', count: 2 }, { label: 'current page', selector: 'nav a[aria-current="page"]', text: 'Events' }], ['header > nav > ul > li > a']),
        web('Step 2: the event', 'Add <main> with an <article itemscope itemtype="https://schema.org/Event">, holding an <h1 itemprop="name">.', 'html', evt(1), '', evt(2),
          [{ label: 'event item', selector: 'main article[itemscope]', attr: ['itemtype', 'https://schema.org/Event'] }, { label: 'its name', selector: 'article h1[itemprop="name"]' }], ['The article is the item; the h1 is its name.']),
        web('Step 3: when and where', 'Under the heading, add a <p> with a <time itemprop="startDate" datetime="2026-12-04T15:00"> and a <span itemprop="location">.', 'html', evt(2), '', evt(3),
          [{ label: 'start date', selector: 'time[itemprop="startDate"]', attr: ['datetime', '2026-12-04T15:00'] }, { label: 'location', selector: 'span[itemprop="location"]' }], ['datetime="2026-12-04T15:00"']),
        quiz('Machine dates', 'Which datetime value means 4 December 2026 at 3pm?', undefined, ['2026-12-04T15:00', '04/12/2026 3pm', 'Dec 4 2026', '15:00 04-12'], 0, 'Year-month-day, then T and the 24-hour time.'),
        web('Step 4: the photo', 'Add an image with itemprop="image", alt text, width="800" and height="450".', 'html', evt(3), '', evt(4),
          [{ label: 'event image', selector: 'img[itemprop="image"]' }, { label: 'alt', selector: 'img', attr: ['alt', '*'] }, { label: 'sized', selector: 'img', attr: ['height', '450'] }], ['itemprop="image" plus alt, width and height.']),
        web('Step 5: the timetable', 'Add a table with the caption Race times, column headers (scope="col") Race and Time, and two rows whose first cell is a <th scope="row">.', 'html', evt(4), '', evt(5),
          [{ label: 'caption', selector: 'table caption', text: 'Race times' }, { label: 'column headers', selector: 'thead th[scope="col"]', count: 2 }, { label: 'row headers', selector: 'tbody th[scope="row"]', count: 2 }], ['scope tells screen readers which way each header points.']),
        web('Step 6: register', 'Add a form (action="/register") with a labelled, required team-name input (id="team") and a Register button.', 'html', evt(5), '', evt(6),
          [{ label: 'form', selector: 'form[action="/register"]' }, { label: 'label', selector: 'label[for="team"]' }, { label: 'required input', selector: 'input#team[required]' }, { label: 'button', selector: 'form button', text: 'Register' }],
          ['label for="team", input id="team" required.']),
        spot('Wrong property', 'Search engines can’t find the event’s name. Tap the line.', '<article itemscope itemtype="https://schema.org/Event">\n  <h1 itemprop="title">Robot Race</h1>\n</article>', 2, 'Event names use itemprop="name", not title.'),
        web('Step 7: contact', 'After </main>, add a <footer> with an <address> containing a mailto: link to robots@example.com.', 'html', evt(6), '', evt(7),
          [{ label: 'menu', selector: 'nav a[aria-current="page"]' }, { label: 'event name', selector: '[itemscope] h1[itemprop="name"]' }, { label: 'date', selector: 'time[itemprop="startDate"]' }, { label: 'timetable', selector: 'tbody th[scope="row"]', count: 2 },
            { label: 'form', selector: 'input#team[required]' }, { label: 'contact', selector: 'footer address a[href="mailto:robots@example.com"]' }],
          ['<footer><address>… <a href="mailto:robots@example.com">…</a></address></footer>'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 13, 3, 10, 4, 12, 5, 11, 6, 9, 14, 7],
};
