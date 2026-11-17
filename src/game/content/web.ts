import { defineRoadmap } from './types.ts';

// ─────────────────────── HTML ───────────────────────

export const htmlBeginner = defineRoadmap(
  'html', 'beginner', 'HTML Foundations',
  'Build real web pages: headings, text, links, images and lists, with a live preview.',
  [
    {
      title: 'Tags',
      tasks: [
        {
          title: 'Opening and closing',
          teach: { text: 'HTML wraps content in tags. Most come in pairs: an opening tag and a closing tag with a slash.', code: '<p>This is a paragraph.</p>' },
          content: {
            type: 'quiz', prompt: 'Which tag makes the biggest, most important heading?',
            options: ['<heading>', '<h6>', '<h1>', '<big>'], answer: 2,
            explain: 'Headings run from <h1> (most important) down to <h6>. A page should have one <h1>.',
          },
        },
        {
          title: 'Build a tag',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Build a paragraph that says Hello.',
            tiles: ['<p>', 'Hello', '</p>', '<p/>', '</h1>'],
            solution: ['<p>', 'Hello', '</p>'],
            explain: 'The opening and closing tags must match, and the closing one has the slash.',
          },
        },
        {
          title: 'Your first page',
          content: {
            type: 'web', edit: 'html', prompt: 'Add a main heading that says "My Page" and a paragraph with any text under it.',
            html: '<!-- Write your HTML here -->\n', css: 'body { font-family: sans-serif; padding: 12px; }',
            solution: '<h1>My Page</h1>\n<p>Welcome to my first page.</p>',
            tests: [
              { label: 'has an <h1> that says My Page', selector: 'h1', text: 'My Page' },
              { label: 'has a paragraph', selector: 'p' },
            ],
            hints: ['Use <h1>...</h1> for the heading.', 'Put a <p>...</p> on the next line.'],
          },
        },
      ],
    },
    {
      title: 'Links and images',
      tasks: [
        {
          title: 'Attributes',
          teach: { text: 'Attributes give a tag extra information. A link needs href (where it goes). An image needs src (the file) and alt (a description for people who cannot see it).', code: '<a href="https://example.com">Visit</a>\n<img src="cat.png" alt="A sleeping cat">' },
          content: {
            type: 'quiz', prompt: 'Which attribute tells a link where to go?',
            options: ['src', 'link', 'href', 'to'], answer: 2,
            explain: 'href stands for "hypertext reference". src is for things that are loaded into the page, like images.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'One of these lines will not work as intended. Tap it.',
            code: '<h1>My pets</h1>\n<img href="dog.png" alt="My dog">\n<a href="https://example.com">More pets</a>',
            bugLine: 2, explain: 'Images load their file from src, not href. It should be <img src="dog.png" alt="My dog">.',
          },
        },
        {
          title: 'Link it up',
          content: {
            type: 'web', edit: 'html', prompt: 'Under the heading, add a link to https://example.com with the text "Visit", and an image with an alt description.',
            html: '<h1>My favourite site</h1>\n', css: 'body { font-family: sans-serif; padding: 12px; }',
            solution: '<h1>My favourite site</h1>\n<a href="https://example.com">Visit</a>\n<img src="logo.png" alt="The site logo">',
            tests: [
              { label: 'link goes to https://example.com', selector: 'a', attr: ['href', 'https://example.com'] },
              { label: 'link text says Visit', selector: 'a', text: 'Visit' },
              { label: 'image has an alt description', selector: 'img', attr: ['alt', '*'] },
            ],
            hints: ['<a href="https://example.com">Visit</a>', 'An image is a single tag: <img src="..." alt="...">'],
          },
        },
      ],
    },
    {
      title: 'Lists',
      tasks: [
        {
          title: 'Bullets or numbers',
          teach: { text: '<ul> makes a bulleted list and <ol> makes a numbered one. Every item inside is an <li>.', code: '<ul>\n  <li>Milk</li>\n  <li>Eggs</li>\n</ul>' },
          content: {
            type: 'quiz', prompt: 'You are writing the steps of a recipe, where order matters. Which tag fits best?',
            options: ['<ul>', '<ol>', '<li>', '<list>'], answer: 1,
            explain: '<ol> is an ordered list: the browser numbers the items for you.',
          },
        },
        {
          title: 'Build a list',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Build a bulleted list with two items: Red, then Blue.',
            tiles: ['<ul>', '  <li>Red</li>', '  <li>Blue</li>', '</ul>', '<li>', '</ol>'],
            solution: ['<ul>', '  <li>Red</li>', '  <li>Blue</li>', '</ul>'],
            explain: 'The list tag wraps the items, and each item is its own <li> pair.',
          },
        },
        {
          title: 'Top three',
          content: {
            type: 'web', edit: 'html', prompt: 'Under the heading, make a numbered list of exactly three games.',
            html: '<h2>My top 3 games</h2>\n', css: 'body { font-family: sans-serif; padding: 12px; }',
            solution: '<h2>My top 3 games</h2>\n<ol>\n  <li>Chess</li>\n  <li>Tetris</li>\n  <li>Snake</li>\n</ol>',
            tests: [
              { label: 'uses a numbered list', selector: 'ol' },
              { label: 'has exactly three items', selector: 'ol > li', count: 3 },
            ],
            hints: ['Start with <ol> and end with </ol>.', 'Put three <li>...</li> lines inside.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Broken Page',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'html',
            prompt: 'The monster wrecked this page. Fix it so that: the title is an <h1>, both links have somewhere to go, the image has an alt description, and the list has three items.',
            html: '<h3>Adventure Club</h3>\n<a>Home</a>\n<a link="/join">Join us</a>\n<img src="map.png">\n<ul>\n  <li>Hiking\n  <li>Climbing</li>\n</ul>\n',
            css: 'body { font-family: sans-serif; padding: 12px; } a { margin-right: 12px; }',
            solution: '<h1>Adventure Club</h1>\n<a href="/">Home</a>\n<a href="/join">Join us</a>\n<img src="map.png" alt="A treasure map">\n<ul>\n  <li>Hiking</li>\n  <li>Climbing</li>\n  <li>Camping</li>\n</ul>',
            tests: [
              { label: 'title is an <h1>', selector: 'h1', text: 'Adventure Club' },
              { label: 'both links have an href', selector: 'a[href]', count: 2 },
              { label: 'image has an alt description', selector: 'img', attr: ['alt', '*'] },
              { label: 'list has three items', selector: 'ul > li', count: 3 },
            ],
            hints: ['<h3> is a small heading. The page title should be <h1>.', 'A link needs href, not link.', 'Count the <li> items: you need one more.'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── CSS ───────────────────────

const CARD_HTML = '<div class="card">\n  <h2 class="title">Daily quest</h2>\n  <p>Finish three tasks to keep your streak.</p>\n  <button class="btn">Start</button>\n</div>';

export const cssBeginner = defineRoadmap(
  'css', 'beginner', 'CSS Foundations',
  'Make pages look good: colours, spacing, rounded corners and flexbox layouts.',
  [
    {
      title: 'Selectors and colour',
      tasks: [
        {
          title: 'Pick what to style',
          teach: { text: 'A CSS rule has a selector (what to style) and declarations (how). A dot selects a class; a plain word selects a tag.', code: 'p { color: gray; }\n.title { color: red; }' },
          content: {
            type: 'quiz', prompt: 'Which selector styles every element with class="card"?',
            options: ['card', '#card', '.card', '<card>'], answer: 2,
            explain: 'A dot means class. #card would mean the one element with id="card".',
          },
        },
        {
          title: 'Build a rule',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Build a rule that makes every paragraph blue.',
            tiles: ['p', '{', 'color:', 'blue;', '}', '.p', 'colour:'],
            solution: ['p', '{', 'color:', 'blue;', '}'],
            explain: 'Selector, then curly brackets holding property: value; pairs. CSS uses the spelling "color".',
          },
        },
        {
          title: 'Colour the title',
          content: {
            type: 'web', edit: 'css', prompt: 'Make the title red and the card background black.',
            html: CARD_HTML, css: '/* Write your CSS here */\n',
            solution: '.title { color: red; }\n.card { background-color: black; }',
            tests: [
              { label: 'title is red', selector: '.title', style: ['color', 'rgb(255, 0, 0)'] },
              { label: 'card background is black', selector: '.card', style: ['background-color', 'rgb(0, 0, 0)'] },
            ],
            hints: ['.title { color: red; }', 'The background property is background-color.'],
          },
        },
      ],
    },
    {
      title: 'The box model',
      tasks: [
        {
          title: 'Inside or outside',
          teach: { text: 'Every element is a box. padding is space INSIDE the border, around the content. margin is space OUTSIDE, pushing other boxes away.' },
          content: {
            type: 'quiz', prompt: 'A button’s text is touching its edges. What do you add to give the text room?',
            options: ['margin', 'padding', 'border', 'gap'], answer: 1,
            explain: 'Padding adds space between the content and the element’s own edge.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The padding is being ignored. Tap the broken line.',
            code: '.card {\n  background-color: navy;\n  padding: 20;\n  border-radius: 12px;\n}',
            bugLine: 3, explain: 'Sizes need a unit. "20" on its own is invalid, so the browser skips the line. It should be 20px.',
          },
        },
        {
          title: 'Round it off',
          content: {
            type: 'web', edit: 'css', prompt: 'Give the card 16px of padding and rounded corners of 12px.',
            html: CARD_HTML, css: '.card {\n  background-color: #1e293b;\n  color: white;\n}\n',
            solution: '.card {\n  background-color: #1e293b;\n  color: white;\n  padding: 16px;\n  border-radius: 12px;\n}',
            tests: [
              { label: 'card has 16px padding', selector: '.card', style: ['padding-top', '16px'] },
              { label: 'card corners are 12px', selector: '.card', style: ['border-top-left-radius', '12px'] },
            ],
            hints: ['padding: 16px;', 'Rounded corners use border-radius.'],
          },
        },
      ],
    },
    {
      title: 'Flexbox',
      tasks: [
        {
          title: 'Rows made easy',
          teach: { text: 'display: flex lines an element’s children up in a row. justify-content spreads them along the row and gap puts space between them.', code: '.row {\n  display: flex;\n  justify-content: space-between;\n  gap: 8px;\n}' },
          content: {
            type: 'quiz', prompt: 'Which property pushes flex items to opposite ends of the row?',
            options: ['align-items: center', 'justify-content: space-between', 'flex-wrap: wrap', 'gap: auto'], answer: 1,
            explain: 'space-between puts the first item at the start, the last at the end, and shares the leftover space between them.',
          },
        },
        {
          title: 'Build a row',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Make .row lay its children out side by side with an 8px gap.',
            tiles: ['.row {', '  display: flex;', '  gap: 8px;', '}', '  display: row;', 'row {'],
            solution: ['.row {', '  display: flex;', '  gap: 8px;', '}'],
            alt: [['.row {', '  gap: 8px;', '  display: flex;', '}']],
            explain: 'flex is the display mode. There is no "display: row".',
          },
        },
        {
          title: 'Spread the nav',
          content: {
            type: 'web', edit: 'css', prompt: 'Turn the nav into a flex row with its items spread to opposite ends.',
            html: '<nav class="nav">\n  <strong>Bitborne</strong>\n  <a href="#">Profile</a>\n</nav>', css: '.nav {\n  padding: 12px;\n  background-color: #1e293b;\n  color: white;\n}\n',
            solution: '.nav {\n  padding: 12px;\n  background-color: #1e293b;\n  color: white;\n  display: flex;\n  justify-content: space-between;\n}',
            tests: [
              { label: 'nav is a flex container', selector: '.nav', style: ['display', 'flex'] },
              { label: 'items are spread apart', selector: '.nav', style: ['justify-content', 'space-between'] },
            ],
            hints: ['display: flex;', 'justify-content: space-between;'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Style Smasher',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'web', edit: 'css',
            prompt: 'The monster smashed this stylesheet. Fix it so the card is navy with 16px padding, the title is 28px, and the button has rounded 8px corners with white text.',
            html: CARD_HTML,
            css: 'card {\n  background-color: navy;\n  color: white;\n  padding: 16;\n}\n.title {\n  font-size: 28px\n  margin: 0;\n}\n.btn {\n  border-radius 8px;\n  colour: white;\n  background-color: tomato;\n  border: none;\n  padding: 8px 16px;\n}\n',
            solution: '.card {\n  background-color: navy;\n  color: white;\n  padding: 16px;\n}\n.title {\n  font-size: 28px;\n  margin: 0;\n}\n.btn {\n  border-radius: 8px;\n  color: white;\n  background-color: tomato;\n  border: none;\n  padding: 8px 16px;\n}',
            tests: [
              { label: 'card is navy', selector: '.card', style: ['background-color', 'rgb(0, 0, 128)'] },
              { label: 'card has 16px padding', selector: '.card', style: ['padding-top', '16px'] },
              { label: 'title is 28px', selector: '.title', style: ['font-size', '28px'] },
              { label: 'button corners are 8px', selector: '.btn', style: ['border-top-left-radius', '8px'] },
              { label: 'button text is white', selector: '.btn', style: ['color', 'rgb(255, 255, 255)'] },
            ],
            hints: ['A class selector starts with a dot.', 'Check every line for a missing unit, colon or semicolon.', 'CSS spells it "color".'],
          },
        },
      ],
    },
  ],
);
