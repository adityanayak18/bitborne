import type { Growth } from '../kit.ts';
import { lines, out, quiz, slide, spot, tokens, write } from '../kit.ts';

const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `console.log(${expr});`);

export const jsIntermediateGrowth: Growth = {
  days: [
    // Objects
    {
      lesson: [
        slide('An object groups related values under names (keys). Read a value with a dot, or with square brackets when the key is in a variable.', { kind: 'boxes', boxes: [['player.name', '"Lin"'], ['player.lives', '3'], ['player["lives"]', '3']] }, 'const player = { name: "Lin", lives: 3 };'),
        slide('Assigning to a key changes it, or adds it if it is new. Objects made with const can still change inside; only the variable is fixed.', {
          kind: 'trace', code: 'const p = { lives: 3 };\np.lives -= 1;\np.gold = 10;\nconsole.log(p);',
          steps: [{ line: 1, vars: [['p', '{ lives: 3 }']] }, { line: 2, vars: [['p', '{ lives: 2 }']] }, { line: 3, vars: [['p', '{ lives: 2, gold: 10 }']] }, { line: 4, out: '{"lives":2,"gold":10}' }],
        }),
        slide('Destructuring pulls values out into variables in one line.', undefined, 'const { name, lives } = player;'),
      ],
      more: [
        quiz('Bracket access', 'What does this print?', 'const k = "hp";\nconst hero = { hp: 40 };\nconsole.log(hero[k]);', ['hp', '40', 'undefined', 'k'], 1, 'hero[k] uses the value of k, which is "hp".'),
        quiz('Missing key', 'What does this print?', 'const o = { a: 1 };\nconsole.log(o.b);', ['null', 'undefined', '0', 'An error'], 1, 'Reading a missing key gives undefined.'),
        quiz('const object', 'Does this work?', 'const p = { x: 1 };\np.x = 2;', ['Yes, p.x becomes 2', 'No, const forbids it', 'It makes a new object', 'It deletes x'], 0, 'const fixes the variable, not the object’s contents.'),
        quiz('Nested', 'What does this print?', 'const g = { boss: { name: "Goblin", hp: 90 } };\nconsole.log(g.boss.hp);', ['Goblin', '90', 'undefined', 'boss'], 1, 'Follow the dots: g.boss, then .hp.'),
        spot('Reassigning const', 'Tap the line that throws.', 'const p = { x: 1 };\np.x = 5;\np = { x: 9 };', 3, 'You can change the contents, but not point p at a new object.'),
        tokens('Default in destructuring', 'Pull lives out of p, using 3 if it is missing.', ['const', '{ lives = 3 }', '=', 'p', ';'], ['{ lives: 3 }', 'p.lives'], 'A default goes after = inside the braces.'),
        write('Level up', 'Finish levelUp(hero): add 1 to hero.level and return the hero.', 'function levelUp(hero) {\n  return hero;\n}\n', 'function levelUp(hero) {\n  hero.level += 1;\n  return hero;\n}',
          [call('level 4 → 5', 'levelUp({ name: "Ada", level: 4 })', '{"name":"Ada","level":5}')], ['hero.level += 1;']),
      ],
    },
    // Array methods
    {
      lesson: [
        slide('map makes a new array by changing every item. filter keeps the items that pass a test.', {
          kind: 'trace', code: 'const xs = [1, 2, 3, 4];\nconst evens = xs.filter(n => n % 2 === 0);\nconst big = evens.map(n => n * 10);\nconsole.log(big);',
          steps: [{ line: 1, vars: [['xs', '[1,2,3,4]']] }, { line: 2, vars: [['evens', '[2,4]']] }, { line: 3, vars: [['big', '[20,40]']] }, { line: 4, out: '[20,40]' }],
        }),
        slide('reduce boils an array down to one value, carrying a running total along.', undefined, 'const total = [3, 4, 5].reduce((sum, n) => sum + n, 0);  // 12'),
        slide('find gives the first match, some asks "is there any?", every asks "do they all?".', { kind: 'boxes', boxes: [['[1,5,9].find(n => n > 3)', '5'], ['some(n => n > 8)', 'true'], ['every(n => n > 0)', 'true']] }),
      ],
      more: [
        quiz('map', 'What does this print?', 'console.log([1, 2, 3].map(n => n + 1));', ['[2,3,4]', '[1,2,3]', '6', '[1,2,3,1]'], 0, 'Every item gets + 1.'),
        quiz('reduce', 'What does this print?', 'console.log([2, 3, 4].reduce((a, n) => a * n, 1));', ['9', '24', '1', '[2,3,4]'], 1, '1 × 2 × 3 × 4.'),
        quiz('find', 'What does this print?', 'console.log([4, 7, 9].find(n => n > 5));', ['7', '9', '[7,9]', 'true'], 0, 'The first match only.'),
        quiz('every', 'What does this print?', 'console.log([2, 4, 5].every(n => n % 2 === 0));', ['true', 'false', '[2,4]', '5'], 1, '5 is odd.'),
        spot('Lost result', 'This prints the old array. Tap the line.', 'const xs = [1, 2, 3];\nxs.map(n => n * 2);\nconsole.log(xs);', 2, 'map returns a NEW array; it does not change xs. Store it: const doubled = xs.map(...).'),
        lines('Total price', 'Add up the price of every item.', ['const total = items.reduce(', '  (sum, item) => sum + item.price,', '  0', ');'], ['  (sum, item) => item.price,'], 'Start at 0 and add each price.'),
        write('Names only', 'Finish names(people): return just their names, using map.', 'function names(people) {\n  return [];\n}\n', 'function names(people) {\n  return people.map(p => p.name);\n}',
          [call('two people', 'names([{ name: "Ada" }, { name: "Zed" }])', '["Ada","Zed"]')], ['people.map(p => p.name)']),
      ],
    },
    // Text and sorting
    {
      lesson: [
        slide('By default sort compares items as TEXT, so 10 comes before 9. Give it a compare function for numbers.', { kind: 'boxes', boxes: [['[10, 9, 1].sort()', '[1, 10, 9]'], ['.sort((a, b) => a - b)', '[1, 9, 10]']] }),
        slide('The compare function returns a negative number if a goes first, positive if b goes first, 0 if equal.', undefined, 'players.sort((a, b) => b.score - a.score);  // highest first'),
        slide('Strings have split, join, includes, slice, trim and padStart, which cover most text jobs.', { kind: 'boxes', boxes: [['"a,b".split(",")', '["a","b"]'], ['["a","b"].join("-")', '"a-b"'], ['"7".padStart(3, "0")', '"007"']] }),
      ],
      more: [
        quiz('Descending', 'What does this print?', 'console.log([3, 1, 2].sort((a, b) => b - a));', ['[1,2,3]', '[3,2,1]', '[3,1,2]', '[2,1,3]'], 1, 'b - a puts bigger numbers first.'),
        quiz('join', 'What does this print?', 'console.log(["x", "y", "z"].join(""));', ['xyz', 'x,y,z', 'x y z', '["x","y","z"]'], 0, 'join with an empty string glues them together.'),
        quiz('includes', 'What does this print?', 'console.log("dragon".includes("rag"));', ['true', 'false', '1', '"rag"'], 0, '"rag" is inside "dragon".'),
        quiz('padStart', 'What does this print?', 'console.log("5".padStart(3, "0"));', ['500', '005', '5', '0005'], 1, 'Pads on the left to length 3.'),
        spot('Text sort', 'The scores come out in the wrong order. Tap the line.', 'const scores = [100, 25, 3];\nscores.sort();\nconsole.log(scores);', 2, 'Without a compare function, numbers are sorted as text: [100, 25, 3].'),
        lines('By name', 'Sort people by name A to Z.', ['people.sort((a, b) =>', '  a.name.localeCompare(b.name)', ');'], ['  a.name - b.name'], 'localeCompare compares text properly.'),
        write('Title case', 'Finish titleCase(text): capitalise the first letter of every word.', 'function titleCase(text) {\n  return text;\n}\n',
          'function titleCase(text) {\n  return text.split(" ").map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(" ");\n}', [call('two words', 'titleCase("hello world")', 'Hello World'), call('one word', 'titleCase("bit")', 'Bit')], ['split(" "), map each word, join(" ").']),
      ],
    },
  ],
  added: [
    {
      title: 'Arrow functions and callbacks',
      lesson: [
        slide('An arrow function is a short way to write a function. With one expression, its value is returned automatically.', { kind: 'boxes', boxes: [['function (n) { return n * 2; }', 'long'], ['n => n * 2', 'short']] }),
        slide('A callback is a function you hand to another function, which calls it later or for each item.', {
          kind: 'trace', code: 'function twice(fn) {\n  fn();\n  fn();\n}\ntwice(() => console.log("hi"));',
          steps: [{ line: 5, note: 'twice gets an arrow function.' }, { line: 2, out: 'hi' }, { line: 3, out: 'hi' }],
        }),
        slide('With curly brackets, an arrow function needs an explicit return.', undefined, 'const add = (a, b) => {\n  const s = a + b;\n  return s;\n};'),
      ],
      tasks: [
        quiz('Short arrow', 'What does this print?', 'const sq = n => n * n;\nconsole.log(sq(5));', ['10', '25', '55', 'undefined'], 1, '5 × 5.'),
        quiz('Missing return', 'What does this print?', 'const f = n => { n * 2; };\nconsole.log(f(3));', ['6', 'undefined', '3', 'An error'], 1, 'With braces you must write return.'),
        quiz('Two params', 'What does this print?', 'const add = (a, b) => a + b;\nconsole.log(add(2, 7));', ['27', '9', 'a + b', 'undefined'], 1, 'Two parameters need brackets.'),
        quiz('Callback', 'What does this print?', 'function apply(x, fn) {\n  return fn(x);\n}\nconsole.log(apply(4, n => n - 1));', ['4', '3', '5', 'undefined'], 1, 'fn(4) is 3.'),
        quiz('Returning an object', 'What does this print?', 'const mk = () => ({ a: 1 });\nconsole.log(mk().a);', ['1', 'undefined', '{"a":1}', 'An error'], 0, 'Round brackets around the object make it the return value.'),
        spot('Braces trap', 'This returns undefined. Tap the line.', 'const double = n => {\n  n * 2;\n};', 2, 'Inside braces you need return n * 2;.'),
        tokens('Make an arrow', 'Write an arrow function that adds 1.', ['const', 'inc', '=', 'n => n + 1', ';'], ['function n + 1', 'n -> n + 1'], 'JavaScript arrows are =>.'),
        write('Apply twice', 'Finish twice(fn, x): return fn(fn(x)).', 'function twice(fn, x) {\n  return x;\n}\n', 'function twice(fn, x) {\n  return fn(fn(x));\n}',
          [call('add 3 twice', 'twice(n => n + 3, 1)', '7'), call('double twice', 'twice(n => n * 2, 5)', '20')], ['Call fn on the result of fn(x).']),
        write('Count matching', 'Finish countIf(items, test): how many items make test(item) true?', 'function countIf(items, test) {\n  return 0;\n}\n', 'function countIf(items, test) {\n  return items.filter(test).length;\n}',
          [call('evens', 'countIf([1, 2, 3, 4], n => n % 2 === 0)', '2'), call('none', 'countIf([], n => true)', '0')], ['filter with test, then .length.']),
        write('Make adder', 'Finish makeAdder(n): return a function that adds n to its argument.', 'function makeAdder(n) {\n  return x => x;\n}\n', 'function makeAdder(n) {\n  return x => x + n;\n}',
          [call('add 5', 'makeAdder(5)(10)', '15'), call('add -1', 'makeAdder(-1)(1)', '0')], ['Return an arrow that uses n.']),
      ],
    },
    {
      title: 'Spread and object tools',
      lesson: [
        slide('Spread ... copies the items of an array or the keys of an object into a new one.', { kind: 'boxes', boxes: [['[...a, 4]', 'a plus 4'], ['{ ...p, lives: 2 }', 'p with lives changed']] }),
        slide('Object.keys, Object.values and Object.entries turn an object into arrays you can loop over.', {
          kind: 'trace', code: 'const stock = { apple: 3, kiwi: 5 };\nfor (const [fruit, n] of Object.entries(stock)) {\n  console.log(fruit, n);\n}',
          steps: [{ line: 1, vars: [['stock', '{apple:3, kiwi:5}']] }, { line: 3, vars: [['fruit', '"apple"'], ['n', '3']], out: 'apple 3' }, { line: 3, vars: [['fruit', '"kiwi"'], ['n', '5']], out: 'kiwi 5' }],
        }),
        slide('Spreading makes a COPY, so changing the copy leaves the original alone. Great for "update without breaking the old one".'),
      ],
      tasks: [
        quiz('Spread array', 'What does this print?', 'const a = [1, 2];\nconsole.log([...a, 3]);', ['[1,2,3]', '[[1,2],3]', '[3,1,2]', '6'], 0, 'The items of a, then 3.'),
        quiz('Override', 'What does this print?', 'const p = { hp: 10, mp: 5 };\nconsole.log({ ...p, hp: 1 }.hp);', ['10', '1', '5', 'undefined'], 1, 'Later keys win.'),
        quiz('keys', 'What does this print?', 'console.log(Object.keys({ a: 1, b: 2 }));', ['["a","b"]', '[1,2]', '{"a":1}', '2'], 0, 'The key names.'),
        quiz('values', 'What does this print?', 'console.log(Object.values({ a: 1, b: 2 }).length);', ['1', '2', '3', 'ab'], 1, 'Two values.'),
        quiz('Copy is separate', 'What does this print?', 'const a = [1, 2];\nconst b = [...a];\nb.push(3);\nconsole.log(a.length);', ['2', '3', '1', '0'], 0, 'b is a copy; a still has 2 items.'),
        spot('Not a copy', 'This changes the original too. Tap the line.', 'const a = [1, 2];\nconst b = a;\nb.push(3);', 2, 'b = a points at the SAME array. Use [...a] for a copy.'),
        lines('Merge settings', 'Combine defaults with the user’s choices.', ['const settings = {', '  ...defaults,', '  ...choices,', '};'], ['  defaults + choices,'], 'Choices come last so they win.'),
        write('Total stock', 'Finish totalStock(stock): add up all the numbers in the object.', 'function totalStock(stock) {\n  return 0;\n}\n', 'function totalStock(stock) {\n  return Object.values(stock).reduce((a, b) => a + b, 0);\n}',
          [call('two fruit', 'totalStock({ apple: 3, kiwi: 5 })', '8'), call('empty', 'totalStock({})', '0')], ['Object.values(stock)', 'reduce to a sum.']),
        write('Rename', 'Finish withName(p, name): return a NEW object like p but with the new name. Do not change p.', 'function withName(p, name) {\n  p.name = name;\n  return p;\n}\n',
          'function withName(p, name) {\n  return { ...p, name };\n}', [out('copy changed, original kept', '{"name":"Zed","hp":3} Ada', undefined, 'const p = { name: "Ada", hp: 3 };\nconsole.log(withName(p, "Zed"), p.name);')], ['{ ...p, name }']),
        write('Invert', 'Finish invert(obj): swap keys and values, e.g. { a: "x" } becomes { x: "a" }.', 'function invert(obj) {\n  return obj;\n}\n',
          'function invert(obj) {\n  const out = {};\n  for (const [k, v] of Object.entries(obj)) {\n    out[v] = k;\n  }\n  return out;\n}', [call('two keys', 'invert({ a: "x", b: "y" })', '{"x":"a","y":"b"}')], ['Loop Object.entries and set out[v] = k.']),
      ],
    },
    {
      title: 'Working with text',
      lesson: [
        slide('slice(start, end) cuts a piece of text, stopping before end. Negative numbers count from the end.', { kind: 'list', name: '"bitborne"', items: ['b', 'i', 't', 'b', 'o', 'r', 'n', 'e'], highlight: 3 }),
        slide('trim removes spaces at both ends. toLowerCase helps compare text without caring about capitals.', { kind: 'boxes', boxes: [['"  hi ".trim()', '"hi"'], ['"Yes".toLowerCase() === "yes"', 'true']] }),
        slide('replaceAll swaps every match. split + join can do the same.', undefined, '"a-b-c".replaceAll("-", " ")  // "a b c"'),
      ],
      tasks: [
        quiz('slice', 'What does this print?', 'console.log("keyboard".slice(3));', ['key', 'board', 'yboard', 'keyb'], 1, 'Positions start at 0: k, e, y are 0 to 2, so position 3 is the b, and slice(3) runs to the end.'),
        quiz('Negative slice', 'What does this print?', 'console.log("planet".slice(-3));', ['pla', 'net', 'ane', 'planet'], 1, 'The last three characters.'),
        quiz('trim', 'What does this print?', 'console.log("  go  ".trim().length);', ['2', '4', '6', '0'], 0, '"go" has 2 characters.'),
        quiz('Case', 'What does this print?', 'console.log("Ok" === "OK");', ['true', 'false', 'Ok', 'undefined'], 1, 'Capitals matter.'),
        quiz('replaceAll', 'What does this print?', 'console.log("a.b.c".replaceAll(".", "/"));', ['a/b.c', 'a/b/c', 'abc', 'a.b.c'], 1, 'Every dot is replaced.'),
        spot('Case trouble', 'This rejects "YES". Tap the line.', 'const answer = input;\nif (answer === "yes") {\n  console.log("ok");\n}', 2, 'Compare answer.toLowerCase() === "yes".'),
        lines('Clean input', 'Tidy a typed name.', ['const clean = name', '  .trim()', '  .toLowerCase();'], ['  .trim', '  .lower()'], 'Both are methods, so they need ().'),
        write('Initials', 'Finish initials(name): "Ada Lovelace" gives "AL".', 'function initials(name) {\n  return "";\n}\n', 'function initials(name) {\n  return name.split(" ").map(w => w[0].toUpperCase()).join("");\n}',
          [call('two names', 'initials("Ada Lovelace")', 'AL'), call('three', 'initials("grace b hopper")', 'GBH')], ['split, take each first letter, join.']),
        write('Palindrome', 'Finish isPal(text): ignore capitals and spaces.', 'function isPal(text) {\n  return false;\n}\n',
          'function isPal(text) {\n  const t = text.toLowerCase().replaceAll(" ", "");\n  return t === t.split("").reverse().join("");\n}', [call('race car', 'isPal("Race car")', 'true'), call('hello', 'isPal("hello")', 'false')], ['Clean it, then compare with its reverse.']),
        write('Censor', 'Finish censor(text, word): replace every copy of word with stars of the same length.', 'function censor(text, word) {\n  return text;\n}\n',
          'function censor(text, word) {\n  return text.replaceAll(word, "*".repeat(word.length));\n}', [call('twice', 'censor("bad dog bad", "bad")', '*** dog ***')], ['"*".repeat(word.length)', 'replaceAll']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Stockroom Goblin messed up the shop’s stock report. You need filter, map, sort and join together.'),
      slide('Chain the steps: keep low-stock items, take their names, sort them, then join with commas.', {
        kind: 'trace', code: 'const low = items.filter(i => i.qty < 5);\nconst names = low.map(i => i.name);\nnames.sort();\nconsole.log(names.join(", "));',
        steps: [{ line: 1, vars: [['low', '[rope, axe]']] }, { line: 2, vars: [['names', '["rope","axe"]']] }, { line: 3, vars: [['names', '["axe","rope"]']] }, { line: 4, out: 'axe, rope' }],
      }),
      slide('And when nothing is low, the report should say so instead of returning an empty string.'),
    ],
    warmups: [
      quiz('Warm-up: filter', 'What does this print?', 'console.log([{ q: 2 }, { q: 9 }].filter(i => i.q < 5).length);', ['0', '1', '2', '9'], 1, 'Only the first passes.'),
      quiz('Warm-up: join', 'What does this print?', 'console.log(["a", "b"].join(", "));', ['ab', 'a, b', 'a,b', '["a","b"]'], 1, 'Joined with comma and space.'),
      quiz('Warm-up: empty join', 'What does [].join(", ") give?', undefined, ['", "', 'an empty string', 'undefined', 'null'], 1, 'Nothing to join.'),
      quiz('Warm-up: text sort', 'What does this print?', 'console.log(["pear", "apple"].sort());', ['["pear","apple"]', '["apple","pear"]', 'apple', 'pear'], 1, 'Text sorts A to Z.'),
      spot('Warm-up: wrong test', 'This keeps the well-stocked items. Tap the line.', 'const low = items.filter(i => i.qty > 5);', 1, 'Low stock is qty < 5.'),
      lines('Warm-up: names', 'Get the names of the items.', ['const names = items.map(', '  i => i.name', ');'], ['  i => i.qty'], 'map to the name.'),
      write('Warm-up: low count', 'Finish lowCount(items): how many have qty under 5?', 'function lowCount(items) {\n  return 0;\n}\n', 'function lowCount(items) {\n  return items.filter(i => i.qty < 5).length;\n}',
        [call('one low', 'lowCount([{ qty: 2 }, { qty: 8 }])', '1')], ['filter, then length.']),
      write('Warm-up: report', 'Finish report(names): join names with ", ", or return "None" for an empty list.', 'function report(names) {\n  return names.join(", ");\n}\n',
        'function report(names) {\n  return names.length ? names.join(", ") : "None";\n}', [call('two', 'report(["a", "b"])', 'a, b'), call('empty', 'report([])', 'None')], ['Check names.length first.']),
      quiz('Warm-up: chain', 'What does this print?', 'console.log([3, 1, 2].map(n => n * 2).sort());', ['[2,4,6]', '[6,2,4]', '[1,2,3]', '12'], 0, 'Doubled to [6,2,4], then sorted (as text, but these are single digits).'),
    ],
  },
};
