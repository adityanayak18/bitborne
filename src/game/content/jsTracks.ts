/**
 * JavaScript Intermediate, Advanced and Master. Every code task's solution is run by
 * `npm test` (and every starter must fail at least one test).
 */
import { defineRoadmap } from './types.ts';

// ─────────────────────── Intermediate ───────────────────────

export const jsIntermediate = defineRoadmap(
  'js', 'intermediate', 'JavaScript: Data and Functions',
  'Objects, array methods and sorting: the everyday tools of real JavaScript.',
  [
    {
      title: 'Objects',
      tasks: [
        {
          title: 'Keys and values',
          teach: { text: 'An object groups related values under names (keys). Read or change a value with a dot.', code: 'const hero = { name: "Ada", xp: 10 };\nhero.xp += 5;\nconsole.log(hero.xp); // 15' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'const p = { name: "Lin", lives: 3 };\np.lives = p.lives - 1;\nconsole.log(p.lives);',
            options: ['3', '2', 'p.lives', 'undefined'], answer: 1,
            explain: 'p.lives starts at 3, and the second line stores 3 - 1 back into it.',
          },
        },
        {
          title: 'Unpack it',
          teach: { text: 'Destructuring pulls several values out of an object in one line. The names in the braces must match the keys.', code: 'const { name, xp } = hero;' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Pull name and level out of player, then print the name.',
            tiles: ['const { name, level } = player;', 'console.log(name);', 'const [name, level] = player;', 'console.log(player.name.level);'],
            solution: ['const { name, level } = player;', 'console.log(name);'],
            explain: 'Curly braces destructure objects. Square brackets are for arrays, where position matters instead of names.',
          },
        },
        {
          title: 'Describe a player',
          content: {
            type: 'code', prompt: 'Finish describe(player). It returns text like "Ada is level 4" using the player’s name and level.',
            starter: 'function describe(player) {\n  // return the description\n}\n',
            solution: 'function describe(player) {\n  const { name, level } = player;\n  return `${name} is level ${level}`;\n}',
            tests: [
              { label: 'Ada, level 4', append: 'console.log(describe({ name: "Ada", level: 4 }));', expect: 'Ada is level 4' },
              { label: 'Lin, level 12', append: 'console.log(describe({ level: 12, name: "Lin" }));', expect: 'Lin is level 12' },
            ],
            hints: ['Destructure: const { name, level } = player;', 'Return a template string: `${name} is level ${level}`'],
          },
        },
      ],
    },
    {
      title: 'Array methods',
      tasks: [
        {
          title: 'map, filter, reduce',
          teach: { text: 'map makes a new array by changing every item. filter keeps the items that pass a test. reduce boils an array down to one value.', code: '[1, 2, 3].map(n => n * 2);         // [2, 4, 6]\n[1, 2, 3].filter(n => n > 1);      // [2, 3]\n[1, 2, 3].reduce((s, n) => s + n, 0); // 6' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'const xs = [3, 4, 5];\nconsole.log(xs.filter(n => n % 2 === 1).map(n => n * 10));',
            options: ['[30, 40, 50]', '[30, 50]', '[40]', '80'], answer: 1,
            explain: 'filter keeps the odd numbers 3 and 5, then map multiplies each by 10.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'doubled comes out as [undefined, undefined, undefined]. Tap the broken line.',
            code: 'const prices = [4, 6, 10];\nconst total = prices.reduce((sum, p) => sum + p, 0);\nconst doubled = prices.map(p => { p * 2 });\nconsole.log(total, doubled);',
            bugLine: 3, explain: 'With curly braces an arrow function needs an explicit return. Write p => p * 2, or { return p * 2; }.',
          },
        },
        {
          title: 'Top scorers',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish topScorers(players, min). It returns the names of players whose score is at least min, in the same order.',
            starter: 'function topScorers(players, min) {\n  return players;\n}\n',
            solution: 'function topScorers(players, min) {\n  return players.filter(p => p.score >= min).map(p => p.name);\n}',
            tests: [
              { label: 'two of three', append: 'console.log(topScorers([{ name: "Ada", score: 90 }, { name: "Bo", score: 40 }, { name: "Lin", score: 70 }], 70));', expect: '["Ada","Lin"]' },
              { label: 'nobody', append: 'console.log(topScorers([{ name: "Bo", score: 10 }], 50));', expect: '[]' },
            ],
            hints: ['First filter by score, then map to the name.', 'players.filter(p => p.score >= min).map(p => p.name)'],
          },
        },
      ],
    },
    {
      title: 'Text and sorting',
      tasks: [
        {
          title: 'The sorting trap',
          teach: { text: 'Without a compare function, .sort() compares items as text. For numbers, pass (a, b) => a - b.', code: '[10, 9, 1].sort((a, b) => a - b); // [1, 9, 10]' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'console.log([10, 9, 1].sort());',
            options: ['[1, 9, 10]', '[1, 10, 9]', '[10, 9, 1]', '[9, 10, 1]'], answer: 1,
            explain: 'As text, "10" comes before "9" because "1" comes before "9", just like words in a dictionary.',
          },
        },
        {
          title: 'Sort properly',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Sort the numbers array nums from smallest to largest.',
            tiles: ['nums.sort(', '(a, b) => a - b', ')', ';', '(a, b) => b - a', 'nums.order('],
            solution: ['nums.sort(', '(a, b) => a - b', ')', ';'],
            explain: 'A negative result puts a first. a - b is negative when a is smaller, so small numbers come first.',
          },
        },
        {
          title: 'Count the words',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish countWords(text). It returns an object counting each word, e.g. "the cat the" gives { the: 2, cat: 1 }. Words are separated by any amount of spaces.',
            starter: 'function countWords(text) {\n  const counts = {};\n\n  return counts;\n}\n',
            solution: 'function countWords(text) {\n  const counts = {};\n  for (const word of text.split(/\\s+/).filter(Boolean)) {\n    counts[word] = (counts[word] ?? 0) + 1;\n  }\n  return counts;\n}',
            tests: [
              { label: '"the cat the"', append: 'console.log(countWords("the cat the"));', expect: '{"the":2,"cat":1}' },
              { label: 'extra spaces', append: 'console.log(countWords("  hi   hi "));', expect: '{"hi":2}' },
              { label: 'empty text', append: 'console.log(countWords(""));', expect: '{}' },
            ],
            hints: ['text.split(/\\s+/) splits on any run of spaces; .filter(Boolean) drops empty pieces.', 'counts[word] = (counts[word] ?? 0) + 1;'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Stockroom Goblin',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'lowStock(items) should return the names of items with qty under 5, sorted A to Z and joined with ", ". If there are none, return "All stocked". The goblin hid four bugs.',
            starter: 'function lowStock(items) {\n  const names = items.filter(item => item.qty = 5).map(item => { item.name });\n  if (names.length = 0) return "All stocked";\n  return names.join(" ");\n}\n',
            solution: 'function lowStock(items) {\n  const names = items.filter(item => item.qty < 5).map(item => item.name);\n  if (names.length === 0) return "All stocked";\n  return names.sort().join(", ");\n}',
            tests: [
              { label: 'two low items', append: 'console.log(lowStock([{ name: "rope", qty: 2 }, { name: "apple", qty: 9 }, { name: "axe", qty: 1 }]));', expect: 'axe, rope' },
              { label: 'nothing low', append: 'console.log(lowStock([{ name: "gem", qty: 7 }]));', expect: 'All stocked' },
              { label: 'empty stockroom', append: 'console.log(lowStock([]));', expect: 'All stocked' },
            ],
            hints: ['= assigns; comparisons need < or ===.', 'An arrow function with braces needs return.', 'Sort the names, and join them with ", ".'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── Advanced ───────────────────────

export const jsAdvanced = defineRoadmap(
  'js', 'advanced', 'JavaScript: Closures, Classes and Errors',
  'How functions remember, how classes are built, and how to fail gracefully.',
  [
    {
      title: 'Closures',
      tasks: [
        {
          title: 'Functions that remember',
          teach: { text: 'A function made inside another function keeps access to its variables, even after the outer one has finished. That is a closure.', code: 'function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = makeCounter();\na(); a();\nconst b = makeCounter();\nconsole.log(a(), b());',
            options: ['3 1', '3 3', '1 1', '2 1'], answer: 0,
            explain: 'Each call to makeCounter creates its own n. a has counted three times; b has its own fresh counter.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This should print [0, 1, 2] but prints [3, 3, 3]. Tap the line to fix.',
            code: 'const fns = [];\nfor (var i = 0; i < 3; i++) {\n  fns.push(() => i);\n}\nconsole.log(fns.map(f => f()));',
            bugLine: 2, explain: 'var makes one shared i for the whole loop, which ends at 3. let gives every pass its own i.',
          },
        },
        {
          title: 'Only once',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish once(fn). It returns a new function that calls fn the first time only (passing its arguments along). Every later call returns that first result.',
            starter: 'function once(fn) {\n  // return a new function\n}\n',
            solution: 'function once(fn) {\n  let done = false;\n  let result;\n  return (...args) => {\n    if (!done) {\n      done = true;\n      result = fn(...args);\n    }\n    return result;\n  };\n}',
            tests: [
              { label: 'runs only once', append: 'let calls = 0;\nconst init = once(() => ++calls);\nconsole.log(init(), init(), calls);', expect: '1 1 1' },
              { label: 'keeps the first result', append: 'const f = once(x => x * 2);\nconsole.log(f(5), f(9));', expect: '10 10' },
            ],
            hints: ['Keep a done flag and the result in the outer function.', 'Return (...args) => { ... } and pass ...args into fn.'],
          },
        },
      ],
    },
    {
      title: 'Classes',
      tasks: [
        {
          title: 'Build a class',
          teach: { text: 'A class is a blueprint. The constructor runs when you write new, and this is the object being made.', code: 'class Hero {\n  constructor(name) {\n    this.name = name;\n  }\n  greet() {\n    return `I am ${this.name}`;\n  }\n}' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Build a Hero class with a constructor that stores the name, and a greet() method.',
            tiles: ['class Hero {', '  constructor(name) {', '    this.name = name;', '  }', '  greet() {', '    return `I am ${this.name}`;', '  }', '}', '  function greet() {', '    name = name;'],
            solution: ['class Hero {', '  constructor(name) {', '    this.name = name;', '  }', '  greet() {', '    return `I am ${this.name}`;', '  }', '}'],
            explain: 'Methods inside a class are written without the function keyword, and they reach the object through this.',
          },
        },
        {
          title: 'Inheritance',
          teach: { text: 'extends makes a class based on another. super calls the parent’s version of a method.' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'class Animal {\n  speak() { return "..."; }\n}\nclass Dog extends Animal {\n  speak() { return "Woof " + super.speak(); }\n}\nconsole.log(new Dog().speak());',
            options: ['...', 'Woof', 'Woof ...', 'An error'], answer: 2,
            explain: 'Dog’s speak runs, and super.speak() adds Animal’s "..." on the end.',
          },
        },
        {
          title: 'Bank account',
          kind: 'challenge',
          teach: { text: 'A # in front of a field makes it private: code outside the class cannot touch it. A get method looks like a plain property from outside.', code: 'class Box {\n  #secret = 1;\n  get secret() { return this.#secret; }\n}' },
          content: {
            type: 'code', prompt: 'Finish BankAccount. The balance starts at 0. deposit(amount) adds to it. withdraw(amount) returns false and changes nothing if there isn’t enough money; otherwise it takes the money and returns true. balance is a getter.',
            starter: 'class BankAccount {\n  constructor(owner) {\n    this.owner = owner;\n  }\n  // deposit, withdraw and a balance getter\n}\n',
            solution: 'class BankAccount {\n  #balance = 0;\n  constructor(owner) {\n    this.owner = owner;\n  }\n  deposit(amount) {\n    this.#balance += amount;\n  }\n  withdraw(amount) {\n    if (amount > this.#balance) return false;\n    this.#balance -= amount;\n    return true;\n  }\n  get balance() {\n    return this.#balance;\n  }\n}',
            tests: [
              { label: 'deposit then withdraw', append: 'const acc = new BankAccount("Ada");\nacc.deposit(50);\nconsole.log(acc.withdraw(20), acc.balance);', expect: 'true 30' },
              { label: 'not enough money', append: 'const acc = new BankAccount("Lin");\nacc.deposit(10);\nconsole.log(acc.withdraw(25), acc.balance);', expect: 'false 10' },
              { label: 'starts at zero', append: 'console.log(new BankAccount("Bo").balance);', expect: '0' },
            ],
            hints: ['Add a private field: #balance = 0;', 'In withdraw, check amount > this.#balance first.', 'get balance() { return this.#balance; }'],
          },
        },
      ],
    },
    {
      title: 'Errors and JSON',
      tasks: [
        {
          title: 'try, catch, finally',
          teach: { text: 'Code in try runs until something throws. Then catch runs. finally runs either way.', code: 'try {\n  JSON.parse("oops");\n} catch (e) {\n  console.log(e.message);\n}' },
          content: {
            type: 'quiz', prompt: 'What gets printed?', code: 'try {\n  JSON.parse("{bad}");\n  console.log("ok");\n} catch (e) {\n  console.log("caught");\n} finally {\n  console.log("done");\n}',
            options: ['ok', 'caught', 'caught, then done', 'ok, then done'], answer: 2,
            explain: 'JSON.parse throws, so "ok" is skipped. catch prints "caught", and finally always runs.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The caller prints e.message, but it shows undefined. Tap the line to fix.',
            code: 'function setAge(age) {\n  if (age < 0) {\n    throw "Age cannot be negative";\n  }\n  return age;\n}',
            bugLine: 3, explain: 'Throw an Error object, not plain text: throw new Error("Age cannot be negative"). Errors carry .message and a stack trace.',
          },
        },
        {
          title: 'Settings with defaults',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish parseSettings(text). It reads JSON and fills any missing keys from the defaults { theme: "dark", volume: 5 }. If the text is not valid JSON, return the defaults.',
            starter: 'function parseSettings(text) {\n  return JSON.parse(text);\n}\n',
            solution: 'function parseSettings(text) {\n  const defaults = { theme: "dark", volume: 5 };\n  try {\n    return { ...defaults, ...JSON.parse(text) };\n  } catch {\n    return defaults;\n  }\n}',
            tests: [
              { label: 'only volume given', append: "console.log(parseSettings('{\"volume\": 9}'));", expect: '{"theme":"dark","volume":9}' },
              { label: 'broken JSON', append: 'console.log(parseSettings("not json"));', expect: '{"theme":"dark","volume":5}' },
              { label: 'only theme given', append: "console.log(parseSettings('{\"theme\": \"light\"}'));", expect: '{"theme":"light","volume":5}' },
            ],
            hints: ['Wrap JSON.parse in try / catch.', 'Spread the defaults first, then the parsed object: { ...defaults, ...parsed }.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Echo Wraith',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'Emitter lets code listen for named events. on(name, fn) adds a listener, emit(name, ...args) calls every listener for that name, off(name, fn) removes one. The wraith cursed three methods.',
            starter: 'class Emitter {\n  constructor() {\n    this.handlers = {};\n  }\n  on(name, fn) {\n    this.handlers[name] = [fn];\n  }\n  emit(name, ...args) {\n    for (const fn of this.handlers[name]) fn(...args);\n  }\n  off(name, fn) {\n    this.handlers[name] = this.handlers[name].filter(h => h === fn);\n  }\n}\n',
            solution: 'class Emitter {\n  constructor() {\n    this.handlers = {};\n  }\n  on(name, fn) {\n    (this.handlers[name] ??= []).push(fn);\n  }\n  emit(name, ...args) {\n    for (const fn of this.handlers[name] ?? []) fn(...args);\n  }\n  off(name, fn) {\n    this.handlers[name] = (this.handlers[name] ?? []).filter(h => h !== fn);\n  }\n}',
            tests: [
              { label: 'two listeners', append: 'const e = new Emitter();\nconst got = [];\ne.on("hit", x => got.push("a" + x));\ne.on("hit", x => got.push("b" + x));\ne.emit("hit", 1);\nconsole.log(got.join(","));', expect: 'a1,b1' },
              { label: 'nobody listening', append: 'const e = new Emitter();\ne.emit("nothing");\nconsole.log("ok");', expect: 'ok' },
              { label: 'off removes it', append: 'const e = new Emitter();\nlet n = 0;\nconst f = () => n++;\ne.on("t", f);\ne.off("t", f);\ne.emit("t");\nconsole.log(n);', expect: '0' },
            ],
            hints: ['on should add to the list, not replace it.', 'emit must cope with names nobody listens to: use ?? [].', 'off should keep the handlers that are NOT fn.'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── Master ───────────────────────

export const jsMaster = defineRoadmap(
  'js', 'master', 'JavaScript Mastery: Algorithms',
  'Maps, sets, recursion, memoisation and the data structures behind fast code.',
  [
    {
      title: 'Maps and sets',
      tasks: [
        {
          title: 'Unique values',
          teach: { text: 'A Set stores each value once. A Map stores key → value pairs, and any value can be a key. Both look things up in constant time.', code: 'const s = new Set([1, 1, 2]);   // {1, 2}\nconst m = new Map([["a", 1]]);\nm.get("a"); // 1' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'console.log(new Set([1, 2, 2, 3, 3, 3]).size);',
            options: ['6', '3', '2', '1'], answer: 1,
            explain: 'Duplicates are dropped, leaving 1, 2 and 3.',
          },
        },
        {
          title: 'Remove duplicates',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Make unique: the items array without duplicates.',
            tiles: ['const unique =', '[...new Set(items)]', ';', 'new Map(items)', 'items.unique()'],
            solution: ['const unique =', '[...new Set(items)]', ';'],
            explain: 'A Set drops the repeats, and spreading it into [ ] turns it back into an array.',
          },
        },
        {
          title: 'First repeat',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish firstRepeat(items). It returns the first value that appears a second time, or null if nothing repeats. Aim for one pass with a Set.',
            starter: 'function firstRepeat(items) {\n  return items[0];\n}\n',
            solution: 'function firstRepeat(items) {\n  const seen = new Set();\n  for (const x of items) {\n    if (seen.has(x)) return x;\n    seen.add(x);\n  }\n  return null;\n}',
            tests: [
              { label: '[3, 1, 4, 1, 5]', append: 'console.log(firstRepeat([3, 1, 4, 1, 5]));', expect: '1' },
              { label: 'no repeats', append: 'console.log(firstRepeat([1, 2, 3]));', expect: 'null' },
              { label: 'words', append: 'console.log(firstRepeat(["a", "b", "b", "a"]));', expect: 'b' },
            ],
            hints: ['Keep a Set of values you have seen.', 'If the Set already has x, return it; otherwise add it.'],
          },
        },
      ],
    },
    {
      title: 'Recursion and memos',
      tasks: [
        {
          title: 'A function that calls itself',
          teach: { text: 'A recursive function solves a problem by calling itself on a smaller piece. It needs a base case that stops.', code: 'function fact(n) {\n  return n <= 1 ? 1 : n * fact(n - 1);\n}' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'function f(n) {\n  return n <= 1 ? 1 : n * f(n - 1);\n}\nconsole.log(f(5));',
            options: ['15', '120', '25', '5'], answer: 1,
            explain: '5 × 4 × 3 × 2 × 1 = 120.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This never stops (until the stack overflows). Tap the line that needs a stopping condition.',
            code: 'function countdown(n) {\n  console.log(n);\n  countdown(n - 1);\n}\ncountdown(3);',
            bugLine: 3, explain: 'Only recurse while there is something left: if (n > 0) countdown(n - 1);',
          },
        },
        {
          title: 'Fast Fibonacci',
          kind: 'challenge',
          teach: { text: 'Memoisation means remembering answers you have already worked out. It turns slow recursion into fast recursion.' },
          content: {
            type: 'code', prompt: 'fib(n) returns the nth Fibonacci number (fib(0) = 0, fib(1) = 1). The starter is correct but far too slow for fib(70). Make it fast with a memo.',
            starter: 'function fib(n) {\n  if (n < 2) return n;\n  return fib(n - 1) + fib(n - 2);\n}\n',
            solution: 'const memo = new Map();\nfunction fib(n) {\n  if (n < 2) return n;\n  if (memo.has(n)) return memo.get(n);\n  const v = fib(n - 1) + fib(n - 2);\n  memo.set(n, v);\n  return v;\n}',
            tests: [
              { label: 'fib(10)', append: 'console.log(fib(10));', expect: '55' },
              { label: 'fib(1)', append: 'console.log(fib(1));', expect: '1' },
              { label: 'fib(70), fast', append: 'console.log(fib(70));', expect: '190392490709135', heavy: true },
            ],
            hints: ['Keep a Map from n to the answer, outside the function.', 'Check the Map before recursing, and store the result before returning.'],
          },
        },
      ],
    },
    {
      title: 'Speed',
      tasks: [
        {
          title: 'Constant-time lookups',
          content: {
            type: 'quiz', prompt: 'Which check stays fast no matter how many items there are?',
            options: ['array.includes(x)', 'set.has(x)', 'array.indexOf(x)', 'array.find(v => v === x)'], answer: 1,
            explain: 'Arrays are searched item by item (O(n)). A Set looks values up by hash, in O(1) on average.',
          },
        },
        {
          title: 'Two sum',
          teach: { text: 'Classic interview problem: find two numbers that add up to a target. Remember each number’s position in a Map, and look up the partner you need.' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Build the one-pass two-sum loop. It returns the two positions.',
            tiles: ['const seen = new Map();', 'for (let i = 0; i < nums.length; i++) {', '  const need = target - nums[i];', '  if (seen.has(need)) return [seen.get(need), i];', '  seen.set(nums[i], i);', '}', '  seen.set(i, nums[i]);', 'for (const n of nums) {'],
            solution: ['const seen = new Map();', 'for (let i = 0; i < nums.length; i++) {', '  const need = target - nums[i];', '  if (seen.has(need)) return [seen.get(need), i];', '  seen.set(nums[i], i);', '}'],
            explain: 'The Map goes from value to position, so the partner lookup is instant. Storing after the check stops a number pairing with itself.',
          },
        },
        {
          title: 'Group by',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish groupBy(items, keyFn). It returns an object whose keys come from keyFn(item), each holding the items with that key, in order.',
            starter: 'function groupBy(items, keyFn) {\n  return {};\n}\n',
            solution: 'function groupBy(items, keyFn) {\n  const groups = {};\n  for (const item of items) {\n    const key = keyFn(item);\n    (groups[key] ??= []).push(item);\n  }\n  return groups;\n}',
            tests: [
              { label: 'by first letter', append: 'console.log(groupBy(["apple", "avocado", "banana"], w => w[0]));', expect: '{"a":["apple","avocado"],"b":["banana"]}' },
              { label: 'odd and even', append: 'console.log(groupBy([1, 2, 3, 4], n => (n % 2 ? "odd" : "even")));', expect: '{"odd":[1,3],"even":[2,4]}' },
            ],
            hints: ['Loop over items and work out key = keyFn(item).', '(groups[key] ??= []).push(item) creates the list the first time.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Memory Hoarder',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'LRU is a cache with a fixed capacity. get(key) returns the value (or -1) and marks it as recently used. put(key, value) adds or updates; when the cache is over capacity, the least recently used key is dropped. The hoarder broke it in three places.',
            starter: 'class LRU {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n  get(key) {\n    return this.map.get(key) ?? -1;\n  }\n  put(key, value) {\n    this.map.set(key, value);\n    if (this.map.size >= this.capacity) this.map.delete([...this.map.keys()].pop());\n  }\n}\n',
            solution: 'class LRU {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const value = this.map.get(key);\n    this.map.delete(key);\n    this.map.set(key, value);\n    return value;\n  }\n  put(key, value) {\n    if (this.map.has(key)) this.map.delete(key);\n    this.map.set(key, value);\n    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);\n  }\n}',
            tests: [
              { label: 'holds two', append: 'const c = new LRU(2);\nc.put("a", 1);\nc.put("b", 2);\nconsole.log(c.get("a"), c.get("b"));', expect: '1 2' },
              { label: 'drops the least recently used', append: 'const c = new LRU(2);\nc.put("a", 1);\nc.put("b", 2);\nc.get("a");\nc.put("c", 3);\nconsole.log(c.get("b"), c.get("a"), c.get("c"));', expect: '-1 1 3' },
              { label: 'update keeps one copy', append: 'const c = new LRU(1);\nc.put("x", 1);\nc.put("x", 5);\nconsole.log(c.get("x"));', expect: '5' },
            ],
            hints: ['A Map remembers insertion order: the first key is the oldest.', 'get should move the key to the end (delete, then set again).', 'Only evict when size is OVER capacity, and evict the first key, not the last.'],
          },
        },
      ],
    },
  ],
  900,
);
