import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens, web } from '../kit.ts';

/** The recipe page after each project step (every version is a complete page). */
function recipe(step: number) {
  const nav = '<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li><a href="/recipes" aria-current="page">Recipes</a></li>\n  </ul>\n</nav>\n';
  if (step === 1) return nav;
  let body = '';
  if (step >= 3) body += '    <figure>\n      <img src="pancakes.jpg" alt="A stack of pancakes with banana slices" width="600" height="400">\n      <figcaption>Golden banana pancakes</figcaption>\n    </figure>\n';
  if (step >= 4) body += '    <h2>Ingredients</h2>\n    <ul>\n      <li>2 bananas</li>\n      <li>2 eggs</li>\n      <li>4 spoons of flour</li>\n    </ul>\n    <h2>Method</h2>\n    <ol>\n      <li>Mash the bananas</li>\n      <li>Mix in the eggs and flour</li>\n      <li>Fry small pancakes</li>\n    </ol>\n';
  if (step >= 5) body += '    <table>\n      <caption>Nutrition</caption>\n      <thead><tr><th>Per pancake</th><th>Amount</th></tr></thead>\n      <tbody>\n        <tr><td>Energy</td><td>90 kcal</td></tr>\n        <tr><td>Sugar</td><td>5 g</td></tr>\n      </tbody>\n    </table>\n';
  if (step >= 6) body += '    <form>\n      <fieldset>\n        <legend>Rate this recipe</legend>\n        <label><input type="radio" name="stars" value="1"> 1</label>\n        <label><input type="radio" name="stars" value="2"> 2</label>\n        <label><input type="radio" name="stars" value="3"> 3</label>\n      </fieldset>\n      <button>Rate</button>\n    </form>\n';
  const aside = step >= 7 ? '  <aside>\n    <h3>Tip</h3>\n    <p>Very ripe bananas make the sweetest pancakes.</p>\n  </aside>\n' : '';
  return nav + '<main>\n  <article>\n    <header>\n      <h1>Banana pancakes</h1>\n      <p>Ready in 15 minutes</p>\n    </header>\n' + body + '  </article>\n' + aside + '</main>';
}

