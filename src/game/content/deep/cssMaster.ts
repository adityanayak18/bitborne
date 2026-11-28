import type { Deepening } from '../kit.ts';
import { quiz, slide, spot, tokens, web } from '../kit.ts';

const GREEN = 'rgb(0, 128, 0)', BRAND = 'rgb(46, 125, 50)';

// The design-system project: fixed HTML, styled step by step in layers.
const DS = '<div class="ds">\n  <div class="slot wide" style="width: 380px">\n    <article class="card card--featured">\n      <div class="card__body">\n        <h2 class="card__title">Mars</h2>\n        <p class="card__text">The red planet, with the tallest volcano in the solar system.</p>\n        <button class="btn">Visit</button>\n      </div>\n    </article>\n  </div>\n  <div class="slot narrow" style="width: 220px">\n    <article class="card">\n      <div class="card__body">\n        <h2 class="card__title">Moon</h2>\n        <p class="card__text">Our nearest neighbour in space.</p>\n        <button class="btn" disabled>Soon</button>\n      </div>\n    </article>\n  </div>\n</div>';
const D1 = '@layer tokens, base, components, utilities;\n@layer tokens {\n  :root {\n    --space: 8px;\n    --radius: 12px;\n    --brand: #2e7d32;\n    --ink: #2a1a0c;\n  }\n}\n';
const D2 = D1 + '@layer base {\n  body {\n    color: var(--ink);\n    font-family: system-ui, sans-serif;\n  }\n  h2 {\n    margin: 0;\n  }\n}\n';
const D3 = D2 + '@layer components {\n  .slot {\n    container-type: inline-size;\n  }\n  .card {\n    padding: calc(var(--space) * 2);\n    border-radius: var(--radius);\n    background: white;\n    & .card__title {\n      font-size: 20px;\n    }\n    &.card--featured {\n      border: 2px solid var(--brand);\n    }\n  }\n}\n';
const D4 = D3 + '@layer components {\n  @container (min-width: 300px) {\n    .card {\n      display: flex;\n      gap: var(--space);\n    }\n  }\n}\n';
const D5 = D4 + '@layer components {\n  .btn {\n    background: var(--brand);\n    color: white;\n    padding: var(--space) calc(var(--space) * 2);\n    border: none;\n    border-radius: var(--radius);\n    &:disabled {\n      opacity: 0.5;\n    }\n  }\n  .card:has(.btn:disabled) {\n    opacity: 0.8;\n  }\n}\n';
const D6 = D5 + '@layer utilities {\n  .card__text {\n    display: -webkit-box;\n    -webkit-box-orient: vertical;\n    -webkit-line-clamp: 2;\n    overflow: hidden;\n  }\n}\n';

