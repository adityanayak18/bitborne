import type { Deepening } from '../kit.ts';
import { lines, out, quiz, slide, spot, tokens, write } from '../kit.ts';

/** Runs an expression and prints the result (for tests). */
const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `console.log(${expr});`);
const json = (label: string, expr: string, expect: string) => call(label, `JSON.stringify(${expr})`, expect);

// ─────────────── Shared code for the multi-step tasks ───────────────

const ON = '  on(name, fn) {\n    if (!this.listeners[name]) this.listeners[name] = [];\n    this.listeners[name].push(fn);\n  }\n';
const EMIT = '  emit(name, data) {\n    for (const fn of this.listeners[name] || []) fn(data);\n  }\n';
const OFF = '  off(name, fn) {\n    this.listeners[name] = (this.listeners[name] || []).filter(f => f !== fn);\n  }\n';
const ONCE = '  once(name, fn) {\n    const wrap = data => {\n      this.off(name, wrap);\n      fn(data);\n    };\n    this.on(name, wrap);\n  }\n';
const emitter = (...methods: string[]) => `class Emitter {\n  constructor() {\n    this.listeners = {};\n  }\n${methods.join('')}}\n`;

const FOLDER = 'const folder = {\n  name: "root", files: 2, children: [\n    { name: "pics", files: 5, children: [] },\n    { name: "docs", files: 1, children: [{ name: "old", files: 3, children: [] }] },\n  ],\n};\n';

const VALIDATION_ERROR = 'class ValidationError extends Error {\n  constructor(field, message) {\n    super(message);\n    this.name = "ValidationError";\n    this.field = field;\n  }\n}\n';
const CHECK_USER = 'function checkUser(u) {\n  if (!u.name) throw new ValidationError("name", "Name needed");\n  if (!Number.isInteger(u.age) || u.age < 0 || u.age > 130) throw new ValidationError("age", "Age must be 0 to 130");\n  return true;\n}\n';

/** The to-do manager, as it stands after each project step. */
function todo(step: number) {
  const fields = ['  #tasks = [];\n  #next = 1;\n'];
  if (step >= 4) fields.push('  #listeners = [];\n');
  if (step >= 5) fields.push('  #past = [];\n');
  const check = step >= 2 ? '    if (!title.trim()) throw new Error("Title needed");\n' : '';
  const save = step >= 5 ? '    this.#save();\n' : '';
  const changed = step >= 4 ? '    this.#changed();\n' : '';
  const methods = [
    `  add(title) {\n${check}${save}    const id = this.#next++;\n    this.#tasks.push({ id, title, done: false });\n${changed}    return id;\n  }\n`,
    '  list() {\n    return this.#tasks.map(t => ({ ...t }));\n  }\n',
  ];
  if (step >= 3) {
    methods.push(`  done(id) {\n${save}    const t = this.#tasks.find(t => t.id === id);\n    if (t) t.done = true;\n${changed}  }\n`);
    methods.push('  get remaining() {\n    return this.#tasks.filter(t => !t.done).length;\n  }\n');
  }
  if (step >= 4) {
    methods.push('  on(fn) {\n    this.#listeners.push(fn);\n  }\n');
    methods.push('  #changed() {\n    for (const fn of this.#listeners) fn(this.remaining);\n  }\n');
  }
  if (step >= 5) {
    methods.push('  #save() {\n    this.#past.push(structuredClone(this.#tasks));\n  }\n');
    methods.push('  undo() {\n    if (this.#past.length) {\n      this.#tasks = this.#past.pop();\n      this.#changed();\n    }\n  }\n');
  }
  return `class Todo {\n${fields.join('')}${methods.join('')}}\n`;
}

