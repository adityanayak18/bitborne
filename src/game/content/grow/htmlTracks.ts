import type { Growth } from '../kit.ts';
import { lines, quiz, slide, spot, tokens, web } from '../kit.ts';

const B = 'body { font-family: sans-serif; padding: 12px; }';

// ─────────────────────── HTML Intermediate ───────────────────────

export const htmlIntermediateGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Semantic tags say WHAT each part of a page is: header, nav, main, section, article, footer. Screen readers and search engines use them.', { kind: 'page', html: '<header><b>Bake Shop</b> <nav><a href="#">Menu</a></nav></header><main><section><h2>Cakes</h2></section></main><footer>© 2026</footer>', css: 'header,footer{background:#ffe08a;padding:6px}main{padding:6px}' }),
        slide('A page has one main. header and footer can appear for the page and inside articles too.', { kind: 'boxes', boxes: [['header', 'top of the page'], ['main', 'the unique content'], ['footer', 'small print']] }),
        slide('A div says nothing about its content. Prefer a semantic tag when one fits.'),
      ],
      more: [
        quiz('Main content', 'How many <main> elements should a page have?', undefined, ['0', '1', 'one per section', 'as many as you like'], 1, 'One main per page.'),
        quiz('Blog post', 'Which tag fits a blog post that makes sense on its own?', undefined, ['<div>', '<article>', '<aside>', '<span>'], 1, 'article is self-contained content.'),
        quiz('Copyright', 'Where does the copyright line usually go?', undefined, ['<header>', '<nav>', '<footer>', '<h1>'], 2, 'Small print lives in the footer.'),
        tokens('Navigation', 'Wrap a link in navigation.', ['<nav>', '<a href="/">Home</a>', '</nav>'], ['<menu>', '</navigation>'], 'nav marks a block of navigation links.'),
        spot('Two mains', 'Tap the line that breaks the one-main rule.', '<main>\n  <h1>Shop</h1>\n</main>\n<main>\n  <p>More</p>\n</main>', 4, 'A page should have only one main.'),
        web('Section with heading', 'Add a <section> containing an <h2> "Cakes" and a paragraph.', 'html', '', B, '<section>\n  <h2>Cakes</h2>\n  <p>Fresh every day.</p>\n</section>',
          [{ label: 'a section', selector: 'section' }, { label: 'heading inside', selector: 'section h2', text: 'Cakes' }, { label: 'paragraph inside', selector: 'section p' }], ['<section><h2>…</h2><p>…</p></section>']),
        web('Footer', 'Add a <footer> with the text "© 2026 Bake Shop".', 'html', '<main><p>Hello</p></main>\n', B, '<main><p>Hello</p></main>\n<footer>© 2026 Bake Shop</footer>',
          [{ label: 'a footer', selector: 'footer', text: '2026 Bake Shop' }], ['<footer>…</footer> after main.']),
      ],
    },
    {
      lesson: [
        slide('A form collects answers. Every input should have a label, linked by for and id, so tapping the label focuses the box.', { kind: 'page', html: '<label for="e">Email</label> <input id="e" type="email"> <button>Sign up</button>' }),
        slide('The type attribute picks the right keyboard and checks: email, number, date, password, checkbox, radio.', { kind: 'boxes', boxes: [['type="email"', 'checks for @'], ['type="number"', 'number keyboard'], ['type="date"', 'date picker']] }),
        slide('required stops the form being sent while the box is empty. A button inside a form submits it.'),
      ],
      more: [
        quiz('required', 'What does the required attribute do?', undefined, ['Makes text bold', 'Stops sending while the box is empty', 'Hides the box', 'Adds a label'], 1, 'The browser checks it for you.'),
        quiz('Radio group', 'Radio buttons belong to the same group when they share…', undefined, ['an id', 'a name', 'a class', 'a value'], 1, 'Same name = pick only one.'),
        quiz('Number box', 'Which attributes limit a number input to 1–10?', undefined, ['from and to', 'min and max', 'low and high', 'start and end'], 1, 'min="1" max="10".'),
        tokens('Required name', 'Build a required text input.', ['<input', 'type="text"', 'required', '>'], ['must', '</input>'], 'required is a true/false attribute: just write it.'),
        spot('Unlinked label', 'Tapping the label does not focus the box. Tap the line.', '<label for="name">Name</label>\n<input id="nickname">', 2, 'for="name" must match the input’s id.'),
        web('Age box', 'Add a labelled number input (id "age") limited to 5–18.', 'html', '', B, '<label for="age">Age</label>\n<input id="age" type="number" min="5" max="18">',
          [{ label: 'number input', selector: 'input#age', attr: ['type', 'number'] }, { label: 'min 5', selector: 'input#age', attr: ['min', '5'] }, { label: 'max 18', selector: 'input#age', attr: ['max', '18'] }, { label: 'label linked', selector: 'label', attr: ['for', 'age'] }], ['min="5" max="18"']),
        web('Choose one', 'Add two radio buttons named "size" with values "S" and "L".', 'html', '', B, '<label><input type="radio" name="size" value="S"> Small</label>\n<label><input type="radio" name="size" value="L"> Large</label>',
          [{ label: 'two radios named size', selector: 'input[type="radio"][name="size"]', count: 2 }, { label: 'one is L', selector: 'input[value="L"]' }], ['type="radio" name="size"']),
      ],
    },
    {
      lesson: [
        slide('Tables are for data in rows and columns, like a leaderboard. tr is a row, th a header cell, td a data cell.', { kind: 'page', html: '<table border="1"><tr><th>Name</th><th>XP</th></tr><tr><td>Ada</td><td>120</td></tr></table>' }),
        slide('thead holds the header rows and tbody the data rows. caption gives the table a title.', undefined, '<table>\n  <caption>Leaderboard</caption>\n  <thead>…</thead>\n  <tbody>…</tbody>\n</table>'),
        slide('Do not use tables for page layout: that is CSS’s job.'),
      ],
      more: [
        quiz('Caption', 'Which tag gives a table its title?', undefined, ['<title>', '<caption>', '<th>', '<h1>'], 1, 'caption sits inside the table.'),
        quiz('Data rows', 'Which part holds the data rows?', undefined, ['<thead>', '<tbody>', '<tfoot>', '<tr>'], 1, 'tbody is the body of the table.'),
        quiz('Layout', 'Should tables be used to lay out a whole page?', undefined, ['Yes', 'No, use CSS', 'Only on phones', 'Only for menus'], 1, 'Tables are for tabular data.'),
        lines('Header row', 'Build a header row: Game, Score.', ['<thead>', '  <tr><th>Game</th><th>Score</th></tr>', '</thead>'], ['  <th><tr>Game</tr></th>'], 'Cells live inside rows.'),
        spot('Cell outside a row', 'Tap the misplaced line.', '<table>\n  <tr><td>A</td></tr>\n  <td>B</td>\n</table>', 3, 'Cells must be inside a tr.'),
        web('Captioned', 'Add a caption "Scores" to the table.', 'html', '<table>\n  <tr><td>Ada</td><td>9</td></tr>\n</table>\n', B, '<table>\n  <caption>Scores</caption>\n  <tr><td>Ada</td><td>9</td></tr>\n</table>',
          [{ label: 'caption', selector: 'table caption', text: 'Scores' }], ['caption goes first inside the table.']),
        web('Head and body', 'Make a table with a <thead> row (Name, XP) and a <tbody> with two rows.', 'html', '', B,
          '<table>\n  <thead><tr><th>Name</th><th>XP</th></tr></thead>\n  <tbody>\n    <tr><td>Ada</td><td>120</td></tr>\n    <tr><td>Sam</td><td>90</td></tr>\n  </tbody>\n</table>',
          [{ label: 'header cells', selector: 'thead th', count: 2 }, { label: 'two body rows', selector: 'tbody tr', count: 2 }], ['thead > tr > th', 'tbody > two tr']),
      ],
    },
  ],
  added: [
    {
      title: 'Inline text',
      lesson: [
        slide('Some tags mark small pieces of text inside a paragraph: mark highlights, code shows code, kbd shows keys to press.', { kind: 'page', html: '<p>Press <kbd>Ctrl</kbd> + <kbd>S</kbd> to <mark>save</mark>. Run <code>print()</code>.</p>' }),
        slide('blockquote is a long quote; q is a short one inside a sentence. cite names where it came from.', { kind: 'page', html: '<blockquote>Code is like humour. When you have to explain it, it’s bad.</blockquote>' }),
        slide('span marks a piece of text with no meaning of its own, usually so CSS can style it.'),
      ],
      tasks: [
        quiz('Highlight', 'Which tag highlights text like a marker pen?', undefined, ['<hl>', '<mark>', '<em>', '<span>'], 1, 'mark.'),
        quiz('Code', 'Which tag shows a piece of code inside a sentence?', undefined, ['<code>', '<pre>', '<script>', '<kbd>'], 0, 'code is for code; kbd for keys to press.'),
        quiz('Keys', 'Which tag shows a key to press, like Ctrl?', undefined, ['<key>', '<kbd>', '<btn>', '<k>'], 1, 'kbd = keyboard input.'),
        quiz('Long quote', 'Which tag is for a long quotation?', undefined, ['<q>', '<blockquote>', '<quote>', '<cite>'], 1, 'blockquote is a block of quoted text.'),
        tokens('Mark it', 'Highlight the word "today".', ['<mark>', 'today', '</mark>'], ['<highlight>', '</em>'], 'mark highlights.'),
        spot('Not a tag', 'Tap the line using a tag that does not exist.', '<p>Press <kbd>Enter</kbd></p>\n<p>Use <highlight>this</highlight></p>', 2, 'There is no highlight tag; use mark.'),
        lines('Keyboard shortcut', 'Show Ctrl + C as keys.', ['<p>Copy with', '<kbd>Ctrl</kbd> + <kbd>C</kbd>', '</p>'], ['<key>Ctrl</key>'], 'kbd for each key.'),
        web('Code in text', 'Write a paragraph that says "Use print() to show text", with print() in <code>.', 'html', '', B, '<p>Use <code>print()</code> to show text</p>',
          [{ label: 'code inside the paragraph', selector: 'p code', text: 'print()' }], ['<code>print()</code>']),
        web('Quote', 'Add a <blockquote> with any quote.', 'html', '', B, '<blockquote>Practice makes progress.</blockquote>', [{ label: 'a blockquote', selector: 'blockquote' }], ['<blockquote>…</blockquote>']),
        web('Highlighted', 'In the paragraph, highlight "free" with <mark>.', 'html', '<p>Entry is free today.</p>\n', B, '<p>Entry is <mark>free</mark> today.</p>', [{ label: 'free is marked', selector: 'p mark', text: 'free' }], ['Wrap just the word.']),
      ],
    },
    {
      title: 'Links in depth',
      lesson: [
        slide('A link can jump to a part of the same page: give the target an id, and link to #that-id.', undefined, '<a href="#rules">Rules</a>\n…\n<h2 id="rules">Rules</h2>'),
        slide('target="_blank" opens the link in a new tab. mailto: opens an email, tel: starts a phone call.', { kind: 'boxes', boxes: [['href="#top"', 'same page'], ['href="mailto:a@b.c"', 'email'], ['target="_blank"', 'new tab']] }),
        slide('Link text should say where it goes. "Read the rules" beats "click here".'),
      ],
      tasks: [
        quiz('Jump link', 'Which href jumps to <h2 id="faq">?', undefined, ['faq', '#faq', '.faq', '/faq'], 1, '# points at an id on the page.'),
        quiz('New tab', 'Which attribute opens a link in a new tab?', undefined, ['new="tab"', 'target="_blank"', 'open="new"', 'tab="true"'], 1, 'target="_blank".'),
        quiz('Email', 'Which href opens an email to help@shop.com?', undefined, ['email:help@shop.com', 'mailto:help@shop.com', 'mail:help@shop.com', 'send:help@shop.com'], 1, 'mailto:.'),
        quiz('Good link text', 'Which link text is best?', undefined, ['click here', 'here', 'Read the rules', 'link'], 2, 'It says where it goes.'),
        tokens('Phone link', 'Build a link that calls 12345.', ['<a', 'href="tel:12345"', '>', 'Call us', '</a>'], ['href="phone:12345"', 'src="tel:12345"'], 'tel: starts a call.'),
        spot('Missing #', 'This link does not jump down the page. Tap it.', '<a href="top">Back to top</a>\n<h1 id="top">Shop</h1>', 1, 'It needs href="#top".'),
        lines('Jump menu', 'Link to two sections.', ['<a href="#cakes">Cakes</a>', '<a href="#bread">Bread</a>'], ['<a href=".cakes">Cakes</a>'], '# + the id.'),
        web('Back to top', 'Add an id "top" to the heading and a link "Top" that jumps to it.', 'html', '<h1>Shop</h1>\n<p>Lots of text…</p>\n', B, '<h1 id="top">Shop</h1>\n<p>Lots of text…</p>\n<a href="#top">Top</a>',
          [{ label: 'heading has id top', selector: 'h1#top' }, { label: 'link to #top', selector: 'a', attr: ['href', '#top'] }], ['id="top" on the h1.', '<a href="#top">Top</a>']),
        web('Contact', 'Add an email link to hello@bake.shop with the text "Email us".', 'html', '', B, '<a href="mailto:hello@bake.shop">Email us</a>',
          [{ label: 'mailto link', selector: 'a', attr: ['href', 'mailto:hello@bake.shop'] }, { label: 'link text', selector: 'a', text: 'Email us' }], ['href="mailto:…"']),
        web('Outside link', 'Add a link to https://example.com that opens in a new tab.', 'html', '', B, '<a href="https://example.com" target="_blank">Example</a>',
          [{ label: 'goes to example.com', selector: 'a', attr: ['href', 'https://example.com'] }, { label: 'new tab', selector: 'a', attr: ['target', '_blank'] }], ['target="_blank"']),
      ],
    },
    {
      title: 'Images and media',
      lesson: [
        slide('figure groups an image with its caption, written in figcaption.', { kind: 'page', html: '<figure style="margin:0"><div style="width:80px;height:50px;background:#7ee0ff"></div><figcaption>Our bakery at dawn</figcaption></figure>' }),
        slide('width and height on an image reserve its space, so the page does not jump while it loads.', undefined, '<img src="cake.jpg" alt="A chocolate cake" width="300" height="200">'),
        slide('video and audio play media. controls shows play and pause buttons.', undefined, '<video src="intro.mp4" controls></video>'),
      ],
      tasks: [
        quiz('Caption', 'Which tag is the caption of a figure?', undefined, ['<caption>', '<figcaption>', '<label>', '<p>'], 1, 'figcaption.'),
        quiz('Controls', 'Which attribute shows play/pause buttons on a video?', undefined, ['buttons', 'controls', 'play', 'ui'], 1, 'controls.'),
        quiz('Reserve space', 'Why give an image width and height?', undefined, ['To make it blurry', 'So the page does not jump while it loads', 'To crop it', 'It is required'], 1, 'The browser can save the space early.'),
        quiz('Sound', 'Which tag plays sound?', undefined, ['<sound>', '<audio>', '<music>', '<mp3>'], 1, 'audio.'),
        tokens('A video', 'Build a video of intro.mp4 with controls.', ['<video', 'src="intro.mp4"', 'controls', '>', '</video>'], ['play', '<movie'], 'controls adds the buttons.'),
        spot('Caption outside', 'Tap the line in the wrong place.', '<figure>\n  <img src="a.jpg" alt="A">\n</figure>\n<figcaption>A view</figcaption>', 4, 'figcaption belongs inside the figure.'),
        lines('Figure', 'Put an image and its caption together.', ['<figure>', '  <img src="cat.jpg" alt="A cat">', '  <figcaption>My cat</figcaption>', '</figure>'], ['<caption>My cat</caption>'], 'figure wraps both.'),
        web('Figure', 'Add a <figure> with an image (with alt) and a <figcaption> "Sunset".', 'html', '', B, '<figure>\n  <img src="sunset.jpg" alt="A red sunset">\n  <figcaption>Sunset</figcaption>\n</figure>',
          [{ label: 'image in figure', selector: 'figure img', attr: ['alt', '*'] }, { label: 'caption', selector: 'figure figcaption', text: 'Sunset' }], ['figure > img + figcaption']),
        web('Sized image', 'Give the image a width of 300 and height of 200.', 'html', '<img src="cake.jpg" alt="Cake">\n', B, '<img src="cake.jpg" alt="Cake" width="300" height="200">',
          [{ label: 'width 300', selector: 'img', attr: ['width', '300'] }, { label: 'height 200', selector: 'img', attr: ['height', '200'] }], ['width="300" height="200"']),
        web('Player', 'Add an audio player for song.mp3 with controls.', 'html', '', B, '<audio src="song.mp3" controls></audio>',
          [{ label: 'audio with controls', selector: 'audio[controls]' }, { label: 'plays song.mp3', selector: 'audio', attr: ['src', 'song.mp3'] }], ['<audio src="…" controls></audio>']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Page Shredder tore a page apart: images without alt, dead links, short lists and a broken table.'),
      slide('Go part by part: images need alt, links need a real href, lists need li items inside them.', { kind: 'boxes', boxes: [['img', 'alt="…"'], ['a', 'href="…"'], ['ul', '<li>…</li>']] }),
      slide('The preview and the checks update as you type, so you can see each fix land.'),
    ],
    warmups: [
      quiz('Warm-up: alt', 'What should alt text do?', undefined, ['Name the file', 'Describe the picture', 'Be empty always', 'Repeat the caption'], 1, 'Describe what it shows.'),
      quiz('Warm-up: list item', 'Which tag goes directly inside a ul?', undefined, ['<p>', '<li>', '<item>', '<div>'], 1, 'li.'),
      spot('Warm-up: dead link', 'Tap the link that goes nowhere.', '<a href="/home">Home</a>\n<a>Dragons</a>', 2, 'It has no href.'),
      spot('Warm-up: missing alt', 'Tap the image without alt.', '<img src="a.png" alt="A map">\n<img src="b.png">', 2, 'Every image needs alt.'),
      lines('Warm-up: two items', 'Build a list of two items.', ['<ul>', '  <li>Fire</li>', '  <li>Ice</li>', '</ul>'], ['  <item>Ice</item>'], 'li items.'),
      quiz('Warm-up: header cell', 'Which tag is a table header cell?', undefined, ['<td>', '<th>', '<head>', '<tr>'], 1, 'th.'),
      web('Warm-up: alt', 'Add alt text to the image.', 'html', '<img src="dragon.png">\n', B, '<img src="dragon.png" alt="A green dragon">', [{ label: 'has alt', selector: 'img', attr: ['alt', '*'] }], ['alt="…"']),
      web('Warm-up: link', 'Make the link go to https://example.com/dragons.', 'html', '<a>Dragons</a>\n', B, '<a href="https://example.com/dragons">Dragons</a>', [{ label: 'correct href', selector: 'a', attr: ['href', 'https://example.com/dragons'] }], ['href="https://example.com/dragons"']),
      web('Warm-up: second item', 'Add a second list item.', 'html', '<ul>\n  <li>Fire</li>\n</ul>\n', B, '<ul>\n  <li>Fire</li>\n  <li>Ice</li>\n</ul>', [{ label: 'two items', selector: 'ul > li', count: 2 }], ['Another <li>…</li>.']),
    ],
  },
};

// ─────────────────────── HTML Advanced ───────────────────────

export const htmlAdvancedGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Accessibility means everyone can use your page: with a screen reader, only a keyboard, or with low vision.'),
        slide('Use real elements. A button is focusable and works with Enter and Space; a div with a click handler is not.', { kind: 'branch', test: 'is it clickable?', yes: 'use <button> or <a>', no: 'use a normal tag', result: true }),
        slide('Icon-only buttons need a name: aria-label="Close". Headings must go in order, h1 then h2, without skipping.', { kind: 'boxes', boxes: [['✕ button', 'aria-label="Close"'], ['h1 → h3', 'skips a level'], ['h1 → h2', 'good']] }),
      ],
      more: [
        quiz('Keyboard', 'Which can a keyboard user reach with Tab by default?', undefined, ['<div>', '<span>', '<button>', '<p>'], 2, 'Buttons, links and inputs are focusable.'),
        quiz('Name', 'A button only shows a ✕ icon. How does a screen reader know what it does?', undefined, ['title only', 'aria-label="Close"', 'class="close"', 'It cannot'], 1, 'aria-label gives it a name.'),
        quiz('Heading order', 'Which heading order is correct?', undefined, ['h1, h3, h2', 'h1, h2, h3', 'h2, h1', 'h3 only'], 1, 'No skipping levels.'),
        tokens('Named button', 'Build a menu button named "Menu" for screen readers.', ['<button', 'aria-label="Menu"', '>', '☰', '</button>'], ['<div', 'name="Menu"'], 'aria-label names it.'),
        spot('Fake button', 'Tap the control keyboard users cannot reach.', '<button>Save</button>\n<div onclick="del()">Delete</div>', 2, 'Use a real <button>.'),
        web('Close button', 'Add a <button> with aria-label="Close" showing ✕.', 'html', '', B, '<button aria-label="Close">✕</button>', [{ label: 'button named Close', selector: 'button', attr: ['aria-label', 'Close'] }], ['<button aria-label="Close">✕</button>']),
        web('Fix headings', 'Change the <h3> to an <h2> so the levels go in order.', 'html', '<h1>Guide</h1>\n<h3>Start</h3>\n', B, '<h1>Guide</h1>\n<h2>Start</h2>', [{ label: 'an h2', selector: 'h2', text: 'Start' }, { label: 'no h3', selector: 'h3', count: 0 }], ['Swap both tags to h2.']),
      ],
    },
    {
      lesson: [
        slide('The head holds information about the page, not shown in it: the title, the character set, a description, the viewport.', undefined, '<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Bake Shop</title>\n</head>'),
        slide('The viewport tag makes phones show the page at their real width instead of a zoomed-out desktop view.', { kind: 'boxes', boxes: [['without viewport', 'tiny text on phones'], ['with viewport', 'fits the screen']] }),
        slide('The title shows in the browser tab and in search results. lang on <html> tells readers which language to speak.'),
      ],
      more: [
        quiz('Language', 'Where do you say the page is in English?', undefined, ['<meta lang>', '<html lang="en">', '<title lang>', '<body en>'], 1, 'On the html element.'),
        quiz('charset', 'What does <meta charset="utf-8"> do?', undefined, ['Sets the font', 'Lets the page show all characters correctly', 'Makes it faster', 'Adds a title'], 1, 'UTF-8 covers every language and emoji.'),
        quiz('Description', 'Where might the description meta tag appear?', undefined, ['On the page', 'In search results', 'In the tab', 'Nowhere'], 1, 'Search engines show it under the title.'),
        quiz('Stylesheet', 'Which tag in the head loads a CSS file?', undefined, ['<style src>', '<link rel="stylesheet" href="…">', '<css>', '<script>'], 1, 'link rel="stylesheet".'),
        lines('Head order', 'Build a small head.', ['<head>', '  <meta charset="utf-8">', '  <title>My Site</title>', '</head>'], ['  <h1>My Site</h1>'], 'Headings belong in the body.'),
        spot('Visible in the head', 'Tap the line that does not belong in the head.', '<head>\n  <title>Shop</title>\n  <h1>Welcome</h1>\n</head>', 3, 'Visible content goes in the body.'),
        tokens('Viewport', 'Build the viewport meta tag.', ['<meta', 'name="viewport"', 'content="width=device-width, initial-scale=1"', '>'], ['name="mobile"', '</meta>'], 'meta has no closing tag.'),
      ],
    },
    {
      lesson: [
        slide('HTML has widgets that work with no JavaScript. details and summary make a box that opens and closes.', { kind: 'page', html: '<details open><summary>What is HTML?</summary><p>The structure of a page.</p></details><details><summary>Is it hard?</summary><p>No!</p></details>' }),
        slide('progress shows how far along something is; meter shows a value in a range, like a battery.', { kind: 'page', html: '<p>Upload <progress value="60" max="100"></progress></p><p>Battery <meter value="0.3"></meter></p>' }),
        slide('dialog makes a pop-up box. With the open attribute it shows straight away.'),
      ],
      more: [
        quiz('Open at start', 'Which attribute makes a details box start open?', undefined, ['expanded', 'open', 'show', 'visible'], 1, 'open.'),
        quiz('Progress', 'Which tag shows how far a download has got?', undefined, ['<meter>', '<progress>', '<bar>', '<range>'], 1, 'progress.'),
        quiz('Summary', 'What does <summary> do inside <details>?', undefined, ['Hides the box', 'Is the clickable heading', 'Adds a list', 'Nothing'], 1, 'It is always visible and toggles the rest.'),
        tokens('Half done', 'Show a progress bar at 50 out of 100.', ['<progress', 'value="50"', 'max="100"', '>', '</progress>'], ['percent="50"', '<meter'], 'value and max.'),
        spot('Summary outside', 'Tap the misplaced line.', '<summary>More</summary>\n<details>\n  <p>Hidden text</p>\n</details>', 1, 'summary goes inside details, first.'),
        web('Progress', 'Add a <progress> at 30 out of 100.', 'html', '', B, '<progress value="30" max="100"></progress>', [{ label: 'value 30', selector: 'progress', attr: ['value', '30'] }, { label: 'max 100', selector: 'progress', attr: ['max', '100'] }], ['value="30" max="100"']),
        web('Dialog', 'Add an open <dialog> that says "Saved!".', 'html', '', B, '<dialog open>Saved!</dialog>', [{ label: 'open dialog', selector: 'dialog[open]', text: 'Saved!' }], ['<dialog open>Saved!</dialog>']),
      ],
    },
  ],
  added: [
    {
      title: 'ARIA and roles',
      lesson: [
        slide('ARIA attributes add extra meaning when HTML alone cannot. First rule: if a real element exists, use it instead.', { kind: 'branch', test: 'is there a real HTML element?', yes: 'use it', no: 'add ARIA', result: true }),
        slide('aria-expanded tells readers whether a menu is open. aria-hidden="true" hides decoration from screen readers.', { kind: 'boxes', boxes: [['aria-expanded="false"', 'menu closed'], ['aria-hidden="true"', 'ignore this icon'], ['aria-live="polite"', 'announce changes']] }),
        slide('aria-live makes screen readers announce text that changes, like "Saved!" messages.'),
      ],
      tasks: [
        quiz('First rule', 'What is the first rule of ARIA?', undefined, ['Use it everywhere', 'Use a real HTML element when one exists', 'Never use it', 'Only on divs'], 1, 'Real elements already do the job.'),
        quiz('Decoration', 'How do you hide a purely decorative icon from screen readers?', undefined, ['display:none', 'aria-hidden="true"', 'alt="icon"', 'role="icon"'], 1, 'aria-hidden removes it from the accessibility tree.'),
        quiz('Menu state', 'Which attribute says a menu is open?', undefined, ['aria-open', 'aria-expanded="true"', 'open', 'aria-show'], 1, 'aria-expanded.'),
        quiz('Announce', 'Which makes a status message get read out when it changes?', undefined, ['aria-live="polite"', 'role="text"', 'aria-label', 'tabindex'], 0, 'Live regions announce changes.'),
        tokens('Hidden icon', 'Hide this star icon from screen readers.', ['<span', 'aria-hidden="true"', '>', '★', '</span>'], ['hidden-reader', 'aria-show="false"'], 'aria-hidden="true".'),
        spot('Role misuse', 'Tap the line where ARIA is not needed.', '<button role="button">Go</button>\n<div role="status" aria-live="polite"></div>', 1, 'A button already is a button; the role adds nothing.'),
        lines('Menu button', 'A button that controls a closed menu.', ['<button aria-expanded="false" aria-controls="menu">', '  Menu', '</button>'], ['<div aria-expanded="false">'], 'Use a real button with aria-expanded.'),
        web('Status message', 'Add a <div role="status" aria-live="polite"> containing "Saved".', 'html', '', B, '<div role="status" aria-live="polite">Saved</div>',
          [{ label: 'live region', selector: '[aria-live="polite"]', text: 'Saved' }, { label: 'status role', selector: '[role="status"]' }], ['role="status" aria-live="polite"']),
        web('Menu toggle', 'Add a button "Menu" with aria-expanded="false".', 'html', '', B, '<button aria-expanded="false">Menu</button>', [{ label: 'collapsed button', selector: 'button', attr: ['aria-expanded', 'false'] }], ['aria-expanded="false"']),
        web('Decorative', 'Hide the decorative ★ span from screen readers.', 'html', '<p><span>★</span> Top player</p>\n', B, '<p><span aria-hidden="true">★</span> Top player</p>', [{ label: 'star hidden', selector: 'span', attr: ['aria-hidden', 'true'] }], ['aria-hidden="true"']),
      ],
    },
    {
      title: 'Forms for everyone',
      lesson: [
        slide('Every input needs a visible label. Placeholder text is not a label: it disappears when you type.', { kind: 'boxes', boxes: [['placeholder only', 'label vanishes'], ['<label>', 'always visible']] }),
        slide('Group related choices with fieldset and give the group a name with legend.', { kind: 'page', html: '<fieldset><legend>Size</legend><label><input type="radio" name="s"> S</label> <label><input type="radio" name="s"> L</label></fieldset>' }),
        slide('aria-describedby links an input to help or error text, so it is read out with the input.', undefined, '<input id="pw" aria-describedby="pw-help">\n<p id="pw-help">At least 8 characters.</p>'),
      ],
      tasks: [
        quiz('Placeholder', 'Is a placeholder enough instead of a label?', undefined, ['Yes', 'No, it disappears when typing', 'Only on phones', 'Only for email'], 1, 'Labels must stay visible.'),
        quiz('Group name', 'Which tag names a group of radio buttons?', undefined, ['<caption>', '<legend>', '<label>', '<title>'], 1, 'legend inside fieldset.'),
        quiz('Help text', 'Which attribute links an input to its help text?', undefined, ['aria-help', 'aria-describedby', 'for', 'title'], 1, 'aria-describedby points at the id of the help.'),
        quiz('autocomplete', 'Why add autocomplete="email"?', undefined, ['To block the field', 'So the browser can fill it in', 'To hide it', 'To make it required'], 1, 'It helps everyone, especially people who find typing hard.'),
        tokens('Fieldset', 'Start a group named Colour.', ['<fieldset>', '<legend>Colour</legend>'], ['<group>', '<label>Colour</label>'], 'fieldset + legend.'),
        spot('Placeholder as label', 'Tap the input with no real label.', '<label for="n">Name</label>\n<input id="n">\n<input placeholder="Email">', 3, 'Give it a label too.'),
        lines('Help text', 'Link a password box to its hint.', ['<label for="pw">Password</label>', '<input id="pw" type="password" aria-describedby="hint">', '<p id="hint">8 or more characters</p>'], ['<input aria-describedby="#hint">'], 'The value is the id, without #.'),
        web('Labelled email', 'Add a label "Email" for an email input with id "mail" and autocomplete="email".', 'html', '', B, '<label for="mail">Email</label>\n<input id="mail" type="email" autocomplete="email">',
          [{ label: 'label for mail', selector: 'label', attr: ['for', 'mail'] }, { label: 'autocomplete', selector: 'input#mail', attr: ['autocomplete', 'email'] }], ['autocomplete="email"']),
        web('Group', 'Wrap two checkboxes in a fieldset with the legend "Toppings".', 'html', '', B, '<fieldset>\n  <legend>Toppings</legend>\n  <label><input type="checkbox"> Cheese</label>\n  <label><input type="checkbox"> Olives</label>\n</fieldset>',
          [{ label: 'legend', selector: 'fieldset legend', text: 'Toppings' }, { label: 'two checkboxes', selector: 'fieldset input[type="checkbox"]', count: 2 }], ['fieldset > legend + labels']),
        web('Described', 'Link the input (id "user") to the paragraph (id "rules") with aria-describedby.', 'html', '<label for="user">Username</label>\n<input id="user">\n<p id="rules">Letters only.</p>\n', B,
          '<label for="user">Username</label>\n<input id="user" aria-describedby="rules">\n<p id="rules">Letters only.</p>', [{ label: 'described by rules', selector: 'input#user', attr: ['aria-describedby', 'rules'] }], ['aria-describedby="rules"']),
      ],
    },
    {
      title: 'Accessible media',
      lesson: [
        slide('Images that carry meaning need alt text describing them. Purely decorative images get alt="" so readers skip them.', { kind: 'boxes', boxes: [['chart of sales', 'describe what it shows'], ['decorative swirl', 'alt=""']] }),
        slide('Videos need captions for people who cannot hear. A track element with kind="captions" adds them.', undefined, '<video src="intro.mp4" controls>\n  <track kind="captions" src="intro.vtt" srclang="en">\n</video>'),
        slide('Never autoplay sound. Give users the controls.'),
      ],
      tasks: [
        quiz('Decorative image', 'What alt should a purely decorative image have?', undefined, ['alt="image"', 'alt=""', 'no alt at all', 'alt="decoration"'], 1, 'Empty alt tells readers to skip it.'),
        quiz('Captions', 'Which element adds captions to a video?', undefined, ['<caption>', '<track kind="captions">', '<subtitle>', '<figcaption>'], 1, 'track with kind="captions".'),
        quiz('Autoplay', 'Should a page autoplay sound?', undefined, ['Yes', 'No', 'Only music', 'Only at night'], 1, 'It is startling and blocks screen readers.'),
        quiz('Good alt', 'Best alt for a photo of a red bike?', undefined, ['"image"', '"bike.jpg"', '"A red bike leaning on a wall"', '""'], 2, 'Describe what it shows.'),
        tokens('Decorative', 'Mark a decorative image correctly.', ['<img', 'src="swirl.png"', 'alt=""', '>'], ['alt="swirl"', 'decorative'], 'Empty alt.'),
        spot('Missing captions', 'Tap the line that should hold captions.', '<video src="talk.mp4" controls>\n</video>', 1, 'Add a track kind="captions" inside the video.'),
        lines('Captioned video', 'A video with captions.', ['<video src="intro.mp4" controls>', '  <track kind="captions" src="intro.vtt" srclang="en">', '</video>'], ['  <caption src="intro.vtt">'], 'track inside video.'),
        web('Decorative alt', 'Give the decorative image an empty alt.', 'html', '<img src="swirl.png">\n', B, '<img src="swirl.png" alt="">', [{ label: 'alt present', selector: 'img[alt]' }, { label: 'alt empty', selector: 'img[alt=""]' }], ['alt=""']),
        web('Video controls', 'Add a video of intro.mp4 with controls.', 'html', '', B, '<video src="intro.mp4" controls></video>', [{ label: 'controls', selector: 'video[controls]' }], ['controls']),
        web('Captions track', 'Inside the video, add a captions track (src "intro.vtt", srclang "en").', 'html', '<video src="intro.mp4" controls>\n</video>\n', B,
          '<video src="intro.mp4" controls>\n  <track kind="captions" src="intro.vtt" srclang="en">\n</video>', [{ label: 'captions track', selector: 'video track', attr: ['kind', 'captions'] }, { label: 'english', selector: 'video track', attr: ['srclang', 'en'] }], ['<track kind="captions" …>']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Silent Specter made a sign-up box nobody can use: fake buttons, missing labels, unnamed icons.'),
      slide('Fix it with real elements: a form, labels linked to inputs, and a real submit button.', { kind: 'boxes', boxes: [['<div>Submit</div>', '<button>'], ['placeholder', '<label>'], ['✕', 'aria-label']] }),
      slide('Test as a keyboard user would: can you reach and use everything with Tab and Enter?'),
    ],
    warmups: [
      quiz('Warm-up: fake button', 'Why is <div onclick> a bad button?', undefined, ['It is ugly', 'Keyboards and screen readers cannot use it', 'It is slow', 'It is fine'], 1, 'No focus, no Enter, no role.'),
      quiz('Warm-up: label', 'How do you link a label to input id="email"?', undefined, ['name="email"', 'for="email"', 'id="email"', 'to="email"'], 1, 'for matches the id.'),
      quiz('Warm-up: submit', 'Which button sends a form?', undefined, ['<button type="submit">', '<button type="reset">', '<div>', '<a>'], 0, 'submit sends; reset clears.'),
      spot('Warm-up: reset', 'This button wipes the form. Tap it.', '<form>\n  <input id="e">\n  <button type="reset">Join</button>\n</form>', 3, 'type="reset" clears the form; use submit.'),
      tokens('Warm-up: email input', 'Build an email input with id email.', ['<input', 'type="email"', 'id="email"', '>'], ['type="mail"', '</input>'], 'type="email".'),
      lines('Warm-up: form', 'A form with a button.', ['<form>', '  <button type="submit">Join</button>', '</form>'], ['  <div>Join</div>'], 'A real button.'),
      web('Warm-up: real button', 'Replace the div with a real button that says Join.', 'html', '<div class="btn">Join</div>\n', B, '<button class="btn">Join</button>', [{ label: 'a button', selector: 'button', text: 'Join' }, { label: 'no fake div', selector: 'div.btn', count: 0 }], ['<button>Join</button>']),
      web('Warm-up: label it', 'Add a label "Email" for the input with id "email".', 'html', '<input id="email" type="email">\n', B, '<label for="email">Email</label>\n<input id="email" type="email">', [{ label: 'label linked', selector: 'label', attr: ['for', 'email'] }], ['<label for="email">Email</label>']),
      web('Warm-up: name the icon', 'Give the ✕ button aria-label="Close".', 'html', '<button>✕</button>\n', B, '<button aria-label="Close">✕</button>', [{ label: 'named', selector: 'button', attr: ['aria-label', 'Close'] }], ['aria-label="Close"']),
    ],
  },
};

// ─────────────────────── HTML Master ───────────────────────

export const htmlMasterGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Some tags carry meaning machines can read: time with a datetime, abbr with a title, data with a value.', undefined, '<time datetime="2026-12-25">Christmas Day</time>\n<abbr title="HyperText Markup Language">HTML</abbr>'),
        slide('article is a self-contained piece; figure holds media with a caption; address holds contact details.', { kind: 'page', html: '<article><h3>New cakes!</h3><time datetime="2026-11-27">27 Nov</time><p>Try the lemon one.</p></article>' }),
        slide('Good structure lets search engines, readers and other tools understand your page without guessing.'),
      ],
      more: [
        quiz('Machine date', 'What goes in datetime for 1 March 2027?', undefined, ['1/3/27', '2027-03-01', 'March 1', '01-03-2027'], 1, 'Year-month-day.'),
        quiz('Contact', 'Which tag marks contact details?', undefined, ['<contact>', '<address>', '<info>', '<footer>'], 1, 'address.'),
        quiz('Machine value', 'Which tag pairs visible text with a machine-readable value?', undefined, ['<value>', '<data value="…">', '<meta>', '<input>'], 1, 'data has a value attribute.'),
        tokens('A time', 'Mark up "next Friday" as 2026-12-04.', ['<time', 'datetime="2026-12-04"', '>', 'next Friday', '</time>'], ['date="2026-12-04"', '<date'], 'datetime attribute.'),
        spot('Bad datetime', 'Tap the line machines cannot read.', '<time datetime="2026-12-04">Fri</time>\n<time datetime="Friday">Fri</time>', 2, 'datetime must be a real date format.'),
        web('Abbreviation', 'Mark up "CSS" as an abbreviation for "Cascading Style Sheets".', 'html', '', B, '<abbr title="Cascading Style Sheets">CSS</abbr>', [{ label: 'abbr with title', selector: 'abbr', attr: ['title', 'Cascading Style Sheets'] }], ['<abbr title="…">CSS</abbr>']),
        web('Address', 'Add an <address> with an email link to help@shop.dev.', 'html', '', B, '<address><a href="mailto:help@shop.dev">help@shop.dev</a></address>', [{ label: 'address with mailto', selector: 'address a', attr: ['href', 'mailto:help@shop.dev'] }], ['address > a href="mailto:…"']),
      ],
    },
    {
      lesson: [
        slide('Landmarks are the big regions of a page: banner (header), navigation, main, complementary (aside), contentinfo (footer). Screen reader users jump between them.', { kind: 'boxes', boxes: [['<header>', 'banner'], ['<nav>', 'navigation'], ['<main>', 'main'], ['<aside>', 'complementary'], ['<footer>', 'contentinfo']] }),
        slide('With more than one nav, give each a label so readers can tell them apart.', undefined, '<nav aria-label="Main">…</nav>\n<nav aria-label="Footer">…</nav>'),
        slide('A "skip to content" link at the very top lets keyboard users jump past the menu.'),
      ],
      more: [
        quiz('Sidebar', 'Which element is a sidebar landmark?', undefined, ['<side>', '<aside>', '<section>', '<div>'], 1, 'aside = complementary content.'),
        quiz('Two navs', 'Two nav elements on a page should…', undefined, ['be merged', 'each have an aria-label', 'become divs', 'be removed'], 1, 'Labels tell them apart.'),
        quiz('Skip link', 'A skip link usually points to…', undefined, ['#top', '#main', '/home', '#footer'], 1, 'It jumps to the main content.'),
        tokens('Labelled nav', 'Build a nav labelled "Footer".', ['<nav', 'aria-label="Footer"', '>'], ['name="Footer"', 'title="Footer"'], 'aria-label names the landmark.'),
        spot('Main inside aside', 'Tap the line that breaks the landmark rules.', '<aside>\n  <main>News</main>\n</aside>', 2, 'main must not sit inside aside (or any other landmark).'),
        web('Skip link', 'Add a link "Skip to content" pointing to #main, and give <main> the id "main".', 'html', '<nav>Menu</nav>\n<main>Content</main>\n', B,
          '<a href="#main">Skip to content</a>\n<nav>Menu</nav>\n<main id="main">Content</main>', [{ label: 'skip link', selector: 'a', attr: ['href', '#main'] }, { label: 'main has id', selector: 'main#main' }], ['The link goes first.']),
        web('Two navs', 'Label the first nav "Main" and the second "Footer".', 'html', '<nav>A</nav>\n<nav>B</nav>\n', B, '<nav aria-label="Main">A</nav>\n<nav aria-label="Footer">B</nav>',
          [{ label: 'main nav', selector: 'nav[aria-label="Main"]' }, { label: 'footer nav', selector: 'nav[aria-label="Footer"]' }], ['aria-label on each.']),
      ],
    },
    {
      lesson: [
        slide('The browser can check forms for you: required, min, max, minlength, maxlength and pattern for a regular expression.', { kind: 'boxes', boxes: [['required', 'not empty'], ['minlength="8"', 'at least 8 chars'], ['pattern="[0-9]{4}"', 'four digits']] }),
        slide('select makes a dropdown, datalist suggests values, and textarea is a big box for long text.', { kind: 'page', html: '<select><option>Python</option><option>JavaScript</option></select> <textarea rows="2">Long text…</textarea>' }),
        slide('Group radio buttons with fieldset and legend, and give them the same name.'),
      ],
      more: [
        quiz('Pattern', 'Which pattern means exactly four digits?', undefined, ['[0-9]{4}', '\\d+', '[4]', 'digits(4)'], 0, '{4} repeats exactly four times.'),
        quiz('Long text', 'Which element is best for a long message?', undefined, ['<input type="long">', '<textarea>', '<text>', '<p contenteditable>'], 1, 'textarea.'),
        quiz('Suggestions', 'Which element offers suggestions while typing?', undefined, ['<select>', '<datalist>', '<options>', '<hint>'], 1, 'datalist with list="id" on the input.'),
        tokens('Min length', 'Require at least 8 characters.', ['<input', 'type="password"', 'minlength="8"', '>'], ['min="8"', 'length="8"'], 'minlength is for text length.'),
        spot('Option outside', 'Tap the misplaced line.', '<select>\n  <option>Red</option>\n</select>\n<option>Blue</option>', 4, 'Options belong inside the select.'),
        web('Pin code', 'Add an input requiring exactly 4 digits with pattern="[0-9]{4}" and required.', 'html', '', B, '<input pattern="[0-9]{4}" required>', [{ label: 'pattern', selector: 'input', attr: ['pattern', '[0-9]{4}'] }, { label: 'required', selector: 'input[required]' }], ['pattern="[0-9]{4}" required']),
        web('Message box', 'Add a labelled textarea (id "msg") with 4 rows.', 'html', '', B, '<label for="msg">Message</label>\n<textarea id="msg" rows="4"></textarea>', [{ label: 'textarea', selector: 'textarea#msg', attr: ['rows', '4'] }, { label: 'label', selector: 'label', attr: ['for', 'msg'] }], ['<textarea id="msg" rows="4"></textarea>']),
      ],
    },
  ],
  added: [
    {
      title: 'Search and sharing',
      lesson: [
        slide('Search engines read your title, your headings and the description meta tag. Each page should have its own clear title.', { kind: 'boxes', boxes: [['<title>', 'tab + search heading'], ['description', 'search snippet'], ['<h1>', 'main topic']] }),
        slide('Open Graph tags decide the picture and text shown when someone shares your link in a chat.', undefined, '<meta property="og:title" content="Bake Shop">\n<meta property="og:image" content="https://bake.shop/cake.jpg">'),
        slide('A canonical link tells search engines the one true address of a page that can be reached several ways.'),
      ],
      tasks: [
        quiz('Snippet', 'Which tag supplies the text under a result in search engines?', undefined, ['<title>', '<meta name="description">', '<h2>', '<p>'], 1, 'The description.'),
        quiz('Share image', 'Which tag picks the image when a link is shared?', undefined, ['<img share>', '<meta property="og:image">', '<link rel="image">', '<picture>'], 1, 'Open Graph image.'),
        quiz('Canonical', 'What does rel="canonical" do?', undefined, ['Makes a link bold', 'Names the one true address of the page', 'Blocks search engines', 'Loads CSS'], 1, 'It avoids duplicate pages.'),
        quiz('One h1', 'How many h1 headings should a page usually have?', undefined, ['0', '1', '2', 'One per paragraph'], 1, 'One main heading.'),
        quiz('Robots', 'Which meta tag asks search engines not to list a page?', undefined, ['<meta name="robots" content="noindex">', '<meta name="hide">', '<meta noindex>', '<title noindex>'], 0, 'robots noindex.'),
        tokens('Description', 'Build a description meta tag.', ['<meta', 'name="description"', 'content="Fresh cakes daily"', '>'], ['property="description"', '</meta>'], 'name and content.'),
        tokens('Share title', 'Build an Open Graph title.', ['<meta', 'property="og:title"', 'content="Bake Shop"', '>'], ['name="og"', 'title="Bake Shop"'], 'property="og:title".'),
        spot('Same title everywhere', 'Every page uses this title. Tap the problem.', '<title>Home</title>', 1, 'Each page needs its own descriptive title.'),
        lines('Head for sharing', 'Order the tags.', ['<title>Lemon Cake | Bake Shop</title>', '<meta name="description" content="A zesty lemon sponge.">', '<meta property="og:image" content="https://bake.shop/lemon.jpg">'], ['<h1>Lemon Cake</h1>'], 'All of these live in the head.'),
        lines('Canonical', 'Point to the one true page address.', ['<link', 'rel="canonical"', 'href="https://bake.shop/cakes">'], ['rel="main"'], 'rel="canonical".'),
      ],
    },
    {
      title: 'Tables in depth',
      lesson: [
        slide('colspan makes a cell stretch over several columns; rowspan over several rows.', { kind: 'page', html: '<table border="1"><tr><th colspan="2">Team</th></tr><tr><td>Ada</td><td>Sam</td></tr></table>' }),
        slide('scope on a header cell says whether it heads a column or a row, so screen readers can read each cell with its heading.', undefined, '<th scope="col">Score</th>\n<th scope="row">Ada</th>'),
        slide('tfoot holds totals at the bottom; caption names the table.'),
      ],
      tasks: [
        quiz('Span columns', 'Which attribute makes a cell cover 3 columns?', undefined, ['span="3"', 'colspan="3"', 'cols="3"', 'width="3"'], 1, 'colspan.'),
        quiz('Span rows', 'Which attribute makes a cell cover 2 rows?', undefined, ['rowspan="2"', 'rows="2"', 'height="2"', 'span-row="2"'], 0, 'rowspan.'),
        quiz('scope', 'scope="col" on a th means…', undefined, ['It is a column heading', 'It is a row heading', 'It is hidden', 'It is a link'], 0, 'col = heads a column.'),
        quiz('Totals', 'Where do totals usually go?', undefined, ['<thead>', '<tbody>', '<tfoot>', '<caption>'], 2, 'tfoot.'),
        tokens('Wide header', 'A header cell spanning 2 columns.', ['<th', 'colspan="2"', '>', 'Team', '</th>'], ['span="2"', '<td colspan'], 'colspan on th.'),
        spot('Wrong count', 'This row has too many cells for a 2-column table. Tap it.', '<tr><th colspan="2">Team</th></tr>\n<tr><td>A</td><td>B</td><td>C</td></tr>', 2, 'Three cells in a two-column table.'),
        lines('Row heading', 'A row with a row heading.', ['<tr>', '  <th scope="row">Ada</th>', '  <td>90</td>', '</tr>'], ['  <th scope="col">Ada</th>'], 'It heads the row.'),
        web('Spanning header', 'Make a table whose first row is one th spanning 2 columns ("Scores"), then a row with two tds.', 'html', '', B,
          '<table>\n  <tr><th colspan="2">Scores</th></tr>\n  <tr><td>Ada</td><td>90</td></tr>\n</table>', [{ label: 'colspan 2', selector: 'th', attr: ['colspan', '2'] }, { label: 'two cells', selector: 'td', count: 2 }], ['colspan="2"']),
        web('Column headings', 'Give both header cells scope="col".', 'html', '<table>\n  <tr><th>Name</th><th>XP</th></tr>\n</table>\n', B, '<table>\n  <tr><th scope="col">Name</th><th scope="col">XP</th></tr>\n</table>',
          [{ label: 'both scoped', selector: 'th[scope="col"]', count: 2 }], ['scope="col" on each th.']),
        web('Totals row', 'Add a <tfoot> with a row: Total, 210.', 'html', '<table>\n  <tbody>\n    <tr><td>Ada</td><td>120</td></tr>\n    <tr><td>Sam</td><td>90</td></tr>\n  </tbody>\n</table>\n', B,
          '<table>\n  <tbody>\n    <tr><td>Ada</td><td>120</td></tr>\n    <tr><td>Sam</td><td>90</td></tr>\n  </tbody>\n  <tfoot>\n    <tr><td>Total</td><td>210</td></tr>\n  </tfoot>\n</table>', [{ label: 'tfoot total', selector: 'tfoot td', text: '210' }], ['tfoot after tbody.']),
      ],
    },
    {
      title: 'Templates and embeds',
      lesson: [
        slide('iframe embeds another page, like a map or a video, inside yours. Give it a title so readers know what it is.', undefined, '<iframe src="https://example.com/map" title="Shop location map"></iframe>'),
        slide('template holds HTML that is not shown, ready for JavaScript to copy into the page.', undefined, '<template id="card">\n  <article class="card"><h3></h3></article>\n</template>'),
        slide('picture lets the browser choose the best image for the screen, with source elements and a fallback img.', undefined, '<picture>\n  <source srcset="cake.webp" type="image/webp">\n  <img src="cake.jpg" alt="Cake">\n</picture>'),
      ],
      tasks: [
        quiz('Embed', 'Which element embeds another web page?', undefined, ['<embed-page>', '<iframe>', '<frame>', '<include>'], 1, 'iframe.'),
        quiz('Hidden HTML', 'Is the content of <template> shown on the page?', undefined, ['Yes', 'No, until JavaScript uses it', 'Only on phones', 'Only in print'], 1, 'It is inert until cloned.'),
        quiz('Fallback', 'In <picture>, which element is required as the fallback?', undefined, ['<source>', '<img>', '<figure>', '<video>'], 1, 'img is the fallback and carries alt.'),
        quiz('iframe name', 'What should every iframe have for screen readers?', undefined, ['alt', 'title', 'name', 'label'], 1, 'title describes it.'),
        tokens('Map embed', 'Embed map.html with a title.', ['<iframe', 'src="map.html"', 'title="Map"', '>', '</iframe>'], ['href="map.html"', 'alt="Map"'], 'src and title.'),
        spot('No fallback', 'Tap where the fallback is missing.', '<picture>\n  <source srcset="a.webp" type="image/webp">\n</picture>', 3, 'Add an <img> before </picture>.'),
        lines('Picture', 'Offer a WebP with a JPEG fallback.', ['<picture>', '  <source srcset="sky.webp" type="image/webp">', '  <img src="sky.jpg" alt="Blue sky">', '</picture>'], ['  <img srcset="sky.webp">'], 'source first, img last.'),
        web('Titled iframe', 'Embed map.html in an iframe titled "Shop map".', 'html', '', B, '<iframe src="map.html" title="Shop map"></iframe>', [{ label: 'iframe title', selector: 'iframe', attr: ['title', 'Shop map'] }, { label: 'src', selector: 'iframe', attr: ['src', 'map.html'] }], ['src and title.']),
        web('Template', 'Add a <template id="row"> containing a <li>.', 'html', '', B, '<template id="row"><li>Item</li></template>', [{ label: 'template', selector: 'template#row' }], ['<template id="row">…</template>']),
        web('Picture', 'Make a <picture> with a webp <source> and an <img> fallback with alt.', 'html', '', B, '<picture>\n  <source srcset="cake.webp" type="image/webp">\n  <img src="cake.jpg" alt="A cake">\n</picture>',
          [{ label: 'source', selector: 'picture source', attr: ['type', 'image/webp'] }, { label: 'fallback img', selector: 'picture img', attr: ['alt', '*'] }], ['source then img.']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Blank Page Golem wiped everything. You will build a whole shop page from nothing.'),
      slide('Plan the landmarks first: header with h1, labelled nav, one main with an article, and a footer.', { kind: 'page', html: '<header><b>Shop</b><nav>Menu</nav></header><main><article><h2>Cake</h2></article></main><footer>©</footer>', css: 'header,footer{background:#ffe08a;padding:4px}' }),
      slide('Then fill in the details: images with alt, a form with labels, and a time with datetime.'),
    ],
    warmups: [
      quiz('Warm-up: order', 'Which order fits a page?', undefined, ['footer, main, header', 'header, main, footer', 'main, header, footer', 'nav, footer, main'], 1, 'Top to bottom.'),
      quiz('Warm-up: nav label', 'How do you label a nav "Main"?', undefined, ['<nav title="Main">', '<nav aria-label="Main">', '<nav name="Main">', '<nav id="Main">'], 1, 'aria-label.'),
      quiz('Warm-up: article', 'An article should usually start with…', undefined, ['a footer', 'a heading', 'an image', 'a form'], 1, 'Its own heading.'),
      spot('Warm-up: h1 in footer', 'Tap the misplaced heading.', '<header>\n  <p>Shop</p>\n</header>\n<footer>\n  <h1>Shop</h1>\n</footer>', 5, 'The h1 belongs in the header.'),
      tokens('Warm-up: header', 'Start the page header.', ['<header>', '<h1>Bake Shop</h1>', '</header>'], ['<head>', '<title>Bake Shop</title>'], 'header (not head).'),
      lines('Warm-up: main', 'Main with one article.', ['<main>', '  <article>', '    <h2>Lemon cake</h2>', '  </article>', '</main>'], ['  <aside>'], 'article inside main.'),
      web('Warm-up: header', 'Build a <header> with an <h1> "Bake Shop".', 'html', '', B, '<header><h1>Bake Shop</h1></header>', [{ label: 'h1 in header', selector: 'header h1', text: 'Bake Shop' }], ['header > h1']),
      web('Warm-up: nav', 'Add <nav aria-label="Main"> with two links.', 'html', '', B, '<nav aria-label="Main">\n  <a href="/">Home</a>\n  <a href="/cakes">Cakes</a>\n</nav>', [{ label: 'labelled nav', selector: 'nav[aria-label="Main"]' }, { label: 'two links', selector: 'nav a', count: 2 }], ['Two <a> inside.']),
      web('Warm-up: footer', 'Add a <footer> with a <time datetime="2026-11-27">.', 'html', '', B, '<footer><time datetime="2026-11-27">27 November</time></footer>', [{ label: 'time in footer', selector: 'footer time', attr: ['datetime', '2026-11-27'] }], ['footer > time']),
    ],
  },
};