/** CSS Master, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cssMasterDeep: Deepening = {
  title: 'CSS Mastery in 14 Days',
  summary: 'CSS like a professional: specificity, the cascade and layers, nesting, modern selectors, fluid and pro typography, container queries, grid mastery and fast, tidy CSS, ending with a small design system.',
  extra: {
    1: {
      slides: [slide('Specificity is compared as three numbers, left to right: ids, then classes (and attributes and pseudo-classes), then tags.', { kind: 'boxes', boxes: [['#nav .item a', '1 id, 1 class, 1 tag'], ['.a.b', '0 ids, 2 classes'], ['p', '1 tag']] })],
      tasks: [
        quiz('Score it', 'What is the specificity of #nav .item a?', undefined, ['1 id, 1 class, 1 tag', '0 ids, 2 classes, 1 tag', '1 id, 0 classes, 2 tags', '3 tags'], 0, 'Count each kind of part.'),
        quiz('Inline style', 'What beats every selector (without !important)?', undefined, ['A style attribute on the element', 'An id', 'Two ids', 'The last rule'], 0, 'Inline styles sit above all selectors.'),
        web('Class beats tag', 'There is a p rule making text red. Make .note green with a class rule.', 'css', '<p class="note">Note</p>', 'p {\n  color: red;\n}\n', 'p {\n  color: red;\n}\n.note {\n  color: green;\n}',
          [{ label: 'green', selector: '.note', style: ['color', GREEN] }], ['.note { color: green; }']),
      ],
    },
    2: {
      slides: [slide('Attribute selectors can match the start (^=), end ($=) or any part (*=) of a value. The ~ combinator picks every later sibling.', { kind: 'boxes', boxes: [['a[href^="https"]', 'starts with'], ['a[href$=".pdf"]', 'ends with'], ['h2 ~ p', 'every p after the h2']] })],
      tasks: [
        quiz('Ends with', 'Which selects links to PDF files?', undefined, ['a[href$=".pdf"]', 'a[href^=".pdf"]', 'a.pdf', 'a[pdf]'], 0, '$= means "ends with".'),
        quiz('Later siblings', 'What does h2 ~ p select?', undefined, ['Every p after an h2 with the same parent', 'Only the p right after', 'p inside h2', 'Every p'], 0, '+ is only the next one; ~ is all the later ones.'),
        web('External links', 'Make links whose href starts with https bold.', 'css', '<a href="https://example.com">Out</a>\n<a href="/home">In</a>', '', 'a[href^="https"] {\n  font-weight: bold;\n}',
          [{ label: 'outside link bold', selector: 'a[href^="https"]', style: ['font-weight', '700'] }, { label: 'inside link normal', selector: 'a[href="/home"]', style: ['font-weight', '400'] }], ['a[href^="https"]']),
      ],
    },
    3: {
      slides: [slide('clamp(min, preferred, max) keeps a fluid value between limits: font-size: clamp(20px, 10vw, 40px) grows with the screen but never leaves 20–40px.', undefined, 'h1 { font-size: clamp(20px, 10vw, 40px); }')],
      tasks: [
        quiz('clamp', 'What does clamp(16px, 5vw, 32px) give on a 400px-wide screen?', undefined, ['20px (5vw), which is between the limits', '16px', '32px', '5px'], 0, '5% of 400px is 20px.'),
        quiz('Video box', 'What keeps a box 16:9 at any width?', undefined, ['aspect-ratio: 16 / 9', 'height: 9', 'ratio: 16x9', 'width: 16'], 0, 'The height follows the width.'),
        web('Fluid heading', 'Give h1 font-size: clamp(20px, 10vw, 40px). The preview is 420px wide, so 10vw is 42px and it caps at 40px.', 'css', '<h1>Big news</h1>', '', 'h1 {\n  font-size: clamp(20px, 10vw, 40px);\n}',
          [{ label: 'capped at 40px', selector: 'h1', style: ['font-size', '40px'] }], ['clamp(20px, 10vw, 40px)']),
      ],
    },
    4: {
      slides: [slide('Keywords that work on any property: inherit copies the parent, initial uses the spec’s default, unset inherits if it normally would, and revert goes back to the browser’s own style.', { kind: 'boxes', boxes: [['inherit', 'parent’s value'], ['initial', 'the official default'], ['unset', 'inherit or initial'], ['revert', 'the browser’s style']] })],
      tasks: [
        quiz('unset', 'What does color: unset do? (color is normally inherited.)', undefined, ['Inherits from the parent', 'Makes it black', 'Removes the element', 'Nothing'], 0, 'For inherited properties, unset means inherit.'),
        quiz('revert', 'What does revert do?', undefined, ['Goes back to the browser’s default style', 'Undoes your last edit', 'Deletes the rule', 'Inherits'], 0, 'h2s get their normal size and boldness back.'),
        web('Back to normal', 'An h2 rule changes every heading. Give .plain font-size: revert and color: revert so it looks like a normal h2.', 'css', '<h2 class="plain">Title</h2>', 'h2 {\n  font-size: 40px;\n  color: red;\n}\n',
          'h2 {\n  font-size: 40px;\n  color: red;\n}\n.plain {\n  font-size: revert;\n  color: revert;\n}', [{ label: 'normal size', selector: '.plain', style: ['font-size', '24px'] }, { label: 'normal colour', selector: '.plain', style: ['color', 'rgb(0, 0, 0)'] }], ['revert on both properties.']),
      ],
    },
    5: {
      slides: [slide(':has() can look at what comes after too: h2:has(+ p) is an h2 directly followed by a paragraph. :where() works like :is() but adds no specificity.', undefined, 'h2:has(+ p) { margin-bottom: 4px; }\n:where(.card, .panel) { padding: 16px; }')],
      tasks: [
        quiz('Followed by', 'What does h2:has(+ p) select?', undefined, ['h2s followed directly by a p', 'p after h2', 'h2 inside p', 'every h2'], 0, 'The h2 is styled, based on its next sibling.'),
        quiz(':where', 'What is special about :where(.a, .b)?', undefined, ['It adds zero specificity', 'It is faster', 'It only matches one', 'It is the same as :is'], 0, 'Perfect for defaults that should be easy to override.'),
        web('Card with a picture', 'Give .card a 2px solid green border only when it contains an img.', 'css', '<div class="card one"><img src="a.png" alt="A"></div>\n<div class="card two"><p>Text</p></div>', '', '.card:has(img) {\n  border: 2px solid green;\n}',
          [{ label: 'with a picture', selector: '.card.one', style: ['border-top-style', 'solid'] }, { label: 'without', selector: '.card.two', style: ['border-top-style', 'none'] }], ['.card:has(img)']),
      ],
    },
    6: {
      slides: [slide('Logical properties follow the writing direction: inline means along the line, block means across lines. In right-to-left pages, margin-inline-start is on the right.', { kind: 'boxes', boxes: [['padding-inline', 'left and right (in English)'], ['padding-block', 'top and bottom'], ['inline-size', 'width'], ['block-size', 'height']] })],
      tasks: [
        quiz('Right to left', 'On a right-to-left page, which side does margin-inline-start touch?', undefined, ['The right side', 'The left side', 'The top', 'None'], 0, 'Lines start on the right there.'),
        quiz('Block size', 'What is block-size in normal English text?', undefined, ['The height', 'The width', 'The font size', 'The margin'], 0, 'Blocks stack downwards.'),
        web('Logical padding', 'Give .box padding-inline: 20px and padding-block: 10px.', 'css', '<div class="box">Box</div>', '', '.box {\n  padding-inline: 20px;\n  padding-block: 10px;\n}',
          [{ label: 'sides', selector: '.box', style: ['padding-left', '20px'] }, { label: 'top', selector: '.box', style: ['padding-top', '10px'] }], ['padding-inline and padding-block.']),
      ],
    },
  },
  days: [
    // ───────────────────────── Layers ─────────────────────────
    {
      title: 'Cascade layers', key: 8,
      lesson: [
        slide('@layer sorts CSS into named layers. A later layer always beats an earlier one, however specific the earlier one’s selectors are.', undefined, '@layer base, components, utilities;\n@layer base { #main a { color: blue; } }\n@layer utilities { .muted { color: gray; } }  /* wins */'),
        slide('Styles in no layer beat every layered style. So libraries can go in a layer, and your own unlayered rules always win.', { kind: 'list', name: 'who wins (weakest first)', items: ['the first layer', 'later layers', 'styles in no layer'] }),
        slide('!important flips the order: an important rule in an EARLIER layer beats important rules in later ones. Use it very rarely.'),
      ],
      tasks: [
        quiz('Later wins', 'Layers are declared @layer base, theme;. A #id rule in base and a .class rule in theme both set the colour. Which wins?', undefined, ['The .class rule in theme', 'The #id rule in base', 'Neither', 'Both'], 0, 'Layer order comes before specificity.',
          { teach: { text: 'Declare layer order once at the top; later layers win.', code: '@layer reset, base, components, utilities;' } }),
        quiz('No layer', 'Which wins: a layered rule or an unlayered rule?', undefined, ['The unlayered rule', 'The layered rule', 'Whichever is more specific', 'The first one'], 0, 'Unlayered styles sit above all layers.'),
        quiz('The order line', 'What does @layer reset, base, components; at the top do?', undefined, ['Sets the order of the layers in advance', 'Creates three pages', 'Imports three files', 'Nothing'], 0, 'Then the blocks can appear in any order.'),
        quiz('Important flip', 'With !important, which layer’s rule wins?', undefined, ['The earliest layer', 'The latest layer', 'The unlayered one', 'Neither'], 0, 'Important declarations reverse the layer order.'),
        spot('Wrong order', 'The .green class should win but the button stays red. Tap the line that sets the wrong order.', '@layer utilities, components;\n@layer components { .btn { color: red; } }\n@layer utilities { .green { color: green; } }', 1,
          'Later layers win, so utilities must be listed last: @layer components, utilities;'),
        tokens('Declare the order', 'Declare the layers base, components and utilities, in that order.', ['@layer', 'base,', 'components,', 'utilities', ';'], ['@layers', 'order:'], 'One statement, comma-separated.'),
        web('Later layer wins', 'Add @layer base, theme; at the very top, so theme (which makes .title green) beats base.', 'css', '<h1 id="t" class="title">Hi</h1>', '@layer theme {\n  .title { color: green; }\n}\n@layer base {\n  #t { color: red; }\n}\n',
          '@layer base, theme;\n@layer theme {\n  .title { color: green; }\n}\n@layer base {\n  #t { color: red; }\n}\n', [{ label: 'green', selector: '.title', style: ['color', GREEN] }], ['Without it, the layers are ordered by first appearance.']),
        web('Unlayered wins', 'Add an unlayered rule .note { color: green; } at the end. It beats the layered rule.', 'css', '<p class="note">Hi</p>', '@layer base {\n  p.note { color: red; }\n}\n', '@layer base {\n  p.note { color: red; }\n}\n.note {\n  color: green;\n}',
          [{ label: 'green', selector: '.note', style: ['color', GREEN] }], ['Outside any @layer block.']),
        web('Library in a layer', 'Wrap the library’s .btn.primary rule in @layer library { … }, so your own unlayered .btn rule wins.', 'css', '<button class="btn primary">Go</button>', '.btn.primary {\n  background: red;\n}\n.btn {\n  background: green;\n}\n',
          '@layer library {\n  .btn.primary {\n    background: red;\n  }\n}\n.btn {\n  background: green;\n}', [{ label: 'green', selector: '.btn', style: ['background-color', GREEN] }], ['Put the library rule inside @layer library { }.']),
        web('Three layers', 'Declare @layer reset, components, utilities; then put button { padding: 0; } in reset, .btn { padding: 8px; color: navy; } in components, and .p-4 { padding: 16px; } in utilities.', 'css', '<button class="btn p-4">Save</button>', '',
          '@layer reset, components, utilities;\n@layer reset {\n  button { padding: 0; }\n}\n@layer components {\n  .btn { padding: 8px; color: navy; }\n}\n@layer utilities {\n  .p-4 { padding: 16px; }\n}',
          [{ label: 'utility padding wins', selector: 'button', style: ['padding-top', '16px'] }, { label: 'component colour', selector: 'button', style: ['color', 'rgb(0, 0, 128)'] }], ['Declare the order first, then three blocks.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Nesting ─────────────────────────
    {
      title: 'Nesting', key: 11,
      lesson: [
        slide('Modern CSS can nest rules inside each other. & means "the selector I’m inside".', undefined, '.card {\n  padding: 16px;\n  & h2 { color: navy; }\n  &:hover { background: #f4efe4; }\n}'),
        slide('The space matters: &.big is "this card, with the class big"; & .big is "a .big inside this card".', { kind: 'boxes', boxes: [['&.big', '.card.big'], ['& .big', '.card .big'], ['&:hover', '.card:hover']] }),
        slide('Media queries can be nested too, keeping everything about one component in one place.', undefined, '.card {\n  padding: 8px;\n  @media (min-width: 600px) {\n    padding: 24px;\n  }\n}'),
      ],
      tasks: [
        quiz('&', 'Inside .card { … }, what does &:hover mean?', undefined, ['.card:hover', '.card :hover', 'hover inside the card', 'nothing'], 0, '& is replaced by the outer selector.',
          { teach: { text: 'Nest with &: it stands for the selector you are inside.', code: '.btn {\n  &:hover { … }\n  &.big { … }\n}' } }),
        quiz('Space matters', 'Inside .btn { … }, which matches a .btn that also has the class big?', undefined, ['&.big', '& .big', '.big &', '&&.big'], 0, 'No space: the same element.'),
        quiz('Nested media', 'Can a @media query go inside a nested rule?', undefined, ['Yes', 'No', 'Only at the top level', 'Only in Sass'], 0, 'It applies to the rule it is inside.'),
        quiz('Why nest?', 'Why nest rules?', undefined, ['Everything about one component sits together', 'It is required', 'It is faster', 'It removes specificity'], 0, 'Easier to read and to move around.'),
        spot('Missing &', 'This hover colour never applies to the link. Tap the line.', '.link {\n  color: navy;\n  :hover { color: gold; }\n}', 3, 'Without &, it means a hovered element INSIDE .link. Write &:hover.'),
        tokens('Nested heading', 'Inside .card, make its h2 navy.', ['.card {', '& h2', '{ color: navy; }', '}'], ['&h2', '.card h2 {'], '& h2 with a space: an h2 inside.'),
        web('Nest it', 'Inside the .card rule, nest a rule that makes its h2 navy.', 'css', '<div class="card"><h2>Title</h2></div>', '.card {\n  padding: 16px;\n}\n', '.card {\n  padding: 16px;\n  & h2 {\n    color: navy;\n  }\n}',
          [{ label: 'navy', selector: '.card h2', style: ['color', 'rgb(0, 0, 128)'] }], ['& h2 { … } inside .card { }']),
        web('A variant', 'Inside .btn, nest &.big with font-size 24px.', 'css', '<button class="btn big">Go</button>\n<button class="btn">Stop</button>', '.btn {\n  font-size: 16px;\n}\n', '.btn {\n  font-size: 16px;\n  &.big {\n    font-size: 24px;\n  }\n}',
          [{ label: 'big', selector: '.btn.big', style: ['font-size', '24px'] }, { label: 'normal', selector: '.btn:not(.big)', style: ['font-size', '16px'] }], ['&.big, no space.']),
        web('Nested media', 'Inside .page, nest @media (max-width: 500px) with padding 8px. (The preview is 420px wide.)', 'css', '<div class="page">Hi</div>', '.page {\n  padding: 32px;\n}\n', '.page {\n  padding: 32px;\n  @media (max-width: 500px) {\n    padding: 8px;\n  }\n}',
          [{ label: 'phone padding', selector: '.page', style: ['padding-top', '8px'] }], ['The @media block goes inside .page { }.']),
        web('Alert component', 'Write .alert with padding 12px and border-left 4px solid gold, nesting: & strong { color: red; }, & p { margin: 0; } and &.ok { border-left-color: green; }.', 'css',
          '<div class="alert"><strong>Careful!</strong><p>The oven is hot.</p></div>\n<div class="alert ok"><p>All good.</p></div>', '',
          '.alert {\n  padding: 12px;\n  border-left: 4px solid gold;\n  & strong {\n    color: red;\n  }\n  & p {\n    margin: 0;\n  }\n  &.ok {\n    border-left-color: green;\n  }\n}',
          [{ label: 'padding', selector: '.alert', style: ['padding-top', '12px'] }, { label: 'gold edge', selector: '.alert:not(.ok)', style: ['border-left-color', 'rgb(255, 215, 0)'] }, { label: 'red warning', selector: '.alert strong', style: ['color', 'rgb(255, 0, 0)'] },
            { label: 'no paragraph margin', selector: '.alert p', style: ['margin-top', '0px'] }, { label: 'green when ok', selector: '.alert.ok', style: ['border-left-color', GREEN] }],
          ['One .alert rule with three nested rules.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Typography ─────────────────────────
    {
      title: 'Typography for pros', key: 12,
      lesson: [
        slide('font-variant-numeric: tabular-nums gives every digit the same width, so numbers in tables and timers line up and don’t wobble.', undefined, '.score { font-variant-numeric: tabular-nums; }'),
        slide('hyphens: auto lets the browser split long words with a hyphen (the page’s lang must be set). Line clamping cuts text off after a number of lines.', undefined,
          'p { hyphens: auto; }\n.preview {\n  display: -webkit-box;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 3;\n  overflow: hidden;\n}'),
        slide('font-weight takes numbers from 100 (thin) to 900 (black): 400 is normal and 700 is bold. font-variant: small-caps makes elegant headings.', { kind: 'boxes', boxes: [['400', 'normal'], ['600', 'semi-bold'], ['700', 'bold'], ['small-caps', 'Small Caps']] }),
      ],
      tasks: [
        quiz('Wobbly timer', 'A timer’s digits jiggle as they change. Which fixes it?', undefined, ['font-variant-numeric: tabular-nums', 'font-weight: 700', 'letter-spacing: 0', 'text-align: center'], 0, 'Every digit gets the same width.',
          { teach: { text: 'Fine typography: steady numbers, hyphenation, line clamping, weights.', code: '.timer { font-variant-numeric: tabular-nums; }' } }),
        quiz('Hyphens', 'What does hyphens: auto need to work properly?', undefined, ['The page’s language set with lang', 'A special font', 'JavaScript', 'Nothing'], 0, 'Hyphenation rules differ between languages.'),
        quiz('Three lines', 'Which property sets how many lines a clamped preview shows?', undefined, ['-webkit-line-clamp', 'max-lines', 'line-count', 'text-lines'], 0, 'It works with display: -webkit-box.'),
        quiz('Bold', 'Which font-weight number means bold?', undefined, ['700', '400', '100', '1000'], 0, '400 is normal.'),
        spot('Clamp alone', 'The preview isn’t cut after 2 lines. Tap the rule that is missing pieces.', '.preview {\n  -webkit-line-clamp: 2;\n}', 1, 'Clamping also needs display: -webkit-box, -webkit-box-orient: vertical and overflow: hidden.'),
        tokens('Steady digits', 'Make the scoreboard digits all the same width.', ['.board', '{', 'font-variant-numeric: tabular-nums;', '}'], ['font-numbers: equal;', 'font-variant: tabular;'], 'tabular-nums.'),
        web('Steady timer', 'Give .timer font-variant-numeric: tabular-nums.', 'css', '<span class="timer">01:59</span>', '', '.timer {\n  font-variant-numeric: tabular-nums;\n}', [{ label: 'tabular', selector: '.timer', style: ['font-variant-numeric', 'tabular-nums'] }],
          ['font-variant-numeric: tabular-nums;']),
        web('Small caps', 'Give h2 font-variant: small-caps and font-weight 600.', 'css', '<h2>Chapter One</h2>', '', 'h2 {\n  font-variant: small-caps;\n  font-weight: 600;\n}',
          [{ label: 'small caps', selector: 'h2', style: ['font-variant-caps', 'small-caps'] }, { label: 'semi-bold', selector: 'h2', style: ['font-weight', '600'] }], ['Two properties.']),
        web('Hyphenate', 'Give .article hyphens: auto.', 'css', '<div class="article" lang="en">Extraordinarily long words like incomprehensibilities wrap better.</div>', '', '.article {\n  hyphens: auto;\n}',
          [{ label: 'hyphens', selector: '.article', style: ['hyphens', 'auto'] }], ['hyphens: auto;']),
        web('Preview card', 'Clamp .preview to 3 lines (display: -webkit-box, -webkit-box-orient: vertical, -webkit-line-clamp: 3, overflow: hidden) and give .price tabular-nums.', 'css',
          '<p class="preview">A long description of a fantastic robot kit that goes on and on for many lines and lines.</p>\n<span class="price">£24.99</span>', '',
          '.preview {\n  display: -webkit-box;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 3;\n  overflow: hidden;\n}\n.price {\n  font-variant-numeric: tabular-nums;\n}',
          [{ label: 'three lines', selector: '.preview', style: ['-webkit-line-clamp', '3'] }, { label: 'hidden', selector: '.preview', style: ['overflow-y', 'hidden'] },
            { label: 'steady price', selector: '.price', style: ['font-variant-numeric', 'tabular-nums'] }],
          ['Four properties for the clamp.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Container queries ─────────────────────────
    {
      title: 'Container queries in depth', key: 9,
      lesson: [
        slide('A container query styles a component by the size of the box it sits in, not the screen, so the same card works in a narrow sidebar and a wide column.', undefined,
          '.slot { container-type: inline-size; }\n@container (min-width: 300px) {\n  .card { display: flex; }\n}'),
        slide('Name a container to aim at it, and use container units: 1cqi is 1% of the container’s width.', undefined, '.sidebar { container: side / inline-size; }\n@container side (max-width: 250px) {\n  .card h2 { font-size: 8cqi; }\n}'),
        slide('A container can’t be restyled by its own query: queries only affect what is inside it.'),
      ],
      tasks: [
        quiz('What size?', 'What does @container (min-width: 300px) measure?', undefined, ['The nearest container ancestor’s width', 'The screen width', 'The element’s own width', 'The font size'], 0, 'That’s what makes components portable.',
          { teach: { text: 'Make a parent a container, then query its size.', code: '.slot { container-type: inline-size; }\n@container (min-width: 300px) { … }' } }),
        quiz('Opt in', 'What turns an element into a size container?', undefined, ['container-type: inline-size', 'display: container', 'position: container', '@container'], 0, 'Containers must be declared.'),
        quiz('cqi', 'In a 400px-wide container, how big is 10cqi?', undefined, ['40px', '10px', '400px', '4px'], 0, '10% of 400px.'),
        quiz('Why?', 'Why use container queries for a card instead of media queries?', undefined, ['The card adapts to the space it gets, wherever it is placed', 'They are older', 'They are required', 'They are faster'], 0, 'Screen size says nothing about a sidebar’s width.'),
        spot('Not a container', 'The query never matches. Tap the rule to fix.', '.slot {\n  width: 400px;\n}\n@container (min-width: 300px) {\n  .card { display: flex; }\n}', 1, '.slot needs container-type: inline-size.'),
        tokens('A container', 'Make .slot a container for width queries.', ['.slot', '{', 'container-type: inline-size;', '}'], ['container: true;', 'display: container;'], 'inline-size means its width can be queried.'),
        web('Container', 'Give .slot container-type: inline-size.', 'css', '<div class="slot"><div class="card">Card</div></div>', '', '.slot {\n  container-type: inline-size;\n}', [{ label: 'container', selector: '.slot', style: ['container-type', 'inline-size'] }],
          ['container-type: inline-size;']),
        web('Wide card', '.slot is already a container (360px wide). Add @container (min-width: 300px) that makes .card display: flex.', 'css', '<div class="slot" style="width: 360px"><div class="card"><span>A</span><span>B</span></div></div>', '.slot {\n  container-type: inline-size;\n}\n',
          '.slot {\n  container-type: inline-size;\n}\n@container (min-width: 300px) {\n  .card {\n    display: flex;\n  }\n}', [{ label: 'flex', selector: '.card', style: ['display', 'flex'] }], ['@container (min-width: 300px) { .card { … } }']),
        web('Same card, two places', 'Both slots are containers: one 360px wide, one 200px. Add a container query so only cards in containers at least 300px wide become flex.', 'css',
          '<div class="slot" style="width: 360px"><div class="card wide">Wide</div></div>\n<div class="slot" style="width: 200px"><div class="card narrow">Narrow</div></div>', '.slot {\n  container-type: inline-size;\n}\n',
          '.slot {\n  container-type: inline-size;\n}\n@container (min-width: 300px) {\n  .card {\n    display: flex;\n  }\n}', [{ label: 'wide is flex', selector: '.card.wide', style: ['display', 'flex'] }, { label: 'narrow stays block', selector: '.card.narrow', style: ['display', 'block'] }],
          ['One query; each card measures its own container.']),
        web('Container units', 'Make .slot a container and give .card h2 font-size: 10cqi. The slot is 300px wide, so the heading is 30px.', 'css', '<div class="slot" style="width: 300px"><div class="card"><h2>Hello</h2></div></div>', '',
          '.slot {\n  container-type: inline-size;\n}\n.card h2 {\n  font-size: 10cqi;\n}', [{ label: 'container', selector: '.slot', style: ['container-type', 'inline-size'] }, { label: '30px', selector: '.card h2', style: ['font-size', '30px'] }],
          ['cqi needs a container to measure.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Grid mastery ─────────────────────────
    {
      title: 'Grid mastery', key: 10,
      lesson: [
        slide('grid-auto-flow: dense lets later small items fill gaps left by bigger ones, like packing a suitcase.', undefined, '.wall {\n  display: grid;\n  grid-template-columns: repeat(3, 100px);\n  grid-auto-flow: dense;\n}'),
        slide('Name grid lines in square brackets and place items by name.', undefined, '.page {\n  display: grid;\n  grid-template-columns: [full-start] 20px [main-start] 1fr [main-end] 20px [full-end];\n}\n.hero { grid-column: full-start / full-end; }'),
        slide('grid-auto-rows sizes rows you didn’t list. subgrid lets a nested grid reuse its parent’s tracks so contents of separate cards line up.', undefined, '.cards { grid-auto-rows: minmax(100px, auto); }\n.card {\n  display: grid;\n  grid-template-rows: subgrid;\n  grid-row: span 3;\n}'),
      ],
      tasks: [
        quiz('Fill the gaps', 'What does grid-auto-flow: dense do?', undefined, ['Lets later items fill earlier gaps', 'Makes the grid smaller', 'Adds gaps', 'Sorts items by size'], 0, 'Items may then appear out of HTML order.',
          { teach: { text: 'Dense packing, named lines and subgrid give fine control.', code: 'grid-auto-flow: dense;\ngrid-column: full-start / full-end;' } }),
        quiz('Named lines', 'How do you name a grid line?', undefined, ['In square brackets in the template, like [main-start]', 'With a class', 'With grid-name', 'You can’t'], 0, 'Names make placement readable.'),
        quiz('Extra rows', 'Which sizes rows that grid-template-rows didn’t list?', undefined, ['grid-auto-rows', 'grid-extra-rows', 'grid-rows', 'row-size'], 0, 'Every new row gets that size.'),
        quiz('subgrid', 'What does subgrid let a nested grid do?', undefined, ['Use its parent’s tracks, so contents line up', 'Make a second page', 'Hide rows', 'Nothing'], 0, 'Titles and buttons line up across cards.'),
        spot('Missing slash', 'The hero should run from full-start to full-end. Tap the line.', '.hero {\n  grid-column: full-start full-end;\n}', 2, 'Start and end are separated by a slash: full-start / full-end.'),
        tokens('Pack it', 'Let the gallery fill its gaps.', ['.gallery', '{', 'grid-auto-flow: dense;', '}'], ['grid-flow: dense;', 'grid-auto-flow: pack;'], 'dense is the packing keyword.'),
        web('Dense', 'Give .wall grid-auto-flow: dense.', 'css', '<div class="wall"><div>1</div><div>2</div></div>', '.wall {\n  display: grid;\n  grid-template-columns: repeat(3, 100px);\n}\n',
          '.wall {\n  display: grid;\n  grid-template-columns: repeat(3, 100px);\n  grid-auto-flow: dense;\n}', [{ label: 'dense', selector: '.wall', style: ['grid-auto-flow', 'dense'] }], ['grid-auto-flow: dense;']),
        web('Auto rows', 'Give .cards grid-auto-rows: 80px.', 'css', '<div class="cards"><div>A</div><div>B</div></div>', '.cards {\n  display: grid;\n}\n', '.cards {\n  display: grid;\n  grid-auto-rows: 80px;\n}',
          [{ label: 'rows', selector: '.cards', style: ['grid-auto-rows', '80px'] }], ['grid-auto-rows: 80px;']),
        web('Named lines', 'Give .page the columns [full-start] 20px [main-start] 1fr [main-end] 20px [full-end], and make .hero grid-column: full-start / full-end.', 'css', '<div class="page"><div class="hero">Hero</div><p>Text</p></div>', '.page {\n  display: grid;\n}\n',
          '.page {\n  display: grid;\n  grid-template-columns: [full-start] 20px [main-start] 1fr [main-end] 20px [full-end];\n}\n.hero {\n  grid-column: full-start / full-end;\n}',
          [{ label: 'starts at full-start', selector: '.hero', style: ['grid-column-start', 'full-start'] }, { label: 'ends at full-end', selector: '.hero', style: ['grid-column-end', 'full-end'] }], ['Names in square brackets between the sizes.']),
        web('Packed wall', 'Make .wall a grid: repeat(3, 100px) columns, grid-auto-rows 100px, gap 8px and dense packing; make .big span 2 columns and 2 rows.', 'css',
          '<div class="wall"><div>1</div><div class="big">Big</div><div>2</div><div>3</div><div>4</div></div>', '',
          '.wall {\n  display: grid;\n  grid-template-columns: repeat(3, 100px);\n  grid-auto-rows: 100px;\n  gap: 8px;\n  grid-auto-flow: dense;\n}\n.big {\n  grid-column: span 2;\n  grid-row: span 2;\n}',
          [{ label: 'dense', selector: '.wall', style: ['grid-auto-flow', 'dense'] }, { label: 'row size', selector: '.wall', style: ['grid-auto-rows', '100px'] }, { label: 'wide', selector: '.big', style: ['grid-column-start', 'span 2'] },
            { label: 'tall', selector: '.big', style: ['grid-row-start', 'span 2'] }],
          ['Five properties on .wall, two on .big.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Fast and tidy ─────────────────────────
    {
      title: 'Fast, tidy CSS', key: 13,
      lesson: [
        slide('contain tells the browser an element is independent, so changes inside it don’t make the browser re-check the whole page.', undefined, '.widget { contain: layout paint; }'),
        slide('content-visibility: auto skips drawing parts of the page that are off screen until you scroll near them, which can make long pages much faster.', undefined, '.comment {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 200px;\n}'),
        slide('Keep selectors short and flat. A naming system like BEM (block__element--modifier) makes classes describe themselves, and :where() keeps defaults easy to override.', undefined, '.card {}\n.card__title {}\n.card--featured {}\n:where(.btn) { padding: 8px; }'),
        slide('will-change warns the browser something is about to animate. Use it only on the few elements that need it.', undefined, '.drawer { will-change: transform; }'),
      ],
      tasks: [
        quiz('contain', 'What does contain: layout paint promise?', undefined, ['What happens inside won’t affect the rest of the page’s layout or drawing', 'The element never changes', 'It only hides overflow', 'Nothing'], 0, 'The browser can then skip work.',
          { teach: { text: 'Help the browser skip work, and keep selectors simple.', code: '.comment { content-visibility: auto; }' } }),
        quiz('Long pages', 'Which can make a very long page faster by skipping off-screen parts?', undefined, ['content-visibility: auto', 'display: none', 'visibility: hidden', 'overflow: scroll'], 0, 'They are drawn when you scroll near.'),
        quiz('BEM', 'In BEM, what does card__title mean?', undefined, ['The title element of the card block', 'A card with a title modifier', 'Two classes', 'A typo'], 0, '__ joins a block to its element; -- adds a modifier.'),
        quiz('will-change', 'Why not put will-change on everything?', undefined, ['It uses extra memory and can slow things down', 'It is not allowed', 'It breaks the layout', 'It does nothing'], 0, 'A hint for a few elements, not a speed switch.'),
        spot('Too specific', 'Every override needs !important. Tap the selector that causes it.', '#app div.main ul li a.link { color: navy; }\n.link--active { color: gold; }', 1, 'The first selector is far too specific. A single class (.link) is enough.'),
        tokens('Easy to override', 'Give .btn default padding with zero specificity.', [':where(.btn)', '{', 'padding: 8px;', '}'], [':is(.btn)', '#btn'], ':where adds nothing to specificity.'),
        web('Contain', 'Give .widget contain: layout paint.', 'css', '<div class="widget">Clock</div>', '', '.widget {\n  contain: layout paint;\n}', [{ label: 'contained', selector: '.widget', style: ['contain', 'layout paint'] }], ['contain: layout paint;']),
        web('Skip off-screen', 'Give .comment content-visibility: auto and contain-intrinsic-size: auto 200px.', 'css', '<div class="comment">Great post!</div>', '', '.comment {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 200px;\n}',
          [{ label: 'skips when off screen', selector: '.comment', style: ['content-visibility', 'auto'] }], ['Two properties.']),
        web('Low specificity base', 'Write :where(.btn) { padding: 8px; } and then .big { padding: 16px; }.', 'css', '<button class="btn">OK</button>\n<button class="btn big">Big</button>', '',
          ':where(.btn) {\n  padding: 8px;\n}\n.big {\n  padding: 16px;\n}', [{ label: 'normal', selector: '.btn:not(.big)', style: ['padding-top', '8px'] }, { label: 'big wins', selector: '.btn.big', style: ['padding-top', '16px'] }],
          ['Even a single class beats :where().']),
        web('Tidy component', 'Using BEM classes: .card gets contain: layout paint; .card__title font-size 20px; .card--featured a 2px solid gold border; .drawer will-change: transform.', 'css',
          '<div class="card card--featured"><h3 class="card__title">News</h3></div>\n<div class="drawer">Menu</div>', '',
          '.card {\n  contain: layout paint;\n}\n.card__title {\n  font-size: 20px;\n}\n.card--featured {\n  border: 2px solid gold;\n}\n.drawer {\n  will-change: transform;\n}',
          [{ label: 'contained', selector: '.card', style: ['contain', 'layout paint'] }, { label: 'title', selector: '.card__title', style: ['font-size', '20px'] }, { label: 'featured', selector: '.card--featured', style: ['border-top-color', 'rgb(255, 215, 0)'] },
            { label: 'will animate', selector: '.drawer', style: ['will-change', 'transform'] }],
          ['Four short, flat rules.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a mini design system', key: 14,
      lesson: [
        slide('Project: a small design system, the way big sites organise CSS: design tokens, base styles and components in layers, with nesting, a container query and state selectors.', undefined, DS),
        slide('Build it layer by layer:', { kind: 'list', name: 'the plan', items: ['tokens: spacing, radius, colours', 'base: body text and headings', 'components: the card', 'a container query for wide slots', 'the button and its states', 'utilities: a line clamp'] }),
        slide('The same card sits in a 380px slot and a 220px slot. With a container query it adapts to each by itself.'),
      ],
      tasks: [
        quiz('Tokens', 'What are design tokens?', undefined, ['Named values (spacing, colours, radius) that every component shares', 'Login keys', 'Font files', 'Coins'], 0, 'Change a token and every component follows.',
          { teach: 'Tokens first, base next, components after, utilities last.' }),
        web('Step 1: tokens', 'Declare @layer tokens, base, components, utilities; then in the tokens layer give :root --space: 8px, --radius: 12px, --brand: #2e7d32 and --ink: #2a1a0c.', 'css', DS, '', D1,
          [{ label: 'space', selector: 'html', style: ['--space', '8px'] }, { label: 'brand', selector: 'html', style: ['--brand', '#2e7d32'] }, { label: 'radius', selector: 'html', style: ['--radius', '12px'] }], ['@layer tokens { :root { … } }']),
        web('Step 2: base', 'In the base layer, give body color: var(--ink) and font-family: system-ui, sans-serif, and give h2 margin: 0.', 'css', DS, D1, D2,
          [{ label: 'ink', selector: 'body', style: ['color', 'rgb(42, 26, 12)'] }, { label: 'no heading margin', selector: 'h2', style: ['margin-top', '0px'] }], ['@layer base { body { … } h2 { … } }']),
        web('Step 3: the card', 'In the components layer, make .slot a container (inline-size), and give .card padding calc(var(--space) * 2), border-radius var(--radius) and a white background, nesting & .card__title { font-size: 20px; } and &.card--featured { border: 2px solid var(--brand); }.', 'css', DS, D2, D3,
          [{ label: 'container', selector: '.slot', style: ['container-type', 'inline-size'] }, { label: 'padding', selector: '.card', style: ['padding-top', '16px'] }, { label: 'rounded', selector: '.card', style: ['border-top-left-radius', '12px'] },
            { label: 'title', selector: '.card__title', style: ['font-size', '20px'] }, { label: 'featured border', selector: '.card--featured', style: ['border-top-color', BRAND] }],
          ['Tokens through var(); nesting for the title and the featured version.']),
        quiz('Which wins?', 'A utilities-layer rule and a components-layer rule both set the same property. Which wins, with the order tokens, base, components, utilities?', undefined, ['utilities', 'components', 'the more specific one', 'tokens'], 0, 'The later layer wins.'),
        web('Step 4: wide slots', 'In the components layer, add @container (min-width: 300px) making .card display: flex with gap var(--space).', 'css', DS, D3, D4,
          [{ label: 'flex in the wide slot', selector: '.wide .card', style: ['display', 'flex'] }, { label: 'block in the narrow slot', selector: '.narrow .card', style: ['display', 'block'] }, { label: 'gap', selector: '.wide .card', style: ['column-gap', '8px'] }],
          ['The 380px slot matches, the 220px one doesn’t.']),
        web('Step 5: the button', 'In components: .btn with background var(--brand), white text, padding var(--space) calc(var(--space) * 2), no border and border-radius var(--radius), nesting &:disabled { opacity: 0.5; }; and .card:has(.btn:disabled) { opacity: 0.8; }.', 'css', DS, D4, D5,
          [{ label: 'brand button', selector: '.btn:not(:disabled)', style: ['background-color', BRAND] }, { label: 'padding', selector: '.btn', style: ['padding-left', '16px'] }, { label: 'disabled faded', selector: '.btn:disabled', style: ['opacity', '0.5'] },
            { label: 'card with a disabled button', selector: '.narrow .card', style: ['opacity', '0.8'] }],
          [':has() styles the card by what is inside it.']),
        spot('Missing layer', 'The utility clamp never wins over the component styles. Tap the line.', '@layer utilities, tokens, base, components;', 1, 'utilities is listed first, so it is the weakest layer. List it last.'),
        quiz('Why layers?', 'Why put a design system in layers?', undefined, ['The order of strength is clear, so you never need !important', 'Layers load faster', 'Browsers require it', 'It hides the CSS'], 0, 'Specificity battles disappear.'),
        web('Step 6: utilities', 'In the utilities layer, clamp .card__text to 2 lines (display: -webkit-box, -webkit-box-orient: vertical, -webkit-line-clamp: 2, overflow: hidden).', 'css', DS, D5, D6,
          [{ label: 'tokens', selector: 'html', style: ['--brand', '#2e7d32'] }, { label: 'wide card flex', selector: '.wide .card', style: ['display', 'flex'] }, { label: 'featured', selector: '.card--featured', style: ['border-top-color', BRAND] },
            { label: 'disabled', selector: '.btn:disabled', style: ['opacity', '0.5'] }, { label: 'two lines', selector: '.card__text', style: ['-webkit-line-clamp', '2'] }, { label: 'hidden overflow', selector: '.card__text', style: ['overflow-y', 'hidden'] }],
          ['@layer utilities { .card__text { … } }'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 11, 3, 12, 4, 5, 9, 6, 10, 13, 14, 7],
};
