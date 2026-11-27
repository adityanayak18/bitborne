import type { Growth } from '../kit.ts';
import { lines, out, quiz, slide, spot, write } from '../kit.ts';

const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `console.log(${expr});`);
const run = (label: string, code: string, expect: string) => out(label, expect, undefined, code);

export const jsAdvancedGrowth: Growth = {
  days: [
    // Closures
    {
      lesson: [
        slide('A closure is a function that remembers the variables around it, even after the outer function has finished.', {
          kind: 'trace', code: 'function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}\nconst c = makeCounter();\nc();\nconsole.log(c());',
          steps: [{ line: 5, note: 'makeCounter runs and returns the arrow.' }, { line: 6, vars: [['n', '1']], note: 'The arrow still sees n.' }, { line: 7, vars: [['n', '2']], out: '2' }],
        }),
        slide('Each call to the outer function makes a fresh set of remembered variables, so two counters do not share.', { kind: 'boxes', boxes: [['counter a', 'n = 2'], ['counter b', 'n = 0']] }),
        slide('let in a for loop makes a new variable each round; var shares one, which surprises closures.'),
      ],
      more: [
        quiz('Separate counters', 'What does this print?', 'function mk() { let n = 0; return () => ++n; }\nconst a = mk(), b = mk();\na(); a();\nconsole.log(b());', ['1', '2', '3', '0'], 0, 'b has its own n.'),
        quiz('Private', 'Can code outside read n here?', 'function mk() {\n  let n = 5;\n  return () => n;\n}', ['Yes, as mk.n', 'Only through the returned function', 'Yes, n is global', 'No, never'], 1, 'The closure is the only way in: n is private.'),
        quiz('Adder', 'What does this print?', 'const add = a => b => a + b;\nconsole.log(add(2)(5));', ['25', '7', '2', 'a + b'], 1, 'add(2) remembers a = 2.'),
        spot('Shared var', 'All timers print 3. Tap the line to change.', 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}', 1, 'var shares one i. let i gives each round its own.'),
        lines('Bank', 'Keep balance private.', ['function account() {', '  let balance = 0;', '  return {', '    deposit: n => (balance += n),', '  };', '}'], ['  this.balance = 0;'], 'balance lives in the closure.'),
        write('Counter with step', 'Finish counter(step): each call returns the next multiple of step, starting at step.', 'function counter(step) {\n  return () => step;\n}\n',
          'function counter(step) {\n  let n = 0;\n  return () => (n += step);\n}', [run('steps of 5', 'const c = counter(5);\nc();\nconsole.log(c(), c());', '10 15')], ['Keep a running n in the closure.']),
        write('Memo', 'Finish memo(fn): return a function that remembers results for each argument and only calls fn once per argument.', 'function memo(fn) {\n  return fn;\n}\n',
          'function memo(fn) {\n  const cache = new Map();\n  return x => {\n    if (!cache.has(x)) cache.set(x, fn(x));\n    return cache.get(x);\n  };\n}',
          [run('calls once', 'let calls = 0;\nconst sq = memo(n => { calls++; return n * n; });\nsq(4); sq(4);\nconsole.log(sq(4), calls);', '16 1')], ['Keep a Map in the closure.']),
      ],
    },
    // Classes
    {
      lesson: [
        slide('A class is a blueprint for objects. constructor runs when you write new, and this is the object being built.', undefined, 'class Hero {\n  constructor(name) {\n    this.name = name;\n  }\n  greet() {\n    return `I am ${this.name}`;\n  }\n}'),
        slide('extends makes a child class. super(...) calls the parent’s constructor, and the child can override methods.', { kind: 'branch', test: 'Dog has speak()?', yes: 'Dog.speak', no: 'Animal.speak', result: true }),
        slide('Getters look like properties but run code. Fields starting with # are private to the class.', undefined, 'class Box {\n  #size = 1;\n  get area() { return this.#size ** 2; }\n}'),
      ],
      more: [
        quiz('new', 'What does this print?', 'class P { constructor(x) { this.x = x; } }\nconsole.log(new P(4).x);', ['P', '4', 'undefined', 'x'], 1, 'The constructor stored 4.'),
        quiz('Getter', 'What does this print?', 'class Sq {\n  constructor(s) { this.s = s; }\n  get area() { return this.s * this.s; }\n}\nconsole.log(new Sq(3).area);', ['9', '6', 'undefined', 'area'], 0, 'A getter is read without ().'),
        quiz('static', 'How do you call a static method make on class Hero?', undefined, ['new Hero().make()', 'Hero.make()', 'make(Hero)', 'this.make()'], 1, 'Static methods belong to the class itself.'),
        spot('Forgot super', 'This throws before setting level. Tap the line that needs super first.', 'class Hero extends Person {\n  constructor(name) {\n    this.level = 1;\n  }\n}', 3, 'A child constructor must call super(name) before using this.'),
        lines('Child class', 'Make Mage extend Hero and add mana.', ['class Mage extends Hero {', '  constructor(name) {', '    super(name);', '    this.mana = 10;', '  }', '}'], ['    this = new Hero(name);'], 'super first, then add fields.'),
        write('Temperature', 'Finish class Temp with a constructor(c) and a getter f returning Fahrenheit (c * 9 / 5 + 32).', 'class Temp {\n  constructor(c) {\n    this.c = c;\n  }\n}\n',
          'class Temp {\n  constructor(c) {\n    this.c = c;\n  }\n  get f() {\n    return this.c * 9 / 5 + 32;\n  }\n}', [run('100C', 'console.log(new Temp(100).f);', '212'), run('0C', 'console.log(new Temp(0).f);', '32')], ['get f() { return ... }']),
        write('Stack', 'Finish class Stack with push(x), pop() and a size getter.', 'class Stack {\n  constructor() {\n    this.items = [];\n  }\n}\n',
          'class Stack {\n  constructor() {\n    this.items = [];\n  }\n  push(x) {\n    this.items.push(x);\n  }\n  pop() {\n    return this.items.pop();\n  }\n  get size() {\n    return this.items.length;\n  }\n}',
          [run('push and pop', 'const s = new Stack();\ns.push(1); s.push(2);\nconsole.log(s.pop(), s.size);', '2 1')], ['Wrap an array.']),
      ],
    },
    // Errors and JSON
    {
      lesson: [
        slide('When something goes wrong, JavaScript throws an error. try/catch lets you handle it instead of crashing.', {
          kind: 'trace', code: 'try {\n  JSON.parse("{bad}");\n  console.log("ok");\n} catch (e) {\n  console.log("caught");\n}',
          steps: [{ line: 2, note: 'JSON.parse throws.' }, { line: 5, out: 'caught', note: 'Line 3 never runs.' }],
        }),
        slide('throw new Error("message") makes your own error. e.message is the text.', undefined, 'if (age < 0) throw new Error("bad age");'),
        slide('JSON is text that looks like objects. JSON.stringify turns an object into text; JSON.parse turns it back.', { kind: 'boxes', boxes: [['JSON.stringify({a:1})', '\'{"a":1}\''], ['JSON.parse(\'[1,2]\')', '[1, 2]']] }),
      ],
      more: [
        quiz('message', 'What does this print?', 'try {\n  throw new Error("oops");\n} catch (e) {\n  console.log(e.message);\n}', ['Error', 'oops', 'e', 'undefined'], 1, 'The text given to new Error.'),
        quiz('stringify', 'What does this print?', 'console.log(JSON.stringify({ x: 1, y: [2] }));', ['{"x":1,"y":[2]}', '{x:1,y:[2]}', '[object Object]', 'x,y'], 0, 'Keys get double quotes.'),
        quiz('finally', 'What does this print?', 'try {\n  console.log("a");\n} finally {\n  console.log("b");\n}', ['a', 'b', 'a then b', 'nothing'], 2, 'finally always runs.'),
        spot('Throwing text', 'Tap the line that makes e.message undefined.', 'function check(n) {\n  if (n < 0) throw "negative";\n  return n;\n}', 2, 'Throw an Error object: throw new Error("negative").'),
        lines('Safe parse', 'Return null if the JSON is broken.', ['try {', '  return JSON.parse(text);', '} catch {', '  return null;', '}'], ['} except {'], 'JavaScript uses catch.'),
        write('Safe parse', 'Finish safeParse(text): the parsed value, or null if the text is not valid JSON.', 'function safeParse(text) {\n  return JSON.parse(text);\n}\n',
          'function safeParse(text) {\n  try {\n    return JSON.parse(text);\n  } catch {\n    return null;\n  }\n}', [call('good', 'safeParse("[1,2]")', '[1,2]'), call('bad', 'safeParse("{nope")', 'null')], ['Wrap it in try/catch.']),
        write('Validate', 'Finish setAge(n): return n, but throw an Error with message "bad age" when n is below 0.', 'function setAge(n) {\n  return n;\n}\n',
          'function setAge(n) {\n  if (n < 0) throw new Error("bad age");\n  return n;\n}', [call('fine', 'setAge(9)', '9'), run('throws', 'try { setAge(-1); console.log("no"); } catch (e) { console.log(e.message); }', 'bad age')], ['throw new Error("bad age")']),
      ],
    },
  ],
  added: [
    {
      title: 'Higher-order functions',
      lesson: [
        slide('A higher-order function takes a function or returns one. map, filter and reduce are all higher-order.', { kind: 'boxes', boxes: [['takes a function', 'map(fn)'], ['returns a function', 'makeAdder(n)']] }),
        slide('compose glues functions together: the output of one becomes the input of the next.', {
          kind: 'trace', code: 'const inc = n => n + 1;\nconst dbl = n => n * 2;\nconst both = n => dbl(inc(n));\nconsole.log(both(3));',
          steps: [{ line: 4, note: 'inc(3) is 4.' }, { line: 4, note: 'dbl(4) is 8.' }, { line: 4, out: '8' }],
        }),
        slide('Debounce, once and memo are all functions that wrap another function and change how it is called.'),
      ],
      tasks: [
        quiz('Compose', 'What does this print?', 'const f = n => n + 2;\nconst g = n => n * 3;\nconsole.log(g(f(1)));', ['5', '9', '3', '7'], 1, 'f(1) = 3, g(3) = 9.'),
        quiz('Returns a function', 'What is typeof makeAdder(1)?', 'const makeAdder = n => x => x + n;', ['"number"', '"function"', '"object"', '"undefined"'], 1, 'It returns an arrow function.'),
        quiz('Callback count', 'How many times is fn called?', '[1, 2, 3].forEach(fn);', ['1', '3', '0', '6'], 1, 'Once per item.'),
        quiz('Partial', 'What does this print?', 'const mul = a => b => a * b;\nconst triple = mul(3);\nconsole.log(triple(4));', ['7', '12', '34', '3'], 1, 'triple remembers a = 3.'),
        spot('Called too early', 'Tap the line that passes the RESULT instead of the function.', 'function shout(s) { return s.toUpperCase(); }\nconst out = ["a", "b"].map(shout());', 2, 'Pass shout, not shout(): map(shout).'),
        lines('pipe', 'Write pipe(...fns): run fns left to right.', ['const pipe = (...fns) =>', '  x => fns.reduce((acc, fn) => fn(acc), x);'], ['  x => fns.map(fn => fn(x));'], 'reduce threads the value through each function.'),
        write('Compose two', 'Finish compose(f, g): return x => f(g(x)).', 'function compose(f, g) {\n  return x => x;\n}\n', 'function compose(f, g) {\n  return x => f(g(x));\n}',
          [call('double then +1', 'compose(n => n + 1, n => n * 2)(5)', '11')], ['g first, then f.']),
        write('Times', 'Finish times(n, fn): call fn n times with 0, 1, …, n-1 and return the array of results.', 'function times(n, fn) {\n  return [];\n}\n',
          'function times(n, fn) {\n  const out = [];\n  for (let i = 0; i < n; i++) out.push(fn(i));\n  return out;\n}', [call('squares', 'times(4, i => i * i)', '[0,1,4,9]')], ['Loop i from 0 to n - 1.']),
        write('Once', 'Finish once(fn): only the first call runs fn; later calls return the first result.', 'function once(fn) {\n  return fn;\n}\n',
          'function once(fn) {\n  let done = false, result;\n  return (...args) => {\n    if (!done) {\n      done = true;\n      result = fn(...args);\n    }\n    return result;\n  };\n}',
          [run('only once', 'let n = 0;\nconst go = once(() => ++n);\ngo(); go();\nconsole.log(go(), n);', '1 1')], ['Remember done and result in the closure.']),
        write('Pluck', 'Finish pluck(key): return a function that reads that key from an object.', 'function pluck(key) {\n  return o => o;\n}\n', 'function pluck(key) {\n  return o => o[key];\n}',
          [call('names', '[{ n: "a" }, { n: "b" }].map(pluck("n"))', '["a","b"]')], ['Return o => o[key].']),
      ],
    },
    {
      title: 'Promises and async',
      lesson: [
        slide('Some work takes time, like loading from the internet. A Promise is a box for a value that will arrive later.', { kind: 'boxes', boxes: [['pending', 'still waiting'], ['fulfilled', 'got the value'], ['rejected', 'failed with an error']] }),
        slide('await pauses an async function until the promise is ready, so the code reads top to bottom.', undefined, 'async function load() {\n  const res = await fetch(url);\n  const data = await res.json();\n  return data;\n}'),
        slide('Code after a promise is set up runs FIRST; the .then callback runs later.', {
          kind: 'trace', code: 'console.log("A");\nPromise.resolve().then(() => console.log("C"));\nconsole.log("B");',
          steps: [{ line: 1, out: 'A' }, { line: 2, note: 'The callback is queued for later.' }, { line: 3, out: 'B' }, { line: 2, out: 'C', note: 'Now the queued callback runs.' }],
        }),
      ],
      tasks: [
        quiz('Order', 'What order are the letters printed?', 'console.log("1");\nsetTimeout(() => console.log("3"), 0);\nconsole.log("2");', ['1 2 3', '1 3 2', '3 1 2', '2 1 3'], 0, 'The timeout callback waits until the current code finishes.'),
        quiz('then order', 'What is printed?', 'Promise.resolve(5).then(v => console.log(v));\nconsole.log("x");', ['5 then x', 'x then 5', 'only 5', 'only x'], 1, 'then callbacks run after the current code.'),
        quiz('await', 'Where can you use await?', undefined, ['Anywhere', 'Inside async functions (and modules)', 'Only in loops', 'Only in classes'], 1, 'await needs an async function.'),
        quiz('Rejected', 'How do you handle a rejected promise with await?', undefined, ['if/else', 'try/catch', 'switch', 'You cannot'], 1, 'A rejection throws at the await.'),
        quiz('async returns', 'What does an async function always return?', undefined, ['undefined', 'A Promise', 'A string', 'Its value directly'], 1, 'Even return 5 becomes Promise of 5.'),
        spot('Forgot await', 'data is a Promise, not the JSON. Tap the line.', 'async function load(url) {\n  const res = await fetch(url);\n  const data = res.json();\n  return data.name;\n}', 3, 'res.json() also returns a promise: await res.json().'),
        lines('Wait for both', 'Load two things at the same time.', ['const [a, b] = await Promise.all([', '  load("a"),', '  load("b"),', ']);'], ['const a = load("a"), b = load("b");'], 'Promise.all waits for every promise.'),
        quiz('all fails', 'Promise.all([p1, p2]) when p2 rejects…', undefined, ['still resolves', 'rejects', 'waits forever', 'returns p1'], 1, 'If any rejects, all rejects.'),
        lines('Async function', 'Write an async function that waits for getScore() and doubles it.', ['async function doubled() {', '  const s = await getScore();', '  return s * 2;', '}'], ['function doubled() {', '  const s = getScore();'], 'async plus await.'),
        spot('await in a normal function', 'Tap the line that is a syntax error.', 'function main() {\n  const v = await load();\n  return v;\n}', 2, 'main is not async, so await is not allowed.'),
      ],
    },
    {
      title: 'Iterators and generators',
      lesson: [
        slide('A generator function (function*) can pause with yield and continue later, producing values one at a time.', undefined, 'function* count() {\n  yield 1;\n  yield 2;\n}'),
        slide('for...of pulls values from a generator until it is done.', {
          kind: 'trace', code: 'function* upTo(n) {\n  for (let i = 1; i <= n; i++) yield i;\n}\nfor (const x of upTo(3)) console.log(x);',
          steps: [{ line: 4, out: '1' }, { line: 4, out: '2' }, { line: 4, out: '3' }],
        }),
        slide('Generators are lazy: they only make the next value when you ask. They can even go on forever.'),
      ],
      tasks: [
        quiz('yield', 'What does this print?', 'function* g() { yield "a"; yield "b"; }\nconsole.log([...g()]);', ['["a","b"]', '"ab"', '["a"]', '[]'], 0, 'Spreading collects every yielded value.'),
        quiz('next', 'What does this print?', 'function* g() { yield 7; }\nconst it = g();\nconsole.log(it.next().value);', ['7', 'undefined', 'true', '{"value":7}'], 0, '.next() returns { value, done }.'),
        quiz('done', 'After the last yield, next().done is…', undefined, ['false', 'true', 'undefined', '0'], 1, 'The generator has finished.'),
        quiz('Lazy', 'Why can a generator yield numbers forever without freezing?', undefined, ['It is very fast', 'It only makes a value when asked', 'It uses threads', 'It cannot'], 1, 'Values are produced on demand.'),
        spot('Missing star', 'yield is not allowed here. Tap the line.', 'function nums() {\n  yield 1;\n}', 1, 'Generator functions are written function*.'),
        lines('Take', 'Take the first n values of an iterable.', ['function* take(it, n) {', '  for (const x of it) {', '    if (n-- <= 0) return;', '    yield x;', '  }', '}'], ['    return x;'], 'yield each value; return ends the generator.'),
        write('Range', 'Finish range(a, b): a generator yielding a, a+1, … up to b-1.', 'function* range(a, b) {\n}\n', 'function* range(a, b) {\n  for (let i = a; i < b; i++) yield i;\n}',
          [call('2 to 5', '[...range(2, 5)]', '[2,3,4]'), call('empty', '[...range(3, 3)]', '[]')], ['A for loop that yields i.']),
        write('Evens forever', 'Finish evens(): yield 0, 2, 4, … forever. The test takes the first four.', 'function* evens() {\n}\n', 'function* evens() {\n  for (let n = 0; ; n += 2) yield n;\n}',
          [run('first four', 'const it = evens();\nconsole.log(it.next().value, it.next().value, it.next().value, it.next().value);', '0 2 4 6')], ['An endless for loop is fine inside a generator.']),
        write('Fibonacci generator', 'Finish fibs(): yield 0, 1, 1, 2, 3, 5, …', 'function* fibs() {\n}\n', 'function* fibs() {\n  let a = 0, b = 1;\n  while (true) {\n    yield a;\n    [a, b] = [b, a + b];\n  }\n}',
          [run('first seven', 'const out = [];\nfor (const f of fibs()) {\n  if (out.length === 7) break;\n  out.push(f);\n}\nconsole.log(out);', '[0,1,1,2,3,5,8]')], ['Keep two numbers a and b.']),
        write('Chunks', 'Finish chunks(arr, size): yield pieces of the array of that size.', 'function* chunks(arr, size) {\n}\n', 'function* chunks(arr, size) {\n  for (let i = 0; i < arr.length; i += size) yield arr.slice(i, i + size);\n}',
          [call('pairs', '[...chunks([1, 2, 3, 4, 5], 2)]', '[[1,2],[3,4],[5]]')], ['Step i by size, yield slices.']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Echo Wraith cursed an event emitter: code that lets many listeners react to named events.'),
      slide('Keep a list of listeners for each event name. on adds to the list, emit calls each one, off removes one.', { kind: 'boxes', boxes: [['"hit"', '[fnA, fnB]'], ['"heal"', '[fnC]']] }),
      slide('Watch for: replacing the list instead of adding, events with no listeners, and removing the wrong function.'),
    ],
    warmups: [
      quiz('Warm-up: push vs replace', 'What does this print?', 'const h = {};\nh.hit = [1];\nh.hit = [2];\nconsole.log(h.hit);', ['[1,2]', '[2]', '[1]', '[]'], 1, 'Assigning replaces the list.'),
      quiz('Warm-up: ??=', 'What does this print?', 'const h = {};\n(h.x ??= []).push(1);\nconsole.log(h.x);', ['[1]', 'undefined', '[]', 'An error'], 0, '??= makes the list if it is missing.'),
      quiz('Warm-up: rest args', 'What does this print?', 'const f = (...args) => args.length;\nconsole.log(f(1, 2, 3));', ['1', '3', '6', '[1,2,3]'], 1, '...args collects all arguments.'),
      quiz('Warm-up: filter out', 'What does this print?', 'const f = () => 1;\nconst g = () => 2;\nconsole.log([f, g].filter(x => x !== f).length);', ['0', '1', '2', 'An error'], 1, 'Only g remains.'),
      spot('Warm-up: missing list', 'This crashes when nobody listens. Tap the line.', 'emit(name) {\n  for (const fn of this.handlers[name]) fn();\n}', 2, 'handlers[name] may be undefined: use this.handlers[name] ?? [].'),
      lines('Warm-up: add a listener', 'Add fn to the list for name.', ['on(name, fn) {', '  (this.handlers[name] ??= []).push(fn);', '}'], ['  this.handlers[name] = [fn];'], 'Push, do not replace.'),
      write('Warm-up: call all', 'Finish callAll(fns, x): call every function with x and return their results.', 'function callAll(fns, x) {\n  return [];\n}\n', 'function callAll(fns, x) {\n  return fns.map(fn => fn(x));\n}',
        [call('two', 'callAll([n => n + 1, n => n * 2], 5)', '[6,10]')], ['map each fn to fn(x).']),
      write('Warm-up: remove', 'Finish without(list, item): a new list without item.', 'function without(list, item) {\n  return list;\n}\n', 'function without(list, item) {\n  return list.filter(x => x !== item);\n}',
        [call('removes 2', 'without([1, 2, 3], 2)', '[1,3]')], ['filter keeps the others.']),
      quiz('Warm-up: this', 'Inside a class method, this.handlers is…', undefined, ['a global', 'the handlers of this particular object', 'undefined always', 'the class'], 1, 'this is the object the method was called on.'),
    ],
  },
};