/** JavaScript Advanced, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const jsAdvancedDeep: Deepening = {
  title: 'JavaScript Advanced in 14 Days',
  summary: 'Closures, this, classes, copies, errors, events, recursion, generators and async code, ending with a to-do manager built like a real app.',
  extra: {
    1: {
      slides: [slide('Every call of the outer function makes a fresh set of variables, so each closure it returns has its own memory.', undefined,
        'function counter() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = counter(), b = counter();\na(); a();\nb(); // 1: b has its own n')],
      tasks: [
        quiz('Fresh each time', 'What does this print?', 'function counter() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = counter();\nconst b = counter();\na();\na();\nconsole.log(b());', ['1', '3', '2', '0'], 0, 'b has its own n, which was still 0.'),
        quiz('Loop with let', 'What does this print?', 'const fns = [];\nfor (let i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns[0]() + fns[2]());', ['2', '4', '6', '0'], 0, 'With let every round has its own i, so the functions remember 0 and 2.'),
        write('Limiter', 'Finish limit(fn, max): return a function that calls fn (and returns its result) for the first max calls; after that it just returns undefined.', 'function limit(fn, max) {\n  return fn;\n}\n',
          'function limit(fn, max) {\n  let calls = 0;\n  return (...args) => {\n    if (calls >= max) return undefined;\n    calls++;\n    return fn(...args);\n  };\n}',
          [out('max 2', '1\n2\nundefined', undefined, 'let c = 0;\nconst f = limit(() => ++c, 2);\nconsole.log(f());\nconsole.log(f());\nconsole.log(f());')], ['Keep a calls counter in the closure.', 'Once calls reaches max, return undefined without calling fn.']),
      ],
    },
    2: {
      slides: [slide('Fields that start with # are private: only code inside the class can read or change them.', undefined, 'class Safe {\n  #code = 42;\n  check(n) { return n === this.#code; }\n}')],
      tasks: [
        quiz('Private', 'What does this print?', 'class Safe {\n  #code = 42;\n}\nconsole.log(new Safe().code);', ['undefined', '42', 'An error', '#code'], 0, '#code and code are different names, and #code can’t be seen from outside.'),
        quiz('instanceof', 'What does this print?', 'class Animal {}\nclass Dog extends Animal {}\nconsole.log(new Dog() instanceof Animal);', ['true', 'false', 'Dog', 'An error'], 0, 'A Dog is also an Animal, because Dog extends Animal.'),
        write('Counter class', 'Finish class Counter: a private #count starting at 0, a method up() that adds 1 and returns this (so calls can chain), and a getter value.', 'class Counter {\n}\n',
          'class Counter {\n  #count = 0;\n  up() {\n    this.#count++;\n    return this;\n  }\n  get value() {\n    return this.#count;\n  }\n}',
          [call('chain three', 'new Counter().up().up().up().value', '3'), call('fresh', 'new Counter().value', '0')], ['#count = 0; as a field.', 'up() ends with return this;', 'get value() { return this.#count; }']),
      ],
    },
    3: {
      slides: [slide('throw stops the function and jumps to the nearest catch. Anything between is skipped.', undefined, 'try {\n  step1();\n  throw new Error("stop");\n  step2(); // never runs\n} catch (e) {\n  console.log(e.message); // stop\n}')],
      tasks: [
        quiz('Where it jumps', 'What does this print?', 'let s = "";\ntry {\n  s += "a";\n  throw new Error("x");\n  s += "b";\n} catch (e) {\n  s += "c";\n}\nconsole.log(s);', ['ac', 'abc', 'a', 'c'], 0, 'After the throw, "b" is skipped and the catch adds "c".'),
        quiz('Bad JSON', 'What does this print?', 'try {\n  JSON.parse("{bad}");\n  console.log("ok");\n} catch (e) {\n  console.log(e.name);\n}', ['SyntaxError', 'ok', 'Error', 'undefined'], 0, 'JSON.parse throws a SyntaxError for text that isn’t valid JSON.'),
        write('Safe divide', 'Finish divide(a, b): throw an Error with the message "divide by zero" when b is 0, otherwise return a / b.', 'function divide(a, b) {\n  return a / b;\n}\n',
          'function divide(a, b) {\n  if (b === 0) throw new Error("divide by zero");\n  return a / b;\n}', [call('6 / 3', 'divide(6, 3)', '2'), out('by zero', 'divide by zero', undefined, 'try {\n  divide(1, 0);\n} catch (e) {\n  console.log(e.message);\n}')],
          ['if (b === 0) throw new Error("divide by zero");']),
      ],
    },
    4: {
      slides: [slide('A function that takes a function can wrap it: run something before or after it, or change what it returns.', undefined, 'const loud = f => x => f(x).toUpperCase();\nconst hi = name => "hi " + name;\nloud(hi)("ada"); // "HI ADA"')],
      tasks: [
        quiz('Wrapper', 'What does this print?', 'const loud = f => x => f(x).toUpperCase();\nconst hi = name => "hi " + name;\nconsole.log(loud(hi)("ada"));', ['HI ADA', 'hi ada', 'HI ada', 'loud'], 0, 'loud(hi) is a new function that calls hi and shouts the result.'),
        quiz('Twice', 'What does this print?', 'const twice = f => x => f(f(x));\nconsole.log(twice(n => n + 3)(1));', ['7', '4', '6', '5'], 0, '1 + 3 is 4, and 4 + 3 is 7.'),
        write('Logger', 'Finish withLog(fn): return a function that prints calling, then returns fn’s result for the same arguments.', 'function withLog(fn) {\n  return fn;\n}\n',
          'function withLog(fn) {\n  return (...args) => {\n    console.log("calling");\n    return fn(...args);\n  };\n}', [out('adds', 'calling\n5', undefined, 'console.log(withLog((a, b) => a + b)(2, 3));')], ['Return (...args) => { … }.', 'Print, then return fn(...args).']),
      ],
    },
    5: {
      slides: [slide('A .then callback never runs straight away: it waits until the current code has finished, even if the promise is already resolved.', undefined, 'console.log("A");\nPromise.resolve().then(() => console.log("B"));\nconsole.log("C");\n// A, C, B')],
      tasks: [
        quiz('Sync first', 'In what order are the letters logged?', 'console.log("A");\nPromise.resolve().then(() => console.log("B"));\nconsole.log("C");', ['A C B', 'A B C', 'B A C', 'C A B'], 0, 'The then callback waits until the normal code (A, C) has finished.'),
        quiz('then chain', 'Which number is logged?', 'Promise.resolve(2)\n  .then(x => x * 3)\n  .then(x => x + 1)\n  .then(x => console.log(x));', ['7', '6', '2', 'undefined'], 0, 'Each then receives what the one before returned: 2, then 6, then 7.'),
        spot('Nobody listening', 'If load fails, the error is never handled. Tap the line to change.', 'async function load() {\n  const data = await fetchData();\n  return data;\n}\nload();', 5,
          'A rejected promise needs a handler: load().catch(e => console.log(e.message)).'),
      ],
    },
    6: {
      slides: [slide('Anything iterable works with for…of and spread, including generators.', undefined, 'function* abc() {\n  yield "a";\n  yield "b";\n}\n[...abc()]; // ["a", "b"]')],
      tasks: [
        quiz('Spread a generator', 'What does this print?', 'function* abc() {\n  yield "a";\n  yield "b";\n}\nconsole.log([...abc()].join(""));', ['ab', 'a', '["a","b"]', 'abc'], 0, 'Spread collects every yielded value.'),
        quiz('return in a generator', 'What does this print?', 'function* g() {\n  yield 1;\n  return 2;\n}\nconsole.log([...g()].length);', ['1', '2', '0', '3'], 0, 'Spread only collects yielded values; the returned 2 is left out.'),
        write('Cycle', 'Finish function* cycle(items, n): yield the items in order, starting again from the first, n values in total.', 'function* cycle(items, n) {\n}\n',
          'function* cycle(items, n) {\n  for (let i = 0; i < n; i++) {\n    yield items[i % items.length];\n  }\n}', [call('5 from abc', '[...cycle(["a", "b", "c"], 5)].join("")', 'abcab'), call('none', '[...cycle(["x"], 0)].length + ":" + [...cycle(["x"], 2)].join("")', '0:xx')],
          ['Loop i from 0 to n - 1.', 'i % items.length wraps back to the start.']),
      ],
    },
  },
  days: [
    // ───────────────────────── this ─────────────────────────
    {
      title: 'this, call, apply and bind', key: 8,
      lesson: [
        slide('this is the object a method was called on. Calling cat.greet() makes this the cat.', undefined, 'const cat = {\n  name: "Tom",\n  greet() { return "I am " + this.name; },\n};\ncat.greet(); // "I am Tom"'),
        slide('Take a method off its object and this is lost. In strict mode (which modern code uses) it becomes undefined, and reading this.name crashes.', undefined, 'const g = cat.greet;\ng(); // TypeError'),
        slide('bind makes a copy of a function with this fixed. call and apply run it straight away with the this you choose.', {
          kind: 'boxes', boxes: [['fn.bind(obj)', 'new function, this = obj'], ['fn.call(obj, a, b)', 'run now'], ['fn.apply(obj, [a, b])', 'run now, arguments in an array']],
        }),
        slide('Arrow functions have no this of their own: they use the this of the code around them. That’s why they suit callbacks inside methods.', undefined,
          'class Bag {\n  constructor() { this.total = 0; }\n  add(nums) {\n    nums.forEach(n => { this.total += n; }); // this is the Bag\n  }\n}'),
      ],
      tasks: [
        quiz('Method call', 'What does this print?', 'const dog = { name: "Rex", hi() { return this.name; } };\nconsole.log(dog.hi());', ['Rex', 'undefined', 'hi', 'An error'], 0, 'hi was called on dog, so this is dog.',
          { teach: { text: 'Inside a method, this is the object before the dot.', code: 'dog.hi(); // this = dog' } }),
        quiz('Lost this', 'What does this print?', 'const dog = { name: "Rex", hi() { return this.name; } };\nconst f = dog.hi;\nconsole.log(f());', ['Rex', 'undefined', 'An error', 'f'], 2, 'f() has no object before the dot, so this is undefined and this.name crashes.'),
        quiz('bind', 'What does this print?', 'const dog = { name: "Rex", hi() { return this.name; } };\nconst f = dog.hi.bind({ name: "Fido" });\nconsole.log(f());', ['Fido', 'Rex', 'undefined', 'An error'], 0, 'bind fixed this to the { name: "Fido" } object.'),
        quiz('call', 'What does this print?', 'function intro(greeting) {\n  return greeting + ", " + this.name;\n}\nconsole.log(intro.call({ name: "Ada" }, "Hello"));', ['Hello, Ada', 'Ada, Hello', 'Hello, undefined', 'An error'], 0, 'call’s first argument becomes this; the rest are the normal arguments.'),
        quiz('apply', 'What does this print?', 'console.log(Math.max.apply(null, [3, 8, 2]));', ['8', '3', '[3,8,2]', 'NaN'], 0, 'apply passes the array as separate arguments: Math.max(3, 8, 2).'),
        spot('Callback loses this', 'add should total the numbers but crashes. Tap the line.', 'class Bag {\n  constructor() { this.total = 0; }\n  add(nums) {\n    nums.forEach(function (n) { this.total += n; });\n  }\n}\nnew Bag().add([1, 2]);', 4,
          'A normal function callback gets its own this (undefined). Use an arrow: n => { this.total += n; }.'),
        tokens('Fix this', 'Make a version of greet whose this is always user.', ['const fixed', '=', 'greet', '.bind(user)', ';'], ['.call(user)', 'greet()'], 'bind returns a new function; call would run greet straight away.'),
        write('Bound clicker', 'Finish makeClicker(counter): return counter.click with this fixed to counter, so it works when called on its own.', 'function makeClicker(counter) {\n  return counter.click;\n}\n',
          'function makeClicker(counter) {\n  return counter.click.bind(counter);\n}', [out('two clicks', '2', undefined, 'const c = { n: 0, click() { this.n++; } };\nconst f = makeClicker(c);\nf();\nf();\nconsole.log(c.n);')], ['counter.click.bind(counter)']),
        write('Max with apply', 'Finish biggest(nums) using Math.max and apply, with no loop.', 'function biggest(nums) {\n  return 0;\n}\n', 'function biggest(nums) {\n  return Math.max.apply(null, nums);\n}',
          [call('3, 8, 2', 'biggest([3, 8, 2])', '8'), call('negatives', 'biggest([-5, -1])', '-1')], ['Math.max.apply(null, nums)']),
        write('Borrow a method', 'Finish describeAll(items): each item is like { name } with no methods. Borrow helper.describe with call to make "I am NAME" for each, joined by "; ".',
          'const helper = { describe() { return "I am " + this.name; } };\n\nfunction describeAll(items) {\n  return "";\n}\n',
          'const helper = { describe() { return "I am " + this.name; } };\n\nfunction describeAll(items) {\n  return items.map(i => helper.describe.call(i)).join("; ");\n}',
          [call('two items', 'describeAll([{ name: "A" }, { name: "B" }])', 'I am A; I am B')], ['helper.describe.call(item) runs describe with this = item.', 'map, then join("; ").'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Copies ─────────────────────────
    {
      title: 'References, copies and immutability', key: 9,
      lesson: [
        slide('Objects and arrays are stored by reference: two variables can point at the SAME object. Change it through one and the other sees it too.', {
          kind: 'trace', code: 'const a = { hp: 10 };\nconst b = a;\nb.hp = 3;\nconsole.log(a.hp);', steps: [{ line: 2, note: 'b points at the same object as a.' }, { line: 3, note: 'Change it through b…' }, { line: 4, out: '3', note: '…and a sees it.' }],
        }),
        slide('Spread makes a SHALLOW copy: the top level is new, but objects inside are still shared.', undefined, 'const team = { players: ["Ada"] };\nconst copy = { ...team };\ncopy.players.push("Max");\nconsole.log(team.players); // ["Ada","Max"]'),
        slide('structuredClone makes a DEEP copy: nothing inside is shared.', undefined, 'const safe = structuredClone(team);\nsafe.players.push("Zoe"); // team is untouched'),
        slide('Object.freeze stops an object being changed. Many programs never change data at all: they build a new copy with the change.', undefined, 'const next = { ...state, score: state.score + 1 };'),
      ],
      tasks: [
        quiz('Same array', 'What does this print?', 'const a = [1, 2];\nconst b = a;\nb.push(3);\nconsole.log(a.length);', ['3', '2', '1', 'undefined'], 0, 'a and b are the same array.',
          { teach: { text: 'Assigning an object or array copies the reference, not the contents.', code: 'const b = a;      // same array\nconst c = [...a]; // a copy' } }),
        quiz('Shallow', 'What does this print?', 'const t = { list: [1] };\nconst c = { ...t };\nc.list.push(2);\nconsole.log(t.list.length);', ['2', '1', '0', 'An error'], 0, 'The copy is shallow: c.list and t.list are the same array.'),
        quiz('New top level', 'What does this print?', 'const t = { score: 1 };\nconst c = { ...t };\nc.score = 9;\nconsole.log(t.score);', ['1', '9', 'undefined', 'An error'], 0, 'score is at the top level, which spread did copy.'),
        quiz('Equal?', 'What does this print?', 'console.log([1] === [1], { a: 1 } === { a: 1 });', ['false false', 'true true', 'true false', 'false true'], 0, '=== on objects asks "the same object?", and these are four different objects.'),
        quiz('Frozen', 'What does this print?', 'const o = Object.freeze({ n: 1 });\nlet msg = "changed";\ntry {\n  o.n = 2;\n} catch (e) {\n  msg = "blocked";\n}\nconsole.log(msg, o.n);', ['blocked 1', 'changed 2', 'changed 1', 'blocked 2'], 0,
          'In strict mode, changing a frozen object throws, and the value stays 1.'),
        spot('Changed the input', 'addScore should leave the player passed in alone, but changes it. Tap the line.', 'function addScore(player, n) {\n  const p = player;\n  p.score += n;\n  return p;\n}', 2,
          'p is the same object as player. Copy it: const p = { ...player };'),
        tokens('Change by copying', 'Make a new state with level one higher, leaving state untouched.', ['const next', '=', '{ ...state,', 'level: state.level + 1 }', ';'], ['state.level++', '[...state]'], 'Spread the old keys, then override level.'),
        write('Add an item safely', 'Finish withItem(cart, item): return a NEW cart whose items array has item added. cart itself must not change.', 'function withItem(cart, item) {\n  cart.items.push(item);\n  return cart;\n}\n',
          'function withItem(cart, item) {\n  return { ...cart, items: [...cart.items, item] };\n}', [out('original kept', '["pen"] ["pen","ink"]', undefined, 'const cart = { items: ["pen"] };\nconst next = withItem(cart, "ink");\nconsole.log(cart.items, next.items);')],
          ['A new object: { ...cart, items: … }.', 'A new array: [...cart.items, item].']),
        write('Snapshot', 'Finish snapshot(game): a deep copy, so changing the copy’s nested players never affects game.', 'function snapshot(game) {\n  return { ...game };\n}\n',
          'function snapshot(game) {\n  return structuredClone(game);\n}', [out('independent', '1', undefined, 'const g = { players: [{ hp: 1 }] };\nconst s = snapshot(g);\ns.players[0].hp = 99;\nconsole.log(g.players[0].hp);')], ['Spread is only shallow.', 'structuredClone(game)']),
        write('Undo history', 'Finish class History: constructor(state) keeps the state; set(changes) remembers the old state and makes a NEW state merged with changes; undo() goes back one step (if it can); the getter current returns the state.',
          'class History {\n  constructor(state) {\n    this.state = state;\n  }\n}\n',
          'class History {\n  constructor(state) {\n    this.past = [];\n    this.state = state;\n  }\n  set(changes) {\n    this.past.push(this.state);\n    this.state = { ...this.state, ...changes };\n  }\n  undo() {\n    if (this.past.length) this.state = this.past.pop();\n  }\n  get current() {\n    return this.state;\n  }\n}',
          [out('set, set, undo, undo', '{"x":1,"y":2}\n{"x":1}', undefined, 'const h = new History({ x: 1 });\nh.set({ y: 2 });\nh.set({ y: 3 });\nh.undo();\nconsole.log(h.current);\nh.undo();\nconsole.log(h.current);')],
          ['Keep a past array.', 'set: push the old state, then state = { ...state, ...changes }.', 'undo: state = past.pop().'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Custom errors ─────────────────────────
    {
      title: 'Your own errors and validation', key: 12,
      lesson: [
        slide('Make your own error types by extending Error. They carry a clear name and can hold extra details.', undefined, VALIDATION_ERROR),
        slide('instanceof tells you which kind of error you caught. Handle the kinds you expect, and throw the rest on.', undefined,
          'try {\n  save(user);\n} catch (e) {\n  if (e instanceof ValidationError) console.log("Fix " + e.field);\n  else throw e; // not ours: let it go up\n}'),
        slide('Validate early: check the input at the start of a function and throw straight away, so bad data never gets far.', undefined,
          'function setAge(age) {\n  if (!Number.isInteger(age) || age < 0) {\n    throw new ValidationError("age", "Age must be a whole number");\n  }\n  // …\n}'),
      ],
      tasks: [
        quiz('name and message', 'What does this print?', 'class OopsError extends Error {\n  constructor(m) {\n    super(m);\n    this.name = "OopsError";\n  }\n}\ntry {\n  throw new OopsError("bad");\n} catch (e) {\n  console.log(e.name + ": " + e.message);\n}',
          ['OopsError: bad', 'Error: bad', 'bad', 'OopsError'], 0, 'super(m) sets the message; the class sets its own name.', { teach: { text: 'class MyError extends Error makes a new kind of error.', code: 'class MyError extends Error {}' } }),
        quiz('Both kinds', 'What does this print?', 'class OopsError extends Error {}\nconst e = new OopsError("x");\nconsole.log(e instanceof OopsError, e instanceof Error);', ['true true', 'true false', 'false true', 'false false'], 0, 'An OopsError is also an Error.'),
        quiz('Whole numbers', 'What does this print?', 'console.log(Number.isInteger(5), Number.isInteger(5.5), Number.isInteger("5"));', ['true false false', 'true false true', 'true true false', 'false false false'], 0, 'Only real whole numbers count; the text "5" doesn’t.'),
        quiz('Rethrow', 'What does this print?', 'let s = "";\ntry {\n  try {\n    throw new TypeError("t");\n  } catch (e) {\n    if (e instanceof RangeError) s += "inner";\n    else throw e;\n  }\n} catch (e) {\n  s += "outer";\n}\nconsole.log(s);',
          ['outer', 'inner', 'innerouter', 'Nothing'], 0, 'The inner catch only handles RangeError, so it throws the TypeError on to the outer catch.'),
        spot('Forgot super', 'Creating this error crashes. Tap the line to fix.', 'class AppError extends Error {\n  constructor(message) {\n    this.name = "AppError";\n  }\n}\nnew AppError("x");', 3, 'A child class must call super(message) before it uses this.'),
        tokens('Throw it', 'Throw a ValidationError for the field "email".', ['throw', 'new ValidationError(', '"email",', '"Not an email"', ')'], ['return', 'ValidationError('], 'throw new …: make the error object, then throw it.'),
        write('ValidationError', 'Finish class ValidationError: it extends Error, takes (field, message), sets its name to "ValidationError" and keeps field.', 'class ValidationError extends Error {\n}\n', VALIDATION_ERROR,
          [out('details', 'ValidationError age Too young', undefined, 'const e = new ValidationError("age", "Too young");\nconsole.log(e.name, e.field, e.message);')], ['constructor(field, message) { super(message); … }', 'this.name = "ValidationError"; this.field = field;']),
        write('Check a user', 'Finish checkUser(u): throw a ValidationError for "name" if the name is empty, or for "age" if age isn’t a whole number from 0 to 130. Otherwise return true.',
          VALIDATION_ERROR + '\nfunction checkUser(u) {\n  return true;\n}\n', VALIDATION_ERROR + '\n' + CHECK_USER,
          [call('good', 'checkUser({ name: "Ada", age: 11 })', 'true'), out('no name', 'name', undefined, 'try {\n  checkUser({ name: "", age: 5 });\n} catch (e) {\n  console.log(e.field);\n}'),
            out('bad age', 'age', undefined, 'try {\n  checkUser({ name: "Bo", age: 2.5 });\n} catch (e) {\n  console.log(e.field);\n}')],
          ['if (!u.name) throw new ValidationError("name", …);', 'Number.isInteger(u.age) and the range 0 to 130.']),
        write('Safe save', 'Finish trySave(u): call checkUser(u). Return "saved" if it passes, "fix FIELD" for a ValidationError, and throw any other error on.',
          VALIDATION_ERROR + CHECK_USER + '\nfunction trySave(u) {\n  return "saved";\n}\n',
          VALIDATION_ERROR + CHECK_USER + '\nfunction trySave(u) {\n  try {\n    checkUser(u);\n    return "saved";\n  } catch (e) {\n    if (e instanceof ValidationError) return "fix " + e.field;\n    throw e;\n  }\n}',
          [call('good', 'trySave({ name: "Ada", age: 11 })', 'saved'), call('bad age', 'trySave({ name: "Ada", age: -1 })', 'fix age'), out('other errors go up', 'TypeError', undefined, 'try {\n  trySave(null);\n} catch (e) {\n  console.log(e.name);\n}')],
          ['try { checkUser(u); return "saved"; }', 'In catch: instanceof ValidationError, else throw e;']),
        write('Every problem', 'Finish problems(u): instead of stopping at the first problem, return an array of every wrong field, in this order: name (empty), age (not a whole number 0–130), email (no @).', 'function problems(u) {\n  return [];\n}\n',
          'function problems(u) {\n  const found = [];\n  if (!u.name) found.push("name");\n  if (!Number.isInteger(u.age) || u.age < 0 || u.age > 130) found.push("age");\n  if (!String(u.email).includes("@")) found.push("email");\n  return found;\n}',
          [json('all wrong', 'problems({ name: "", age: 200, email: "x" })', '["name","age","email"]'), json('all fine', 'problems({ name: "Ada", age: 11, email: "a@b.c" })', '[]'), json('just age', 'problems({ name: "Bo", age: 1.5, email: "b@c.d" })', '["age"]')],
          ['Three separate ifs, each pushing a field name.', 'Return the array at the end.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Events ─────────────────────────
    {
      title: 'Events: build an emitter', key: 10,
      lesson: [
        slide('Much of JavaScript is event-driven: "when this happens, run that". A click, a message arriving, a level finishing.', undefined, 'button.addEventListener("click", () => console.log("clicked!"));'),
        slide('You can build the same idea yourself: keep a list of listener functions for each event name, and call them all when it fires.', { kind: 'boxes', boxes: [['on(name, fn)', 'remember fn'], ['emit(name, data)', 'call every fn'], ['off(name, fn)', 'forget fn']] }),
        slide('Listeners run in the order they were added, and each one gets the event’s data.', {
          kind: 'trace', code: 'const listeners = { win: [] };\nlisteners.win.push(p => console.log("Well done " + p));\nlisteners.win.push(() => console.log("+10 coins"));\nlisteners.win.forEach(fn => fn("Ada"));',
          steps: [{ line: 4, out: 'Well done Ada' }, { line: 4, out: '+10 coins' }],
        }),
      ],
      tasks: [
        quiz('Order', 'What does this print?', 'const fns = [];\nfns.push(() => "a");\nfns.push(() => "b");\nconsole.log(fns.map(f => f()).join(""));', ['ab', 'ba', 'a', 'b'], 0, 'They run in the order they were added.',
          { teach: { text: 'An event emitter keeps a list of functions per event and calls them all when the event fires.', code: 'emitter.on("win", fn);\nemitter.emit("win", data);' } }),
        quiz('Passing data', 'What does this print?', 'const on = [];\non.push(n => console.log(n * 2));\non.forEach(fn => fn(21));', ['42', '21', '2', 'undefined'], 0, 'The listener receives 21 and prints double.'),
        quiz('No listeners', 'What does this print?', 'const events = {};\n(events.save || []).forEach(fn => fn());\nconsole.log("ok");', ['ok', 'An error', 'undefined', 'save'], 0, '|| [] gives an empty list when nobody listens, so nothing crashes.'),
        quiz('Removing', 'What does this print?', 'const f = () => console.log("x");\nlet list = [f, f];\nlist = list.filter(g => g !== f);\nconsole.log(list.length);', ['0', '1', '2', 'undefined'], 0, 'Both entries are the same function f, so both are removed.'),
        spot('A different function', 'off never removes the listener. Tap the line that causes it.', 'emitter.on("tick", () => console.log("tick"));\nemitter.off("tick", () => console.log("tick"));', 2,
          'Two arrow functions that look the same are still two different functions. Keep it in a variable and pass that same one to on and off.'),
        lines('emit', 'Call every listener for name with data, if there are any.', ['emit(name, data) {', '  const list = this.listeners[name] || [];', '  for (const fn of list) fn(data);', '}'], ['  this.listeners[name](data);'],
          'listeners[name] is a list of functions, so loop over it.'),
        write('on and emit', 'Finish class Emitter with on(name, fn) and emit(name, data).', emitter(), emitter(ON, EMIT),
          [out('two listeners', 'hi Ada\nbye Ada', undefined, 'const e = new Emitter();\ne.on("greet", n => console.log("hi " + n));\ne.on("greet", n => console.log("bye " + n));\ne.emit("greet", "Ada");\ne.emit("other", 1);')],
          ['on: create the list the first time, then push.', 'emit: loop over this.listeners[name] || [].']),
        write('off', 'Add off(name, fn) to Emitter, so a removed listener no longer runs.', emitter(ON, EMIT), emitter(ON, EMIT, OFF),
          [out('removed', 'B', undefined, 'const e = new Emitter();\nconst a = () => console.log("A");\nconst b = () => console.log("B");\ne.on("x", a);\ne.on("x", b);\ne.off("x", a);\ne.emit("x");')], ['Keep every listener that !== fn, using filter.']),
        write('once', 'Add once(name, fn): the listener runs only the first time the event fires.', emitter(ON, EMIT, OFF), emitter(ON, EMIT, OFF, ONCE),
          [out('only once', '1', undefined, 'const e = new Emitter();\ne.once("x", v => console.log(v));\ne.emit("x", 1);\ne.emit("x", 2);')],
          ['Register a wrapper function instead of fn.', 'The wrapper removes itself with off, then calls fn.']),
        write('Scoreboard', 'Using Emitter, finish makeGame(): emitting "point" with a name adds 1 to that player’s score; emitting "report" prints each player as NAME: SCORE in the order they first scored.',
          emitter(ON, EMIT, OFF) + '\nfunction makeGame() {\n  return new Emitter();\n}\n',
          emitter(ON, EMIT, OFF) + '\nfunction makeGame() {\n  const game = new Emitter();\n  const scores = {};\n  game.on("point", name => {\n    scores[name] = (scores[name] || 0) + 1;\n  });\n  game.on("report", () => {\n    for (const [name, s] of Object.entries(scores)) console.log(name + ": " + s);\n  });\n  return game;\n}',
          [out('three points', 'Ada: 2\nMax: 1', undefined, 'const g = makeGame();\ng.emit("point", "Ada");\ng.emit("point", "Max");\ng.emit("point", "Ada");\ng.emit("report");')],
          ['Keep the scores in an object inside makeGame.', 'One listener for "point", one for "report".'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Trees ─────────────────────────
    {
      title: 'Recursion on trees', key: 11,
      lesson: [
        slide('A tree is data where each item can hold more items of the same kind: folders in folders, comments with replies, a family tree.', undefined, FOLDER),
        slide('Recursion fits trees perfectly: handle this node, then call the same function on each child.', {
          kind: 'trace', code: 'function count(f) {\n  let total = f.files;\n  for (const c of f.children) total += count(c);\n  return total;\n}',
          steps: [{ line: 2, note: 'root has 2 files.' }, { line: 3, note: 'pics adds 5; docs adds 1 + old’s 3.' }, { line: 4, note: '2 + 5 + 4 = 11' }],
        }),
        slide('Depth means "how many levels". A folder with no children has depth 1; any other folder is 1 + its deepest child.', undefined,
          'function depth(f) {\n  let deepest = 0;\n  for (const c of f.children) deepest = Math.max(deepest, depth(c));\n  return 1 + deepest;\n}'),
      ],
      tasks: [
        quiz('Total files', 'For the folder tree in the lesson, what does count(folder) return?', undefined, ['11', '8', '3', '2'], 0, 'root 2 + pics 5 + docs 1 + old 3.',
          { teach: { text: 'Recursive functions on trees: do this node, then call yourself on each child and combine the answers.', code: 'for (const c of node.children) total += count(c);' } }),
        quiz('Depth', 'What is depth(folder) for the lesson’s tree?', undefined, ['3', '2', '4', '1'], 0, 'root → docs → old is three levels.'),
        quiz('What stops it?', 'In count(f), what stops the recursion?', undefined, ['A folder with no children: the loop has nothing to call', 'The return keyword', 'Math.max', 'Nothing; it runs forever'], 0, 'Leaves have an empty children array, so they don’t call count again.'),
        quiz('Nested arrays', 'What does this print?', 'function sum(a) {\n  let t = 0;\n  for (const x of a) t += Array.isArray(x) ? sum(x) : x;\n  return t;\n}\nconsole.log(sum([1, [2, [3, 4]], 5]));', ['15', '6', '[1,2,3,4,5]', 'An error'], 0, 'Inner arrays are summed by calling sum again: 1 + 2 + 3 + 4 + 5.'),
        spot('Thrown away', 'count should include every sub-folder, but only counts the top one. Tap the line.', 'function count(f) {\n  let total = f.files;\n  for (const c of f.children) count(c);\n  return total;\n}', 3,
          'count(c) is worked out and then thrown away. Add it: total += count(c);'),
        lines('Every name', 'Return every folder’s name: this folder first, then its children’s names.', ['function names(f) {', '  const all = [f.name];', '  for (const c of f.children) all.push(...names(c));', '  return all;', '}'], ['  for (const c of f.children) all.push(names(c));'],
          'Spreading each child’s list keeps the result flat.'),
        write('Count files', 'Finish count(f): the files in this folder and every folder inside it.', FOLDER + '\nfunction count(f) {\n  return f.files;\n}\n',
          FOLDER + '\nfunction count(f) {\n  let total = f.files;\n  for (const c of f.children) total += count(c);\n  return total;\n}', [call('the tree', 'count(folder)', '11'), call('a leaf', 'count({ files: 4, children: [] })', '4')],
          ['Start from f.files.', 'Add count(c) for every child.']),
        write('Depth', 'Finish depth(f): 1 for a folder with no children, otherwise 1 + the depth of its deepest child.', FOLDER + '\nfunction depth(f) {\n  return 1;\n}\n',
          FOLDER + '\nfunction depth(f) {\n  let deepest = 0;\n  for (const c of f.children) deepest = Math.max(deepest, depth(c));\n  return 1 + deepest;\n}', [call('the tree', 'depth(folder)', '3'), call('a leaf', 'depth({ children: [] })', '1')],
          ['Find the deepest child with Math.max.', 'Add 1 for this level.']),
        write('Find a path', 'Finish pathTo(f, name): the names from the top down to the folder called name, joined with "/", or null if there isn’t one.', FOLDER + '\nfunction pathTo(f, name) {\n  return null;\n}\n',
          FOLDER + '\nfunction pathTo(f, name) {\n  if (f.name === name) return f.name;\n  for (const c of f.children) {\n    const p = pathTo(c, name);\n    if (p) return f.name + "/" + p;\n  }\n  return null;\n}',
          [call('old', 'pathTo(folder, "old")', 'root/docs/old'), call('pics', 'pathTo(folder, "pics")', 'root/pics'), call('missing', 'pathTo(folder, "nope")', 'null')],
          ['If this is the folder, return its name.', 'Otherwise ask each child; if one finds it, put this name in front.']),
        write('Draw the tree', 'Finish show(f, depth = 0): print each folder’s name with one "-" in front for every level down.', FOLDER + '\nfunction show(f, depth = 0) {\n  console.log(f.name);\n}\n',
          FOLDER + '\nfunction show(f, depth = 0) {\n  console.log("-".repeat(depth) + f.name);\n  for (const c of f.children) show(c, depth + 1);\n}',
          [out('the tree', 'root\n-pics\n-docs\n--old', undefined, 'show(folder);')], ['"-".repeat(depth) makes the dashes.', 'Call show(c, depth + 1) for each child.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Async patterns ─────────────────────────
    {
      title: 'Async patterns', key: 13,
      lesson: [
        slide('JavaScript does one thing at a time. Slow jobs (downloads, timers) finish later, and promises say what happens then.', undefined, 'fetch(url)\n  .then(r => r.json())\n  .then(data => show(data))\n  .catch(e => showError(e));'),
        slide('Promise.all waits for every promise and gives the results in order, but fails if any one fails. allSettled always waits for all and reports each one. race gives the first to finish.', {
          kind: 'boxes', boxes: [['Promise.all', 'all or nothing'], ['Promise.allSettled', 'every result, ok or not'], ['Promise.race', 'the first to finish']],
        }),
        slide('With async/await, put try/catch around the await to handle failures, just like normal code.', undefined,
          'async function load() {\n  try {\n    const data = await getData();\n    return data.items;\n  } catch (e) {\n    return [];\n  }\n}'),
        slide('Awaiting one thing after another makes them run one after another. To run them at the same time, start them all, then await Promise.all.', undefined,
          '// one, then the other\nconst a = await getA();\nconst b = await getB();\n// both at once\nconst [a2, b2] = await Promise.all([getA(), getB()]);'),
      ],
      tasks: [
        quiz('Order of events', 'In what order are the numbers logged?', 'console.log(1);\nsetTimeout(() => console.log(2), 0);\nPromise.resolve().then(() => console.log(3));\nconsole.log(4);', ['1 4 3 2', '1 2 3 4', '1 4 2 3', '4 3 2 1'], 0,
          'Normal code runs first (1, 4). Promise callbacks run before timers, so 3 comes before 2.', { teach: { text: 'First all the normal code runs, then promise callbacks, then timers.', code: 'setTimeout(f, 0); // still waits its turn' } }),
        quiz('all fails', 'What happens?', 'const results = await Promise.all([\n  Promise.resolve(1),\n  Promise.reject(new Error("no")),\n]);', ['It throws the "no" error', 'results is [1, undefined]', 'results is [1]', 'It waits forever'], 0, 'One failure makes Promise.all fail.'),
        quiz('allSettled', 'What is results[1].status?', 'const results = await Promise.allSettled([\n  Promise.resolve(1),\n  Promise.reject(new Error("no")),\n]);', ['"rejected"', '"fulfilled"', '"no"', 'undefined'], 0, 'allSettled reports each result as fulfilled or rejected.'),
        quiz('race', 'Which value does v get?', 'const slow = new Promise(r => setTimeout(() => r("slow"), 100));\nconst fast = new Promise(r => setTimeout(() => r("fast"), 10));\nconst v = await Promise.race([slow, fast]);', ['"fast"', '"slow"', '["fast","slow"]', 'undefined'], 0, 'race settles with whichever finishes first.'),
        quiz('async gives a promise', 'What does f() give back?', 'async function f() {\n  return 5;\n}', ['A promise that resolves to 5', 'The number 5', 'undefined', 'An error'], 0, 'An async function always returns a promise.'),
        quiz('How long?', 'getA and getB each take 1 second. About how long does this take?', 'const [a, b] = await Promise.all([getA(), getB()]);', ['1 second', '2 seconds', '0 seconds', 'It depends on the order'], 0, 'Both start straight away and run at the same time.'),
        spot('Waiting in line', 'These two downloads don’t depend on each other, but the second can’t start until the first is done. Tap the line that makes it wait.', 'async function loadBoth() {\n  const users = await getUsers();\n  const posts = await getPosts();\n  return { users, posts };\n}', 2,
          'await getUsers() pauses before getPosts even starts. Start both: const [users, posts] = await Promise.all([getUsers(), getPosts()]);'),
        spot('Unhandled', 'If getData fails, nothing handles it. Tap the line that should be inside a try.', 'async function show() {\n  console.log("loading");\n  const data = await getData();\n  console.log(data);\n}', 3, 'The failure arrives at the await. Wrap it in try { … } catch (e) { … }.'),
        lines('Load safely', 'Write an async function that returns the items, or an empty array if loading fails.', ['async function load() {', '  try {', '    const data = await getData();', '    return data.items;', '  } catch (e) {', '    return [];', '  }', '}'], ['    const data = getData();'],
          'Without await, data would be a promise, not the data.'),
        lines('Both at once', 'Load the user and their settings at the same time.', ['const [user, settings] = await Promise.all([', '  getUser(id),', '  getSettings(id),', ']);'], ['const user = await getUser(id);'], 'Start both, then wait for them together.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a to-do manager', key: 14,
      lesson: [
        slide('Project: a to-do manager built like the ones in real apps. It uses this whole track: classes, private fields, errors, events and copies.'),
        slide('You’ll build it one feature at a time, testing each before the next.', { kind: 'list', name: 'the plan', items: ['add(title) and list()', 'reject empty titles', 'done(id) and remaining', 'tell listeners about changes', 'undo the last change'] }),
        slide('Each task is a plain object. The manager only ever hands out copies, so nobody outside can change its list by accident.', undefined, '{ id: 1, title: "Feed the cat", done: false }'),
      ],
      tasks: [
        quiz('Why copies?', 'Why does list() return copies of the tasks instead of the real objects?', undefined, ['So code outside can’t change the list by accident', 'Copies are faster', 'JavaScript needs it', 'To save memory'], 0,
          'If outside code got the real objects, it could mark tasks done without the manager knowing.', { teach: 'A class that guards its own data is much easier to trust and to debug.' }),
        write('Step 1: add and list', 'Finish class Todo: a private #tasks array and a private #next id starting at 1. add(title) adds { id, title, done: false } and returns the id. list() returns copies of the tasks.', 'class Todo {\n}\n', todo(1),
          [out('two tasks', '1 2\n[{"id":1,"title":"Feed cat","done":false},{"id":2,"title":"Read","done":false}]', undefined, 'const t = new Todo();\nconsole.log(t.add("Feed cat"), t.add("Read"));\nconsole.log(t.list());'),
            out('copies only', 'false', undefined, 'const t = new Todo();\nt.add("A");\nt.list()[0].done = true;\nconsole.log(t.list()[0].done);')],
          ['#tasks = []; and #next = 1; as fields.', 'const id = this.#next++;', 'list(): this.#tasks.map(t => ({ ...t }))']),
        write('Step 2: no empty titles', 'Make add(title) throw an Error with the message "Title needed" when the title is empty or only spaces.', todo(1), todo(2),
          [out('empty', 'Title needed', undefined, 'try {\n  new Todo().add("  ");\n} catch (e) {\n  console.log(e.message);\n}'), out('fine', '1', undefined, 'console.log(new Todo().add("Go"));')], ['title.trim() is "" for spaces only.', 'Throw before adding anything.']),
        quiz('Private', 'Why make #tasks private?', undefined, ['Only the class’s own methods can change it, so rules like the title check can’t be skipped', 'It runs faster', 'It hides the code from other programmers', 'Private fields can hold more items'], 0,
          'Every change has to go through add or done, where the rules live.'),
        write('Step 3: done and remaining', 'Add done(id), which marks that task done, and a getter remaining: how many tasks are not done.', todo(2), todo(3),
          [out('one done', '1', undefined, 'const t = new Todo();\nconst a = t.add("A");\nt.add("B");\nt.done(a);\nconsole.log(t.remaining);')], ['find the task by id and set done = true.', 'remaining: filter the not-done tasks and count them.']),
        spot('Leaky list', 'Code outside can change the tasks through list(). Tap the line.', 'list() {\n  return this.#tasks;\n}', 2, 'This hands out the real array. Return copies: this.#tasks.map(t => ({ ...t })).'),
        write('Step 4: listeners', 'Add on(fn): after every add and done, fn is called with the remaining count.', todo(3), todo(4),
          [out('three changes', '1\n2\n1', undefined, 'const t = new Todo();\nt.on(n => console.log(n));\nconst a = t.add("A");\nt.add("B");\nt.done(a);')],
          ['Keep a private #listeners array.', 'A private method #changed() calls each one with this.remaining.', 'Call this.#changed() at the end of add and done.']),
        write('Step 5: undo', 'Add undo(): put the tasks back to how they were before the last add or done. Save a deep copy of the tasks before each change.', todo(4), todo(5),
          [out('undo a done', '0\n1', undefined, 'const t = new Todo();\nt.add("A");\nt.done(1);\nconsole.log(t.remaining);\nt.undo();\nconsole.log(t.remaining);')],
          ['A private #past array.', 'Before each change: this.#past.push(structuredClone(this.#tasks));', 'undo: this.#tasks = this.#past.pop();']),
        lines('Summary', 'Print a summary like "3 tasks, 1 left".', ['const all = todo.list();', 'console.log(`${all.length} tasks, ${todo.remaining} left`);'], ['console.log(`${all.length} tasks, ${all.remaining} left`);'],
          'remaining belongs to the manager, not to the array.'),
        write('Use the manager', 'With your finished Todo: add "Feed cat", "Homework" and "Tidy room"; mark Homework done; try to add an empty title and print the error message; undo the last change; then print the summary "N tasks, M left".',
          todo(5) + '\n// use it here\n',
          todo(5) + '\nconst todo = new Todo();\ntodo.add("Feed cat");\nconst hw = todo.add("Homework");\ntodo.add("Tidy room");\ntodo.done(hw);\ntry {\n  todo.add("");\n} catch (e) {\n  console.log(e.message);\n}\ntodo.undo();\nconsole.log(`${todo.list().length} tasks, ${todo.remaining} left`);',
          [out('the story', 'Title needed\n3 tasks, 3 left')], ['The failed add throws before it saves anything, so undo goes back past "done".', 'Catch the error and print e.message.'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 9, 3, 12, 4, 10, 11, 5, 13, 6, 14, 7],
};
