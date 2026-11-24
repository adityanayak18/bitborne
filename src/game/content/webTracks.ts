/**
 * HTML and CSS Intermediate, Advanced and Master. Web tasks are graded in the browser by
 * DOM checks inside a sandboxed frame; /dev/check/ runs every solution for real.
 */
import { defineRoadmap } from './types.ts';

const BASE_CSS = 'body { font-family: sans-serif; padding: 12px; }';

// ─────────────────────── HTML Intermediate ───────────────────────

export const htmlIntermediate = defineRoadmap(
  'html', 'intermediate', 'HTML: Structure and Forms',
  'Semantic page layout, forms people can actually use, and tables.',
  [
    {
      title: 'Semantic layout',
      tasks: [
        {
          title: 'Say what it is',
          teach: { text: 'Semantic tags describe what a part of the page is: <header>, <nav>, <main>, <section>, <article>, <footer>. Screen readers and search engines use them to understand the page.' },
          content: {
            type: 'quiz', prompt: 'Which tag should wrap a page’s main navigation links?',
            options: ['<div class="nav">', '<nav>', '<menu>', '<links>'], answer: 1,
            explain: '<nav> marks a block of navigation links. A div says nothing about what it contains.',
          },
        },
        {
          title: 'Page skeleton',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Put the page parts in order: a header with a title, the main content, then a footer.',
            tiles: ['<header>', '  <h1>My Blog</h1>', '</header>', '<main>', '  <article>First post</article>', '</main>', '<footer>Made by me</footer>', '<head>', '<body>'],
            solution: ['<header>', '  <h1>My Blog</h1>', '</header>', '<main>', '  <article>First post</article>', '</main>', '<footer>Made by me</footer>'],
            explain: 'Header at the top, main in the middle (only one per page), footer at the bottom.',
          },
        },
        {
          title: 'Build the bakery page',
          content: {
            type: 'web', edit: 'html', prompt: 'Build a page with: a <header> holding an <h1> "Bake Shop" and a <nav> with one link; a <main> with a <section> that has an <h2>; and a <footer>.',
            html: '<!-- Build the page here -->\n', css: BASE_CSS,
            solution: '<header>\n  <h1>Bake Shop</h1>\n  <nav><a href="#menu">Menu</a></nav>\n</header>\n<main>\n  <section>\n    <h2>Today</h2>\n    <p>Fresh bread.</p>\n  </section>\n</main>\n<footer>\n  <p>Open daily</p>\n</footer>',
            tests: [
              { label: 'header has an h1 "Bake Shop"', selector: 'header h1', text: 'Bake Shop' },
              { label: 'nav holds a link', selector: 'nav a' },
              { label: 'main has a section with an h2', selector: 'main section h2' },
              { label: 'has a footer', selector: 'footer' },
            ],
            hints: ['Nest the <h1> and <nav> inside <header>...</header>.', 'Inside <main>, put <section><h2>...</h2></section>.'],
          },
        },
      ],
    },
    {
      title: 'Forms',
      tasks: [
        {
          title: 'Input types',
          teach: { text: 'Each <input> has a type that changes the keyboard and checks on phones: email, number, date, password… A <label for="x"> is linked to the input with id="x".', code: '<label for="mail">Email</label>\n<input id="mail" type="email">' },
          content: {
            type: 'quiz', prompt: 'Which input type gives a date picker?',
            options: ['text', 'date', 'calendar', 'datetime-picker'], answer: 1,
            explain: 'type="date" shows the device’s date picker. "calendar" is not a real type.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'Pressing "Sign up" wipes the form instead of sending it. Tap the broken line.',
            code: '<form>\n  <label for="email">Email</label>\n  <input id="email" type="email" required>\n  <button type="reset">Sign up</button>\n</form>',
            bugLine: 4, explain: 'type="reset" clears the form. A sending button needs type="submit".',
          },
        },
        {
          title: 'Sign-up form',
          content: {
            type: 'web', edit: 'html', prompt: 'Build a form with a label "Email" linked to an email input whose id is "email", and a submit button.',
            html: '<h2>Join the guild</h2>\n', css: BASE_CSS,
            solution: '<h2>Join the guild</h2>\n<form>\n  <label for="email">Email</label>\n  <input id="email" type="email" required>\n  <button type="submit">Join</button>\n</form>',
            tests: [
              { label: 'has a form', selector: 'form' },
              { label: 'input#email is an email box', selector: 'input#email', attr: ['type', 'email'] },
              { label: 'a label is linked to it', selector: 'label[for="email"]' },
              { label: 'has a submit button', selector: 'button[type="submit"]' },
            ],
            hints: ['<label for="email">Email</label> then <input id="email" type="email">', 'End with <button type="submit">Join</button>, all inside <form>.'],
          },
        },
      ],
    },
    {
      title: 'Tables',
      tasks: [
        {
          title: 'Table parts',
          teach: { text: 'A <table> is made of rows (<tr>). Header cells are <th>, ordinary cells are <td>.', code: '<table>\n  <tr><th>Name</th><th>XP</th></tr>\n  <tr><td>Ada</td><td>120</td></tr>\n</table>' },
          content: {
            type: 'quiz', prompt: 'Which tag is a header cell?',
            options: ['<td>', '<th>', '<thead>', '<tr>'], answer: 1,
            explain: '<th> is a header cell, <td> a data cell, <tr> a row. <thead> groups header rows.',
          },
        },
        {
          title: 'Build a row',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Build a table with a header row (Name, XP) and one row for Ada with 120.',
            tiles: ['<table>', '  <tr><th>Name</th><th>XP</th></tr>', '  <tr><td>Ada</td><td>120</td></tr>', '</table>', '<tr><td>Ada</td></tr>', '<tbody>'],
            solution: ['<table>', '  <tr><th>Name</th><th>XP</th></tr>', '  <tr><td>Ada</td><td>120</td></tr>', '</table>'],
            explain: 'The header row comes first. Each row is a <tr> holding cells.',
          },
        },
        {
          title: 'Leaderboard',
          content: {
            type: 'web', edit: 'html', prompt: 'Under the heading, build a leaderboard table: a header row with Name and XP, then two player rows. One player must be Ada.',
            html: '<h2>Leaderboard</h2>\n', css: `${BASE_CSS}\ntd, th { border: 1px solid #999; padding: 4px 8px; }`,
            solution: '<h2>Leaderboard</h2>\n<table>\n  <tr><th>Name</th><th>XP</th></tr>\n  <tr><td>Ada</td><td>120</td></tr>\n  <tr><td>Lin</td><td>95</td></tr>\n</table>',
            tests: [
              { label: 'has a table', selector: 'table' },
              { label: 'two header cells', selector: 'th', count: 2 },
              { label: 'three rows in total', selector: 'tr', count: 3 },
              { label: 'Ada is on the board', selector: 'td', text: 'Ada' },
            ],
            hints: ['Start with <table> and a header row of two <th> cells.', 'Add two more <tr> rows with <td> cells.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Page Shredder',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'html',
            prompt: 'The Shredder tore this page apart. Give the image an alt description, make the link go to https://example.com/dragons, add a second list item, and add a <footer>.',
            html: '<header>\n  <h1>Dragon Facts</h1>\n</header>\n<main>\n  <img src="dragon.png">\n  <a>Read more</a>\n  <ul>\n    <li>Breathes fire</li>\n  </ul>\n</main>\n',
            css: BASE_CSS,
            solution: '<header>\n  <h1>Dragon Facts</h1>\n</header>\n<main>\n  <img src="dragon.png" alt="A green dragon">\n  <a href="https://example.com/dragons">Read more</a>\n  <ul>\n    <li>Breathes fire</li>\n    <li>Hoards gold</li>\n  </ul>\n</main>\n<footer>Dragon Club</footer>',
            tests: [
              { label: 'image has alt text', selector: 'img', attr: ['alt', '*'] },
              { label: 'link goes to the dragons page', selector: 'a', attr: ['href', 'https://example.com/dragons'] },
              { label: 'two list items', selector: 'li', count: 2 },
              { label: 'has a footer', selector: 'footer' },
            ],
            hints: ['<img src="dragon.png" alt="...">', '<a href="https://example.com/dragons">', 'Add another <li> and a <footer> after </main>.'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── HTML Advanced ───────────────────────

export const htmlAdvanced = defineRoadmap(
  'html', 'advanced', 'HTML: Accessibility and the Head',
  'Pages everyone can use: real buttons, labels, heading order, and what goes in <head>.',
  [
    {
      title: 'Accessibility',
      tasks: [
        {
          title: 'Icon buttons',
          teach: { text: 'Screen readers read out what an element is and its name. A real <button> can be reached with the keyboard; aria-label gives a name to a button that only shows an icon.', code: '<button aria-label="Close">✕</button>' },
          content: {
            type: 'quiz', prompt: 'Which is the best "close" control that only shows ✕?',
            options: ['<div onclick="close()">✕</div>', '<button aria-label="Close">✕</button>', '<span>✕</span>', '<img alt="">'], answer: 1,
            explain: 'A <button> works with the keyboard and screen readers. aria-label tells them it means "Close" instead of reading "✕".',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'Screen-reader users jump around by headings, and this page confuses them. Tap the broken line.',
            code: '<h1>Recipes</h1>\n<h4>Breakfast</h4>\n<p>Pancakes and fruit.</p>',
            bugLine: 2, explain: 'Headings should not skip levels. After <h1> comes <h2>.',
          },
        },
        {
          title: 'Fix the controls',
          content: {
            type: 'web', edit: 'html', prompt: 'Turn the fake ✕ div into a real <button> with aria-label="Close", and give the image an alt description.',
            html: '<div class="close">✕</div>\n<img src="map.png">\n', css: BASE_CSS,
            solution: '<button class="close" aria-label="Close">✕</button>\n<img src="map.png" alt="Map of the island">',
            tests: [
              { label: 'a button labelled Close', selector: 'button', attr: ['aria-label', 'Close'] },
              { label: 'no fake div button left', selector: 'div.close', count: 0 },
              { label: 'image has alt text', selector: 'img', attr: ['alt', '*'] },
            ],
            hints: ['Swap <div class="close"> for <button class="close" aria-label="Close">.', 'Add alt="..." to the image.'],
          },
        },
      ],
    },
    {
      title: 'The head',
      tasks: [
        {
          title: 'The viewport tag',
          teach: { text: '<head> holds information about the page rather than content: the title, character set, description and the viewport tag for phones.', code: '<meta name="viewport" content="width=device-width, initial-scale=1">' },
          content: {
            type: 'quiz', prompt: 'What does the viewport meta tag do?',
            options: ['Sets the page title', 'Makes the page scale properly on phones', 'Adds keywords for search engines', 'Loads a stylesheet'], answer: 1,
            explain: 'Without it, phones pretend to be a wide desktop screen and shrink the page.',
          },
        },
        {
          title: 'Build the head',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Build a <head> with a character set, a title and a description.',
            tiles: ['<head>', '  <meta charset="utf-8">', '  <title>Bitborne</title>', '  <meta name="description" content="Learn to code">', '</head>', '<body>', '  <h1>Bitborne</h1>'],
            solution: ['<head>', '  <meta charset="utf-8">', '  <title>Bitborne</title>', '  <meta name="description" content="Learn to code">', '</head>'],
            explain: 'charset goes first so the browser reads everything after it correctly. The description is what search results show under the title.',
          },
        },
        {
          title: 'Where the title shows',
          content: {
            type: 'quiz', prompt: 'Where does a page’s <title> appear?',
            options: ['In the browser tab and in search results', 'As the biggest heading on the page', 'In the footer', 'Nowhere, it is hidden'], answer: 0,
            explain: 'The <title> is not drawn on the page. It names the tab, bookmarks and search results.',
          },
        },
      ],
    },
    {
      title: 'Built-in widgets',
      tasks: [
        {
          title: 'Open and close, no code',
          teach: { text: '<details> makes a box that opens and closes by itself. <summary> is the part you click. Add open to start it open.', code: '<details>\n  <summary>Is it free?</summary>\n  <p>Yes!</p>\n</details>' },
          content: {
            type: 'quiz', prompt: 'Which element opens and closes without any JavaScript?',
            options: ['<details>', '<div hidden>', '<section>', '<aside>'], answer: 0,
            explain: '<details> with a <summary> is a built-in disclosure widget.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This list is invalid HTML. Tap the broken line.',
            code: '<ul>\n  <li>Sword</li>\n  <p>Shield</p>\n</ul>',
            bugLine: 3, explain: 'Only <li> elements may sit directly inside <ul> or <ol>.',
          },
        },
        {
          title: 'FAQ',
          content: {
            type: 'web', edit: 'html', prompt: 'Make two FAQ items with <details> and <summary>. The first one should start open.',
            html: '<h2>FAQ</h2>\n', css: BASE_CSS,
            solution: '<h2>FAQ</h2>\n<details open>\n  <summary>Is Bitborne free?</summary>\n  <p>Yes.</p>\n</details>\n<details>\n  <summary>Do I need an account?</summary>\n  <p>No, it is optional.</p>\n</details>',
            tests: [
              { label: 'two details boxes', selector: 'details', count: 2 },
              { label: 'each has a summary', selector: 'summary', count: 2 },
              { label: 'exactly one starts open', selector: 'details[open]', count: 1 },
            ],
            hints: ['<details open><summary>Question</summary><p>Answer</p></details>', 'The second one is the same without open.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Silent Specter',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'html',
            prompt: 'The Specter made this sign-up box unusable. Replace it with a <form> holding a label linked to an email input (id "email"), and a submit button. Give the logo alt text, and remove the clickable div.',
            html: '<img src="logo.png">\n<input type="text" placeholder="Email">\n<div onclick="send()">Send</div>\n', css: BASE_CSS,
            solution: '<img src="logo.png" alt="Bitborne logo">\n<form>\n  <label for="email">Email</label>\n  <input id="email" type="email">\n  <button type="submit">Send</button>\n</form>',
            tests: [
              { label: 'has a form', selector: 'form' },
              { label: 'label linked to email', selector: 'label[for="email"]' },
              { label: 'email input', selector: 'input#email', attr: ['type', 'email'] },
              { label: 'submit button', selector: 'button[type="submit"]' },
              { label: 'logo has alt text', selector: 'img', attr: ['alt', '*'] },
              { label: 'no clickable div', selector: 'div[onclick]', count: 0 },
            ],
            hints: ['Wrap the fields in <form>...</form>.', '<label for="email">Email</label><input id="email" type="email">', 'Use <button type="submit"> instead of the div.'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── HTML Master ───────────────────────

export const htmlMaster = defineRoadmap(
  'html', 'master', 'HTML Mastery: Semantics in Depth',
  'Landmarks, machine-readable text, advanced forms, and a whole page from scratch.',
  [
    {
      title: 'Meaningful text',
      tasks: [
        {
          title: 'Dates machines can read',
          teach: { text: '<time datetime="..."> gives a date a machine-readable form. <abbr title="..."> explains an abbreviation. <figure> and <figcaption> pair an image with its caption.' },
          content: {
            type: 'quiz', prompt: 'Which marks up a date that machines can read?',
            options: ['<date>', '<time datetime="2026-11-24">24 Nov</time>', '<span class="date">', '<when>'], answer: 1,
            explain: 'The datetime attribute holds the exact value, while the text can be written however you like.',
          },
        },
        {
          title: 'Explain an abbreviation',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Mark up HTML as an abbreviation whose full form is HyperText Markup Language.',
            tiles: ['<abbr', 'title="HyperText Markup Language"', '>', 'HTML', '</abbr>', 'alt="HTML"', '</title>'],
            solution: ['<abbr', 'title="HyperText Markup Language"', '>', 'HTML', '</abbr>'],
            explain: 'The title attribute carries the full form and shows as a tooltip.',
          },
        },
        {
          title: 'Article card',
          content: {
            type: 'web', edit: 'html', prompt: 'Build an <article> with an <h2>, a <time> with a datetime attribute, and a <figure> holding an image with alt text and a <figcaption>.',
            html: '<!-- Build the article -->\n', css: BASE_CSS,
            solution: '<article>\n  <h2>Patch notes</h2>\n  <time datetime="2026-11-24">24 November</time>\n  <figure>\n    <img src="map.png" alt="The new map">\n    <figcaption>The island got bigger.</figcaption>\n  </figure>\n</article>',
            tests: [
              { label: 'article with an h2', selector: 'article h2' },
              { label: 'time has a datetime', selector: 'time', attr: ['datetime', '*'] },
              { label: 'figure image has alt text', selector: 'figure img', attr: ['alt', '*'] },
              { label: 'has a figcaption', selector: 'figure figcaption' },
            ],
            hints: ['<time datetime="2026-11-24">24 November</time>', '<figure><img src="..." alt="..."><figcaption>...</figcaption></figure>'],
          },
        },
      ],
    },
    {
      title: 'Landmarks',
      tasks: [
        {
          title: 'The sidebar',
          teach: { text: 'Landmarks let assistive tech jump between page regions: <header>, <nav>, <main>, <aside>, <footer>. If there are two navs, give each an aria-label.' },
          content: {
            type: 'quiz', prompt: 'Which element marks a sidebar of related content?',
            options: ['<aside>', '<side>', '<bar>', '<section>'], answer: 0,
            explain: '<aside> holds content related to the main content, like a sidebar.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This page breaks a landmark rule. Tap the broken line.',
            code: '<main>\n  <h1>Shop</h1>\n</main>\n<main>\n  <h2>Cart</h2>\n</main>',
            bugLine: 4, explain: 'A page should have only one visible <main>. The cart belongs inside it, perhaps as a <section> or <aside>.',
          },
        },
        {
          title: 'Landmark page',
          content: {
            type: 'web', edit: 'html', prompt: 'Build a page with a <header>, a <nav aria-label="Main">, one <main>, an <aside> and a <footer>.',
            html: '<!-- Build the landmarks -->\n', css: BASE_CSS,
            solution: '<header><h1>Guild Hall</h1></header>\n<nav aria-label="Main"><a href="#quests">Quests</a></nav>\n<main><p>Welcome, adventurer.</p></main>\n<aside><p>Tip: visit daily.</p></aside>\n<footer><p>Guild Hall</p></footer>',
            tests: [
              { label: 'has a header', selector: 'header' },
              { label: 'nav labelled Main', selector: 'nav', attr: ['aria-label', 'Main'] },
              { label: 'exactly one main', selector: 'main', count: 1 },
              { label: 'has an aside', selector: 'aside' },
              { label: 'has a footer', selector: 'footer' },
            ],
            hints: ['<nav aria-label="Main">...</nav>', 'Keep a single <main>, and put <aside> next to it.'],
          },
        },
      ],
    },
    {
      title: 'Advanced forms',
      tasks: [
        {
          title: 'Validation for free',
          teach: { text: 'Inputs can check themselves: required, min / max, maxlength and pattern (a regular expression).', code: '<input name="code" pattern="[A-Z]{3}" required>' },
          content: {
            type: 'quiz', prompt: 'Which attribute checks the input against a regular expression?',
            options: ['pattern', 'regex', 'match', 'validate'], answer: 0,
            explain: 'pattern="[A-Z]{3}" only accepts three capital letters.',
          },
        },
        {
          title: 'A dropdown',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Build a labelled dropdown to choose a language.',
            tiles: ['<label for="lang">Language</label>', '<select id="lang">', '  <option value="py">Python</option>', '  <option value="js">JavaScript</option>', '</select>', '<input type="select">', '  <item>Python</item>'],
            solution: ['<label for="lang">Language</label>', '<select id="lang">', '  <option value="py">Python</option>', '  <option value="js">JavaScript</option>', '</select>'],
            explain: '<select> holds <option>s. value is what gets sent; the text is what people see.',
          },
        },
        {
          title: 'Pick a level',
          content: {
            type: 'web', edit: 'html', prompt: 'Build a <fieldset> with a <legend> "Level" and three radio buttons that share name="level".',
            html: '<form>\n  <!-- your fieldset -->\n</form>\n', css: BASE_CSS,
            solution: '<form>\n  <fieldset>\n    <legend>Level</legend>\n    <label><input type="radio" name="level" value="1"> Easy</label>\n    <label><input type="radio" name="level" value="2"> Medium</label>\n    <label><input type="radio" name="level" value="3"> Hard</label>\n  </fieldset>\n</form>',
            tests: [
              { label: 'has a fieldset', selector: 'fieldset' },
              { label: 'legend says Level', selector: 'legend', text: 'Level' },
              { label: 'three radios in the level group', selector: 'input[type="radio"][name="level"]', count: 3 },
            ],
            hints: ['<fieldset><legend>Level</legend> ... </fieldset>', 'Three <input type="radio" name="level"> — the shared name makes them one group.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Blank Page Golem',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'html',
            prompt: 'Build the whole shop page from nothing: a <header> with an <h1>, a <nav aria-label="Main">, a <main> holding an <article> with an image that has alt text and a <form> with a submit button, and a <footer> with a <time datetime>.',
            html: '<!-- The golem left you a blank page -->\n', css: BASE_CSS,
            solution: '<header><h1>Potion Shop</h1></header>\n<nav aria-label="Main"><a href="#potions">Potions</a></nav>\n<main>\n  <article>\n    <h2>Health potion</h2>\n    <img src="potion.png" alt="A red potion">\n    <form><button type="submit">Buy</button></form>\n  </article>\n</main>\n<footer><time datetime="2026-11-24">Updated 24 Nov</time></footer>',
            tests: [
              { label: 'header with an h1', selector: 'header h1' },
              { label: 'nav labelled Main', selector: 'nav', attr: ['aria-label', 'Main'] },
              { label: 'article inside main', selector: 'main article' },
              { label: 'article image has alt text', selector: 'article img', attr: ['alt', '*'] },
              { label: 'a submit button in a form', selector: 'form button[type="submit"]' },
              { label: 'footer time with datetime', selector: 'footer time', attr: ['datetime', '*'] },
            ],
            hints: ['Start with the landmarks: header, nav, main, footer.', 'The article goes inside main, with an img and a form.', 'Finish with <footer><time datetime="...">...</time></footer>.'],
          },
        },
      ],
    },
  ],
  900,
);

// ─────────────────────── CSS Intermediate ───────────────────────

export const cssIntermediate = defineRoadmap(
  'css', 'intermediate', 'CSS: Box Model, Flexbox and Grid',
  'Size things predictably and lay them out in rows, columns and grids.',
  [
    {
      title: 'The box model',
      tasks: [
        {
          title: 'border-box',
          teach: { text: 'Every element is a box: content, padding, border, margin. With box-sizing: border-box, the width you set includes padding and border.' },
          content: {
            type: 'quiz', prompt: 'What does box-sizing: border-box change?',
            options: ['Padding and border count inside the width', 'Margins are removed', 'The box becomes a flex container', 'Borders disappear'], answer: 0,
            explain: 'A 200px-wide box stays 200px wide even with padding, which makes layouts much easier.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The box keeps growing wider than 200px. Tap the broken line.',
            code: '.card {\n  width: 200px;\n  padding: 20px;\n  boxsizing: border-box;\n}',
            bugLine: 4, explain: 'The property is spelled box-sizing, with a hyphen. Unknown properties are silently ignored.',
          },
        },
        {
          title: 'A 200px box',
          content: {
            type: 'web', edit: 'css', prompt: 'Give .box a width of 200px, 16px padding and box-sizing: border-box.',
            html: '<div class="box">Hello</div>', css: '.box {\n  background: #222;\n  color: white;\n}\n',
            solution: '.box {\n  background: #222;\n  color: white;\n  width: 200px;\n  padding: 16px;\n  box-sizing: border-box;\n}',
            tests: [
              { label: 'box-sizing is border-box', selector: '.box', style: ['box-sizing', 'border-box'] },
              { label: '16px padding', selector: '.box', style: ['padding-top', '16px'] },
              { label: 'still 200px wide', selector: '.box', style: ['width', '200px'] },
            ],
            hints: ['Add width: 200px; and padding: 16px;', 'box-sizing: border-box; keeps the total at 200px.'],
          },
        },
      ],
    },
    {
      title: 'Flexbox',
      tasks: [
        {
          title: 'Centre it',
          teach: { text: 'display: flex lays children out in a row. justify-content moves them along the row; align-items moves them across it.', code: '.row {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 12px;\n}' },
          content: {
            type: 'quiz', prompt: 'In a flex row, which property centres items vertically?',
            options: ['align-items: center', 'justify-content: center', 'text-align: center', 'vertical-align: middle'], answer: 0,
            explain: 'In a row, justify-content works left to right and align-items works top to bottom.',
          },
        },
        {
          title: 'Stack it',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Make the element a flex container that stacks its children in a column.',
            tiles: ['display:', 'flex', ';', 'flex-direction:', 'column', ';', 'row-reverse', 'grid'],
            solution: ['display:', 'flex', ';', 'flex-direction:', 'column', ';'],
            explain: 'flex-direction: column turns the main axis from left-to-right into top-to-bottom.',
          },
        },
        {
          title: 'A centred row',
          content: {
            type: 'web', edit: 'css', prompt: 'Lay .row out as a flex row, centred both ways, with a 12px gap.',
            html: '<div class="row"><span>A</span><span>B</span><span>C</span></div>', css: '.row {\n  height: 120px;\n  background: #f3e3c1;\n}\n',
            solution: '.row {\n  height: 120px;\n  background: #f3e3c1;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 12px;\n}',
            tests: [
              { label: 'display: flex', selector: '.row', style: ['display', 'flex'] },
              { label: 'centred along the row', selector: '.row', style: ['justify-content', 'center'] },
              { label: 'centred across the row', selector: '.row', style: ['align-items', 'center'] },
              { label: '12px gap', selector: '.row', style: ['column-gap', '12px'] },
            ],
            hints: ['display: flex; first.', 'justify-content: center; align-items: center; gap: 12px;'],
          },
        },
      ],
    },
    {
      title: 'Grid',
      tasks: [
        {
          title: 'Columns',
          teach: { text: 'display: grid with grid-template-columns makes columns. fr means "a share of the free space".', code: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 8px;\n}' },
          content: {
            type: 'quiz', prompt: 'What does grid-template-columns: repeat(3, 1fr) make?',
            options: ['Three equal columns', 'Three rows', 'One column three times wider', 'Columns 1px wide'], answer: 0,
            explain: 'Three columns, each taking one equal share of the width.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The gallery stays in one column. Tap the broken line.',
            code: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3 1fr);\n  gap: 8px;\n}',
            bugLine: 3, explain: 'repeat() needs a comma: repeat(3, 1fr). Without it the whole declaration is invalid and ignored.',
          },
        },
        {
          title: 'Two-column grid',
          content: {
            type: 'web', edit: 'css', prompt: 'Make .grid a grid with two equal columns (repeat(2, 1fr)) and a 10px gap.',
            html: '<div class="grid"><div>1</div><div>2</div><div>3</div><div>4</div></div>', css: '.grid div {\n  background: #ffd23f;\n  padding: 8px;\n}\n',
            solution: '.grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 10px;\n}\n.grid div {\n  background: #ffd23f;\n  padding: 8px;\n}',
            tests: [
              { label: 'display: grid', selector: '.grid', style: ['display', 'grid'] },
              { label: '10px between columns', selector: '.grid', style: ['column-gap', '10px'] },
              { label: '10px between rows', selector: '.grid', style: ['row-gap', '10px'] },
            ],
            hints: ['Add a new .grid { } rule.', 'display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Layout Lich',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'css',
            prompt: 'The Lich scrambled the layout. Make nav a flex row with its items pushed to opposite ends, make .cards a grid with 3 columns and a 16px gap, and give each .card 12px padding and 8px rounded corners.',
            html: '<nav><b>Guild</b><a href="#">Join</a></nav>\n<div class="cards"><div class="card">A</div><div class="card">B</div><div class="card">C</div></div>',
            css: '.card {\n  background: #f3e3c1;\n}\n',
            solution: 'nav {\n  display: flex;\n  justify-content: space-between;\n}\n.cards {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}\n.card {\n  background: #f3e3c1;\n  padding: 12px;\n  border-radius: 8px;\n}',
            tests: [
              { label: 'nav is flex', selector: 'nav', style: ['display', 'flex'] },
              { label: 'nav items at opposite ends', selector: 'nav', style: ['justify-content', 'space-between'] },
              { label: 'cards are a grid', selector: '.cards', style: ['display', 'grid'] },
              { label: '16px gap', selector: '.cards', style: ['column-gap', '16px'] },
              { label: 'card padding', selector: '.card', style: ['padding-top', '12px'] },
              { label: 'rounded cards', selector: '.card', style: ['border-top-left-radius', '8px'] },
            ],
            hints: ['nav { display: flex; justify-content: space-between; }', '.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }', '.card { padding: 12px; border-radius: 8px; }'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── CSS Advanced ───────────────────────

export const cssAdvanced = defineRoadmap(
  'css', 'advanced', 'CSS: Responsive and Animated',
  'Units, media queries, transitions, transforms, custom properties and keyframes.',
  [
    {
      title: 'Responsive',
      tasks: [
        {
          title: 'rem',
          teach: { text: 'rem is relative to the root font size, so a whole design scales when the user picks bigger text. % and vw size things relative to their container or the screen.' },
          content: {
            type: 'quiz', prompt: 'What is 1rem relative to?',
            options: ['The root (html) font size', 'The parent’s width', 'The screen height', 'The element’s own size'], answer: 0,
            explain: 'With the default 16px root size, 1.5rem is 24px everywhere on the page.',
          },
        },
        {
          title: 'A media query',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Hide .menu on screens 600px wide or narrower.',
            tiles: ['@media (max-width: 600px) {', '  .menu {', '    display: none;', '  }', '}', '@media (min-width: 600px) {', '    display: block;'],
            solution: ['@media (max-width: 600px) {', '  .menu {', '    display: none;', '  }', '}'],
            explain: 'max-width: 600px means "up to 600px wide", so the rule only applies on small screens.',
          },
        },
        {
          title: 'Images that fit',
          content: {
            type: 'web', edit: 'css', prompt: 'Stop .hero from ever overflowing: display: block, max-width: 100% and height: auto.',
            html: '<img class="hero" src="hero.png" alt="Hero">', css: '.hero {\n  border: 2px solid #333;\n}\n',
            solution: '.hero {\n  border: 2px solid #333;\n  display: block;\n  max-width: 100%;\n  height: auto;\n}',
            tests: [
              { label: 'display: block', selector: '.hero', style: ['display', 'block'] },
              { label: 'max-width: 100%', selector: '.hero', style: ['max-width', '100%'] },
            ],
            hints: ['Add display: block; and max-width: 100%;', 'height: auto; keeps the proportions.'],
          },
        },
      ],
    },
    {
      title: 'Motion',
      tasks: [
        {
          title: 'Transitions',
          teach: { text: 'A transition animates a property whenever it changes, for example on :hover. transform moves, scales or rotates without disturbing the layout.', code: '.btn { transition: transform 0.2s ease; }\n.btn:hover { transform: scale(1.1); }' },
          content: {
            type: 'quiz', prompt: 'What does transition: transform 0.3s ease do?',
            options: ['Animates changes to transform over 0.3 seconds', 'Rotates the element 0.3 turns', 'Delays the page by 0.3 seconds', 'Hides the element'], answer: 0,
            explain: 'Whenever transform changes, the browser animates from the old value to the new one.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The button jumps on hover instead of growing smoothly. Tap the broken line.',
            code: '.btn:hover {\n  transform: scale(1.1);\n}\n.btn {\n  transition: transfrom 0.2s;\n}',
            bugLine: 5, explain: 'transfrom is a typo for transform, so nothing is transitioned.',
          },
        },
        {
          title: 'A bouncy button',
          content: {
            type: 'web', edit: 'css', prompt: 'Give .btn a transition on transform lasting 0.2s, a hover state that scales it to 1.1, and a border-radius of 999px.',
            html: '<button class="btn">Play</button>', css: '.btn {\n  padding: 10px 20px;\n}\n',
            solution: '.btn {\n  padding: 10px 20px;\n  border-radius: 999px;\n  transition: transform 0.2s;\n}\n.btn:hover {\n  transform: scale(1.1);\n}',
            tests: [
              { label: 'transitions transform', selector: '.btn', style: ['transition-property', 'transform'] },
              { label: 'lasts 0.2s', selector: '.btn', style: ['transition-duration', '0.2s'] },
              { label: 'pill shaped', selector: '.btn', style: ['border-top-left-radius', '999px'] },
            ],
            hints: ['transition: transform 0.2s;', '.btn:hover { transform: scale(1.1); }', 'border-radius: 999px;'],
          },
        },
      ],
    },
    {
      title: 'Variables and keyframes',
      tasks: [
        {
          title: 'Custom properties',
          teach: { text: 'Custom properties are CSS variables. Define them with two dashes, usually on :root, and read them with var().', code: ':root { --accent: #ff4fa3; }\n.badge { background: var(--accent); }' },
          content: {
            type: 'quiz', prompt: 'What does var(--accent) do?',
            options: ['Reads a custom property called --accent', 'Makes a variable called var', 'Imports a colour from a file', 'Nothing, it is invalid'], answer: 0,
            explain: 'Change --accent once and everything that uses var(--accent) changes with it.',
          },
        },
        {
          title: 'Keyframes',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Make .dot pulse: define a keyframes animation and apply it.',
            tiles: ['@keyframes pulse {', '  from { opacity: 1; }', '  to { opacity: 0.4; }', '}', '.dot { animation: pulse 1s infinite alternate; }', '@keyframe pulse {', '  50% opacity: 1;'],
            solution: ['@keyframes pulse {', '  from { opacity: 1; }', '  to { opacity: 0.4; }', '}', '.dot { animation: pulse 1s infinite alternate; }'],
            explain: 'The at-rule is @keyframes (plural). alternate plays it forwards then backwards.',
          },
        },
        {
          title: 'A themed badge',
          content: {
            type: 'web', edit: 'css', prompt: 'On :root, create --brand set to rgb(255, 79, 163). Use it as the background-color of .badge.',
            html: '<span class="badge">New</span>', css: ':root {\n\n}\n.badge {\n  padding: 4px 10px;\n}\n',
            solution: ':root {\n  --brand: rgb(255, 79, 163);\n}\n.badge {\n  padding: 4px 10px;\n  background-color: var(--brand);\n}',
            tests: [
              { label: 'badge uses the brand colour', selector: '.badge', style: ['background-color', 'rgb(255, 79, 163)'] },
            ],
            hints: ['--brand: rgb(255, 79, 163); goes inside :root.', 'background-color: var(--brand);'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Stiff Statue',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'css',
            prompt: 'Bring the card to life. Define --gold as rgb(245, 179, 47) on :root and use it for the .card border colour (3px solid). Make .card a flex column, give it 12px rounded corners, and a 0.3s transition on transform.',
            html: '<div class="card"><h3>Treasure</h3><p>Shiny.</p></div>', css: ':root {\n}\n.card {\n  padding: 12px;\n}\n',
            solution: ':root {\n  --gold: rgb(245, 179, 47);\n}\n.card {\n  padding: 12px;\n  border: 3px solid var(--gold);\n  display: flex;\n  flex-direction: column;\n  border-radius: 12px;\n  transition: transform 0.3s;\n}',
            tests: [
              { label: 'gold border', selector: '.card', style: ['border-top-color', 'rgb(245, 179, 47)'] },
              { label: 'solid border', selector: '.card', style: ['border-top-style', 'solid'] },
              { label: 'flex column', selector: '.card', style: ['flex-direction', 'column'] },
              { label: 'display: flex', selector: '.card', style: ['display', 'flex'] },
              { label: 'rounded', selector: '.card', style: ['border-top-left-radius', '12px'] },
              { label: 'transition lasts 0.3s', selector: '.card', style: ['transition-duration', '0.3s'] },
            ],
            hints: [':root { --gold: rgb(245, 179, 47); }', 'border: 3px solid var(--gold);', 'display: flex; flex-direction: column; border-radius: 12px; transition: transform 0.3s;'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── CSS Master ───────────────────────

export const cssMaster = defineRoadmap(
  'css', 'master', 'CSS Mastery: Selectors and Effects',
  'Specificity, advanced selectors, fluid sizing and visual effects.',
  [
    {
      title: 'Specificity',
      tasks: [
        {
          title: 'Who wins?',
          teach: { text: 'When rules clash, the more specific selector wins: id beats class, class beats tag. If they tie, the later rule wins. !important overrides almost everything, so use it rarely.' },
          content: {
            type: 'quiz', prompt: 'An <h1 id="title" class="title"> matches all three rules. What colour is it?',
            options: ['h1 { color: red }', '.title { color: green }', '#title { color: gold }', 'A mix of all three'], answer: 2,
            explain: 'An id selector is more specific than a class or a tag, regardless of order.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The primary button’s text should be black, but it stays white. Tap the line causing it.',
            code: '.btn {\n  color: white !important;\n}\n.btn.primary {\n  color: black;\n}',
            bugLine: 2, explain: '!important beats the more specific .btn.primary rule. Remove it and specificity works normally.',
          },
        },
        {
          title: 'Win the fight',
          content: {
            type: 'web', edit: 'css', prompt: 'Make the note red without deleting the #n rule: make the second selector more specific than #n (for example p#n.note).',
            html: '<p class="note" id="n">Hello</p>', css: '#n { color: rgb(0, 0, 0); }\n.note { color: rgb(255, 0, 0); }\n',
            solution: '#n { color: rgb(0, 0, 0); }\np#n.note { color: rgb(255, 0, 0); }',
            tests: [
              { label: 'the note is red', selector: '.note', style: ['color', 'rgb(255, 0, 0)'] },
            ],
            hints: ['.note alone loses to #n.', 'p#n.note has an id AND a class AND a tag, so it wins.'],
          },
        },
      ],
    },
    {
      title: 'Advanced selectors',
      tasks: [
        {
          title: '::before',
          teach: { text: '::before and ::after add decoration without extra HTML. :nth-child() picks items by position, for example every other row.', code: 'li:nth-child(even) { background: #eee; }\n.tag::before { content: "#"; }' },
          content: {
            type: 'quiz', prompt: 'What must ::before have to show up at all?',
            options: ['content', 'display', 'position', 'z-index'], answer: 0,
            explain: 'Without a content property (even content: ""), the pseudo-element is not created.',
          },
        },
        {
          title: 'Zebra stripes',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Give every odd list item a dark background.',
            tiles: ['li:nth-child(odd)', '{', 'background: #222;', '}', 'li:odd', 'li::nth(2)'],
            solution: ['li:nth-child(odd)', '{', 'background: #222;', '}'],
            explain: ':nth-child(odd) matches the 1st, 3rd, 5th… child.',
          },
        },
        {
          title: 'Striped list',
          content: {
            type: 'web', edit: 'css', prompt: 'Give every EVEN item in .list a background of rgb(40, 30, 20).',
            html: '<ul class="list"><li>Sword</li><li>Shield</li><li>Bow</li><li>Map</li></ul>', css: '.list li {\n  padding: 4px;\n}\n',
            solution: '.list li {\n  padding: 4px;\n}\n.list li:nth-child(even) {\n  background: rgb(40, 30, 20);\n}',
            tests: [
              { label: 'second item is striped', selector: '.list li:nth-child(2)', style: ['background-color', 'rgb(40, 30, 20)'] },
              { label: 'first item is not', selector: '.list li:nth-child(1)', style: ['background-color', 'rgba(0, 0, 0, 0)'] },
            ],
            hints: ['Use :nth-child(even).', '.list li:nth-child(even) { background: rgb(40, 30, 20); }'],
          },
        },
      ],
    },
    {
      title: 'Fluid and fancy',
      tasks: [
        {
          title: 'clamp()',
          teach: { text: 'clamp(min, preferred, max) lets a size follow the screen but never go below min or above max. aspect-ratio keeps a shape; filter applies effects like blur or grayscale.' },
          content: {
            type: 'quiz', prompt: 'What does font-size: clamp(1rem, 4vw, 2rem) do?',
            options: ['Grows with the screen but stays between 1rem and 2rem', 'Is always 4vw', 'Picks a random size', 'Is either 1rem or 2rem'], answer: 0,
            explain: '4vw is used when it is between the limits; otherwise the nearest limit wins.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The thumbnail’s image gets squashed. Tap the broken line.',
            code: '.thumb {\n  aspect-ratio: 16 / 9;\n  width: 100%;\n  object-fit: covers;\n}',
            bugLine: 4, explain: 'The value is cover, not covers. An invalid value is ignored, so the image stretches.',
          },
        },
        {
          title: 'Retro thumbnail',
          content: {
            type: 'web', edit: 'css', prompt: 'Make .thumb 160px wide with an aspect ratio of 16 / 9, and a filter of grayscale(1).',
            html: '<div class="thumb"></div>', css: '.thumb {\n  background: linear-gradient(#ff8a2a, #ff4fa3);\n}\n',
            solution: '.thumb {\n  background: linear-gradient(#ff8a2a, #ff4fa3);\n  width: 160px;\n  aspect-ratio: 16 / 9;\n  filter: grayscale(1);\n}',
            tests: [
              { label: '160px wide', selector: '.thumb', style: ['width', '160px'] },
              { label: '16 / 9 shape', selector: '.thumb', style: ['aspect-ratio', '16 / 9'] },
              { label: 'grayscale', selector: '.thumb', style: ['filter', 'grayscale(1)'] },
            ],
            hints: ['width: 160px; aspect-ratio: 16 / 9;', 'filter: grayscale(1);'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Style Thief',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'css',
            prompt: 'The Thief stole the styles. The #board rule must stay, but its rows must be striped: every even .row gets background rgb(40, 30, 20) and text rgb(255, 243, 220). Make #board a grid with a 6px gap, and give .row a 0.2s transition on background-color.',
            html: '<div id="board"><div class="row">Ada</div><div class="row">Lin</div><div class="row">Bo</div></div>',
            css: '#board .row { color: rgb(0, 0, 0); }\n',
            solution: '#board .row { color: rgb(0, 0, 0); }\n#board {\n  display: grid;\n  gap: 6px;\n}\n.row {\n  transition: background-color 0.2s;\n}\n#board .row:nth-child(even) {\n  background: rgb(40, 30, 20);\n  color: rgb(255, 243, 220);\n}',
            tests: [
              { label: 'board is a grid', selector: '#board', style: ['display', 'grid'] },
              { label: '6px gap', selector: '#board', style: ['row-gap', '6px'] },
              { label: 'even row striped', selector: '#board .row:nth-child(2)', style: ['background-color', 'rgb(40, 30, 20)'] },
              { label: 'even row text is cream', selector: '#board .row:nth-child(2)', style: ['color', 'rgb(255, 243, 220)'] },
              { label: 'odd row text stays black', selector: '#board .row:nth-child(1)', style: ['color', 'rgb(0, 0, 0)'] },
              { label: 'row transition 0.2s', selector: '.row', style: ['transition-duration', '0.2s'] },
            ],
            hints: ['The even rule must beat #board .row: start it with #board too.', '#board .row:nth-child(even) { ... }', '#board { display: grid; gap: 6px; }'],
          },
        },
      ],
    },
  ],
  900,
);
