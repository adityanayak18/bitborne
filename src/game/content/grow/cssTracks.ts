import type { Growth } from '../kit.ts';
import { lines, quiz, slide, spot, tokens, web } from '../kit.ts';

const LIST = '<ul class="list">\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n  <li>Four</li>\n</ul>';

// ─────────────────────── CSS Intermediate ───────────────────────

export const cssIntermediateGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Every element is a box: content, then padding, then border, then margin outside.', { kind: 'boxes', boxes: [['content', 'the text'], ['padding', 'inside space'], ['border', 'the edge'], ['margin', 'outside space']] }),
        slide('By default width is the CONTENT only, so padding and border make the box wider. box-sizing: border-box makes width include them.', { kind: 'page', html: '<div class="a">content-box</div><div class="b">border-box</div>', css: 'div{width:140px;padding:10px;border:4px solid #333;margin:4px;background:#ffe08a}.b{box-sizing:border-box}' }),
        slide('Many sites set * { box-sizing: border-box; } once at the top so sizes are what you expect.'),
      ],
      more: [
        quiz('Total width', 'width: 100px, padding: 10px, border: 2px, normal box-sizing. How wide is it on screen?', undefined, ['100px', '112px', '124px', '120px'], 2, '100 + 10 + 10 + 2 + 2.'),
        quiz('border-box width', 'Same box with box-sizing: border-box?', undefined, ['100px', '124px', '76px', '112px'], 0, 'The 100px now includes padding and border.'),
        quiz('Collapsing', 'Two paragraphs with margin-bottom: 20px and margin-top: 30px. The gap is…', undefined, ['50px', '30px', '20px', '10px'], 1, 'Vertical margins collapse to the larger one.'),
        tokens('Everything', 'Apply border-box to every element.', ['*', '{', 'box-sizing:', 'border-box;', '}'], ['all', 'box-model:'], '* selects everything.'),
        spot('Missing unit', 'Tap the line the browser ignores.', '.card {\n  margin: 16px;\n  padding: 12;\n}', 3, '12 needs a unit.'),
        web('Even spacing', 'Give .card 20px padding and a 10px margin.', 'css', '<div class="card">Hi</div>', '', '.card { padding: 20px; margin: 10px; }',
          [{ label: '20px padding', selector: '.card', style: ['padding-top', '20px'] }, { label: '10px margin', selector: '.card', style: ['margin-top', '10px'] }], ['padding and margin.']),
        web('Sized right', 'Make .box border-box with width 150px and padding 20px.', 'css', '<div class="box">Box</div>', '', '.box { box-sizing: border-box; width: 150px; padding: 20px; }',
          [{ label: 'border-box', selector: '.box', style: ['box-sizing', 'border-box'] }, { label: '150px', selector: '.box', style: ['width', '150px'] }], ['box-sizing: border-box;']),
      ],
    },
    {
      lesson: [
        slide('Flexbox lays children in a row (or column). justify-content spreads them along the row; align-items lines them up across it.', { kind: 'page', html: '<div class="row"><span>A</span><span>B</span><span>C</span></div>', css: '.row{display:flex;justify-content:space-around;align-items:center;height:60px;background:#eee}span{background:#7ee0ff;padding:6px}' }),
        slide('flex: 1 makes an item grow to fill spare space. flex-wrap: wrap lets items move onto the next line.', { kind: 'boxes', boxes: [['flex: 1', 'grow to fill'], ['flex-wrap: wrap', 'new line when full'], ['gap', 'space between']] }),
        slide('flex-direction: column turns the row into a column; then justify-content works top to bottom.'),
      ],
      more: [
        quiz('Grow', 'Which makes a flex item take up the spare space?', undefined, ['width: auto', 'flex: 1', 'grow: yes', 'display: grow'], 1, 'flex: 1.'),
        quiz('Wrap', 'Which lets flex items move onto a new line?', undefined, ['flex-wrap: wrap', 'flex: wrap', 'wrap: true', 'overflow: wrap'], 0, 'flex-wrap.'),
        quiz('Column', 'In flex-direction: column, justify-content works…', undefined, ['left to right', 'top to bottom', 'diagonally', 'not at all'], 1, 'Along the main direction, now vertical.'),
        tokens('Grow item', 'Make .main grow to fill the space.', ['.main', '{', 'flex:', '1;', '}'], ['grow:', 'width: 1;'], 'flex: 1.'),
        spot('Wrong property', 'Tap the line that does nothing.', '.row {\n  display: flex;\n  align-content: center;\n  justify-items: center;\n}', 4, 'justify-items does nothing in flexbox; use justify-content.'),
        web('Sidebar layout', 'Make .page a flex row and .main grow (flex: 1).', 'css', '<div class="page"><aside>Side</aside><div class="main">Main</div></div>', '', '.page { display: flex; }\n.main { flex: 1; }',
          [{ label: 'flex row', selector: '.page', style: ['display', 'flex'] }, { label: 'main grows', selector: '.main', style: ['flex-grow', '1'] }], ['flex: 1 sets flex-grow to 1.']),
        web('Wrapping tags', 'Make .tags a wrapping flex row with an 8px gap.', 'css', '<div class="tags"><span>a</span><span>b</span><span>c</span></div>', '', '.tags { display: flex; flex-wrap: wrap; gap: 8px; }',
          [{ label: 'wraps', selector: '.tags', style: ['flex-wrap', 'wrap'] }, { label: 'gap', selector: '.tags', style: ['row-gap', '8px'] }], ['flex-wrap: wrap;']),
      ],
    },
    {
      lesson: [
        slide('Grid lays things out in rows AND columns. grid-template-columns sets the columns; fr shares the free space.', { kind: 'page', html: '<div class="g"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b></div>', css: '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}b{background:#ffe08a;padding:6px;text-align:center}' }),
        slide('repeat(3, 1fr) makes three equal columns. You can mix sizes: 200px 1fr.', { kind: 'boxes', boxes: [['repeat(3, 1fr)', 'three equal'], ['200px 1fr', 'fixed + the rest']] }),
        slide('An item can span several columns with grid-column: span 2.'),
      ],
      more: [
        quiz('fr', 'What is 1fr?', undefined, ['1 pixel', 'one share of the free space', '1 font size', '1% of the page'], 1, 'fr = fraction.'),
        quiz('Span', 'Which makes an item two columns wide?', undefined, ['width: 2', 'grid-column: span 2', 'colspan: 2', 'grid: 2'], 1, 'grid-column: span 2.'),
        quiz('Mixed columns', 'grid-template-columns: 100px 1fr in a 400px box gives columns of…', undefined, ['100px and 300px', '200px and 200px', '100px and 100px', '400px and 0'], 0, 'The fr takes what is left.'),
        tokens('Three columns', 'Make three equal columns.', ['grid-template-columns:', 'repeat(3, 1fr);'], ['columns: 3;', 'repeat(1fr, 3);'], 'repeat(count, size).'),
        spot('Not a grid', 'The columns do not appear. Tap the missing piece.', '.gallery {\n  grid-template-columns: repeat(2, 1fr);\n  gap: 8px;\n}', 1, 'It needs display: grid;.'),
        web('Fixed columns', 'Make .g a grid with columns 100px 100px and a 10px gap.', 'css', '<div class="g"><div>a</div><div>b</div></div>', '', '.g { display: grid; grid-template-columns: 100px 100px; gap: 10px; }',
          [{ label: 'grid', selector: '.g', style: ['display', 'grid'] }, { label: 'columns', selector: '.g', style: ['grid-template-columns', '100px 100px'] }, { label: 'gap', selector: '.g', style: ['column-gap', '10px'] }], ['grid-template-columns: 100px 100px;']),
        web('Wide item', 'Make .wide span 2 columns.', 'css', '<div style="display:grid;grid-template-columns:repeat(3,1fr)"><div class="wide">wide</div><div>x</div></div>', '', '.wide { grid-column: span 2; }',
          [{ label: 'spans 2', selector: '.wide', style: ['grid-column-start', 'span 2'] }], ['grid-column: span 2;']),
      ],
    },
  ],
  added: [
    {
      title: 'Positioning',
      lesson: [
        slide('position: relative nudges an element from where it would be. absolute places it inside the nearest positioned parent.', { kind: 'page', html: '<div class="card">Card<span class="badge">NEW</span></div>', css: '.card{position:relative;background:#ffe08a;padding:20px;width:120px}.badge{position:absolute;top:4px;right:4px;background:tomato;color:white;font-size:10px;padding:2px 4px}' }),
        slide('fixed sticks to the screen even when you scroll. sticky sticks once you scroll past it.', { kind: 'boxes', boxes: [['relative', 'nudge'], ['absolute', 'pin inside a parent'], ['fixed', 'pin to the screen'], ['sticky', 'stick when scrolled to']] }),
        slide('z-index decides which overlapping element is on top. It only works on positioned elements.'),
      ],
      tasks: [
        quiz('Pin a badge', 'To pin a badge in a card’s corner, the card should be…', undefined, ['position: absolute', 'position: relative', 'display: none', 'float: right'], 1, 'The badge is absolute inside a relative card.'),
        quiz('Screen', 'Which keeps a chat button in the same screen spot while scrolling?', undefined, ['relative', 'fixed', 'static', 'absolute'], 1, 'fixed.'),
        quiz('On top', 'Which property puts one element above another?', undefined, ['top', 'z-index', 'layer', 'order'], 1, 'z-index.'),
        quiz('Sticky header', 'position: sticky; top: 0 does what?', undefined, ['Hides the header', 'Sticks it to the top once you scroll to it', 'Centres it', 'Nothing'], 1, 'Sticky.'),
        tokens('Corner', 'Pin .badge to the top-right corner.', ['.badge', '{', 'position: absolute;', 'top: 0;', 'right: 0;', '}'], ['position: corner;', 'left: 100%;'], 'absolute + top + right.'),
        spot('z-index ignored', 'The menu stays behind. Tap the missing piece.', '.menu {\n  z-index: 10;\n  background: white;\n}', 1, 'z-index needs a position (e.g. position: relative).'),
        lines('Sticky bar', 'Make .bar stick to the top.', ['.bar {', '  position: sticky;', '  top: 0;', '}'], ['  position: stick;'], 'sticky + top.'),
        web('Relative parent', 'Make .card relative and .badge absolute.', 'css', '<div class="card">Card<span class="badge">NEW</span></div>', '', '.card { position: relative; }\n.badge { position: absolute; top: 0; right: 0; }',
          [{ label: 'card relative', selector: '.card', style: ['position', 'relative'] }, { label: 'badge absolute', selector: '.badge', style: ['position', 'absolute'] }, { label: 'top 0', selector: '.badge', style: ['top', '0px'] }], ['Two rules.']),
        web('Floating button', 'Make .chat fixed, 16px from the bottom and right.', 'css', '<button class="chat">?</button>', '', '.chat { position: fixed; bottom: 16px; right: 16px; }',
          [{ label: 'fixed', selector: '.chat', style: ['position', 'fixed'] }, { label: 'bottom', selector: '.chat', style: ['bottom', '16px'] }, { label: 'right', selector: '.chat', style: ['right', '16px'] }], ['position: fixed;']),
        web('Layers', 'Give .top position: relative and z-index: 5.', 'css', '<div class="top">Top</div>', '', '.top { position: relative; z-index: 5; }',
          [{ label: 'z-index 5', selector: '.top', style: ['z-index', '5'] }], ['z-index with a position.']),
      ],
    },
    {
      title: 'Units and sizing',
      lesson: [
        slide('px is a fixed size. rem is relative to the page’s base font size (usually 16px), so 2rem is 32px.', { kind: 'boxes', boxes: [['1rem', '16px'], ['1.5rem', '24px'], ['2rem', '32px']] }),
        slide('% is relative to the parent. vw and vh are 1% of the screen width and height.', { kind: 'boxes', boxes: [['50%', 'half the parent'], ['100vw', 'full screen width'], ['100vh', 'full screen height']] }),
        slide('max-width stops something getting too wide; min-height makes sure it is at least so tall.'),
      ],
      tasks: [
        quiz('rem', 'With a 16px base, what is 2rem?', undefined, ['2px', '16px', '32px', '18px'], 2, '2 × 16.'),
        quiz('vh', 'What is 100vh?', undefined, ['100 pixels', 'the full height of the screen', 'the parent height', '100% of the font'], 1, 'vh = viewport height.'),
        quiz('Percent', 'width: 50% is half of…', undefined, ['the screen', 'the parent', 'the font', 'the page height'], 1, 'Percent widths use the parent.'),
        quiz('Accessible text', 'Why use rem for font sizes?', undefined, ['It is shorter', 'It grows when the user enlarges text', 'It is faster', 'It is required'], 1, 'It respects the user’s setting.'),
        tokens('Max width', 'Stop .page getting wider than 60rem.', ['.page', '{', 'max-width:', '60rem;', '}'], ['width-max:', '60;'], 'max-width with a unit.'),
        spot('Wrong unit', 'This text is tiny. Tap the line.', 'p {\n  font-size: 1px;\n}', 2, 'Probably meant 1rem.'),
        lines('Full screen', 'Make .hero at least as tall as the screen.', ['.hero {', '  min-height: 100vh;', '}'], ['  height: 100%;'], 'vh is the viewport.'),
        web('rem text', 'Make h1 font-size 2.5rem (40px).', 'css', '<h1>Title</h1>', '', 'h1 { font-size: 2.5rem; }', [{ label: '40px', selector: 'h1', style: ['font-size', '40px'] }], ['2.5rem']),
        web('Capped', 'Give .page a max-width of 300px.', 'css', '<div class="page">Text</div>', '', '.page { max-width: 300px; }', [{ label: 'max-width', selector: '.page', style: ['max-width', '300px'] }], ['max-width: 300px;']),
        web('Tall enough', 'Give .panel a min-height of 120px.', 'css', '<div class="panel">Hi</div>', '', '.panel { min-height: 120px; }', [{ label: 'min-height', selector: '.panel', style: ['min-height', '120px'] }], ['min-height: 120px;']),
      ],
    },
    {
      title: 'Pseudo-classes',
      lesson: [
        slide('A pseudo-class picks elements in a certain state or position: :hover when the mouse is over, :focus when selected with the keyboard.', undefined, 'a:hover { text-decoration: underline; }\nbutton:focus-visible { outline: 3px solid gold; }'),
        slide(':first-child, :last-child and :nth-child(…) pick by position in the parent.', { kind: 'page', html: '<ul class="l"><li>One</li><li>Two</li><li>Three</li></ul>', css: '.l li:first-child{color:tomato}.l li:last-child{font-weight:bold}' }),
        slide(':nth-child(odd) and :nth-child(even) make zebra stripes for lists and tables.'),
      ],
      tasks: [
        quiz('Mouse over', 'Which pseudo-class applies when the mouse is over an element?', undefined, [':focus', ':hover', ':active', ':over'], 1, ':hover.'),
        quiz('Keyboard focus', 'Which is best for showing keyboard focus?', undefined, [':hover', ':focus-visible', ':checked', ':visited'], 1, 'It shows only for keyboard users.'),
        quiz('Last item', 'Which picks the last li in its list?', undefined, ['li:last', 'li:last-child', 'li:end', 'li:nth(-1)'], 1, ':last-child.'),
        quiz('Third', 'Which picks the third item?', undefined, [':nth-child(3)', ':child(3)', ':third', ':nth(2)'], 0, ':nth-child counts from 1.'),
        tokens('Stripes', 'Give even rows a grey background.', ['tr:nth-child(even)', '{', 'background: #eee;', '}'], ['tr:even', 'tr:nth(2n)'], ':nth-child(even).'),
        spot('One colon too many', 'Tap the broken selector.', 'a::hover {\n  color: red;\n}', 1, 'Pseudo-classes take ONE colon: a:hover.'),
        lines('Focus ring', 'Show a clear focus ring.', ['button:focus-visible {', '  outline: 3px solid gold;', '}'], ['button:focused {'], ':focus-visible.'),
        web('First item', 'Make the first li in .list bold.', 'css', LIST, '', '.list li:first-child { font-weight: bold; }', [{ label: 'first is bold', selector: '.list li:first-child', style: ['font-weight', '700'] }], [':first-child']),
        web('Last item', 'Make the last li in .list red.', 'css', LIST, '', '.list li:last-child { color: red; }', [{ label: 'last is red', selector: '.list li:last-child', style: ['color', 'rgb(255, 0, 0)'] }], [':last-child']),
        web('Odd rows', 'Give odd items in .list a background of rgb(238, 238, 238).', 'css', LIST, '', '.list li:nth-child(odd) { background-color: rgb(238, 238, 238); }',
          [{ label: 'first is striped', selector: '.list li:nth-child(1)', style: ['background-color', 'rgb(238, 238, 238)'] }, { label: 'third is striped', selector: '.list li:nth-child(3)', style: ['background-color', 'rgb(238, 238, 238)'] }], [':nth-child(odd)']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Layout Lich scrambled a page: a nav that should spread out, and cards that should sit in a grid.'),
      slide('Flexbox for the nav row, grid for the cards.', { kind: 'page', html: '<nav class="n"><b>Logo</b><span>Menu</span></nav><div class="c"><i>1</i><i>2</i><i>3</i></div>', css: '.n{display:flex;justify-content:space-between;background:#eee;padding:4px}.c{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}i{background:#ffe08a;padding:6px}' }),
      slide('Check each rule: display first, then the properties that only work with it.'),
    ],
    warmups: [
      quiz('Warm-up: spread', 'Which spreads flex items to the two ends?', undefined, ['center', 'space-between', 'stretch', 'baseline'], 1, 'space-between.'),
      quiz('Warm-up: grid', 'repeat(3, 1fr) makes…', undefined, ['3 rows', '3 equal columns', '1 column', '3px columns'], 1, 'Three equal columns.'),
      quiz('Warm-up: gap', 'Does gap work in both flexbox and grid?', undefined, ['Yes', 'Only grid', 'Only flex', 'Neither'], 0, 'Both.'),
      spot('Warm-up: no display', 'Tap what is missing.', 'nav {\n  justify-content: space-between;\n}', 1, 'It needs display: flex.'),
      tokens('Warm-up: grid rule', 'Make .cards a grid.', ['.cards', '{', 'display:', 'grid;', '}'], ['flex-grid;', 'grids;'], 'display: grid.'),
      lines('Warm-up: nav', 'Spread the nav.', ['nav {', '  display: flex;', '  justify-content: space-between;', '}'], ['  align: spread;'], 'Two declarations.'),
      web('Warm-up: flex nav', 'Make nav a flex row with space-between.', 'css', '<nav><b>Logo</b><span>Menu</span></nav>', '', 'nav { display: flex; justify-content: space-between; }',
        [{ label: 'flex', selector: 'nav', style: ['display', 'flex'] }, { label: 'spread', selector: 'nav', style: ['justify-content', 'space-between'] }], ['Two declarations.']),
      web('Warm-up: card grid', 'Make .cards a grid with a 16px gap.', 'css', '<div class="cards"><div>1</div><div>2</div></div>', '', '.cards { display: grid; gap: 16px; }',
        [{ label: 'grid', selector: '.cards', style: ['display', 'grid'] }, { label: '16px gap', selector: '.cards', style: ['row-gap', '16px'] }], ['display: grid; gap: 16px;']),
      web('Warm-up: border-box', 'Make .card use border-box.', 'css', '<div class="card">x</div>', '', '.card { box-sizing: border-box; }', [{ label: 'border-box', selector: '.card', style: ['box-sizing', 'border-box'] }], ['box-sizing: border-box;']),
    ],
  },
};

// ─────────────────────── CSS Advanced ───────────────────────

export const cssAdvancedGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Responsive design means one page that fits every screen. Media queries apply CSS only when the screen matches.', undefined, '@media (max-width: 600px) {\n  .menu { display: none; }\n}'),
        slide('Design for phones first, then add rules for bigger screens with min-width.', { kind: 'boxes', boxes: [['default', 'phone layout'], ['@media (min-width: 768px)', 'tablet'], ['@media (min-width: 1024px)', 'desktop']] }),
        slide('Images: max-width: 100% and height: auto stop them overflowing small screens.'),
      ],
      more: [
        quiz('Phone first', 'With "mobile first", the default CSS is for…', undefined, ['big screens', 'phones', 'printers', 'TVs'], 1, 'Then min-width queries add bigger layouts.'),
        quiz('Matches', 'At a 420px wide screen, does @media (max-width: 600px) apply?', undefined, ['Yes', 'No', 'Only in landscape', 'Only when printing'], 0, '420 is at most 600.'),
        quiz('Big screens', 'Which query is for screens 1024px and wider?', undefined, ['(max-width: 1024px)', '(min-width: 1024px)', '(width: 1024px)', '(screen: big)'], 1, 'min-width.'),
        tokens('Query', 'Start a query for screens up to 600px.', ['@media', '(max-width: 600px)', '{'], ['@screen', 'max-width=600px'], '@media (max-width: 600px) {'),
        spot('Missing brackets', 'Tap the broken line.', '@media max-width: 600px {\n  .menu { display: none; }\n}', 1, 'The condition needs brackets: (max-width: 600px).'),
        web('Small screens', 'On screens up to 600px, make .menu display: none.', 'css', '<nav class="menu">Menu</nav>', '', '@media (max-width: 600px) {\n  .menu { display: none; }\n}',
          [{ label: 'hidden on this small screen', selector: '.menu', style: ['display', 'none'] }], ['@media (max-width: 600px) { … }']),
        web('Stack on phones', 'On screens up to 600px, make .row a column.', 'css', '<div class="row"><div>a</div><div>b</div></div>', '.row { display: flex; }\n', '.row { display: flex; }\n@media (max-width: 600px) {\n  .row { flex-direction: column; }\n}',
          [{ label: 'column on this screen', selector: '.row', style: ['flex-direction', 'column'] }], ['flex-direction: column inside the query.']),
      ],
    },
    {
      lesson: [
        slide('transition makes a change happen smoothly over time instead of jumping.', undefined, '.btn {\n  transition: transform 0.2s ease;\n}\n.btn:hover {\n  transform: scale(1.1);\n}'),
        slide('Name what changes, how long it takes, and the easing: ease, linear, ease-in, ease-out.', { kind: 'boxes', boxes: [['property', 'transform'], ['duration', '0.2s'], ['easing', 'ease']] }),
        slide('Respect people who get motion sick: @media (prefers-reduced-motion: reduce) can turn animations off.'),
      ],
      more: [
        quiz('Smooth', 'What does transition: opacity 1s do?', undefined, ['Hides it for 1s', 'Fades opacity changes over 1 second', 'Flashes once', 'Nothing'], 1, 'Changes animate.'),
        quiz('Reduced motion', 'Which media query detects people who prefer less motion?', undefined, ['(motion: off)', '(prefers-reduced-motion: reduce)', '(no-animation)', '(calm)'], 1, 'prefers-reduced-motion.'),
        quiz('Cheap to animate', 'Which properties are smoothest to animate?', undefined, ['width and top', 'transform and opacity', 'margin and padding', 'font-size'], 1, 'They do not force layout.'),
        tokens('Fade', 'Transition opacity over 0.3s.', ['transition:', 'opacity', '0.3s;'], ['animate:', '0.3;'], 'transition: property duration;'),
        spot('No duration', 'Tap the line that makes the change instant.', '.card {\n  transition: transform;\n}', 2, 'It needs a duration, e.g. transform 0.3s.'),
        web('Timed', 'Give .btn transition-property opacity and transition-duration 0.3s.', 'css', '<button class="btn">Go</button>', '', '.btn { transition: opacity 0.3s; }',
          [{ label: 'property', selector: '.btn', style: ['transition-property', 'opacity'] }, { label: 'duration', selector: '.btn', style: ['transition-duration', '0.3s'] }], ['transition: opacity 0.3s;']),
        web('Eased', 'Give .card a transition on transform 0.5s ease-out.', 'css', '<div class="card">x</div>', '', '.card { transition: transform 0.5s ease-out; }',
          [{ label: '0.5s', selector: '.card', style: ['transition-duration', '0.5s'] }, { label: 'ease-out', selector: '.card', style: ['transition-timing-function', 'ease-out'] }], ['transition: transform 0.5s ease-out;']),
      ],
    },
    {
      lesson: [
        slide('Custom properties (CSS variables) store a value once and reuse it everywhere. They start with two dashes.', undefined, ':root {\n  --brand: tomato;\n}\n.btn {\n  background: var(--brand);\n}'),
        slide('Change the variable in one place and every use updates: perfect for themes like dark mode.', { kind: 'page', html: '<button class="b">Brand</button>', css: ':root{--brand:tomato}.b{background:var(--brand);color:white;border:0;padding:6px 10px}' }),
        slide('@keyframes describes an animation step by step; the animation property plays it.'),
      ],
      more: [
        quiz('Define', 'Which line defines a variable?', undefined, ['$brand: red;', '--brand: red;', 'var brand = red;', '@brand: red;'], 1, 'Two dashes.'),
        quiz('Fallback', 'What does var(--size, 12px) use if --size is not set?', undefined, ['nothing', '12px', '0', 'an error'], 1, 'The second value is the fallback.'),
        quiz('Repeat forever', 'Which makes an animation loop forever?', undefined, ['animation-iteration-count: infinite', 'loop: true', 'repeat: forever', 'animation: always'], 0, 'infinite.'),
        tokens('Use it', 'Colour text with --brand.', ['color:', 'var(--brand);'], ['--brand;', '$brand;'], 'var(--name).'),
        spot('Missing var()', 'Tap the line that does not use the variable.', ':root { --gap: 12px; }\n.row { gap: --gap; }', 2, 'Write var(--gap).'),
        web('Spacing variable', 'Set --space: 12px on :root and use it as .box padding.', 'css', '<div class="box">x</div>', '', ':root { --space: 12px; }\n.box { padding: var(--space); }',
          [{ label: 'variable set', selector: ':root', style: ['--space', '12px'] }, { label: 'padding uses it', selector: '.box', style: ['padding-top', '12px'] }], ['var(--space)']),
        web('Spin', 'Give .loader animation-name spin, 1s, infinite (with a @keyframes spin).', 'css', '<div class="loader"></div>', '', '@keyframes spin { to { rotate: 360deg; } }\n.loader { animation: spin 1s infinite; }',
          [{ label: 'name', selector: '.loader', style: ['animation-name', 'spin'] }, { label: '1s', selector: '.loader', style: ['animation-duration', '1s'] }, { label: 'infinite', selector: '.loader', style: ['animation-iteration-count', 'infinite'] }], ['animation: spin 1s infinite;']),
      ],
    },
  ],
  added: [
    {
      title: 'Grid areas',
      lesson: [
        slide('grid-template-areas draws the layout with names, like a map.', undefined, '.page {\n  display: grid;\n  grid-template-areas:\n    "head head"\n    "side main";\n}'),
        slide('Each child then says which area it goes in with grid-area.', { kind: 'page', html: '<div class="p"><b class="h">head</b><b class="s">side</b><b class="m">main</b></div>', css: '.p{display:grid;grid-template-areas:"h h" "s m";grid-template-columns:60px 1fr;gap:4px}.h{grid-area:h}.s{grid-area:s}.m{grid-area:m}b{background:#ffe08a;padding:6px}' }),
        slide('Change grid-template-areas in a media query and the whole layout rearranges for phones.'),
      ],
      tasks: [
        quiz('Place it', 'How does .header go into the "head" area?', undefined, ['area: head', 'grid-area: head', 'grid: head', 'place: head'], 1, 'grid-area.'),
        quiz('Spanning name', 'In "head head", the head area spans…', undefined, ['1 column', '2 columns', '2 rows', 'nothing'], 1, 'The name repeats across two columns.'),
        quiz('Empty cell', 'Which marks an empty cell in grid-template-areas?', undefined, ['_', '.', '-', 'none'], 1, 'A dot.'),
        quiz('Rearrange', 'How can phones get a different layout?', undefined, ['A new HTML page', 'Change grid-template-areas in a media query', 'JavaScript only', 'They cannot'], 1, 'Same HTML, new map.'),
        tokens('Area', 'Put .side in the "side" area.', ['.side', '{', 'grid-area:', 'side;', '}'], ['area:', '"side";'], 'grid-area: side;'),
        spot('Not rectangular', 'This layout is invalid. Tap the line.', 'grid-template-areas:\n  "a b"\n  "b a";', 3, 'Each area must form a rectangle; b is split.'),
        lines('Two rows', 'Header on top, main below.', ['.page {', '  display: grid;', '  grid-template-areas: "head" "main";', '}'], ['  grid-areas: head main;'], 'One string per row.'),
        web('Name areas', 'Put .head in area head and .main in area main.', 'css', '<div style="display:grid;grid-template-areas:\'head\' \'main\'"><div class="head">H</div><div class="main">M</div></div>', '', '.head { grid-area: head; }\n.main { grid-area: main; }',
          [{ label: 'head area', selector: '.head', style: ['grid-area', 'head'] }, { label: 'main area', selector: '.main', style: ['grid-row-start', 'main'] }], ['grid-area on each.']),
        web('Grid page', 'Make .page a grid.', 'css', '<div class="page"><div>a</div></div>', '', '.page { display: grid; grid-template-areas: "a"; }', [{ label: 'grid', selector: '.page', style: ['display', 'grid'] }], ['display: grid;']),
        web('Side column', 'Give .page two columns: 120px and 200px wide.', 'css', '<div class="page"><div>a</div><div>b</div></div>', '.page { display: grid; }\n', '.page { display: grid; grid-template-columns: 120px 200px; }',
          [{ label: 'columns', selector: '.page', style: ['grid-template-columns', '120px 200px'] }], ['grid-template-columns: 120px 200px;']),
      ],
    },
    {
      title: 'Transforms',
      lesson: [
        slide('Transforms move, turn and resize an element without disturbing the layout around it.', { kind: 'page', html: '<span class="a">turned</span> <span class="b">bigger</span> <span class="c">moved</span>', css: 'span{display:inline-block;background:#ffe08a;padding:6px;margin:10px}.a{rotate:10deg}.b{scale:1.2}.c{translate:0 8px}' }),
        slide('Modern CSS has separate properties: translate, rotate and scale. They combine with transform too.', { kind: 'boxes', boxes: [['rotate: 45deg', 'turn'], ['scale: 1.5', 'grow'], ['translate: 10px 0', 'move']] }),
        slide('transform-origin chooses the point it turns around, like a door hinge.'),
      ],
      tasks: [
        quiz('Turn', 'Which turns an element a quarter turn?', undefined, ['rotate: 90deg', 'turn: 90', 'spin: 0.25', 'angle: 90deg'], 0, 'rotate.'),
        quiz('Bigger', 'scale: 2 makes an element…', undefined, ['twice as big', 'half the size', 'move 2px', 'turn twice'], 0, 'Double size.'),
        quiz('Layout', 'Does translate push other elements away?', undefined, ['Yes', 'No', 'Only down', 'Only on hover'], 1, 'Transforms do not affect layout.'),
        quiz('Hinge', 'Which property sets the point an element rotates around?', undefined, ['transform-origin', 'rotate-point', 'pivot', 'anchor'], 0, 'transform-origin.'),
        tokens('Tilt', 'Tilt .card by 5 degrees.', ['.card', '{', 'rotate:', '5deg;', '}'], ['rotate: 5;', 'tilt:'], 'Angles need deg.'),
        spot('No unit', 'Tap the line the browser ignores.', '.icon {\n  rotate: 45;\n}', 2, 'Angles need a unit: 45deg.'),
        lines('Hover grow', 'Grow a button smoothly on hover.', ['.btn { transition: scale 0.2s; }', '.btn:hover { scale: 1.1; }'], ['.btn:hover { size: 1.1; }'], 'scale + transition.'),
        web('Rotate', 'Give .tag rotate: 45deg.', 'css', '<div class="tag">x</div>', '', '.tag { rotate: 45deg; }', [{ label: '45deg', selector: '.tag', style: ['rotate', '45deg'] }], ['rotate: 45deg;']),
        web('Scale', 'Give .big scale: 1.5.', 'css', '<div class="big">x</div>', '', '.big { scale: 1.5; }', [{ label: '1.5', selector: '.big', style: ['scale', '1.5'] }], ['scale: 1.5;']),
        web('Move', 'Give .up translate: 0 -10px.', 'css', '<div class="up">x</div>', '', '.up { translate: 0 -10px; }', [{ label: 'moved up', selector: '.up', style: ['translate', '0px -10px'] }], ['translate: 0 -10px;']),
      ],
    },
    {
      title: 'Shadows and gradients',
      lesson: [
        slide('box-shadow takes: across, down, blur, colour. A hard shadow (no blur) gives a bold, cartoon look.', { kind: 'page', html: '<div class="a">soft</div><div class="b">hard</div>', css: 'div{display:inline-block;padding:10px;margin:8px;background:white}.a{box-shadow:0 4px 12px rgba(0,0,0,.3)}.b{border:2px solid black;box-shadow:4px 4px 0 black}' }),
        slide('linear-gradient blends colours across a background. radial-gradient spreads out from the middle.', { kind: 'page', html: '<div class="g">sunset</div>', css: '.g{height:50px;background:linear-gradient(orange,purple);color:white;padding:6px}' }),
        slide('text-shadow works on text the same way, which helps text stand out on busy pictures.'),
      ],
      tasks: [
        quiz('Hard shadow', 'Which is a hard shadow (no blur)?', undefined, ['4px 4px 0 black', '0 4px 12px black', '0 0 10px black', 'inset 2px'], 0, 'Blur 0.'),
        quiz('Gradient', 'Which blends from red to blue top to bottom?', undefined, ['linear-gradient(red, blue)', 'gradient: red blue', 'background: red-blue', 'blend(red, blue)'], 0, 'linear-gradient.'),
        quiz('Text', 'Which adds a shadow behind text?', undefined, ['box-shadow', 'text-shadow', 'font-shadow', 'shadow'], 1, 'text-shadow.'),
        quiz('Inside', 'Which keyword puts a box-shadow inside the box?', undefined, ['inside', 'inset', 'inner', 'in'], 1, 'inset.'),
        tokens('Shadow', 'Give .card a hard black shadow.', ['box-shadow:', '4px 4px 0 black;'], ['shadow:', '4 4 0 black;'], 'box-shadow with units.'),
        spot('Wrong property', 'Tap the line that does nothing to the text.', 'h1 {\n  box-shadow: 2px 2px 0 black;\n}', 2, 'For text, use text-shadow.'),
        lines('Sky', 'A blue-to-white sky.', ['.sky {', '  background: linear-gradient(skyblue, white);', '}'], ['  background: gradient(skyblue, white);'], 'linear-gradient(…).'),
        web('Hard shadow', 'Give .card box-shadow: 4px 4px 0 black.', 'css', '<div class="card">x</div>', '', '.card { box-shadow: 4px 4px 0 black; }', [{ label: 'shadow', selector: '.card', style: ['box-shadow', 'rgb(0, 0, 0) 4px 4px 0px 0px'] }], ['box-shadow: 4px 4px 0 black;']),
        web('Glow text', 'Give h1 text-shadow: 2px 2px 0 black.', 'css', '<h1>Hi</h1>', '', 'h1 { text-shadow: 2px 2px 0 black; }', [{ label: 'text shadow', selector: 'h1', style: ['text-shadow', 'rgb(0, 0, 0) 2px 2px 0px'] }], ['text-shadow: 2px 2px 0 black;']),
        web('Gradient', 'Give .sky background: linear-gradient(red, blue).', 'css', '<div class="sky">x</div>', '', '.sky { background: linear-gradient(red, blue); }', [{ label: 'gradient', selector: '.sky', style: ['background-image', 'linear-gradient(rgb(255, 0, 0), rgb(0, 0, 255))'] }], ['linear-gradient(red, blue)']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Stiff Statue froze a card. Bring it to life with a variable colour, a flex layout and smooth motion.'),
      slide('Define the colour once on :root, then use var() for the border.', { kind: 'boxes', boxes: [['--gold', 'rgb(245, 179, 47)'], ['border', '3px solid var(--gold)']] }),
      slide('Then: display flex with a column direction, and a transition so changes glide.'),
    ],
    warmups: [
      quiz('Warm-up: variable', 'Where do global variables usually go?', undefined, ['body', ':root', '*', 'html, body'], 1, ':root.'),
      quiz('Warm-up: column', 'Which stacks flex items vertically?', undefined, ['flex-direction: column', 'flex: column', 'display: column', 'stack: on'], 0, 'flex-direction.'),
      quiz('Warm-up: transition', 'What does transition: all 0.3s do?', undefined, ['Animates every property change over 0.3s', 'Hides it', 'Delays it', 'Nothing'], 0, 'all properties.'),
      spot('Warm-up: var', 'Tap the line that ignores the variable.', ':root { --gold: gold; }\n.card { border-color: --gold; }', 2, 'Use var(--gold).'),
      tokens('Warm-up: define', 'Define --gold on :root.', [':root', '{', '--gold:', 'gold;', '}'], ['$gold:', 'root'], 'Two dashes.'),
      lines('Warm-up: flex column', 'Make .card a flex column.', ['.card {', '  display: flex;', '  flex-direction: column;', '}'], ['  flex: column;'], 'Two declarations.'),
      web('Warm-up: variable', 'Define --gold: rgb(245, 179, 47) on :root and use it as .card color.', 'css', '<div class="card">x</div>', '', ':root { --gold: rgb(245, 179, 47); }\n.card { color: var(--gold); }',
        [{ label: 'gold text', selector: '.card', style: ['color', 'rgb(245, 179, 47)'] }], ['var(--gold)']),
      web('Warm-up: column', 'Make .card a flex column.', 'css', '<div class="card"><b>a</b><b>b</b></div>', '', '.card { display: flex; flex-direction: column; }', [{ label: 'column', selector: '.card', style: ['flex-direction', 'column'] }], ['flex-direction: column;']),
      web('Warm-up: transition', 'Give .card transition: transform 0.3s.', 'css', '<div class="card">x</div>', '', '.card { transition: transform 0.3s; }', [{ label: '0.3s', selector: '.card', style: ['transition-duration', '0.3s'] }], ['transition: transform 0.3s;']),
    ],
  },
};

// ─────────────────────── CSS Master ───────────────────────

export const cssMasterGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('When two rules disagree, the more SPECIFIC one wins. An id beats a class, and a class beats a tag.', { kind: 'boxes', boxes: [['#title', '1-0-0'], ['.title', '0-1-0'], ['h1', '0-0-1']] }),
        slide('If specificity is equal, the rule that comes LATER wins.', { kind: 'branch', test: 'same specificity?', yes: 'later rule wins', no: 'more specific wins', result: true }),
        slide('!important overrides almost everything, which makes styles hard to change later. Use it rarely.'),
      ],
      more: [
        quiz('Class vs tag', 'p { color: blue } and .note { color: red } both match. Colour?', undefined, ['blue', 'red', 'purple', 'black'], 1, 'A class beats a tag.'),
        quiz('Same weight', 'Two .note rules: first red, then green. Colour?', undefined, ['red', 'green', 'mixed', 'black'], 1, 'Later wins on a tie.'),
        quiz('Two classes', 'Which is more specific?', undefined, ['.a.b', '.a', 'div', '*'], 0, 'Two classes beat one.'),
        tokens('More specific', 'Beat .btn with a more specific selector for the primary button.', ['.btn.primary', '{', 'color: black;', '}'], ['btn primary', '.primary btn'], '.btn.primary has two classes.'),
        spot('Too heavy', 'Tap the line that will make future changes painful.', '.title {\n  color: red !important;\n}', 2, '!important is hard to override later.'),
        web('Win with two classes', 'Make .note.warn orange, beating the .note rule.', 'css', '<p class="note warn">Careful</p>', '.note { color: gray; }\n', '.note { color: gray; }\n.note.warn { color: orange; }',
          [{ label: 'orange', selector: '.note', style: ['color', 'rgb(255, 165, 0)'] }], ['.note.warn { … }']),
        web('Later wins', 'Add a second .tag rule after the first that makes it green.', 'css', '<span class="tag">x</span>', '.tag { color: red; }\n', '.tag { color: red; }\n.tag { color: green; }',
          [{ label: 'green', selector: '.tag', style: ['color', 'rgb(0, 128, 0)'] }], ['Same selector, later in the file.']),
      ],
    },
    {
      lesson: [
        slide('Attribute selectors pick by attribute: a[href^="https"] for links starting with https, input[type="email"] for email boxes.', { kind: 'boxes', boxes: [['[href^="https"]', 'starts with'], ['[href$=".pdf"]', 'ends with'], ['[data-state="open"]', 'exact']] }),
        slide('Pseudo-elements add parts that are not in the HTML: ::before and ::after need content to appear.', undefined, '.new::after {\n  content: " NEW";\n  color: tomato;\n}'),
        slide('Combinators: a b (inside), a > b (direct child), a + b (right after), a ~ b (any later sibling).'),
      ],
      more: [
        quiz('Starts with', 'Which picks links whose href starts with https?', undefined, ['a[href="https"]', 'a[href^="https"]', 'a[href$="https"]', 'a:https'], 1, '^= means starts with.'),
        quiz('Direct child', 'ul > li picks…', undefined, ['every li anywhere inside', 'only li that are direct children', 'the ul', 'li after ul'], 1, '> is direct child.'),
        quiz('Next sibling', 'h2 + p picks…', undefined, ['every p', 'the p right after an h2', 'h2 inside p', 'nothing'], 1, '+ is the next sibling.'),
        tokens('PDF links', 'Pick links ending in .pdf.', ['a[href$=".pdf"]', '{', 'color: red;', '}'], ['a[href^=".pdf"]', 'a.pdf'], '$= means ends with.'),
        spot('No content', 'The ::after never shows. Tap the missing piece.', '.new::after {\n  color: tomato;\n}', 1, 'It needs content: "…".'),
        web('Email boxes', 'Give input[type="email"] a 2px solid blue border.', 'css', '<input type="email">\n<input type="text">', '', 'input[type="email"] { border: 2px solid blue; }',
          [{ label: 'email has blue border', selector: 'input[type="email"]', style: ['border-top-color', 'rgb(0, 0, 255)'] }, { label: 'text untouched', selector: 'input[type="text"]', style: ['border-top-color', 'rgb(118, 118, 118)'] }], ['An attribute selector.']),
        web('After a heading', 'Make the paragraph right after h2 bold, using h2 + p.', 'css', '<h2>Title</h2>\n<p class="first">Intro</p>\n<p class="second">More</p>', '', 'h2 + p { font-weight: bold; }',
          [{ label: 'intro bold', selector: '.first', style: ['font-weight', '700'] }, { label: 'second not bold', selector: '.second', style: ['font-weight', '400'] }], ['h2 + p']),
      ],
    },
    {
      lesson: [
        slide('clamp(min, preferred, max) picks the preferred size but never goes below min or above max.', { kind: 'boxes', boxes: [['clamp(1rem, 4vw, 2rem)', 'grows with the screen, within limits']] }),
        slide('aspect-ratio keeps a box’s shape; object-fit: cover fills it with an image without squashing.', { kind: 'page', html: '<div class="t">16 / 9</div>', css: '.t{width:160px;aspect-ratio:16/9;background:#7ee0ff;display:grid;place-items:center}' }),
        slide('filter applies effects like grayscale, blur and brightness.'),
      ],
      more: [
        quiz('clamp max', 'clamp(10px, 50vw, 40px) on a 1000px wide screen is…', undefined, ['10px', '40px', '500px', '50vw'], 1, '50vw is 500px, capped at 40px.'),
        quiz('Square', 'Which makes a box square?', undefined, ['aspect-ratio: 1', 'ratio: square', 'height: width', 'square: true'], 0, 'aspect-ratio: 1.'),
        quiz('Fill', 'Which fills a box with an image without squashing it?', undefined, ['object-fit: cover', 'fit: fill', 'background-size: squash', 'image: cover'], 0, 'object-fit: cover crops.'),
        tokens('Blur', 'Blur .bg by 4px.', ['.bg', '{', 'filter:', 'blur(4px);', '}'], ['blur: 4px;', 'filter: 4px;'], 'filter: blur(…).'),
        spot('Squashed', 'Tap the line that squashes the image.', '.thumb img {\n  width: 100%;\n  height: 100%;\n  object-fit: fill;\n}', 4, 'fill stretches; cover crops neatly.'),
        web('Square tile', 'Make .tile 100px wide with aspect-ratio 1.', 'css', '<div class="tile"></div>', '', '.tile { width: 100px; aspect-ratio: 1; }', [{ label: 'square', selector: '.tile', style: ['height', '100px'] }], ['aspect-ratio: 1;']),
        web('Faded', 'Give .old filter: grayscale(1) and opacity 0.5.', 'css', '<div class="old">x</div>', '', '.old { filter: grayscale(1); opacity: 0.5; }',
          [{ label: 'grayscale', selector: '.old', style: ['filter', 'grayscale(1)'] }, { label: 'half', selector: '.old', style: ['opacity', '0.5'] }], ['Two declarations.']),
      ],
    },
  ],
  added: [
    {
      title: 'The cascade and inheritance',
      lesson: [
        slide('Some properties are inherited: set color or font on body and the children get it too. Others, like border, are not.', { kind: 'boxes', boxes: [['color', 'inherited'], ['font-family', 'inherited'], ['border', 'not inherited'], ['padding', 'not inherited']] }),
        slide('inherit forces a property to copy its parent. initial resets it to the browser default.', undefined, 'a {\n  color: inherit;\n}'),
        slide('Cascade layers (@layer) let you decide which groups of styles win, whatever their specificity.'),
      ],
      tasks: [
        quiz('Inherited', 'Which of these is inherited by children?', undefined, ['border', 'color', 'margin', 'width'], 1, 'Text properties inherit.'),
        quiz('Not inherited', 'Which is NOT inherited?', undefined, ['font-size', 'color', 'padding', 'line-height'], 2, 'Box properties do not.'),
        quiz('inherit', 'What does color: inherit do?', undefined, ['Uses black', 'Copies the parent’s colour', 'Removes colour', 'Uses the link colour'], 1, 'It copies the parent.'),
        quiz('Layers', 'With @layer base, components; which layer wins on a clash?', undefined, ['base', 'components', 'neither', 'the one with an id'], 1, 'Later layers win.'),
        tokens('Plain links', 'Make links use their parent’s colour.', ['a', '{', 'color:', 'inherit;', '}'], ['parent;', 'same;'], 'inherit.'),
        spot('Wrong expectation', 'The children do NOT get this. Tap the line.', '.box {\n  color: navy;\n  border: 2px solid navy;\n}', 3, 'border is not inherited by children.'),
        lines('Layers', 'Order two layers.', ['@layer base, components;', '@layer base { p { color: gray; } }', '@layer components { .note { color: red; } }'], ['@layer components, base;'], 'The order line decides who wins.'),
        web('Inherit colour', 'Set body color to rgb(0, 0, 128); the paragraph should inherit it.', 'css', '<p>Text</p>', '', 'body { color: rgb(0, 0, 128); }', [{ label: 'paragraph navy', selector: 'p', style: ['color', 'rgb(0, 0, 128)'] }], ['Set it on body.']),
        web('Link inherits', 'Make links inside .note inherit the colour (the note is green).', 'css', '<p class="note">See <a href="#">this</a></p>', '.note { color: green; }\n', '.note { color: green; }\n.note a { color: inherit; }',
          [{ label: 'link green', selector: '.note a', style: ['color', 'rgb(0, 128, 0)'] }], ['color: inherit;']),
        web('Font for all', 'Set body font-family to Georgia, serif.', 'css', '<h1>Hi</h1>', '', 'body { font-family: Georgia, serif; }', [{ label: 'heading inherits', selector: 'h1', style: ['font-family', 'Georgia, serif'] }], ['font-family on body.']),
      ],
    },
    {
      title: 'Modern selectors',
      lesson: [
        slide(':is() groups selectors to save typing: :is(h1, h2, h3) { … }. :not() excludes things.', undefined, ':is(h1, h2, h3) { line-height: 1.2; }\nli:not(:last-child) { border-bottom: 1px solid #ddd; }'),
        slide(':has() picks a PARENT by what it contains, like a card that has an image.', { kind: 'page', html: '<div class="c"><b>text only</b></div><div class="c"><i>🖼</i> with image</div>', css: '.c{padding:6px;margin:4px;background:#eee}.c:has(i){background:#ffe08a}' }),
        slide(':where() works like :is() but adds zero specificity, so it is easy to override.'),
      ],
      tasks: [
        quiz('Exclude', 'Which picks every li except the last?', undefined, ['li:not(:last-child)', 'li:except(last)', 'li!last', 'li:last-child'], 0, ':not().'),
        quiz('Parent', 'Which picks a .card that contains an img?', undefined, ['.card img', '.card:has(img)', 'img < .card', '.card > img'], 1, ':has().'),
        quiz('Zero weight', 'Which adds no specificity?', undefined, [':is()', ':where()', ':not()', '#id'], 1, ':where() is weightless.'),
        quiz('Group', ':is(h1, h2) p picks…', undefined, ['p inside h1 or h2', 'h1 and h2', 'every p', 'nothing'], 0, 'p inside either.'),
        tokens('Not disabled', 'Style buttons that are not disabled.', ['button:not(:disabled)', '{', 'cursor: pointer;', '}'], ['button:enabled!', 'button-not'], ':not(:disabled).'),
        spot('Space breaks it', 'Tap the broken selector.', 'li :not(.done) {\n  opacity: 1;\n}', 1, 'The space means "inside li". Write li:not(.done).'),
        lines('Separators', 'Line between items, not after the last.', ['li:not(:last-child) {', '  border-bottom: 1px solid #ddd;', '}'], ['li:last-child {'], ':not(:last-child).'),
        web('Not the last', 'Give every li in .list except the last a margin-bottom of 8px.', 'css', LIST, '', '.list li:not(:last-child) { margin-bottom: 8px; }',
          [{ label: 'first has margin', selector: '.list li:first-child', style: ['margin-bottom', '8px'] }, { label: 'last has none', selector: '.list li:last-child', style: ['margin-bottom', '0px'] }], ['li:not(:last-child)']),
        web('Has image', 'Give a .card that has an img a gold background (rgb(255, 215, 0)).', 'css', '<div class="card one"><img alt=""></div>\n<div class="card two">text</div>', '', '.card:has(img) { background-color: rgb(255, 215, 0); }',
          [{ label: 'image card gold', selector: '.one', style: ['background-color', 'rgb(255, 215, 0)'] }, { label: 'other untouched', selector: '.two', style: ['background-color', 'rgba(0, 0, 0, 0)'] }], [':has(img)']),
        web('Headings', 'Make h1, h2 and h3 navy with one :is() rule.', 'css', '<h1>A</h1><h2>B</h2><h3>C</h3>', '', ':is(h1, h2, h3) { color: navy; }',
          [{ label: 'h1', selector: 'h1', style: ['color', 'rgb(0, 0, 128)'] }, { label: 'h3', selector: 'h3', style: ['color', 'rgb(0, 0, 128)'] }], [':is(h1, h2, h3)']),
      ],
    },
    {
      title: 'Logical and container tricks',
      lesson: [
        slide('Logical properties follow the text direction: margin-inline is left and right in English, but flips for right-to-left languages.', { kind: 'boxes', boxes: [['margin-inline', 'left + right'], ['margin-block', 'top + bottom'], ['padding-inline-start', 'left in English']] }),
        slide('Container queries style a component by the size of ITS box, not the whole screen.', undefined, '.card-wrap { container-type: inline-size; }\n@container (min-width: 400px) {\n  .card { display: flex; }\n}'),
        slide('place-items: center on a grid centres a child both ways in one line.'),
      ],
      tasks: [
        quiz('Inline', 'In English, margin-inline sets…', undefined, ['top and bottom', 'left and right', 'only left', 'all four'], 1, 'The inline direction runs left to right.'),
        quiz('Block', 'margin-block sets…', undefined, ['top and bottom', 'left and right', 'only top', 'nothing'], 0, 'Block direction runs top to bottom.'),
        quiz('Container', 'A container query depends on…', undefined, ['the screen size', 'the size of the container box', 'the font', 'the user agent'], 1, 'The component’s own space.'),
        quiz('Centre', 'Which one line centres a child in a grid?', undefined, ['align: center', 'place-items: center', 'center: both', 'margin: center'], 1, 'place-items.'),
        tokens('Side space', 'Give .box 16px space on the left and right.', ['.box', '{', 'margin-inline:', '16px;', '}'], ['margin-side:', 'margin-x:'], 'margin-inline.'),
        spot('Not a container', 'The @container rule never matches. Tap the missing piece.', '.wrap {\n  width: 500px;\n}\n@container (min-width: 400px) { .card { display: flex; } }', 1, 'The parent needs container-type: inline-size.'),
        lines('Centre', 'Centre the content of .stage.', ['.stage {', '  display: grid;', '  place-items: center;', '}'], ['  center-items: grid;'], 'grid + place-items.'),
        web('Inline margin', 'Give .box margin-inline: 20px.', 'css', '<div class="box">x</div>', '', '.box { margin-inline: 20px; }', [{ label: 'left 20px', selector: '.box', style: ['margin-left', '20px'] }, { label: 'right 20px', selector: '.box', style: ['margin-right', '20px'] }], ['margin-inline: 20px;']),
        web('Block padding', 'Give .box padding-block: 12px.', 'css', '<div class="box">x</div>', '', '.box { padding-block: 12px; }', [{ label: 'top 12px', selector: '.box', style: ['padding-top', '12px'] }, { label: 'bottom 12px', selector: '.box', style: ['padding-bottom', '12px'] }], ['padding-block: 12px;']),
        web('Centre stage', 'Make .stage a grid with place-items: center.', 'css', '<div class="stage"><b>Hi</b></div>', '', '.stage { display: grid; place-items: center; }',
          [{ label: 'grid', selector: '.stage', style: ['display', 'grid'] }, { label: 'centred', selector: '.stage', style: ['align-items', 'center'] }], ['display: grid; place-items: center;']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Style Thief stole the styles from a scoreboard. The #board rule must stay, so you need specificity to win.'),
      slide('An id rule is strong. To beat it for the rows, include the id in your selector too: #board .row:nth-child(even).', { kind: 'boxes', boxes: [['#board .row', '1-1-0'], ['.row', '0-1-0']] }),
      slide('Stripe the even rows, and use the cascade instead of !important.'),
    ],
    warmups: [
      quiz('Warm-up: id', 'Which selector beats #board p?', undefined, ['p', '.row p', '#board .row p', '*'], 2, 'Same id plus a class.'),
      quiz('Warm-up: even', ':nth-child(even) picks items…', undefined, ['1, 3, 5', '2, 4, 6', 'only 2', 'the last'], 1, 'Even positions.'),
      quiz('Warm-up: important', 'Why avoid !important here?', undefined, ['It does not work', 'It makes later changes hard', 'It is slow', 'It is not CSS'], 1, 'It escalates fights.'),
      spot('Warm-up: too weak', 'This loses to #board .row. Tap it.', '#board .row { background: white; }\n.row:nth-child(even) { background: black; }', 2, 'It has no id, so it is less specific.'),
      tokens('Warm-up: strong stripe', 'Stripe even rows inside #board.', ['#board .row:nth-child(even)', '{', 'background: black;', '}'], ['.row:even', '#board:even'], 'Include #board.'),
      lines('Warm-up: stripes', 'Even rows dark, light text.', ['#board .row:nth-child(even) {', '  background-color: rgb(40, 30, 20);', '  color: rgb(255, 243, 220);', '}'], ['  color: important;'], 'Two declarations.'),
      web('Warm-up: even rows', 'Give even .row items background rgb(40, 30, 20).', 'css', '<div class="row">1</div><div class="row">2</div>', '', '.row:nth-child(even) { background-color: rgb(40, 30, 20); }',
        [{ label: 'second row dark', selector: '.row:nth-child(2)', style: ['background-color', 'rgb(40, 30, 20)'] }], [':nth-child(even)']),
      web('Warm-up: beat an id', 'Make the note red, beating #n.', 'css', '<p id="n" class="note">x</p>', '#n { color: gray; }\n', '#n { color: gray; }\n#n.note { color: red; }',
        [{ label: 'red', selector: '#n', style: ['color', 'rgb(255, 0, 0)'] }], ['#n.note']),
      web('Warm-up: bold header', 'Make the .head row bold.', 'css', '<div class="head">Name</div>', '', '.head { font-weight: bold; }', [{ label: 'bold', selector: '.head', style: ['font-weight', '700'] }], ['font-weight: bold;']),
    ],
  },
};
