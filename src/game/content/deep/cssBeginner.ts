import type { Deepening } from '../kit.ts';
import { quiz, slide, spot, tokens, web } from '../kit.ts';

const NAVY = 'rgb(0, 0, 128)', WHITE = 'rgb(255, 255, 255)', GOLD = 'rgb(255, 215, 0)';

// The club page for the project: fixed HTML, styled step by step.
const CLUB = '<header class="top">\n  <h1>Robot Club</h1>\n  <nav class="menu"><a href="/">Home</a> <a href="/join">Join</a></nav>\n</header>\n<main class="page">\n  <div class="card">\n    <img class="photo" src="robot.jpg" alt="Our robot, Bolt">\n    <h2>Meet Bolt</h2>\n    <p>Bolt can climb stairs!</p>\n    <a class="btn" href="/join">Join us</a>\n  </div>\n</main>';
const S1 = 'body {\n  font-family: Arial, sans-serif;\n  background: #f4efe4;\n}\n';
const S2 = S1 + '.top {\n  background: navy;\n  color: white;\n  padding: 16px;\n}\n.menu a {\n  color: white;\n  text-decoration: none;\n  margin-right: 12px;\n}\n';
const S3 = S2 + '.page {\n  max-width: 600px;\n  margin: 0 auto;\n}\n';
const S4 = S3 + '.card {\n  background: white;\n  padding: 1rem;\n  border-radius: 12px;\n  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);\n}\n';
const S5 = S4 + '.photo {\n  width: 100%;\n  height: 180px;\n  object-fit: cover;\n  border-radius: 8px;\n}\n';
const S6 = S5 + '.btn {\n  display: inline-block;\n  background: gold;\n  color: black;\n  padding: 10px 20px;\n  border-radius: 8px;\n  text-decoration: none;\n  transition: transform 0.2s;\n}\n.btn:hover,\n.btn:focus {\n  transform: scale(1.05);\n}\n';