/** HTML Intermediate, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const htmlIntermediateDeep: Deepening = {
  title: 'HTML Intermediate in 14 Days',
  summary: 'Pages with real structure: semantic layout, menus, forms and input types, tables, articles, global attributes, SVG drawings and well-behaved images, ending with a recipe page.',
  extra: {
    1: {
      slides: [slide('A page has one <main>. <header> and <footer> can appear more than once: an <article> can have its own header with its title and date.', undefined, '<article>\n  <header>\n    <h2>Big news</h2>\n    <p>Monday</p>\n  </header>\n  <p>…</p>\n</article>')],
      tasks: [
        quiz('Its own header', 'Can an <article> have its own <header>?', undefined, ['Yes, for its title and date', 'No, only the page can', 'Only inside <main>', 'Only with a class'], 0, 'header means "the intro of this part", so articles can have one too.'),
        quiz('Navigation', 'Which tag holds the main navigation links?', undefined, ['<nav>', '<menu-bar>', '<header>', '<links>'], 0, 'nav marks a block of navigation links.'),
        web('Page frame', 'Put the h1 in a <header>, the first paragraph in <main>, and the © line in a <footer>.', 'html', '<h1>Pet Shop</h1>\n<p>We sell food for every pet.</p>\n<p>&copy; 2026 Pet Shop</p>', '',
          '<header>\n  <h1>Pet Shop</h1>\n</header>\n<main>\n  <p>We sell food for every pet.</p>\n</main>\n<footer>\n  <p>&copy; 2026 Pet Shop</p>\n</footer>',
          [{ label: 'heading in header', selector: 'header h1' }, { label: 'text in main', selector: 'main p', text: 'We sell food' }, { label: 'footer', selector: 'footer', text: '©' }], ['Three wrappers: header, main, footer.']),
      ],
    },
    2: {
      slides: [slide('A <label> can wrap its input instead of using for and id. Either way, clicking the words focuses the box.', undefined, '<label>Name <input name="name"></label>')],
      tasks: [
        quiz('Wrapped label', 'Is this input labelled?', '<label>Name <input name="n"></label>', ['Yes: the label wraps it', 'No: it needs for and id', 'Only in some browsers', 'No: labels must be empty'], 0, 'Wrapping works just as well as for/id.'),
        quiz('Where it goes', 'Where does this form send its data?', '<form action="/signup" method="post">', ['To /signup', 'Back to the same page, always', 'Nowhere', 'To a page called post'], 0, 'action is the address; method is how it is sent.'),
        web('Required email', 'Make the email input required, with the placeholder you@example.com.', 'html', '<form>\n  <label for="e">Email</label>\n  <input type="email" id="e" name="email">\n</form>', '',
          '<form>\n  <label for="e">Email</label>\n  <input type="email" id="e" name="email" required placeholder="you@example.com">\n</form>',
          [{ label: 'required', selector: 'input#e[required]' }, { label: 'placeholder', selector: 'input#e', attr: ['placeholder', 'you@example.com'] }], ['Add required and placeholder="…" to the input.']),
      ],
    },
    3: {
      slides: [slide('<tfoot> holds totals at the bottom of a table, after <thead> and <tbody>.', undefined, '<tfoot>\n  <tr><td>Total</td><td>15</td></tr>\n</tfoot>')],
      tasks: [
        quiz('Totals', 'Which part of a table is for a totals row?', undefined, ['<tfoot>', '<thead>', '<tbody>', '<caption>'], 0, 'tfoot is the table’s footer.'),
        quiz('Row heading', 'What does <th scope="row"> mean?', undefined, ['It is the heading for its row', 'It is the heading for its column', 'It spans the row', 'It hides the row'], 0, 'scope tells screen readers which cells the heading belongs to.'),
        web('Add a total', 'Add a <tfoot> with one row: Total and 15.', 'html', '<table>\n  <thead><tr><th>Item</th><th>Price</th></tr></thead>\n  <tbody>\n    <tr><td>Pen</td><td>5</td></tr>\n    <tr><td>Book</td><td>10</td></tr>\n  </tbody>\n</table>', '',
          '<table>\n  <thead><tr><th>Item</th><th>Price</th></tr></thead>\n  <tbody>\n    <tr><td>Pen</td><td>5</td></tr>\n    <tr><td>Book</td><td>10</td></tr>\n  </tbody>\n  <tfoot><tr><td>Total</td><td>15</td></tr></tfoot>\n</table>',
          [{ label: 'a footer row', selector: 'table tfoot tr' }, { label: 'the total', selector: 'tfoot', text: '15' }], ['<tfoot><tr>…</tr></tfoot> after the tbody.']),
      ],
    },
    4: {
      slides: [slide('<del> shows text that was removed and <ins> shows text that was added: perfect for a price that changed.', undefined, '<p>Price: <del>£10</del> <ins>£7</ins></p>')],
      tasks: [
        quiz('Removed', 'Which tag marks text that was removed (shown crossed out)?', undefined, ['<del>', '<ins>', '<mark>', '<em>'], 0, 'del = deleted, ins = inserted.'),
        quiz('Raised', 'Which tag raises text, like the 2 in x²?', undefined, ['<sup>', '<sub>', '<up>', '<small>'], 0, 'sup = superscript.'),
        web('Sale', 'Show the old price £10 in <del> and the new price £7 in <ins>.', 'html', '<p>Price: £10 £7</p>', '', '<p>Price: <del>£10</del> <ins>£7</ins></p>',
          [{ label: 'old price', selector: 'p del', text: '£10' }, { label: 'new price', selector: 'p ins', text: '£7' }], ['<del>£10</del> <ins>£7</ins>']),
      ],
    },
    5: {
      slides: [slide('The download attribute makes a link save the file instead of opening it. With target="_blank", add rel="noopener" so the new tab can’t control your page.', undefined, '<a href="sheet.pdf" download>Get the sheet</a>\n<a href="https://example.com" target="_blank" rel="noopener">Example</a>')],
      tasks: [
        quiz('Save it', 'Which attribute makes a link download the file?', undefined, ['download', 'save', 'get', 'file'], 0, 'download asks the browser to save the file.'),
        quiz('Safe new tab', 'With target="_blank", which rel value keeps your page safe?', undefined, ['noopener', 'nofollow', 'external', 'safe'], 0, 'noopener stops the new tab reaching back into your page.'),
        web('Download link', 'Make a link to worksheet.pdf, with the text Get the worksheet and a download attribute.', 'html', '<!-- the link -->\n', '', '<a href="worksheet.pdf" download>Get the worksheet</a>',
          [{ label: 'the file', selector: 'a', attr: ['href', 'worksheet.pdf'] }, { label: 'downloads', selector: 'a[download]', text: 'Get the worksheet' }], ['<a href="worksheet.pdf" download>…</a>']),
      ],
    },
    6: {
      slides: [slide('<audio controls> plays sound with play and pause buttons. Browsers only allow video to play by itself when it is muted.', undefined, '<audio controls src="bird.mp3"></audio>\n<video autoplay muted loop src="waves.mp4"></video>')],
      tasks: [
        quiz('Buttons', 'Which attribute gives a video its play and pause buttons?', undefined, ['controls', 'buttons', 'play', 'autoplay'], 0, 'controls shows the browser’s own player buttons.'),
        quiz('Autoplay rule', 'Browsers only let a video autoplay when it is…', undefined, ['muted', 'small', 'looped', 'hidden'], 0, 'Surprise sound annoys people, so autoplay needs muted.'),
        web('Bird song', 'After the paragraph, add an <audio> player with controls and src="bird.mp3".', 'html', '<p>Hear the bird:</p>', '', '<p>Hear the bird:</p>\n<audio controls src="bird.mp3"></audio>',
          [{ label: 'player with controls', selector: 'audio[controls]' }, { label: 'the sound file', selector: 'audio', attr: ['src', 'bird.mp3'] }], ['<audio controls src="bird.mp3"></audio>']),
      ],
    },
  },
  days: [
    // ───────────────────────── Menus ─────────────────────────
    {
      title: 'Navigation menus', key: 8,
      lesson: [
        slide('A site menu is a list of links inside <nav>. The list lets screen readers say how many links there are.', undefined, '<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li><a href="/shop">Shop</a></li>\n  </ul>\n</nav>'),
        slide('aria-current="page" marks the link for the page you are on now, so screen readers say "current page".', undefined, '<a href="/shop" aria-current="page">Shop</a>'),
        slide('A sub-menu is a list inside a list item. Breadcrumbs show where you are: Home › Shop › Shoes.', undefined,
          '<nav aria-label="Breadcrumb">\n  <ol>\n    <li><a href="/">Home</a></li>\n    <li><a href="/shop">Shop</a></li>\n    <li aria-current="page">Shoes</li>\n  </ol>\n</nav>'),
      ],
      tasks: [
        quiz('Why a list?', 'Why put menu links in a <ul>?', undefined, ['Screen readers announce how many links there are', 'It makes them blue', 'Links only work in lists', 'It loads faster'], 0, 'A list gives structure: "list, 5 items".',
          { teach: { text: 'Menus are lists of links inside <nav>.', code: '<nav><ul><li><a href="/">Home</a></li></ul></nav>' } }),
        quiz('You are here', 'Which attribute marks the link to the current page?', undefined, ['aria-current="page"', 'class="here"', 'current', 'active'], 0, 'aria-current is read out by screen readers.'),
        quiz('Sub-menu', 'Where does a sub-menu list go?', undefined, ['Inside the <li> it belongs to', 'After </ul>', 'Inside the <a>', 'In the <head>'], 0, 'Nesting it in the item ties it to that item.'),
        quiz('Breadcrumb list', 'Which list suits breadcrumbs, where the order matters?', undefined, ['<ol>', '<ul>', '<dl>', '<menu>'], 0, 'The path from Home downwards has an order.'),
        spot('Item in a link', 'Tap the line with tags in the wrong order.', '<nav>\n  <ul>\n    <a href="/"><li>Home</li></a>\n  </ul>\n</nav>', 3, 'The <li> must be the direct child of the <ul>, with the <a> inside it.'),
        lines('A menu', 'Build a two-link menu.', ['<nav>', '  <ul>', '    <li><a href="/">Home</a></li>', '    <li><a href="/games">Games</a></li>', '  </ul>', '</nav>'], ['    <a href="/games"><li>Games</li></a>'], 'nav > ul > li > a.'),
        web('Make it a menu', 'Put the three links in a <ul> (one <li> each) inside a <nav>.', 'html', '<a href="/">Home</a>\n<a href="/news">News</a>\n<a href="/help">Help</a>', '',
          '<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li><a href="/news">News</a></li>\n    <li><a href="/help">Help</a></li>\n  </ul>\n</nav>',
          [{ label: 'a list in nav', selector: 'nav ul' }, { label: 'three items', selector: 'nav ul > li > a', count: 3 }], ['Wrap each link in <li>.', 'Then the list in <nav>.']),
        web('Current page', 'Mark the News link as the current page.', 'html', '<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li><a href="/news">News</a></li>\n  </ul>\n</nav>', '',
          '<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li><a href="/news" aria-current="page">News</a></li>\n  </ul>\n</nav>', [{ label: 'News is current', selector: 'a[aria-current="page"]', text: 'News' }], ['aria-current="page" on the News link.']),
        web('Sub-menu', 'Inside the Games item, add a sub-list with two links: Puzzles and Racing.', 'html', '<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li><a href="/games">Games</a></li>\n  </ul>\n</nav>', '',
          '<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li>\n      <a href="/games">Games</a>\n      <ul>\n        <li><a href="/games/puzzles">Puzzles</a></li>\n        <li><a href="/games/racing">Racing</a></li>\n      </ul>\n    </li>\n  </ul>\n</nav>',
          [{ label: 'a sub-list', selector: 'nav ul li ul' }, { label: 'two sub-links', selector: 'nav ul li ul a', count: 2 }, { label: 'Racing', selector: 'li ul a', text: 'Racing' }], ['Put a new <ul> inside the Games <li>, after its link.']),
        web('Breadcrumbs', 'Build a breadcrumb <nav aria-label="Breadcrumb"> with an <ol>: links to Home and Shop, then a plain Shoes item with aria-current="page".', 'html', '<!-- breadcrumbs -->\n', '',
          '<nav aria-label="Breadcrumb">\n  <ol>\n    <li><a href="/">Home</a></li>\n    <li><a href="/shop">Shop</a></li>\n    <li aria-current="page">Shoes</li>\n  </ol>\n</nav>',
          [{ label: 'labelled nav with a list', selector: 'nav[aria-label="Breadcrumb"] ol' }, { label: 'two links', selector: 'nav ol a', count: 2 }, { label: 'current page', selector: 'nav ol li[aria-current="page"]', text: 'Shoes' }],
          ['The last item has no link: you are already there.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Input types ─────────────────────────
    {
      title: 'More input types', key: 9,
      lesson: [
        slide('Inputs have many types, and the browser gives each one the right control.', { kind: 'boxes', boxes: [['type="date"', 'a date picker'], ['type="range"', 'a slider'], ['type="color"', 'a colour picker'], ['type="number"', 'a number box with arrows']] }),
        slide('min, max and step set the allowed numbers; value sets where it starts.', undefined, '<input type="range" name="volume" min="0" max="10" step="1" value="5">\n<input type="number" name="age" min="5" max="18">'),
        slide('<datalist> offers suggestions while you type, but still lets you type anything. The input’s list must match the datalist’s id.', undefined,
          '<input list="fruits" name="fruit">\n<datalist id="fruits">\n  <option value="Apple">\n  <option value="Banana">\n</datalist>'),
      ],
      tasks: [
        quiz('Slider', 'Which type makes a slider?', undefined, ['range', 'slider', 'number', 'scale'], 0, 'type="range" draws a slider.', { teach: { text: 'Pick the input type that matches the data.', code: '<input type="date">\n<input type="range" min="0" max="10">' } }),
        quiz('Steps', 'With min="0" max="10" step="5", which values can you pick?', undefined, ['0, 5 and 10', 'Anything from 0 to 10', 'Only 5 and 10', 'Only 0 and 10'], 0, 'It jumps in steps of 5 from the minimum.'),
        quiz('Colour', 'What does <input type="color"> show?', undefined, ['A colour picker', 'A coloured box only', 'A paint program', 'Nothing'], 0, 'Clicking it opens a colour picker.'),
        quiz('Suggestions', 'Where does <input list="x"> get its suggestions?', undefined, ['From the <datalist> with id="x"', 'From its name', 'From the page title', 'From a <select>'], 0, 'list and id connect them.'),
        spot('Wrong id', 'The suggestions never appear. Tap the line.', '<input list="pets" name="pet">\n<datalist id="animals">\n  <option value="Cat">\n</datalist>', 2, 'The datalist id must match list: id="pets".'),
        tokens('Age box', 'Make a number input for ages 5 to 18.', ['<input', 'type="number"', 'min="5"', 'max="18"', '>'], ['type="range"', 'min="5-18"'], 'min and max are separate attributes.'),
        web('Birthday', 'Add a labelled date input named birthday.', 'html', '<form>\n</form>', '', '<form>\n  <label for="bd">Birthday</label>\n  <input type="date" id="bd" name="birthday">\n</form>',
          [{ label: 'date input', selector: 'input[type="date"][name="birthday"]' }, { label: 'a label', selector: 'form label' }], ['<input type="date" name="birthday" id="…">', 'A <label for="…"> with the same id.']),
        web('Volume', 'Add a range input named volume, from 0 to 10, starting at 5.', 'html', '<form>\n</form>', '', '<form>\n  <input type="range" name="volume" min="0" max="10" value="5">\n</form>',
          [{ label: 'slider', selector: 'input[type="range"][name="volume"]' }, { label: 'min 0', selector: 'input[type="range"]', attr: ['min', '0'] }, { label: 'max 10', selector: 'input[type="range"]', attr: ['max', '10'] }, { label: 'starts at 5', selector: 'input[type="range"]', attr: ['value', '5'] }],
          ['min="0" max="10" value="5"']),
        web('Favourite colour', 'Add a colour input named fav that starts at #ff8800.', 'html', '<form>\n</form>', '', '<form>\n  <input type="color" name="fav" value="#ff8800">\n</form>',
          [{ label: 'colour input', selector: 'input[type="color"][name="fav"]' }, { label: 'starting colour', selector: 'input[type="color"]', attr: ['value', '#ff8800'] }], ['value="#ff8800"']),
        web('Fruit suggestions', 'Add a text input with list="fruits" and a <datalist id="fruits"> with the options Apple, Banana and Cherry.', 'html', '<form>\n</form>', '',
          '<form>\n  <input list="fruits" name="fruit">\n  <datalist id="fruits">\n    <option value="Apple">\n    <option value="Banana">\n    <option value="Cherry">\n  </datalist>\n</form>',
          [{ label: 'input with list', selector: 'input[list="fruits"]' }, { label: 'the datalist', selector: 'datalist#fruits' }, { label: 'three options', selector: 'datalist#fruits option', count: 3 }],
          ['list="fruits" on the input.', '<datalist id="fruits"> with three <option value="…">.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Articles and asides ─────────────────────────
    {
      title: 'Articles, sections and asides', key: 10,
      lesson: [
        slide('<article> is a piece that makes sense on its own: a blog post, a news story, a product card. <section> is a part of something bigger, with its own heading.', undefined,
          '<article>\n  <h2>Our trip to the zoo</h2>\n  <section>\n    <h3>The lions</h3>\n    <p>…</p>\n  </section>\n</article>'),
        slide('<aside> holds things related to the main content but not part of it, like a "Did you know?" box or a sidebar.', undefined, '<aside>\n  <h3>Did you know?</h3>\n  <p>Lions sleep 20 hours a day.</p>\n</aside>'),
        slide('Headings make an outline. Go down one level at a time and never skip a level just to get smaller text: that’s a job for CSS.', { kind: 'list', name: 'a good outline', items: ['h1 Zoo blog', '  h2 Our trip', '    h3 The lions', '    h3 The penguins', '  h2 Next trip'] }),
      ],
      tasks: [
        quiz('Stands alone', 'Which tag fits a news story that makes sense on its own?', undefined, ['<article>', '<section>', '<aside>', '<div>'], 0, 'An article could be shared or read by itself.',
          { teach: { text: 'article: stands alone. section: a part with a heading. aside: related extra.', code: '<article><h2>…</h2><section><h3>…</h3></section></article>' } }),
        quiz('Side note', 'Where does a "Did you know?" box go?', undefined, ['<aside>', '<main>', '<footer>', '<nav>'], 0, 'It’s related, but not part of the main story.'),
        quiz('Skipping levels', 'What is wrong with going straight from <h1> to <h4>?', undefined, ['It breaks the outline screen readers use', 'Nothing', 'h4 isn’t allowed', 'It is slower'], 0, 'Screen-reader users jump between headings; gaps confuse them.'),
        quiz('Sections need…', 'What should a <section> usually start with?', undefined, ['A heading', 'An image', 'A link', 'A list'], 0, 'If you can’t give it a heading, it is probably just a div.'),
        spot('Skipped level', 'Tap the heading that skips a level.', '<h1>Space</h1>\n<h2>Planets</h2>\n<h4>Mars</h4>', 3, 'After an h2, the next level down is h3.'),
        lines('Blog post', 'Build a blog post with two sections.', ['<article>', '  <h2>My week</h2>', '  <section><h3>Monday</h3><p>Swimming</p></section>', '  <section><h3>Tuesday</h3><p>Coding</p></section>', '</article>'], ['  <h4>Monday</h4>'],
          'The post is the article; each day is a section with an h3.'),
        web('An article', 'Wrap the post in an <article>.', 'html', '<h2>New bike!</h2>\n<p>Today I got a red bike.</p>', '', '<article>\n  <h2>New bike!</h2>\n  <p>Today I got a red bike.</p>\n</article>',
          [{ label: 'heading inside', selector: 'article h2' }, { label: 'text inside', selector: 'article p' }], ['<article> before, </article> after.']),
        web('A side box', 'After the article, add an <aside> with an <h3> Did you know? and a <p> fact.', 'html', '<article>\n  <h2>Lions</h2>\n  <p>Lions live in Africa.</p>\n</article>', '',
          '<article>\n  <h2>Lions</h2>\n  <p>Lions live in Africa.</p>\n</article>\n<aside>\n  <h3>Did you know?</h3>\n  <p>A lion’s roar can be heard 8 km away.</p>\n</aside>',
          [{ label: 'aside heading', selector: 'aside h3', text: 'Did you know?' }, { label: 'a fact', selector: 'aside p' }], ['<aside><h3>Did you know?</h3><p>…</p></aside>']),
        web('Fix the outline', 'Change the <h4> headings to <h3> so no level is skipped.', 'html', '<h1>Zoo</h1>\n<h2>Big cats</h2>\n<h4>Lions</h4>\n<h4>Tigers</h4>', '', '<h1>Zoo</h1>\n<h2>Big cats</h2>\n<h3>Lions</h3>\n<h3>Tigers</h3>',
          [{ label: 'no h4 left', selector: 'h4', count: 0 }, { label: 'two h3', selector: 'h3', count: 2 }], ['h4 → h3, both the opening and closing tags.']),
        web('News page', 'Build a <main> holding two <article>s (each with an h2 and a p), and an <aside> with an h3.', 'html', '<!-- the news page -->\n', '',
          '<main>\n  <article>\n    <h2>School wins the cup</h2>\n    <p>The final score was 3–1.</p>\n  </article>\n  <article>\n    <h2>New library opens</h2>\n    <p>It has 5,000 books.</p>\n  </article>\n  <aside>\n    <h3>Weather</h3>\n    <p>Sunny all week.</p>\n  </aside>\n</main>',
          [{ label: 'two articles', selector: 'main article', count: 2 }, { label: 'their headings', selector: 'main article h2', count: 2 }, { label: 'an aside', selector: 'aside h3' }], ['main around everything.', 'Two articles, then the aside.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Global attributes ─────────────────────────
    {
      title: 'Attributes for every tag', key: 11,
      lesson: [
        slide('Some attributes work on any tag. data-* attributes store your own information on an element, for JavaScript or CSS to use.', undefined, '<li data-price="3" data-stock="12">Apple</li>'),
        slide('More attributes that work everywhere:', { kind: 'boxes', boxes: [['hidden', 'not shown at all'], ['tabindex="0"', 'reachable with Tab'], ['title="…"', 'a tooltip'], ['lang="fr"', 'this part is in French']] }),
        slide('contenteditable makes an element editable right on the page. dir="rtl" sets right-to-left text, for languages like Arabic.', undefined, '<p contenteditable>Click and type here!</p>'),
      ],
      tasks: [
        quiz('Your own data', 'Which is a valid custom data attribute?', undefined, ['data-score="10"', 'score="10"', 'data_score="10"', 'my-score="10"'], 0, 'Custom attributes must start with data-.',
          { teach: { text: 'data-anything="value" stores your own information on an element.', code: '<li data-price="5">Pear</li>' } }),
        quiz('Hide it', 'Which attribute hides an element completely?', undefined, ['hidden', 'invisible', 'display', 'off'], 0, 'hidden removes it from view (and from screen readers).'),
        quiz('Editable', 'What does contenteditable do?', undefined, ['Lets visitors edit the text on the page', 'Saves the page', 'Makes a form', 'Hides the text'], 0, 'Handy for notes and editors.'),
        quiz('Another language', 'One sentence on an English page is in French. What should it have?', undefined, ['lang="fr"', 'dir="fr"', 'translate', 'data-lang'], 0, 'Screen readers switch to a French voice.'),
        spot('Not a data attribute', 'Tap the line whose custom attribute isn’t valid HTML.', '<li data-id="1">One</li>\n<li id-data="2">Two</li>', 2, 'Custom attributes must START with data-.'),
        tokens('Store a price', 'Give the list item a data attribute called price, set to 5.', ['<li', 'data-price="5"', '>', 'Pear', '</li>'], ['price="5"', 'data:price="5"'], 'data- then your own name.'),
        web('Prices', 'Give each item a data-price: Apple 2, Pear 3.', 'html', '<ul>\n  <li>Apple</li>\n  <li>Pear</li>\n</ul>', '', '<ul>\n  <li data-price="2">Apple</li>\n  <li data-price="3">Pear</li>\n</ul>',
          [{ label: 'apple’s price', selector: 'li[data-price="2"]', text: 'Apple' }, { label: 'pear’s price', selector: 'li[data-price="3"]', text: 'Pear' }], ['<li data-price="2">Apple</li>']),
        web('The answer', 'Hide the answer paragraph with the hidden attribute.', 'html', '<p>Riddle: what has keys but opens no locks?</p>\n<p id="answer">A piano</p>', '', '<p>Riddle: what has keys but opens no locks?</p>\n<p id="answer" hidden>A piano</p>',
          [{ label: 'answer hidden', selector: '#answer[hidden]' }], ['Add hidden to the answer’s tag.']),
        web('In French', 'Mark the French sentence with lang="fr".', 'html', '<p>Hello!</p>\n<p>Bonjour tout le monde !</p>', '', '<p>Hello!</p>\n<p lang="fr">Bonjour tout le monde !</p>', [{ label: 'French sentence', selector: 'p[lang="fr"]', text: 'Bonjour' }],
          ['lang="fr" on the second <p>.']),
        web('Sticky note', 'Make a div with the class note and data-colour="yellow", holding an editable <p contenteditable> and a hidden <p class="saved">Saved!</p>.', 'html', '<!-- the note -->\n', '',
          '<div class="note" data-colour="yellow">\n  <p contenteditable>Buy milk</p>\n  <p class="saved" hidden>Saved!</p>\n</div>',
          [{ label: 'the note', selector: 'div.note[data-colour="yellow"]' }, { label: 'editable text', selector: '.note p[contenteditable]' }, { label: 'hidden message', selector: '.note p.saved[hidden]' }],
          ['Two attributes on the div.', 'contenteditable on one paragraph, hidden on the other.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── SVG ─────────────────────────
    {
      title: 'Drawing with SVG', key: 12,
      lesson: [
        slide('SVG draws shapes with tags, right inside your HTML. They stay sharp at any size, which is why icons and logos use them.', undefined, '<svg width="100" height="100">\n  <circle cx="50" cy="50" r="40" fill="gold" />\n</svg>'),
        slide('The basic shapes. x and y count from the top-left corner.', { kind: 'boxes', boxes: [['<rect x y width height>', 'rectangle'], ['<circle cx cy r>', 'circle'], ['<line x1 y1 x2 y2>', 'line'], ['<text x y>', 'words']] }),
        slide('fill colours the inside; stroke draws the outline, and stroke-width sets its thickness.', undefined, '<rect x="10" y="10" width="80" height="40" fill="white" stroke="black" stroke-width="3" />'),
        slide('viewBox="0 0 100 100" gives the drawing its own coordinates, so it scales to whatever size you show it at.'),
      ],
      tasks: [
        quiz('Why SVG?', 'Why do logos often use SVG?', undefined, ['They stay sharp at any size', 'They are photos', 'They play music', 'They need no tags'], 0, 'SVG stores shapes, not pixels.',
          { teach: { text: 'Inside <svg>, shapes are tags: rect, circle, line, text.', code: '<svg width="100" height="100">\n  <rect x="10" y="10" width="50" height="30" fill="tomato" />\n</svg>' } }),
        quiz('Circle size', 'Which attribute sets a circle’s radius?', undefined, ['r', 'size', 'radius', 'd'], 0, 'cx and cy place the centre; r is the radius.'),
        quiz('Where is 0, 0?', 'Where is the point x="0" y="0" in an SVG?', undefined, ['The top-left corner', 'The middle', 'The bottom-left corner', 'The bottom-right'], 0, 'y grows downwards on screens.'),
        quiz('Outline', 'Which attribute sets the colour of a shape’s outline?', undefined, ['stroke', 'fill', 'border', 'line'], 0, 'fill is inside, stroke is the edge.'),
        spot('No size', 'Nothing appears. Tap the shape that can’t be drawn.', '<svg width="100" height="100">\n  <circle cx="50" cy="50" fill="red" />\n</svg>', 2, 'A circle without r has no size. Add r="40".'),
        tokens('A square', 'Draw a 50 by 50 blue square at the top-left.', ['<rect', 'x="0" y="0"', 'width="50" height="50"', 'fill="blue"', '/>'], ['r="50"', '<square'], 'There is no square tag: a rect with equal sides.'),
        web('A sun', 'Inside the svg, draw a circle at cx="50" cy="50" with r="30" and fill="gold".', 'html', '<svg width="100" height="100">\n</svg>', '', '<svg width="100" height="100">\n  <circle cx="50" cy="50" r="30" fill="gold" />\n</svg>',
          [{ label: 'a circle', selector: 'svg circle' }, { label: 'radius 30', selector: 'svg circle', attr: ['r', '30'] }, { label: 'gold', selector: 'svg circle', attr: ['fill', 'gold'] }], ['<circle cx="50" cy="50" r="30" fill="gold" />']),
        web('A flag', 'Draw two rectangles, each 90 wide and 30 tall: a red one at y="0" and a white one at y="30".', 'html', '<svg width="90" height="60">\n</svg>', '',
          '<svg width="90" height="60">\n  <rect x="0" y="0" width="90" height="30" fill="red" />\n  <rect x="0" y="30" width="90" height="30" fill="white" />\n</svg>',
          [{ label: 'two rectangles', selector: 'svg rect', count: 2 }, { label: 'red', selector: 'svg rect[fill="red"]' }, { label: 'white', selector: 'svg rect[fill="white"]' }], ['Two <rect> tags with different y and fill.']),
        web('Label it', 'Add a <text> element at x="10" y="25" that says Hi.', 'html', '<svg width="100" height="40">\n</svg>', '', '<svg width="100" height="40">\n  <text x="10" y="25">Hi</text>\n</svg>', [{ label: 'the text', selector: 'svg text', text: 'Hi' }],
          ['<text x="10" y="25">Hi</text>']),
        web('A smiley', 'Draw a smiley: a yellow face circle, two small eye circles, and a mouth <line> with a stroke.', 'html', '<svg width="100" height="100" viewBox="0 0 100 100">\n</svg>', '',
          '<svg width="100" height="100" viewBox="0 0 100 100">\n  <circle cx="50" cy="50" r="45" fill="yellow" />\n  <circle cx="35" cy="40" r="5" fill="black" />\n  <circle cx="65" cy="40" r="5" fill="black" />\n  <line x1="30" y1="65" x2="70" y2="65" stroke="black" stroke-width="4" />\n</svg>',
          [{ label: 'three circles', selector: 'svg circle', count: 3 }, { label: 'a mouth', selector: 'svg line' }, { label: 'the mouth is drawn', selector: 'svg line', attr: ['stroke', '*'] }],
          ['Face first (big circle), then the eyes on top.', 'A line needs a stroke to be seen.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Images that load well ─────────────────────────
    {
      title: 'Images that load well', key: 13,
      lesson: [
        slide('Give every image a width and height. The browser saves the right space before it loads, so the page doesn’t jump around.', undefined, '<img src="dog.jpg" alt="A puppy" width="400" height="300">'),
        slide('loading="lazy" waits to download an image until you scroll near it, so the top of the page shows up faster.', undefined, '<img src="map.jpg" alt="Map of the island" loading="lazy" width="800" height="600">'),
        slide('srcset offers the same picture in several sizes and the browser picks the best one. 400w means "this file is 400 pixels wide".', undefined,
          '<img src="cat-800.jpg"\n     srcset="cat-400.jpg 400w, cat-800.jpg 800w"\n     sizes="(max-width: 600px) 100vw, 50vw"\n     alt="A cat">'),
      ],
      tasks: [
        quiz('No jumping', 'Why give an image width and height?', undefined, ['So the page saves space and doesn’t jump when it loads', 'To make it download faster', 'So it can be clicked', 'Browsers need it to show anything'], 0, 'Without them, text moves down when the image arrives.',
          { teach: { text: 'width, height, loading="lazy" and srcset make images load smoothly.', code: '<img src="a.jpg" alt="…" width="400" height="300" loading="lazy">' } }),
        quiz('Lazy', 'What does loading="lazy" do?', undefined, ['Loads the image only when you scroll near it', 'Makes the image blurry', 'Loads it after 10 seconds', 'Stops it loading'], 0, 'Images far down the page wait their turn.'),
        quiz('What is 400w?', 'In srcset="small.jpg 400w", what does 400w mean?', undefined, ['The file is 400 pixels wide', 'Wait 400 milliseconds', 'It is 400 KB', 'Show it 400 pixels wide'], 0, 'It tells the browser the real width of that file.'),
        quiz('Not lazy', 'Which image should NOT be lazy-loaded?', undefined, ['The big picture at the very top of the page', 'A photo near the bottom', 'Pictures in a long gallery', 'Logos in the footer'], 0, 'The first thing people see should load straight away.'),
        spot('Jumping text', 'This image makes the text jump down when it loads. Tap it.', '<h1>Our trip</h1>\n<img src="beach.jpg" alt="A sandy beach">\n<p>We swam every day.</p>', 2, 'No width and height, so no space is saved for it.'),
        tokens('Lazy map', 'Make a lazy-loading image of the map.', ['<img', 'src="map.png"', 'alt="Island map"', 'loading="lazy"', '>'], ['lazy="true"', 'load="lazy"'], 'loading="lazy" is the attribute.'),
        web('Size it', 'Give the image width="400" and height="300".', 'html', '<img src="dog.jpg" alt="A puppy">', '', '<img src="dog.jpg" alt="A puppy" width="400" height="300">',
          [{ label: 'width', selector: 'img', attr: ['width', '400'] }, { label: 'height', selector: 'img', attr: ['height', '300'] }], ['width="400" height="300"']),
        web('Lazy gallery', 'Make every image in the gallery lazy-loading.', 'html',
          '<div class="gallery">\n  <img src="1.jpg" alt="Sunrise" width="200" height="150">\n  <img src="2.jpg" alt="Lake" width="200" height="150">\n  <img src="3.jpg" alt="Forest" width="200" height="150">\n</div>', '',
          '<div class="gallery">\n  <img src="1.jpg" alt="Sunrise" width="200" height="150" loading="lazy">\n  <img src="2.jpg" alt="Lake" width="200" height="150" loading="lazy">\n  <img src="3.jpg" alt="Forest" width="200" height="150" loading="lazy">\n</div>',
          [{ label: 'all three lazy', selector: '.gallery img[loading="lazy"]', count: 3 }], ['Add loading="lazy" to each image.']),
        web('Two sizes', 'Add a srcset offering cat-400.jpg at 400w and cat-800.jpg at 800w.', 'html', '<img src="cat-800.jpg" alt="A cat">', '', '<img src="cat-800.jpg" srcset="cat-400.jpg 400w, cat-800.jpg 800w" alt="A cat">',
          [{ label: 'srcset', selector: 'img', attr: ['srcset', 'cat-400.jpg 400w, cat-800.jpg 800w'] }], ['srcset="cat-400.jpg 400w, cat-800.jpg 800w"']),
        web('A well-behaved photo', 'Make one image (src="photo-800.jpg") with alt text, width 800, height 600, loading="lazy", and a srcset of photo-400.jpg 400w and photo-800.jpg 800w.', 'html', '<!-- the photo -->\n', '',
          '<img src="photo-800.jpg" srcset="photo-400.jpg 400w, photo-800.jpg 800w" alt="Kids flying a kite on a hill" width="800" height="600" loading="lazy">',
          [{ label: 'alt text', selector: 'img', attr: ['alt', '*'] }, { label: 'width', selector: 'img', attr: ['width', '800'] }, { label: 'height', selector: 'img', attr: ['height', '600'] },
            { label: 'lazy', selector: 'img[loading="lazy"]' }, { label: 'srcset', selector: 'img', attr: ['srcset', 'photo-400.jpg 400w, photo-800.jpg 800w'] }],
          ['Every attribute goes in the one <img> tag.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a recipe page', key: 14,
      lesson: [
        slide('Project: a recipe page that could go on a real cooking website, using semantic tags, media, lists, a table and a form.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['a menu', 'an article with a header', 'a photo with a caption', 'ingredients and method', 'a nutrition table', 'a rating form', 'a tip in an aside'] }),
        slide('Think about who reads it: someone cooking, a screen reader, a search engine. Clear structure helps all three.'),
      ],
      tasks: [
        quiz('Who it is for', 'Why use article, figure and table instead of divs everywhere?', undefined, ['Screen readers and search engines understand what each part is', 'It looks nicer', 'It is shorter to type', 'Divs are not allowed'], 0, 'Meaningful tags describe the page, not just its boxes.',
          { teach: 'Build the page in steps, using the tag that says what each part is.' }),
        web('Step 1: the menu', 'Make a <nav> menu with links to Home (/) and Recipes (/recipes), with Recipes marked as the current page.', 'html', '<!-- the recipe page -->\n', '', recipe(1),
          [{ label: 'two links', selector: 'nav ul li a', count: 2 }, { label: 'Recipes is current', selector: 'nav a[aria-current="page"]', text: 'Recipes' }], ['nav > ul > li > a.', 'aria-current="page" on Recipes.']),
        web('Step 2: the article', 'Below the menu, add <main> with an <article> whose <header> has an <h1> (the recipe name) and a <p>.', 'html', recipe(1), '', recipe(2),
          [{ label: 'title in the article header', selector: 'main article header h1' }, { label: 'a line under it', selector: 'article header p' }], ['main > article > header.']),
        web('Step 3: the photo', 'In the article, after the header, add a <figure> with an image (alt, width, height) and a <figcaption>.', 'html', recipe(2), '', recipe(3),
          [{ label: 'image with alt', selector: 'article figure img', attr: ['alt', '*'] }, { label: 'sized', selector: 'figure img', attr: ['height', '400'] }, { label: 'caption', selector: 'figure figcaption' }],
          ['<figure><img …><figcaption>…</figcaption></figure>', 'Use width="600" height="400".']),
        web('Step 4: ingredients and method', 'Add an h2 Ingredients with a <ul> of 3 items, and an h2 Method with an <ol> of 3 steps.', 'html', recipe(3), '', recipe(4),
          [{ label: 'three ingredients', selector: 'article ul li', count: 3 }, { label: 'three steps', selector: 'article ol li', count: 3 }], ['ul for ingredients, ol for steps.']),
        quiz('ul or ol?', 'Why are the ingredients a <ul> but the steps an <ol>?', undefined, ['The order of ingredients doesn’t matter, but the steps must be followed in order', 'Lists must alternate', 'ol is for numbers only', 'It looks better'], 0,
          'Choose the list that matches the meaning.'),
        web('Step 5: nutrition', 'Add a table with the caption Nutrition, a <thead> row (Per pancake, Amount) and two <tbody> rows.', 'html', recipe(4), '', recipe(5),
          [{ label: 'caption', selector: 'table caption', text: 'Nutrition' }, { label: 'two headings', selector: 'table thead th', count: 2 }, { label: 'two rows', selector: 'table tbody tr', count: 2 }], ['caption, thead, tbody.']),
        web('Step 6: rating', 'Add a form with a <fieldset> and <legend>, three radio buttons named stars (values 1 to 3), and a button that says Rate.', 'html', recipe(5), '', recipe(6),
          [{ label: 'fieldset with legend', selector: 'form fieldset legend' }, { label: 'three radios', selector: 'input[type="radio"][name="stars"]', count: 3 }, { label: 'Rate button', selector: 'form button', text: 'Rate' }],
          ['The radios share name="stars".', 'Wrap each in a <label>.']),
        spot('Caption outside', 'Tap the line in the wrong place.', '<figure>\n  <img src="p.jpg" alt="Pancakes">\n</figure>\n<figcaption>Golden pancakes</figcaption>', 4, 'figcaption must be inside the figure.'),
        web('The finished page', 'Finish the page: inside <main>, after the article, add an <aside> with an <h3> Tip and a <p>.', 'html', recipe(6), '', recipe(7),
          [{ label: 'menu', selector: 'nav a[aria-current="page"]' }, { label: 'figure', selector: 'article figure figcaption' }, { label: 'steps', selector: 'article ol li', count: 3 },
            { label: 'table', selector: 'table tbody tr', count: 2 }, { label: 'rating', selector: 'input[name="stars"]', count: 3 }, { label: 'the tip', selector: 'main aside h3', text: 'Tip' }],
          ['The aside goes after </article> but before </main>.'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 9, 3, 10, 4, 11, 5, 6, 13, 12, 14, 7],
};
