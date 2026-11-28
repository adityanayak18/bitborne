import type { Deepening } from '../kit.ts';
import { lines, out, quiz, slide, spot, tokens, write } from '../kit.ts';

/** Runs an expression and prints the result (for tests). */
const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `console.log(${expr});`);
const json = (label: string, expr: string, expect: string) => call(label, `JSON.stringify(${expr})`, expect);

const MOVIES = 'const MOVIES = [\n  { title: "Sky Pirates", genre: "adventure", mins: 95, rating: 8 },\n  { title: "Robot Pals", genre: "comedy", mins: 80, rating: 7 },\n  { title: "Deep Sea", genre: "adventure", mins: 120, rating: 9 },\n  { title: "Lost Socks", genre: "comedy", mins: 70, rating: 6 },\n  { title: "Star Maps", genre: "science", mins: 100, rating: 8 },\n];\n';
const BY_BEST = '(a, b) => b.rating - a.rating || a.mins - b.mins';
const SCHOOL = '{ classes: [{ room: "5A", pupils: ["Ada", "Max"] }, { room: "5B", pupils: ["Zoe", "Kai", "Lu"] }] }';

/** JavaScript Intermediate, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const jsIntermediateDeep: Deepening = {
  title: 'JavaScript: Data and Functions in 14 Days',
  summary: 'Objects, destructuring, array methods, sorting, regular expressions, nested data and grouping: the everyday tools of real JavaScript, ending with a movie-night planner.',
  extra: {
    1: {
      slides: [slide('When a variable has the same name as the key, you can write it once: { name, age } is short for { name: name, age: age }.', undefined, 'const name = "Ada";\nconst age = 11;\nconst person = { name, age };')],
      tasks: [
        quiz('Shorthand', 'What does this print?', 'const name = "Ada";\nconst age = 11;\nconst p = { name, age };\nconsole.log(p.age);', ['11', 'age', 'undefined', 'Ada'], 0, '{ name, age } makes keys called name and age holding those variables’ values.'),
        quiz('in', 'What does this print?', 'const box = { gold: 0 };\nconsole.log("gold" in box);', ['true', 'false', '0', 'undefined'], 0, '"in" checks whether the key exists, even when its value is 0.'),
        write('Make a profile', 'Finish profile(name, age): return an object with keys name, age and adult (true if age is 18 or more).', 'function profile(name, age) {\n  return {};\n}\n',
          'function profile(name, age) {\n  return { name, age, adult: age >= 18 };\n}', [json('Ada', 'profile("Ada", 11)', '{"name":"Ada","age":11,"adult":false}'), json('Sam', 'profile("Sam", 30)', '{"name":"Sam","age":30,"adult":true}')],
          ['Use the shorthand { name, age, … }.', 'adult: age >= 18']),
      ],
    },
    2: {
      slides: [slide('map and filter never change the original array: they build a new one. Keep the result in a variable.', {
        kind: 'trace', code: 'const a = [1, 2, 3];\nconst b = a.map(x => x * 10);\nconsole.log(a, b);', steps: [{ line: 2, vars: [['a', '[1, 2, 3]'], ['b', '[10, 20, 30]']] }, { line: 3, out: '[1,2,3] [10,20,30]' }],
      })],
      tasks: [
        quiz('Original unchanged', 'What does this print?', 'const a = [1, 2, 3];\nconst b = a.map(x => x * 10);\nconsole.log(a);', ['[1,2,3]', '[10,20,30]', 'undefined', '[1,2,3,10,20,30]'], 0, 'map builds a new array; a is untouched.'),
        quiz('reduce start', 'What does this print?', 'console.log([4, 5].reduce((sum, x) => sum + x, 10));', ['9', '19', '10', '45'], 1, 'reduce starts from 10, then adds 4 and 5.'),
        write('Prices with tax', 'Finish withTax(prices): a new array with every price times 1.2, rounded to cents with Math.round(p * 120) / 100.', 'function withTax(prices) {\n  return prices;\n}\n',
          'function withTax(prices) {\n  return prices.map(p => Math.round(p * 120) / 100);\n}', [json('10 and 2.5', 'withTax([10, 2.5])', '[12,3]'), json('one price', 'withTax([0.99])', '[1.19]')],
          ['map gives one new value per price.', 'p => Math.round(p * 120) / 100']),
      ],
    },
    3: {
      slides: [slide('Plain sort() compares by character code, so capital letters come before small ones. a.localeCompare(b) sorts the way a dictionary does.', {
        kind: 'boxes', boxes: [['["bob", "Alice", "adam"].sort()', '["Alice", "adam", "bob"]'], ['…sort((a, b) => a.localeCompare(b))', '["adam", "Alice", "bob"]']],
      })],
      tasks: [
        quiz('Capitals first', 'What does this print?', 'console.log(["bob", "Alice", "adam"].sort());', ['["Alice","adam","bob"]', '["adam","Alice","bob"]', '["bob","Alice","adam"]', '["adam","bob","Alice"]'], 0, 'Capital A has a smaller character code than every small letter.'),
        tokens('Dictionary order', 'Sort names the way a dictionary would.', ['names.sort(', '(a, b) =>', 'a.localeCompare(b)', ')'], ['a - b', 'b.localeCompare(a)'], 'localeCompare compares text properly; a - b only works for numbers.'),
        write('Shortest first', 'Finish byLength(words): a new array sorted shortest first (words of equal length keep their order).', 'function byLength(words) {\n  return words;\n}\n',
          'function byLength(words) {\n  return words.slice().sort((a, b) => a.length - b.length);\n}', [call('four words', 'byLength(["pear", "fig", "banana", "kiwi"]).join(",")', 'fig,pear,kiwi,banana')],
          ['slice() copies the array first.', 'Compare a.length - b.length.']),
      ],
    },
    4: {
      slides: [slide('forEach calls your function once for every item. It is for doing something (like printing), and it always returns undefined.', undefined, '["a", "b"].forEach((x, i) => console.log(i, x));\n// 0 a\n// 1 b')],
      tasks: [
        quiz('forEach', 'What does this print?', 'let total = 0;\n[1, 2, 3].forEach(n => { total += n * n; });\nconsole.log(total);', ['6', '14', '36', '123'], 1, '1 + 4 + 9 is 14.'),
        spot('forEach gives nothing back', 'doubled should be [2,4] but is undefined. Tap the line.', 'const nums = [1, 2];\nconst doubled = nums.forEach(n => n * 2);\nconsole.log(doubled);', 2,
          'forEach always returns undefined. Use map to build a new array.'),
        write('Repeat', 'Finish repeat(n, fn): call fn(i) for every i from 0 to n - 1.', 'function repeat(n, fn) {\n}\n', 'function repeat(n, fn) {\n  for (let i = 0; i < n; i++) {\n    fn(i);\n  }\n}',
          [out('three calls', '0\n1\n2', undefined, 'repeat(3, i => console.log(i));'), out('no calls', 'done', undefined, 'repeat(0, i => console.log(i));\nconsole.log("done");')], ['A for loop from 0 to n - 1.', 'Call fn(i) inside it.']),
      ],
    },
    5: {
      slides: [slide('Object.entries turns an object into [key, value] pairs, so you can use array methods on it.', { kind: 'boxes', boxes: [['Object.entries({ a: 1, b: 2 })', '[["a", 1], ["b", 2]]']] })],
      tasks: [
        quiz('entries', 'What does this print?', 'console.log(Object.entries({ a: 1, b: 2 }));', ['[["a",1],["b",2]]', '["a","b"]', '[1,2]', '{"a":1,"b":2}'], 0, 'Each key and its value become a little array.'),
        quiz('Rest', 'What does this print?', 'const [first, ...rest] = [5, 6, 7];\nconsole.log(rest);', ['[6,7]', '[5]', '6', '[5,6,7]'], 0, '...rest collects everything after the first item.'),
        write('Price list', 'Finish priceList(prices): turn { apple: 2, pear: 3 } into the text "apple: 2, pear: 3".', 'function priceList(prices) {\n  return "";\n}\n',
          'function priceList(prices) {\n  return Object.entries(prices).map(([k, v]) => k + ": " + v).join(", ");\n}',
          [call('two fruits', 'priceList({ apple: 2, pear: 3 })', 'apple: 2, pear: 3'), call('one', 'priceList({ fig: 9 })', 'fig: 9')], ['Object.entries(prices) gives the pairs.', 'map each [k, v] to text, then join(", ").']),
      ],
    },
    6: {
      slides: [slide('You can read single characters with [ ], and loop over text with for…of just like an array.', undefined, 'for (const ch of "hey") {\n  console.log(ch);\n}')],
      tasks: [
        quiz('repeat', 'What does this print?', 'console.log("ab".repeat(3));', ['ababab', 'ab3', 'aabbab', 'ab ab ab'], 0, 'repeat joins copies of the text together.'),
        quiz('Characters', 'What does this print?', 'console.log("hello"[1]);', ['h', 'e', 'l', 'undefined'], 1, 'Positions start at 0, so [1] is the second letter.'),
        write('Count vowels', 'Finish vowels(text): count a, e, i, o and u, in capitals or not.', 'function vowels(text) {\n  return 0;\n}\n',
          'function vowels(text) {\n  let n = 0;\n  for (const ch of text.toLowerCase()) {\n    if ("aeiou".includes(ch)) n++;\n  }\n  return n;\n}',
          [call('Hello World', 'vowels("Hello World")', '3'), call('sky', 'vowels("sky")', '0'), call('capitals', 'vowels("AEIOU")', '5')], ['Lower-case the text first.', '"aeiou".includes(ch) checks one letter.']),
      ],
    },
  },
  days: [
    // ───────────────────────── Destructuring, ?. and ?? ─────────────────────────
    {
      title: 'Destructuring, ?. and ??', key: 8,
      lesson: [
        slide('Destructuring unpacks values from arrays and objects into variables in one line.', undefined, 'const [x, y] = [3, 4];\nconst { name, level } = { name: "Ada", level: 5 };\nconsole.log(x, name); // 3 Ada'),
        slide('You can rename while you unpack, and give defaults for missing values.', undefined, 'const { name: hero, coins = 0 } = { name: "Max" };\nconsole.log(hero, coins); // Max 0'),
        slide('?. (optional chaining) gives undefined instead of crashing when something along the way is missing.', {
          kind: 'trace', code: 'const user = { pet: null };\nconsole.log(user.pet?.name);', steps: [{ line: 2, out: 'undefined', note: 'user.pet is null, so ?. stops safely.' }],
        }),
        slide('?? picks a fallback only when the left side is null or undefined. Unlike ||, it keeps 0, false and "".', { kind: 'boxes', boxes: [['0 || 5', '5'], ['0 ?? 5', '0'], ['null ?? 5', '5']] }),
      ],
      tasks: [
        quiz('Unpack an array', 'What does this print?', 'const [a, b] = [10, 20, 30];\nconsole.log(b);', ['10', '20', '30', '[10,20]'], 1, 'a gets the first item, b the second; 30 is left over.',
          { teach: { text: 'Destructuring copies values out of an array or object into variables.', code: 'const [a, b] = [1, 2];\nconst { x } = { x: 9 };' } }),
        quiz('Unpack an object', 'What does this print?', 'const { level } = { name: "Ada", level: 5 };\nconsole.log(level);', ['Ada', '5', 'undefined', 'level'], 1, 'The variable takes the value of the key with the same name.'),
        quiz('Defaults', 'What does this print?', 'const { coins = 50 } = { coins: 0 };\nconsole.log(coins);', ['50', '0', 'undefined', 'null'], 1, 'A default is only used when the value is undefined. 0 is a real value.'),
        quiz('Optional chaining', 'What does this print?', 'const user = {};\nconsole.log(user.address?.city);', ['undefined', 'null', 'An error', 'city'], 0, 'user.address is undefined, so ?. stops and gives undefined.'),
        quiz('?? or ||', 'What does this print?', 'const volume = 0;\nconsole.log(volume || 7, volume ?? 7);', ['7 0', '0 7', '7 7', '0 0'], 0, '|| treats 0 as false and picks 7. ?? only replaces null and undefined, so it keeps 0.'),
        spot('Crash on missing', 'Some users have no pet. Tap the line that crashes for them.', 'function petName(user) {\n  return user.pet.name;\n}\nconsole.log(petName({}));', 2,
          'user.pet is undefined, and reading .name of undefined crashes. Write user.pet?.name.'),
        tokens('Swap in one line', 'Swap the values of a and b with destructuring.', ['[a, b]', '=', '[b, a]', ';'], ['{ a, b }', 'temp'], 'The right side builds [b, a]; the left side unpacks it back into a and b.'),
        write('Full name', 'Finish fullName(person) for objects like { first: "Ada", last: "Lovelace" }. Use destructuring.', 'function fullName(person) {\n  return "";\n}\n',
          'function fullName(person) {\n  const { first, last } = person;\n  return first + " " + last;\n}', [call('Ada', 'fullName({ first: "Ada", last: "Lovelace" })', 'Ada Lovelace'), call('Alan', 'fullName({ first: "Alan", last: "Turing" })', 'Alan Turing')],
          ['const { first, last } = person;']),
        write('Safe city', 'Finish cityOf(user): the city in user.address, or "unknown" if there is no address or no city.', 'function cityOf(user) {\n  return user.address.city;\n}\n',
          'function cityOf(user) {\n  return user.address?.city ?? "unknown";\n}', [call('has a city', 'cityOf({ address: { city: "Pune" } })', 'Pune'), call('no address', 'cityOf({})', 'unknown'), call('no city', 'cityOf({ address: {} })', 'unknown')],
          ['?. stops safely when address is missing.', '?? "unknown" fills in the gap.']),
        write('Settings', 'Finish setting(settings, key, fallback): settings[key], but the fallback only when it’s missing (null or undefined). 0 and false are real settings.', 'function setting(settings, key, fallback) {\n  return settings[key] || fallback;\n}\n',
          'function setting(settings, key, fallback) {\n  return settings[key] ?? fallback;\n}', [call('volume 0', 'setting({ volume: 0 }, "volume", 5)', '0'), call('missing', 'setting({}, "volume", 5)', '5'), call('dark off', 'setting({ dark: false }, "dark", true)', 'false')],
          ['|| throws away 0 and false.', 'Use ?? instead.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── find, some, every, chains ─────────────────────────
    {
      title: 'find, some, every and chains', key: 9,
      lesson: [
        slide('find returns the FIRST item that passes a test (or undefined). findIndex returns its position (or -1).', undefined, 'const nums = [3, 8, 12];\nnums.find(n => n > 5);      // 8\nnums.findIndex(n => n > 5); // 1'),
        slide('some asks "does at least one pass?". every asks "do all of them pass?".', { kind: 'boxes', boxes: [['[1, 5, 9].some(n => n > 8)', 'true'], ['[1, 5, 9].every(n => n > 2)', 'false']] }),
        slide('Array methods chain: each one works on the result of the one before.', {
          kind: 'trace', code: 'const result = [1, 2, 3, 4, 5]\n  .filter(n => n % 2 === 1)\n  .map(n => n * 10)\n  .reduce((a, b) => a + b, 0);\nconsole.log(result);',
          steps: [{ line: 2, note: '[1, 3, 5]' }, { line: 3, note: '[10, 30, 50]' }, { line: 4, note: '90' }, { line: 5, out: '90' }],
        }),
      ],
      tasks: [
        quiz('find', 'What does this print?', 'console.log([4, 9, 16, 25].find(n => n > 10));', ['16', '[16,25]', '2', '25'], 0, 'find stops at the first match.',
          { teach: { text: 'find gives the first matching item; filter gives all of them in an array.', code: '[4, 9, 16].find(n => n > 5); // 9' } }),
        quiz('findIndex', 'What does this print?', 'console.log(["a", "b", "c"].findIndex(x => x === "z"));', ['-1', 'undefined', '3', '0'], 0, 'No match: findIndex gives -1.'),
        quiz('some', 'What does this print?', 'const ages = [7, 12, 15];\nconsole.log(ages.some(a => a >= 13));', ['true', 'false', '15', '[15]'], 0, '15 passes, and one is enough for some.'),
        quiz('every on nothing', 'What does this print?', 'console.log([].every(x => x > 100));', ['true', 'false', 'undefined', 'An error'], 0, 'With nothing to check, nothing fails, so every gives true.'),
        quiz('Chain', 'What does this print?', 'console.log([1, 2, 3, 4].map(n => n * n).filter(n => n > 4));', ['[9,16]', '[1,4]', '[3,4]', '[4,9,16]'], 0, 'Squares are [1, 4, 9, 16]; only 9 and 16 are bigger than 4.'),
        spot('filter for one', 'This should print one user object but prints an array. Tap the line.', 'const users = [{ id: 1 }, { id: 2 }];\nconst user = users.filter(u => u.id === 2);\nconsole.log(user);', 2,
          'filter always returns an array. Use find to get the single item.'),
        lines('Expensive total', 'Add up the prices above 10.', ['const total = prices', '  .filter(p => p > 10)', '  .reduce((sum, p) => sum + p, 0);'], ['  .map(p => p > 10)'], 'filter keeps the big prices; reduce adds them.'),
        write('All passed?', 'Finish allPassed(scores): true if every score is at least 50.', 'function allPassed(scores) {\n  return false;\n}\n',
          'function allPassed(scores) {\n  return scores.every(s => s >= 50);\n}', [call('all pass', 'allPassed([50, 70])', 'true'), call('one fails', 'allPassed([90, 20])', 'false'), call('nobody', 'allPassed([])', 'true')], ['scores.every(s => s >= 50)']),
        write('Find by name', 'Finish scoreOf(players, name): that player’s score, or 0 if nobody has that name.', 'function scoreOf(players, name) {\n  return 0;\n}\n',
          'function scoreOf(players, name) {\n  const p = players.find(x => x.name === name);\n  return p ? p.score : 0;\n}', [call('found', 'scoreOf([{ name: "Ada", score: 7 }], "Ada")', '7'), call('missing', 'scoreOf([{ name: "Ada", score: 7 }], "Max")', '0')],
          ['find the player first.', 'If it’s undefined, return 0.']),
        write('Team report', 'Finish report(players): the names of players with 10 or more points, in capitals, joined by " & ".', 'function report(players) {\n  return "";\n}\n',
          'function report(players) {\n  return players.filter(p => p.points >= 10).map(p => p.name.toUpperCase()).join(" & ");\n}',
          [call('two make it', 'report([{ name: "ada", points: 12 }, { name: "max", points: 4 }, { name: "zoe", points: 10 }])', 'ADA & ZOE')], ['filter, then map, then join.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Sorting objects ─────────────────────────
    {
      title: 'Sorting numbers and objects', key: 10,
      lesson: [
        slide('sort needs a compare function for numbers: (a, b) => a - b. A negative result puts a first, a positive one puts b first.', { kind: 'boxes', boxes: [['(a, b) => a - b', 'small to big'], ['(a, b) => b - a', 'big to small']] }),
        slide('To sort objects, compare one of their keys.', undefined, 'players.sort((a, b) => b.score - a.score); // highest score first'),
        slide('For a tie-breaker, use || : if the first comparison is 0 (a tie), the second one decides.', undefined, 'players.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));'),
        slide('sort changes the array itself. Copy it first with [...array] when you need to keep the original.', undefined, 'const ranked = [...scores].sort((a, b) => b - a);'),
      ],
      tasks: [
        quiz('The number trap', 'What does this print?', 'console.log([10, 9, 100].sort());', ['[10,100,9]', '[9,10,100]', '[100,10,9]', '[10,9,100]'], 0, 'Without a compare function, sort compares as text: "10" < "100" < "9".',
          { teach: { text: 'Always give sort a compare function for numbers.', code: 'nums.sort((a, b) => a - b);' } }),
        quiz('Big first', 'What does this print?', 'console.log([3, 1, 2].sort((a, b) => b - a));', ['[3,2,1]', '[1,2,3]', '[3,1,2]', '[2,1,3]'], 0, 'b - a sorts from big to small.'),
        quiz('It changes the original', 'What does this print?', 'const a = [3, 1, 2];\nconst b = a.sort((x, y) => x - y);\nconsole.log(a);', ['[1,2,3]', '[3,1,2]', 'undefined', '[3,2,1]'], 0, 'sort rearranges a itself (and b is the same array).'),
        quiz('By a key', 'What does this print?', 'const p = [{ n: "A", s: 5 }, { n: "B", s: 9 }];\np.sort((x, y) => y.s - x.s);\nconsole.log(p[0].n);', ['A', 'B', '9', '5'], 1, 'Highest s first, and B has 9.'),
        spot('Original lost', 'The original order of scores must be kept, but it’s lost. Tap the line.', 'const scores = [5, 2, 8];\nconst ranked = scores.sort((a, b) => b - a);\nconsole.log(scores, ranked);', 2,
          'sort changes scores itself. Sort a copy: [...scores].sort(…).'),
        tokens('A to Z by title', 'Sort books by title, A to Z.', ['books.sort(', '(a, b) =>', 'a.title.localeCompare(b.title)', ')'], ['a.title - b.title', 'b.title.localeCompare(a.title)'], 'Text compares with localeCompare.'),
        write('Leaderboard', 'Finish leaderboard(players): their names from the highest score to the lowest.', 'function leaderboard(players) {\n  return players.map(p => p.name);\n}\n',
          'function leaderboard(players) {\n  return [...players].sort((a, b) => b.score - a.score).map(p => p.name);\n}',
          [json('three players', 'leaderboard([{ name: "Ada", score: 7 }, { name: "Max", score: 9 }, { name: "Zoe", score: 4 }])', '["Max","Ada","Zoe"]')], ['Sort a copy by b.score - a.score.', 'Then map to names.']),
        write('Cheapest', 'Finish cheapest(items, n): the names of the n cheapest items, cheapest first.', 'function cheapest(items, n) {\n  return [];\n}\n',
          'function cheapest(items, n) {\n  return [...items].sort((a, b) => a.price - b.price).slice(0, n).map(i => i.name);\n}',
          [json('two cheapest', 'cheapest([{ name: "pen", price: 2 }, { name: "bag", price: 20 }, { name: "gum", price: 1 }], 2)', '["gum","pen"]')], ['Sort by price, slice(0, n), map to names.']),
        write('Ties by name', 'Finish rank(players): highest score first; equal scores in A to Z order of name. Return the names.', 'function rank(players) {\n  return [];\n}\n',
          'function rank(players) {\n  return [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).map(p => p.name);\n}',
          [json('a tie', 'rank([{ name: "Zoe", score: 5 }, { name: "Ada", score: 5 }, { name: "Max", score: 9 }])', '["Max","Ada","Zoe"]')], ['b.score - a.score || a.name.localeCompare(b.name)']),
        write('Median', 'Finish median(nums): sort a copy and return the middle number; for an even count, the average of the two middle ones.', 'function median(nums) {\n  return nums[0];\n}\n',
          'function median(nums) {\n  const s = [...nums].sort((a, b) => a - b);\n  const mid = Math.floor(s.length / 2);\n  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;\n}',
          [call('odd count', 'median([3, 1, 2])', '2'), call('even count', 'median([4, 1, 3, 2])', '2.5'), call('seven', 'median([10, 2, 38, 23, 38, 23, 21])', '23')],
          ['Sort a copy with (a, b) => a - b.', 'mid = Math.floor(length / 2).', 'Even length: average s[mid - 1] and s[mid].'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Regular expressions ─────────────────────────
    {
      title: 'Patterns: regular expressions', key: 11,
      lesson: [
        slide('A regular expression (regex) is a pattern for searching text, written between slashes. .test() says whether the text contains it.', undefined, '/cat/.test("concatenate") // true'),
        slide('Some symbols stand for kinds of characters, and some say how many.', {
          kind: 'boxes', boxes: [['\\d', 'a digit'], ['\\w', 'a letter, digit or _'], ['+', 'one or more'], ['{4}', 'exactly four'], ['^ and $', 'start and end of the text'], ['[abc]', 'any one of a, b, c']],
        }),
        slide('Flags go after the last slash: i ignores capitals and g finds every match.', undefined, '"Cat cat CAT".match(/cat/gi) // ["Cat", "cat", "CAT"]'),
        slide('replace with a regex and the g flag changes every match at once. [^…] means "anything except".', undefined, '"a-b_c".replace(/[-_]/g, " ")   // "a b c"\n"r2d2".replace(/[^a-z]/g, "")    // "rd"'),
      ],
      tasks: [
        quiz('test', 'What does this print?', 'console.log(/dog/.test("hotdog"));', ['true', 'false', 'dog', '3'], 0, '"dog" appears inside "hotdog".',
          { teach: { text: 'A regex is a search pattern. pattern.test(text) gives true or false.', code: '/\\d/.test("R2D2") // true: it has a digit' } }),
        quiz('Capitals', 'What does this print?', 'console.log(/hello/.test("Hello"), /hello/i.test("Hello"));', ['false true', 'true true', 'false false', 'true false'], 0, 'Without i, H and h are different. With i, capitals are ignored.'),
        quiz('All the numbers', 'What does this print?', 'console.log("Room 42, floor 3".match(/\\d+/g));', ['["42","3"]', '["4","2","3"]', '42', '[42,3]'], 0, '\\d+ grabs runs of digits, and g finds them all (as text).'),
        quiz('Starts with', 'Which text matches /^go/ ?', undefined, ['"ago"', '"good"', '"logo"', '"Go"'], 1, '^ means "at the very start", and without i the capital G doesn’t count.'),
        quiz('A real dot', 'What does this print?', 'console.log("a.b.c".replace(/\\./g, "/"));', ['a/b/c', 'a/b.c', '/////', 'a.b.c'], 0, 'In a regex . means any character, so \\. means a real dot. g replaces both.'),
        spot('Only the first', 'Every space should become a dash, but only the first one does. Tap the line.', 'const slug = "my first post".replace(/ /, "-");\nconsole.log(slug);', 1,
          'Without the g flag, replace changes only the first match. Use / /g.'),
        tokens('Has a digit?', 'Build a test for "contains at least one digit".', ['/\\d/', '.test(', 'password', ')'], ['/d/', '.match('], '\\d stands for any digit 0–9; a plain d is just the letter d.'),
        write('Count digits', 'Finish digitCount(text): how many digit characters the text has.', 'function digitCount(text) {\n  return 0;\n}\n',
          'function digitCount(text) {\n  const found = text.match(/\\d/g);\n  return found ? found.length : 0;\n}', [call('mixed', 'digitCount("a1b22")', '3'), call('none', 'digitCount("none")', '0'), call('a year', 'digitCount("2024")', '4')],
          ['text.match(/\\d/g) gives an array of digits, or null if there are none.', 'Return 0 for null.']),
        write('Make a slug', 'Finish slug(title): lower case, spaces become -, and anything that isn’t a letter, digit or - is removed.', 'function slug(title) {\n  return title;\n}\n',
          'function slug(title) {\n  return title.toLowerCase().replace(/ /g, "-").replace(/[^a-z0-9-]/g, "");\n}', [call('Hello World!', 'slug("Hello World!")', 'hello-world'), call('Top 10 Tips', 'slug("Top 10 Tips")', 'top-10-tips')],
          ['toLowerCase() first.', 'replace(/ /g, "-") for spaces.', 'replace(/[^a-z0-9-]/g, "") removes the rest.']),
        write('Valid code', 'Finish isCode(text): true only for codes like "AB-1234": two capital letters, a dash, four digits, and nothing else.', 'function isCode(text) {\n  return text.includes("-");\n}\n',
          'function isCode(text) {\n  return /^[A-Z]{2}-\\d{4}$/.test(text);\n}', [call('good', 'isCode("AB-1234")', 'true'), call('small letters', 'isCode("ab-1234")', 'false'), call('too many digits', 'isCode("AB-12345")', 'false'), call('extra letter', 'isCode("XAB-1234")', 'false')],
          ['[A-Z]{2} is two capitals, \\d{4} is four digits.', '^ and $ stop anything extra at the start or end.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Nested data ─────────────────────────
    {
      title: 'Nested data and JSON', key: 12,
      lesson: [
        slide('Real data is nested: arrays inside objects inside arrays. Read it one step at a time, left to right.', undefined,
          'const school = {\n  classes: [\n    { room: "5A", pupils: ["Ada", "Max"] },\n    { room: "5B", pupils: ["Zoe"] },\n  ],\n};\nconsole.log(school.classes[0].pupils[1]); // Max'),
        slide('flat turns an array of arrays into one array. flatMap maps and flattens in one go.', { kind: 'boxes', boxes: [['[[1, 2], [3]].flat()', '[1, 2, 3]'], ['["a b", "c"].flatMap(s => s.split(" "))', '["a", "b", "c"]']] }),
        slide('JSON.stringify turns data into text you can save or send. JSON.parse turns that text back into data.', undefined, 'const text = JSON.stringify({ a: [1, 2] }); // {"a":[1,2]}\nconst data = JSON.parse(text);\nconsole.log(data.a[1]); // 2'),
      ],
      tasks: [
        quiz('Step by step', 'What does this print?', 'const s = { classes: [{ pupils: ["Ada", "Max"] }, { pupils: ["Zoe"] }] };\nconsole.log(s.classes[1].pupils[0]);', ['Zoe', 'Max', 'Ada', 'undefined'], 0,
          'classes[1] is the second class, and its pupils[0] is Zoe.', { teach: { text: 'Chain dots and [ ] to walk into nested data, one level at a time.', code: 'school.classes[0].pupils[1]' } }),
        quiz('flat', 'What does this print?', 'console.log([[1, 2], [3, 4]].flat().length);', ['2', '4', '3', '1'], 1, 'flat gives [1, 2, 3, 4].'),
        quiz('Count inside', 'What does this print?', 'const teams = [{ players: [1, 2, 3] }, { players: [4] }];\nconsole.log(teams.reduce((n, t) => n + t.players.length, 0));', ['2', '4', '10', '[3,1]'], 1, '3 players plus 1 player.'),
        quiz('JSON text', 'What does this print?', 'console.log(JSON.stringify({ ok: true, list: [1] }));', ['{"ok":true,"list":[1]}', '{ok: true, list: [1]}', '[object Object]', 'ok,list'], 0, 'JSON puts double quotes around every key.'),
        spot('Missing step', 'This should print Ada but crashes. Tap the line.', 'const s = { classes: [{ pupils: ["Ada"] }] };\nconsole.log(s.classes.pupils[0]);', 2, 'classes is an array: pick a class first with s.classes[0].pupils[0].'),
        lines('Every pupil', 'Make one array of every pupil in every class.', ['const all = school.classes', '  .flatMap(c => c.pupils);'], ['  .map(c => c.pupils);'], 'map would give an array of arrays; flatMap flattens it.'),
        write('All pupils', 'Finish allPupils(school): one array of every pupil, class by class.', 'function allPupils(school) {\n  return [];\n}\n',
          'function allPupils(school) {\n  return school.classes.flatMap(c => c.pupils);\n}', [json('two classes', `allPupils(${SCHOOL})`, '["Ada","Max","Zoe","Kai","Lu"]')], ['flatMap(c => c.pupils)']),
        write('Biggest class', 'Finish biggest(school): the room of the class with the most pupils.', 'function biggest(school) {\n  return "";\n}\n',
          'function biggest(school) {\n  let best = school.classes[0];\n  for (const c of school.classes) {\n    if (c.pupils.length > best.pupils.length) best = c;\n  }\n  return best.room;\n}',
          [call('5B is bigger', `biggest(${SCHOOL})`, '5B'), call('5A is bigger', 'biggest({ classes: [{ room: "5A", pupils: [1, 2] }, { room: "5B", pupils: [1] }] })', '5A')], ['Keep the biggest class so far.', 'Compare pupils.length.']),
        write('Find the pupil', 'Finish roomOf(school, name): the room of the class with that pupil, or "none".', 'function roomOf(school, name) {\n  return "none";\n}\n',
          'function roomOf(school, name) {\n  const c = school.classes.find(c => c.pupils.includes(name));\n  return c ? c.room : "none";\n}', [call('Kai', `roomOf(${SCHOOL}, "Kai")`, '5B'), call('Ada', `roomOf(${SCHOOL}, "Ada")`, '5A'), call('nobody', `roomOf(${SCHOOL}, "Bo")`, 'none')],
          ['find the class whose pupils include the name.']),
        write('Totals from JSON', 'Finish totals(text): text is JSON like [{"name":"Ada","marks":[5,7]}]. Return an object of name → total of marks.', 'function totals(text) {\n  return {};\n}\n',
          'function totals(text) {\n  const result = {};\n  for (const p of JSON.parse(text)) {\n    result[p.name] = p.marks.reduce((a, b) => a + b, 0);\n  }\n  return result;\n}',
          [json('two pupils', 'totals(\'[{"name":"Ada","marks":[5,7]},{"name":"Max","marks":[9]}]\')', '{"Ada":12,"Max":9}')], ['JSON.parse(text) gives the array.', 'reduce adds each pupil’s marks.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Grouping and counting ─────────────────────────
    {
      title: 'Grouping and counting', key: 13,
      lesson: [
        slide('A very common job: group things by something they share. An object of arrays does it.', undefined,
          'const groups = {};\nfor (const p of pets) {\n  if (!groups[p.kind]) groups[p.kind] = [];\n  groups[p.kind].push(p.name);\n}\n// { cat: ["Tom", "Kit"], dog: ["Rex"] }'),
        slide('reduce can build an object too: start from {} and add to it on every step. Don’t forget to return it.', {
          kind: 'trace', code: 'const counts = ["a", "b", "a"].reduce((acc, x) => {\n  acc[x] = (acc[x] || 0) + 1;\n  return acc;\n}, {});\nconsole.log(counts);',
          steps: [{ line: 2, note: 'a → 1' }, { line: 2, note: 'b → 1' }, { line: 2, note: 'a → 2' }, { line: 5, out: '{"a":2,"b":1}' }],
        }),
        slide('Object.entries turns an object into pairs you can sort, and Object.fromEntries turns pairs back into an object.', undefined, 'Object.entries({ a: 2, b: 5 })  // [["a", 2], ["b", 5]]\nObject.fromEntries([["x", 1]])  // { x: 1 }'),
      ],
      tasks: [
        quiz('Count with reduce', 'What does this print?', 'const c = ["x", "y", "x", "x"].reduce((acc, k) => {\n  acc[k] = (acc[k] || 0) + 1;\n  return acc;\n}, {});\nconsole.log(c.x);', ['3', '1', '4', 'undefined'], 0,
          'x appears three times.', { teach: { text: 'Counting means: for each item, add one to its box in an object.', code: 'counts[x] = (counts[x] || 0) + 1;' } }),
        quiz('Forgot to return', 'What does this print?', 'const c = ["x"].reduce((acc, k) => {\n  acc[k] = 1;\n}, {});\nconsole.log(c);', ['undefined', '{"x":1}', '{}', 'An error'], 0, 'The callback returned nothing, so the final result is undefined.'),
        quiz('The winner', 'What does this print?', 'const votes = { tea: 3, juice: 7, milk: 5 };\nconst top = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];\nconsole.log(top[0]);', ['juice', 'tea', '7', 'milk'], 0, 'Sorted by votes, juice is first; top[0] is its name.'),
        quiz('fromEntries', 'What does this print?', 'console.log(Object.fromEntries([["a", 1], ["b", 2]]).b);', ['2', '1', 'b', 'undefined'], 0, 'The pairs become { a: 1, b: 2 }.'),
        spot('Push into nothing', 'This crashes on the first pet. Tap the line.', 'const groups = {};\nfor (const p of [{ kind: "cat", name: "Tom" }]) {\n  groups[p.kind].push(p.name);\n}', 3, 'groups.cat doesn’t exist yet. Create the empty array first.'),
        lines('Group by kind', 'Group pet names by their kind.', ['const groups = {};', 'for (const p of pets) {', '  if (!groups[p.kind]) groups[p.kind] = [];', '  groups[p.kind].push(p.name);', '}'], ['  groups[p.kind] = [p.name];'],
          'Make each array once, then keep pushing into it.'),
        write('Group by length', 'Finish byLength(words): an object from each word length to the words of that length, in order.', 'function byLength(words) {\n  return {};\n}\n',
          'function byLength(words) {\n  const groups = {};\n  for (const w of words) {\n    if (!groups[w.length]) groups[w.length] = [];\n    groups[w.length].push(w);\n  }\n  return groups;\n}',
          [json('four words', 'byLength(["hi", "cat", "to", "dog"])', '{"2":["hi","to"],"3":["cat","dog"]}')], ['The key is w.length.', 'Create the array the first time.']),
        write('Most common', 'Finish mostCommon(items): the item that appears most often; if there’s a tie, the one that comes first in the list.', 'function mostCommon(items) {\n  return items[0];\n}\n',
          'function mostCommon(items) {\n  const counts = {};\n  for (const it of items) counts[it] = (counts[it] || 0) + 1;\n  let best = items[0];\n  for (const it of items) {\n    if (counts[it] > counts[best]) best = it;\n  }\n  return best;\n}',
          [call('b wins', 'mostCommon(["a", "b", "b", "a", "c", "b"])', 'b'), call('tie', 'mostCommon(["x", "y", "y", "x"])', 'x'), call('c wins', 'mostCommon(["a", "c", "c"])', 'c')],
          ['Count first.', 'Then walk the list in order and only switch on a strictly bigger count.']),
        write('Totals by category', 'Finish totals(sales): sales look like [{ cat: "toys", amount: 5 }]. Return an object of category → total amount.', 'function totals(sales) {\n  return {};\n}\n',
          'function totals(sales) {\n  return sales.reduce((acc, s) => {\n    acc[s.cat] = (acc[s.cat] || 0) + s.amount;\n    return acc;\n  }, {});\n}',
          [json('three sales', 'totals([{ cat: "toys", amount: 5 }, { cat: "food", amount: 3 }, { cat: "toys", amount: 2 }])', '{"toys":7,"food":3}')], ['reduce starting from {}.', 'acc[s.cat] = (acc[s.cat] || 0) + s.amount; then return acc.']),
        write('Top categories', 'Finish topCats(sales, n): the names of the n categories with the biggest totals, biggest first.', 'function topCats(sales, n) {\n  return [];\n}\n',
          'function topCats(sales, n) {\n  const t = {};\n  for (const s of sales) t[s.cat] = (t[s.cat] || 0) + s.amount;\n  return Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, n).map(e => e[0]);\n}',
          [json('top two', 'topCats([{ cat: "toys", amount: 5 }, { cat: "food", amount: 9 }, { cat: "toys", amount: 2 }, { cat: "books", amount: 1 }], 2)', '["food","toys"]')],
          ['Total by category first.', 'Object.entries, sort by the totals, slice(0, n).', 'map each pair to its name.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: movie night planner', key: 14,
      lesson: [
        slide('Project: a movie night planner. Given a list of movies it answers real questions: which ones fit our time, which are best, and what we can watch tonight.'),
        slide('Each step is one small function built from the array tools you know.', { kind: 'list', name: 'the plan', items: ['fits(movies, maxMins)', 'best(movies, n)', 'genres(movies)', 'plan(movies, maxMins)'] }),
        slide('Here is the data the planner works with:', undefined, MOVIES),
      ],
      tasks: [
        quiz('Which tool?', 'Which method keeps only the movies that are short enough?', undefined, ['map', 'filter', 'reduce', 'find'], 1, 'filter keeps the items that pass a test.',
          { teach: 'Pick the right tool: filter keeps some, map changes each, reduce combines all, find gets one.' }),
        write('Step 1: fits', 'Finish fits(movies, maxMins): the titles of movies no longer than maxMins.', MOVIES + '\nfunction fits(movies, maxMins) {\n  return [];\n}\n',
          MOVIES + '\nfunction fits(movies, maxMins) {\n  return movies.filter(m => m.mins <= maxMins).map(m => m.title);\n}', [json('90 minutes', 'fits(MOVIES, 90)', '["Robot Pals","Lost Socks"]')], ['filter by mins, then map to titles.']),
        write('Step 2: best', 'Finish best(movies, n): the titles of the n highest-rated movies, best first; on a tie, the shorter movie first.', MOVIES + '\nfunction best(movies, n) {\n  return [];\n}\n',
          MOVIES + `\nfunction best(movies, n) {\n  return [...movies].sort(${BY_BEST}).slice(0, n).map(m => m.title);\n}`, [json('top three', 'best(MOVIES, 3)', '["Deep Sea","Sky Pirates","Star Maps"]')],
          ['Sort a copy: b.rating - a.rating || a.mins - b.mins.', 'slice(0, n), then map to titles.']),
        quiz('Hours', 'What does this print?', 'const mins = [90, 60];\nconsole.log(mins.reduce((a, b) => a + b, 0) / 60);', ['2.5', '150', '2', '3'], 0, '150 minutes is 2.5 hours.'),
        write('Step 3: genres', 'Finish genres(movies): an object of genre → how many movies.', MOVIES + '\nfunction genres(movies) {\n  return {};\n}\n',
          MOVIES + '\nfunction genres(movies) {\n  const counts = {};\n  for (const m of movies) counts[m.genre] = (counts[m.genre] || 0) + 1;\n  return counts;\n}', [json('all movies', 'genres(MOVIES)', '{"adventure":2,"comedy":2,"science":1}')],
          ['counts[m.genre] = (counts[m.genre] || 0) + 1']),
        spot('Sorted for everyone', 'After calling best, the MOVIES list is in a different order. Tap the line.', 'function best(movies, n) {\n  return movies.sort((a, b) => b.rating - a.rating).slice(0, n);\n}', 2,
          'sort changes the movies array itself. Sort a copy: [...movies].sort(…).'),
        write('Step 4: total time', 'Finish totalMins(movies): all their minutes added up.', MOVIES + '\nfunction totalMins(movies) {\n  return 0;\n}\n',
          MOVIES + '\nfunction totalMins(movies) {\n  return movies.reduce((sum, m) => sum + m.mins, 0);\n}', [call('all movies', 'totalMins(MOVIES)', '465'), call('none', 'totalMins([{ mins: 30 }])', '30')], ['reduce from 0, adding m.mins.']),
        lines('One line per movie', 'Print each movie as TITLE (MINS min).', ['for (const m of movies) {', '  console.log(`${m.title} (${m.mins} min)`);', '}'], ['  console.log("${m.title} (${m.mins} min)");'],
          'Template strings need backticks for ${…} to work.'),
        quiz('Unpack in a loop', 'What does this print?', 'for (const { title, mins } of [{ title: "A", mins: 5 }]) {\n  console.log(title + mins);\n}', ['A5', 'A 5', '5A', 'undefined'], 0, 'Each object is unpacked straight into title and mins.'),
        write('The planner', 'Finish plan(movies, maxMins): take the movies no longer than maxMins, best first (highest rating, then shortest). Go through them and pick each one that keeps the total at 240 minutes or less. Print each pick as TITLE (MINS min), then Total: N min.',
          MOVIES + '\nfunction plan(movies, maxMins) {\n}\n',
          MOVIES + `\nfunction plan(movies, maxMins) {\n  const options = movies.filter(m => m.mins <= maxMins).sort(${BY_BEST});\n  let total = 0;\n  for (const m of options) {\n    if (total + m.mins <= 240) {\n      total += m.mins;\n      console.log(\`\${m.title} (\${m.mins} min)\`);\n    }\n  }\n  console.log(\`Total: \${total} min\`);\n}`,
          [out('up to 110 each', 'Sky Pirates (95 min)\nStar Maps (100 min)\nTotal: 195 min', undefined, 'plan(MOVIES, 110);'), out('up to 80 each', 'Robot Pals (80 min)\nLost Socks (70 min)\nTotal: 150 min', undefined, 'plan(MOVIES, 80);')],
          ['filter, then sort (the filtered array is already a copy).', 'Keep a running total; skip a movie that would go over 240.', 'Print Total after the loop.'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 9, 3, 10, 4, 5, 11, 6, 12, 13, 14, 7],
};