/** CSS Beginner, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cssBeginnerDeep: Deepening = {
  title: 'CSS Basics in 14 Days',
  summary: 'Make pages look great: selectors, colours, units, the box model, text, lists, borders, images, layout, flexbox and hover effects, ending with a fully styled club page.',
  extra: {
    1: {
      slides: [slide('Separate selectors with commas to give several of them the same style in one rule.', undefined, 'h1, h2 {\n  color: navy;\n}')],
      tasks: [
        quiz('Grouping', 'What does h1, h2 { color: navy; } do?', undefined, ['Makes both h1 and h2 navy', 'Only styles h2s inside h1s', 'Nothing', 'Only the first h1'], 0, 'A comma means "and also".'),
        quiz('Class or id', 'Which selector picks every element with class="tip"?', undefined, ['.tip', '#tip', 'tip', '*tip'], 0, 'A dot for classes, a # for ids.'),
        web('Both headings', 'Make the h1 and the h2 navy with ONE rule.', 'css', '<h1>Club</h1>\n<h2>News</h2>', '', 'h1, h2 {\n  color: navy;\n}',
          [{ label: 'h1 navy', selector: 'h1', style: ['color', NAVY] }, { label: 'h2 navy', selector: 'h2', style: ['color', NAVY] }], ['h1, h2 { … }']),
      ],
    },
    2: {
      slides: [slide('Spacing shorthands: one value sets all four sides; two values set top and bottom, then left and right; four go clockwise from the top.', { kind: 'boxes', boxes: [['padding: 10px', 'all sides'], ['padding: 10px 30px', 'top/bottom, left/right'], ['margin: 1px 2px 3px 4px', 'top, right, bottom, left']] })],
      tasks: [
        quiz('Two values', 'What does margin: 10px 20px; set?', undefined, ['10px top and bottom, 20px left and right', '10px left, 20px right', '10px all round, then 20px more', 'Only the top'], 0, 'First value: top and bottom. Second: the sides.'),
        quiz('Clockwise', 'In margin: 1px 2px 3px 4px, which order are the sides?', undefined, ['Top, right, bottom, left', 'Left, right, top, bottom', 'Top, bottom, left, right', 'Any order'], 0, 'Clockwise from the top, like a clock.'),
        web('Shorthand', 'Give .box padding of 10px top and bottom and 30px left and right, in one padding rule.', 'css', '<div class="box">Hi</div>', '', '.box {\n  padding: 10px 30px;\n}',
          [{ label: '10px top', selector: '.box', style: ['padding-top', '10px'] }, { label: '30px sides', selector: '.box', style: ['padding-left', '30px'] }], ['padding: 10px 30px;']),
      ],
    },
    3: {
      slides: [slide('In a flex row, justify-content spaces items along the row, and align-items lines them up from top to bottom.', { kind: 'boxes', boxes: [['justify-content: space-between', 'ends at the edges'], ['align-items: center', 'middle, top to bottom']] })],
      tasks: [
        quiz('Up and down', 'In a flex row, which property centres items from top to bottom?', undefined, ['align-items: center', 'justify-content: center', 'text-align: center', 'vertical: middle'], 0, 'align-items works across the row.'),
        quiz('Space between', 'What does justify-content: space-between do?', undefined, ['Pushes the first and last items to the edges with equal gaps between', 'Centres everything', 'Adds padding', 'Stacks the items'], 0, 'The leftover space goes between the items.'),
        web('Line them up', 'Make .bar a flex row whose items are centred top to bottom.', 'css', '<div class="bar"><span>Logo</span><button>Go</button></div>', '', '.bar {\n  display: flex;\n  align-items: center;\n}',
          [{ label: 'flex', selector: '.bar', style: ['display', 'flex'] }, { label: 'centred', selector: '.bar', style: ['align-items', 'center'] }], ['display: flex; align-items: center;']),
      ],
    },
    4: {
      slides: [slide('text-transform and letter-spacing change how words look without touching the HTML.', undefined, '.label {\n  text-transform: uppercase;\n  letter-spacing: 2px;\n}')],
      tasks: [
        quiz('Capitals', 'Which makes text show in capitals?', undefined, ['text-transform: uppercase', 'font-style: caps', 'text-case: upper', 'font-weight: caps'], 0, 'The HTML still says "new"; CSS just shows it as NEW.'),
        quiz('Back-up fonts', 'Why list several fonts, like font-family: Verdana, Arial, sans-serif?', undefined, ['If the first isn’t available, the browser tries the next', 'To mix them together', 'To make text bigger', 'It is required'], 0, 'The last one is a general family that always exists.'),
        web('Label style', 'Make .label upper case with 2px letter-spacing.', 'css', '<span class="label">new</span>', '', '.label {\n  text-transform: uppercase;\n  letter-spacing: 2px;\n}',
          [{ label: 'uppercase', selector: '.label', style: ['text-transform', 'uppercase'] }, { label: 'spacing', selector: '.label', style: ['letter-spacing', '2px'] }], ['Two properties.']),
      ],
    },
    5: {
      slides: [slide('A border needs a style to show at all. You can also give just one side a border, like a line under a heading.', undefined, 'h2 {\n  border-bottom: 3px solid gold;\n}')],
      tasks: [
        quiz('One side', 'Which puts a line only under a heading?', undefined, ['border-bottom: 2px solid black', 'border: bottom', 'underline: 2px', 'border-under: 2px'], 0, 'border-top, border-right, border-bottom and border-left style one side.'),
        quiz('The must-have part', 'Which part of border: 3px solid red must be there for the border to show?', undefined, ['The style (solid)', 'The width', 'The colour', 'None of them'], 0, 'Without a style the border is "none".'),
        web('Underlined heading', 'Give the h2 a bottom border: 3px solid gold.', 'css', '<h2>Results</h2>', '', 'h2 {\n  border-bottom: 3px solid gold;\n}',
          [{ label: '3px', selector: 'h2', style: ['border-bottom-width', '3px'] }, { label: 'solid', selector: 'h2', style: ['border-bottom-style', 'solid'] }, { label: 'gold', selector: 'h2', style: ['border-bottom-color', GOLD] }], ['border-bottom: 3px solid gold;']),
      ],
    },
    6: {
      slides: [slide('display: none removes an element completely; visibility: hidden hides it but keeps its space. inline-block sits in a line but can still have a width and height.', { kind: 'boxes', boxes: [['display: none', 'gone, no space'], ['visibility: hidden', 'invisible, space kept'], ['display: inline-block', 'in a line, with a size']] })],
      tasks: [
        quiz('Keep the space', 'Which hides an element but keeps its space?', undefined, ['visibility: hidden', 'display: none', 'opacity: 1', 'hidden: true'], 0, 'The gap stays where it was.'),
        quiz('inline-block', 'What does display: inline-block allow?', undefined, ['Sitting in a line AND having a width and height', 'Only one per line', 'Hiding the element', 'Nothing new'], 0, 'Plain inline elements ignore width and height.'),
        web('Tiles in a row', 'Make the .tile spans inline-block and 80px wide.', 'css', '<span class="tile">A</span><span class="tile">B</span>', '', '.tile {\n  display: inline-block;\n  width: 80px;\n}',
          [{ label: 'inline-block', selector: '.tile', style: ['display', 'inline-block'] }, { label: '80px', selector: '.tile', style: ['width', '80px'] }], ['display: inline-block; width: 80px;']),
      ],
    },
  },
  days: [
    // ───────────────────────── Where CSS lives ─────────────────────────
    {
      title: 'Where CSS lives', key: 8,
      lesson: [
        slide('CSS can live in three places: a separate file linked from the head (best), a <style> block, or a style attribute on one tag.', undefined, '<link rel="stylesheet" href="style.css">\n<style>\n  p { color: teal; }\n</style>\n<p style="color: tomato;">Just me</p>'),
        slide('A separate file can style every page of a website. Change one line and the whole site changes.'),
        slide('A space between selectors means "inside": nav a picks links inside a nav, and no other links.', undefined, 'nav a {\n  color: white;\n}\n/* links in paragraphs are left alone */'),
        slide('Comments go between /* and */. The browser ignores them; they are notes for people.', undefined, '/* Colours for the menu */\nnav { background: navy; }'),
      ],
      tasks: [
        quiz('Best place', 'Where is the best place for a website’s CSS?', undefined, ['A separate .css file linked from every page', 'A style attribute on every tag', 'Inside each paragraph', 'In the title'], 0, 'One file, one place to change things.',
          { teach: { text: 'Most CSS lives in a .css file, linked from the head.', code: '<link rel="stylesheet" href="style.css">' } }),
        quiz('Inside', 'What does .menu a { … } style?', undefined, ['Links inside elements with the class menu', 'Elements with the class menu and the tag a', 'Every link', 'Only the menu'], 0, 'The space means "inside".'),
        quiz('Comments', 'Which is a CSS comment?', undefined, ['/* note */', '// note', '<!-- note -->', '# note'], 0, 'CSS only understands /* … */.'),
        quiz('Linking', 'Which tag links a stylesheet?', undefined, ['<link rel="stylesheet" href="style.css">', '<style src="style.css">', '<css href="style.css">', '<script src="style.css">'], 0, 'A link with rel="stylesheet".'),
        spot('HTML comment', 'Tap the line CSS doesn’t understand.', 'p {\n  <!-- make it teal -->\n  color: teal;\n}', 2, 'CSS comments are /* … */, not <!-- -->.'),
        tokens('Menu links', 'Make links inside the nav white.', ['nav a', '{', 'color: white;', '}'], ['nav.a', 'nav, a'], 'nav a (with a space) means links inside the nav.'),
        web('Style attribute', 'Use a style attribute on the paragraph to make its text tomato.', 'html', '<p>Hot!</p>', '', '<p style="color: tomato;">Hot!</p>', [{ label: 'tomato', selector: 'p', style: ['color', 'rgb(255, 99, 71)'] }],
          ['style="color: tomato;"']),
        web('A style block', 'Add a <style> block that makes every h1 teal.', 'html', '<h1>Ocean</h1>', '', '<style>\n  h1 { color: teal; }\n</style>\n<h1>Ocean</h1>', [{ label: 'teal', selector: 'h1', style: ['color', 'rgb(0, 128, 128)'] }],
          ['<style> h1 { color: teal; } </style>']),
        web('Only the menu', 'Give the nav a navy background, and make only the links inside it white.', 'css', '<nav><a href="/">Home</a></nav>\n<p>Read the <a href="/rules">rules</a>.</p>', '',
          'nav {\n  background: navy;\n}\nnav a {\n  color: white;\n}',
          [{ label: 'menu link white', selector: 'nav a', style: ['color', WHITE] }, { label: 'nav navy', selector: 'nav', style: ['background-color', NAVY] }, { label: 'other link unchanged', selector: 'p a', style: ['color', 'rgb(0, 0, 238)'] }],
          ['nav { … } and nav a { … }']),
        web('Notes', 'Make the h1 navy, the .note paragraphs italic, and the links inside .note green.', 'css', '<h1>Notes</h1>\n<p class="note">Bring <a href="/kit">your kit</a>.</p>\n<p>No note here.</p>', '',
          'h1 {\n  color: navy;\n}\n.note {\n  font-style: italic;\n}\n.note a {\n  color: green;\n}',
          [{ label: 'navy title', selector: 'h1', style: ['color', NAVY] }, { label: 'italic note', selector: '.note', style: ['font-style', 'italic'] }, { label: 'green link', selector: '.note a', style: ['color', 'rgb(0, 128, 0)'] },
            { label: 'other paragraph normal', selector: 'p:not(.note)', style: ['font-style', 'normal'] }],
          ['Three rules.', '.note a means links inside a note.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Colours ─────────────────────────
    {
      title: 'Colours in depth', key: 9,
      lesson: [
        slide('Colours can be names, hex codes, rgb() or hsl(). They all mix red, green and blue light.', { kind: 'boxes', boxes: [['tomato', 'a name'], ['#ff6347', 'hex: red, green, blue in pairs'], ['rgb(255, 99, 71)', '0 to 255 each'], ['hsl(9, 100%, 64%)', 'hue, saturation, lightness']] }),
        slide('In hex, each pair goes from 00 (none) to ff (full). #ff0000 is pure red, #000000 is black, #ffffff is white.'),
        slide('A fourth value makes a colour see-through: rgba(0, 0, 0, 0.5) is half-transparent black. opacity fades a whole element, children and all.', undefined, '.shade { background: rgba(0, 0, 0, 0.5); }\n.ghost { opacity: 0.4; }'),
      ],
      tasks: [
        quiz('Pure red', 'Which hex code is pure red?', undefined, ['#ff0000', '#00ff00', '#0000ff', '#000000'], 0, 'Full red (ff), no green (00), no blue (00).',
          { teach: { text: 'Hex colours are three pairs: red, green, blue, from 00 to ff.', code: 'color: #ff8800; /* orange */' } }),
        quiz('White', 'What colour is rgb(255, 255, 255)?', undefined, ['White', 'Black', 'Grey', 'Red'], 0, 'All three colours of light at full: white.'),
        quiz('See-through', 'What does the 0.5 in rgba(0, 0, 0, 0.5) mean?', undefined, ['Half transparent', 'Half as dark', '50% red', 'Nothing'], 0, 'The fourth value is alpha: 0 invisible, 1 solid.'),
        quiz('Hue', 'In hsl(120, 100%, 50%), what does 120 choose?', undefined, ['The hue: a spot on the colour wheel (green)', 'The brightness', 'The size', 'The transparency'], 0, '0 is red, 120 green, 240 blue.'),
        quiz('opacity: 0', 'What does opacity: 0 do?', undefined, ['Makes the element invisible, though it still takes up space', 'Removes it', 'Makes it black', 'Nothing'], 0, 'It is still there, just fully transparent.'),
        spot('Bad hex', 'Tap the line with a colour the browser can’t read.', 'h1 { color: #ff8800; }\np { color: #ggg000; }', 2, 'Hex digits only go 0–9 and a–f.'),
        web('Hex orange', 'Make .sun the colour #ff8800.', 'css', '<p class="sun">Sunny</p>', '', '.sun {\n  color: #ff8800;\n}', [{ label: 'orange', selector: '.sun', style: ['color', 'rgb(255, 136, 0)'] }], ['color: #ff8800;']),
        web('rgb', 'Give .box the background colour rgb(46, 125, 50).', 'css', '<div class="box">Box</div>', '', '.box {\n  background: rgb(46, 125, 50);\n}', [{ label: 'background', selector: '.box', style: ['background-color', 'rgb(46, 125, 50)'] }],
          ['background: rgb(46, 125, 50);']),
        web('Shade', 'Give .overlay a half-transparent black background.', 'css', '<div class="overlay">Paused</div>', '', '.overlay {\n  background: rgba(0, 0, 0, 0.5);\n}', [{ label: 'see-through black', selector: '.overlay', style: ['background-color', 'rgba(0, 0, 0, 0.5)'] }],
          ['rgba(0, 0, 0, 0.5)']),
        web('Fade and pick', 'Make .ghost 40% visible with opacity, and make .alert pure red using hsl(0, 100%, 50%).', 'css', '<p class="ghost">Boo</p>\n<p class="alert">Stop!</p>', '',
          '.ghost {\n  opacity: 0.4;\n}\n.alert {\n  color: hsl(0, 100%, 50%);\n}', [{ label: 'faded', selector: '.ghost', style: ['opacity', '0.4'] }, { label: 'red', selector: '.alert', style: ['color', 'rgb(255, 0, 0)'] }],
          ['opacity: 0.4;', 'color: hsl(0, 100%, 50%);'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Units ─────────────────────────
    {
      title: 'Sizes and units', key: 10,
      lesson: [
        slide('px is a fixed size. % is a share of the parent. em is relative to the element’s own font size, and rem to the page’s font size (usually 16px).', {
          kind: 'boxes', boxes: [['16px', 'fixed'], ['50%', 'half the parent'], ['2em', '2 × this font size'], ['1.5rem', '1.5 × 16px = 24px']],
        }),
        slide('Use rem for text: if someone chooses a bigger default font, everything grows with it.', undefined, 'h1 { font-size: 2.5rem; }  /* 40px normally */'),
        slide('max-width stops a box getting too wide on big screens; min-height stops it getting too short.', undefined, '.page { max-width: 600px; }\n.card { min-height: 120px; }'),
      ],
      tasks: [
        quiz('rem', 'If the page font is 16px, how big is 2rem?', undefined, ['32px', '2px', '16px', '18px'], 0, '2 × 16px.', { teach: { text: 'rem = a multiple of the page’s font size (16px by default).', code: 'p { font-size: 1.25rem; } /* 20px */' } }),
        quiz('em', 'A box has font-size 20px. How much is padding: 1.5em?', undefined, ['30px', '24px', '15px', '1.5px'], 0, '1.5 × the box’s own 20px.'),
        quiz('Too wide', 'Which stops a column of text getting wider than 600px?', undefined, ['max-width: 600px', 'width: 600px', 'min-width: 600px', 'height: 600px'], 0, 'It can be narrower, never wider.'),
        quiz('Better for text', 'Why is rem better than px for text?', undefined, ['It grows when someone chooses a bigger default font', 'It is shorter to type', 'It is always bigger', 'It loads faster'], 0, 'People who need bigger text get it.'),
        spot('No unit', 'Tap the line the browser ignores.', '.card {\n  width: 200;\n  height: 100px;\n}', 2, 'Lengths need a unit: 200px.'),
        tokens('A capped column', 'Stop .page getting wider than 700px.', ['.page', '{', 'max-width: 700px;', '}'], ['max-width: 700;', 'width-max: 700px;'], 'max-width, with a unit.'),
        web('Big title', 'Make the h1 3rem.', 'css', '<h1>Hello</h1>', '', 'h1 {\n  font-size: 3rem;\n}', [{ label: '48px', selector: 'h1', style: ['font-size', '48px'] }], ['font-size: 3rem;']),
        web('Relative padding', 'Give .note font-size 20px and padding 1em.', 'css', '<p class="note">Note</p>', '', '.note {\n  font-size: 20px;\n  padding: 1em;\n}',
          [{ label: '20px text', selector: '.note', style: ['font-size', '20px'] }, { label: 'padding 1em = 20px', selector: '.note', style: ['padding-top', '20px'] }], ['padding: 1em; follows the font size.']),
        web('Not too wide', 'Give .page max-width 600px and min-height 200px.', 'css', '<div class="page">Text</div>', '', '.page {\n  max-width: 600px;\n  min-height: 200px;\n}',
          [{ label: 'max width', selector: '.page', style: ['max-width', '600px'] }, { label: 'min height', selector: '.page', style: ['min-height', '200px'] }], ['Two properties.']),
        web('Card sizes', 'Style .card: width 250px, padding 1rem, font-size 1.25rem and max-width 100%.', 'css', '<div class="card">Card</div>', '',
          '.card {\n  width: 250px;\n  padding: 1rem;\n  font-size: 1.25rem;\n  max-width: 100%;\n}',
          [{ label: 'width', selector: '.card', style: ['width', '250px'] }, { label: 'padding 16px', selector: '.card', style: ['padding-top', '16px'] }, { label: 'text 20px', selector: '.card', style: ['font-size', '20px'] },
            { label: 'max width', selector: '.card', style: ['max-width', '100%'] }],
          ['1rem = 16px; 1.25rem = 20px.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Lists and links ─────────────────────────
    {
      title: 'Styling lists and links', key: 11,
      lesson: [
        slide('list-style-type changes the bullets: disc, circle, square, decimal… or none to remove them.', undefined, 'ul.menu {\n  list-style-type: none;\n  padding: 0;\n}'),
        slide('Make list items sit side by side with display: inline-block, and you have a menu bar.', undefined, '.menu li {\n  display: inline-block;\n  margin-right: 12px;\n}'),
        slide('text-decoration: none removes a link’s underline; cursor: pointer shows the pointing hand. :hover styles a link while the mouse is over it.', undefined, 'a {\n  text-decoration: none;\n}\na:hover {\n  text-decoration: underline;\n}'),
      ],
      tasks: [
        quiz('No bullets', 'Which removes the bullets from a list?', undefined, ['list-style-type: none', 'bullets: off', 'display: none', 'text-decoration: none'], 0, 'display: none would hide the whole list!',
          { teach: { text: 'list-style-type sets the bullets; none removes them.', code: 'ul { list-style-type: none; }' } }),
        quiz('Squares', 'Which makes square bullets?', undefined, ['list-style-type: square', 'bullet: square', 'list-style: box', 'shape: square'], 0, 'square, circle and disc are bullet shapes.'),
        quiz('Hover', 'When does a:hover apply?', undefined, ['While the mouse is over the link', 'After it has been clicked', 'Always', 'Only on phones'], 0, 'It switches off again when the mouse leaves.'),
        quiz('The hand', 'Which shows the pointing-hand cursor?', undefined, ['cursor: pointer', 'cursor: hand', 'pointer: yes', 'mouse: hand'], 0, 'It tells people "you can click this".'),
        spot('Wrong property', 'The underline won’t go away. Tap the line.', 'a {\n  font-decoration: none;\n}', 2, 'It’s text-decoration, not font-decoration.'),
        tokens('Side by side', 'Put the menu items side by side.', ['.menu li', '{', 'display: inline-block;', '}'], ['display: block;', 'display: none;'], 'inline-block sits in a line.'),
        web('Plain list', 'Remove the bullets from ul.menu and set its padding to 0.', 'css', '<ul class="menu"><li>Home</li><li>Shop</li></ul>', '', '.menu {\n  list-style-type: none;\n  padding: 0;\n}',
          [{ label: 'no bullets', selector: '.menu', style: ['list-style-type', 'none'] }, { label: 'no padding', selector: '.menu', style: ['padding-left', '0px'] }], ['Two properties on .menu.']),
        web('Square bullets', 'Give the .todo list square bullets.', 'css', '<ul class="todo"><li>Read</li><li>Run</li></ul>', '', '.todo {\n  list-style-type: square;\n}', [{ label: 'square', selector: '.todo', style: ['list-style-type', 'square'] }],
          ['list-style-type: square;']),
        web('Clean links', 'Remove the underline from links and give them cursor: pointer.', 'css', '<a href="/">Home</a>', '', 'a {\n  text-decoration: none;\n  cursor: pointer;\n}',
          [{ label: 'no underline', selector: 'a', style: ['text-decoration-line', 'none'] }, { label: 'pointer', selector: 'a', style: ['cursor', 'pointer'] }], ['text-decoration: none;']),
        web('Menu bar', 'Turn .menu into a bar: no bullets, padding 0, items inline-block with margin-right 16px, and links without an underline.', 'css',
          '<ul class="menu">\n  <li><a href="/">Home</a></li>\n  <li><a href="/games">Games</a></li>\n</ul>', '',
          '.menu {\n  list-style-type: none;\n  padding: 0;\n}\n.menu li {\n  display: inline-block;\n  margin-right: 16px;\n}\n.menu a {\n  text-decoration: none;\n}',
          [{ label: 'no bullets', selector: '.menu', style: ['list-style-type', 'none'] }, { label: 'no padding', selector: '.menu', style: ['padding-left', '0px'] }, { label: 'side by side', selector: '.menu li', style: ['display', 'inline-block'] },
            { label: 'gap', selector: '.menu li', style: ['margin-right', '16px'] }, { label: 'no underline', selector: '.menu a', style: ['text-decoration-line', 'none'] }],
          ['Three rules: .menu, .menu li and .menu a.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Images ─────────────────────────
    {
      title: 'Styling images', key: 12,
      lesson: [
        slide('max-width: 100% stops an image being wider than its box, so it shrinks on small screens instead of spilling out.', undefined, 'img {\n  max-width: 100%;\n  height: auto;\n}'),
        slide('object-fit: cover fills a fixed-size box with the picture, cropping the edges instead of squashing it.', undefined, '.thumb {\n  width: 120px;\n  height: 120px;\n  object-fit: cover;\n}'),
        slide('border-radius: 50% turns a square image into a circle, perfect for profile pictures. Backgrounds can be pictures too, with background-size: cover.', undefined,
          '.avatar { border-radius: 50%; }\n.hero {\n  background-image: url("sky.jpg");\n  background-size: cover;\n}'),
      ],
      tasks: [
        quiz('Shrink to fit', 'Which stops an image spilling out of a narrow screen?', undefined, ['max-width: 100%', 'width: 2000px', 'overflow: image', 'fit: screen'], 0, 'It can never be wider than its box.',
          { teach: { text: 'max-width: 100% keeps images inside their box.', code: 'img { max-width: 100%; }' } }),
        quiz('Squashed', 'A tall photo in a square box looks squashed. Which fixes it by cropping?', undefined, ['object-fit: cover', 'object-fit: fill', 'height: auto', 'border-radius: 50%'], 0, 'cover keeps the shape and crops the edges.'),
        quiz('Circle', 'Which turns a square image into a circle?', undefined, ['border-radius: 50%', 'shape: circle', 'border: round', 'radius: 100px'], 0, 'Half the width rounds every corner into a circle.'),
        quiz('Background fill', 'Which makes a background picture cover the whole box?', undefined, ['background-size: cover', 'background: full', 'background-fit: cover', 'size: 100%'], 0, 'Like object-fit, but for backgrounds.'),
        spot('Missing url()', 'The background picture never shows. Tap the line.', '.hero {\n  background-image: "sky.jpg";\n}', 2, 'Pictures in CSS need url(): background-image: url("sky.jpg");'),
        tokens('Avatar', 'Make .avatar images round.', ['.avatar', '{', 'border-radius: 50%;', '}'], ['border-radius: circle;', 'shape: 50%;'], 'border-radius: 50%.'),
        web('Fit the screen', 'Give every img max-width: 100%.', 'css', '<img src="wide.jpg" alt="A wide beach" width="1200" height="400">', '', 'img {\n  max-width: 100%;\n}', [{ label: 'max width', selector: 'img', style: ['max-width', '100%'] }],
          ['img { max-width: 100%; }']),
        web('Thumbnail', 'Make .thumb 100px wide and 100px tall, with object-fit: cover.', 'css', '<img class="thumb" src="dog.jpg" alt="A dog">', '', '.thumb {\n  width: 100px;\n  height: 100px;\n  object-fit: cover;\n}',
          [{ label: 'cover', selector: '.thumb', style: ['object-fit', 'cover'] }], ['width: 100px; height: 100px; object-fit: cover;']),
        web('Round avatar', 'Make .avatar round, with a 3px solid white border.', 'css', '<img class="avatar" src="me.png" alt="Me" width="80" height="80">', '', '.avatar {\n  border-radius: 50%;\n  border: 3px solid white;\n}',
          [{ label: 'round', selector: '.avatar', style: ['border-top-left-radius', '50%'] }, { label: 'border', selector: '.avatar', style: ['border-top-width', '3px'] }, { label: 'white', selector: '.avatar', style: ['border-top-color', WHITE] }],
          ['border-radius: 50%; border: 3px solid white;']),
        web('Hero banner', 'Style .hero: height 200px, background-size: cover, background-position: center, and white text.', 'css', '<div class="hero" style="background-image: url(sky.jpg)">Welcome</div>', '',
          '.hero {\n  height: 200px;\n  background-size: cover;\n  background-position: center;\n  color: white;\n}',
          [{ label: 'height', selector: '.hero', style: ['height', '200px'] }, { label: 'cover', selector: '.hero', style: ['background-size', 'cover'] }, { label: 'centred', selector: '.hero', style: ['background-position', '50% 50%'] },
            { label: 'white text', selector: '.hero', style: ['color', WHITE] }],
          ['Four properties on .hero.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Hover effects ─────────────────────────
    {
      title: 'Hover effects', key: 13,
      lesson: [
        slide(':hover styles apply while the mouse is over something; :focus applies when it is picked with the keyboard. Give both, so keyboard users see the effect too.', undefined, '.btn:hover,\n.btn:focus {\n  background: gold;\n}'),
        slide('transition makes a change happen smoothly instead of all at once. Say which property changes and how long it takes.', undefined, '.btn {\n  transition: background-color 0.3s;\n}'),
        slide('transform: scale(1.05) makes something 5% bigger without pushing anything around it: a lively hover effect.', undefined, '.card {\n  transition: transform 0.2s;\n}\n.card:hover {\n  transform: scale(1.05);\n}'),
      ],
      tasks: [
        quiz('Keyboard too', 'Why add :focus wherever you add :hover?', undefined, ['Keyboard users can’t hover, so :focus shows them the effect', ':hover needs it to work', 'It is faster', 'Phones need it'], 0, 'Every effect should work with a keyboard.',
          { teach: { text: 'Put the transition on the normal rule and the change on :hover and :focus.', code: '.btn { transition: background-color 0.3s; }\n.btn:hover { background: gold; }' } }),
        quiz('Smooth', 'What does transition: color 0.5s do?', undefined, ['Changes the colour gradually over half a second', 'Waits half a second, then changes', 'Repeats every half second', 'Nothing'], 0, 'The new colour fades in.'),
        quiz('Scale', 'What does transform: scale(2) do?', undefined, ['Draws it twice as big', 'Moves it 2px', 'Makes 2 copies', 'Rotates it'], 0, 'The space it takes in the layout stays the same.'),
        quiz('Where it goes', 'Where should the transition property go?', undefined, ['On the normal rule, so it works both ways', 'Only on :hover', 'On the body', 'In the HTML'], 0, 'Then it also animates back when the mouse leaves.'),
        spot('No time', 'The colour change isn’t smooth. Tap the line.', '.btn {\n  transition: background-color;\n}', 2, 'A transition needs a duration, like 0.3s.'),
        tokens('Hover colour', 'Make .btn gold on hover.', ['.btn:hover', '{', 'background: gold;', '}'], ['.btn.hover', '.btn :hover'], 'No space before the colon.'),
        web('Smooth button', 'Give .btn transition: background-color 0.3s and cursor: pointer.', 'css', '<button class="btn">Go</button>', '', '.btn {\n  transition: background-color 0.3s;\n  cursor: pointer;\n}',
          [{ label: 'what changes', selector: '.btn', style: ['transition-property', 'background-color'] }, { label: '0.3s', selector: '.btn', style: ['transition-duration', '0.3s'] }, { label: 'pointer', selector: '.btn', style: ['cursor', 'pointer'] }],
          ['transition: background-color 0.3s;']),
        web('Growing card', 'Give .card transition: transform 0.2s, and add .card:hover with transform: scale(1.05).', 'css', '<div class="card">Hover me</div>', '', '.card {\n  transition: transform 0.2s;\n}\n.card:hover {\n  transform: scale(1.05);\n}',
          [{ label: 'animates transform', selector: '.card', style: ['transition-property', 'transform'] }, { label: '0.2s', selector: '.card', style: ['transition-duration', '0.2s'] }], ['Two rules: .card and .card:hover.']),
        web('Two at once', 'Make .tag change both color and background-color smoothly over 0.2s.', 'css', '<span class="tag">New</span>', '', '.tag {\n  transition: color 0.2s, background-color 0.2s;\n}',
          [{ label: 'both properties', selector: '.tag', style: ['transition-property', 'color, background-color'] }, { label: 'both durations', selector: '.tag', style: ['transition-duration', '0.2s, 0.2s'] }], ['Separate them with a comma.']),
        web('Fancy button', 'Style .btn: gold background, no border, padding 10px 20px, border-radius 8px, cursor pointer and transition: transform 0.2s. Add .btn:hover and .btn:focus with transform: scale(1.1).', 'css', '<button class="btn">Play</button>', '',
          '.btn {\n  background: gold;\n  border: none;\n  padding: 10px 20px;\n  border-radius: 8px;\n  cursor: pointer;\n  transition: transform 0.2s;\n}\n.btn:hover,\n.btn:focus {\n  transform: scale(1.1);\n}',
          [{ label: 'gold', selector: '.btn', style: ['background-color', GOLD] }, { label: 'no border', selector: '.btn', style: ['border-top-style', 'none'] }, { label: 'padding', selector: '.btn', style: ['padding-left', '20px'] },
            { label: 'rounded', selector: '.btn', style: ['border-top-left-radius', '8px'] }, { label: 'pointer', selector: '.btn', style: ['cursor', 'pointer'] }, { label: 'animates', selector: '.btn', style: ['transition-property', 'transform'] }],
          ['Everything except the scale goes on .btn.', 'The scale goes on .btn:hover, .btn:focus.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: style a club page', key: 14,
      lesson: [
        slide('Project: the HTML for a robot club page is ready. You’ll style it step by step until it looks like a real website.', undefined, CLUB),
        slide('Work from the outside in: the whole page first, then the big areas, then the small details.', { kind: 'list', name: 'the plan', items: ['page font and background', 'header and menu', 'a centred column', 'the card', 'the photo', 'the button'] }),
        slide('After each step, look at the preview. Small steps make mistakes easy to spot.'),
      ],
      tasks: [
        quiz('One stylesheet', 'Why keep all the page’s styles in one stylesheet?', undefined, ['One place to change the whole look', 'Browsers need it', 'It makes the HTML longer', 'It is the only way CSS works'], 0, 'Change the stylesheet and every page that uses it changes.',
          { teach: 'Style from the outside in: page, then areas, then details.' }),
        web('Step 1: the page', 'Give body the font-family Arial, sans-serif and the background #f4efe4.', 'css', CLUB, '', S1,
          [{ label: 'font', selector: 'body', style: ['font-family', 'Arial, sans-serif'] }, { label: 'background', selector: 'body', style: ['background-color', 'rgb(244, 239, 228)'] }], ['body { font-family: …; background: …; }']),
        web('Step 2: header and menu', 'Make .top navy with white text and 16px padding; make the .menu links white, with no underline and margin-right 12px.', 'css', CLUB, S1, S2,
          [{ label: 'navy header', selector: '.top', style: ['background-color', NAVY] }, { label: 'white text', selector: '.top', style: ['color', WHITE] }, { label: 'padding', selector: '.top', style: ['padding-top', '16px'] },
            { label: 'white links', selector: '.menu a', style: ['color', WHITE] }, { label: 'no underline', selector: '.menu a', style: ['text-decoration-line', 'none'] }],
          ['.top { … } and .menu a { … }']),
        web('Step 3: a column', 'Give .page max-width 600px and margin: 0 auto.', 'css', CLUB, S2, S3, [{ label: 'max width', selector: '.page', style: ['max-width', '600px'] }], ['max-width: 600px; margin: 0 auto;']),
        quiz('Centring', 'What does margin: 0 auto do to a box that has a max-width?', undefined, ['Centres it from left to right', 'Removes all its margins', 'Moves it to the top', 'Nothing'], 0, 'auto shares the leftover space equally on both sides.'),
        web('Step 4: the card', 'Make .card white, with padding 1rem, border-radius 12px and box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2).', 'css', CLUB, S3, S4,
          [{ label: 'white', selector: '.card', style: ['background-color', WHITE] }, { label: 'padding', selector: '.card', style: ['padding-top', '16px'] }, { label: 'rounded', selector: '.card', style: ['border-top-left-radius', '12px'] },
            { label: 'shadow', selector: '.card', style: ['box-shadow', 'rgba(0, 0, 0, 0.2) 0px 4px 8px 0px'] }],
          ['Four properties on .card.']),
        web('Step 5: the photo', 'Make .photo width 100%, height 180px, object-fit: cover and border-radius 8px.', 'css', CLUB, S4, S5,
          [{ label: 'cover', selector: '.photo', style: ['object-fit', 'cover'] }, { label: 'rounded', selector: '.photo', style: ['border-top-left-radius', '8px'] }], ['Four properties on .photo.']),
        spot('Shadow syntax', 'The shadow doesn’t show. Tap the line.', '.card {\n  box-shadow: 0 4px 8px rgba(0 0 0 0.2);\n}', 2, 'With spaces, the transparency needs a slash: rgba(0 0 0 / 0.2), or use commas: rgba(0, 0, 0, 0.2).'),
        quiz('Contrast', 'Why white text on the navy header?', undefined, ['Strong contrast makes it easy to read', 'It is required', 'White loads faster', 'Navy only works with white'], 0, 'Light on dark (or dark on light) is easy on everyone’s eyes.'),
        web('Step 6: the button', 'Style .btn: inline-block, gold background, black text, padding 10px 20px, border-radius 8px, no underline and transition: transform 0.2s; plus .btn:hover and .btn:focus with scale(1.05).', 'css', CLUB, S5, S6,
          [{ label: 'inline-block', selector: '.btn', style: ['display', 'inline-block'] }, { label: 'gold', selector: '.btn', style: ['background-color', GOLD] }, { label: 'padding', selector: '.btn', style: ['padding-top', '10px'] },
            { label: 'rounded', selector: '.btn', style: ['border-top-left-radius', '8px'] }, { label: 'no underline', selector: '.btn', style: ['text-decoration-line', 'none'] }, { label: 'animates', selector: '.btn', style: ['transition-property', 'transform'] }],
          ['A link needs inline-block for padding to work all round.', 'The scale goes on :hover and :focus.'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 9, 2, 10, 4, 11, 5, 12, 3, 6, 13, 14, 7],
};
