import type { Example } from '../types.ts';

/** JavaScript examples for the topics in topics2.ts. Outputs are checked by `npm test`. */
export const JS2: Record<string, Example> = {
  constants: {
    code: 'const MAX_LIVES = 3;\nconst PI = 3.14159;\n\nlet lives = MAX_LIVES;\nlives -= 1;\nconsole.log("Lives:", lives, "of", MAX_LIVES);\n\ntry {\n  MAX_LIVES = 99;            // not allowed\n} catch (e) {\n  console.log("Can\'t change a const:", e.name);\n}\n\nconst bag = ["map"];\nbag.push("sword");           // the box is fixed, but the list inside can change\nconsole.log(bag.join(", "));',
    output: "Lives: 2 of 3\nCan't change a const: TypeError\nmap, sword",
  },
  random: {
    code: 'const dice = () => Math.floor(Math.random() * 6) + 1;   // 1 to 6\nconsole.log(dice(), dice(), dice());\n\nconst moves = ["rock", "paper", "scissors"];\nconsole.log(moves[Math.floor(Math.random() * moves.length)]);\n\nconst cards = ["A", "K", "Q", "J"];\nfor (let i = cards.length - 1; i > 0; i--) {             // a fair shuffle\n  const j = Math.floor(Math.random() * (i + 1));\n  [cards[i], cards[j]] = [cards[j], cards[i]];\n}\nconsole.log(cards.join(" "));',
    output: "2 5 1\npaper\nQ K A J", varies: true,
  },
  stringtools: {
    code: 'const line = "Sam,12,London";\nconst parts = line.split(",");\nconsole.log(parts.length, parts[2]);\nconsole.log(parts.join(" | "));\n\nconst sentence = "the cat sat on the mat";\nconsole.log(sentence.indexOf("cat"));\nconsole.log(sentence.includes("mat"));\nconsole.log(sentence.replaceAll("at", "og"));\nconsole.log("  hello  ".trim() + "!");\nconsole.log("hello".startsWith("he"), "ha".repeat(3));',
    output: "3 London\nSam | 12 | London\n4\ntrue\nthe cog sog on the mog\nhello!\ntrue hahaha",
  },
  formatting: {
    code: 'const price = 3.5;\nconsole.log(`Price: £${price.toFixed(2)}`);\nconsole.log("Name".padEnd(8) + "Score".padStart(6));\nfor (const [name, score] of [["Sam", 95], ["Riya", 120]]) {\n  console.log(name.padEnd(8) + String(score).padStart(6));\n}\nconsole.log(String(7).padStart(3, "0"));\nconsole.log(Math.round(0.256 * 100) + "%");\nconsole.log((1234567).toLocaleString("en-GB"));',
    output: "Price: £3.50\nName     Score\nSam         95\nRiya       120\n007\n26%\n1,234,567",
  },
  regex: {
    code: 'const text = "Call 555-1234 or 555-9876 before 6pm";\nconsole.log(text.match(/\\d{3}-\\d{4}/g).join(" and "));\nconsole.log("PIN 4821".replace(/\\d/g, "#"));\n\nconst email = /^[\\w.]+@\\w+\\.[a-z]+$/;\nfor (const e of ["sam@mail.com", "not an email"]) {\n  console.log(e, "->", email.test(e));\n}',
    output: "555-1234 and 555-9876\nPIN ####\nsam@mail.com -> true\nnot an email -> false",
  },
  json: {
    code: 'const player = { name: "Sam", level: 4, items: ["map", "sword"] };\nconst text = JSON.stringify(player);       // data -> JSON text\nconsole.log(text);\n\nconst back = JSON.parse(text);              // JSON text -> data\nconsole.log(back.items[1]);\n\ntry {\n  JSON.parse("{name: \'Sam\'}");             // not valid JSON\n} catch (e) {\n  console.log("Bad JSON:", e.name);\n}',
    output: "{\"name\":\"Sam\",\"level\":4,\"items\":[\"map\",\"sword\"]}\nsword\nBad JSON: SyntaxError",
  },
  sets: {
    code: 'const seen = new Set(["apple", "kiwi"]);\nseen.add("apple");                 // already there: nothing happens\nseen.add("mango");\nconsole.log(seen.size, seen.has("kiwi"));\n\nconsole.log([...new Set([3, 1, 3, 2, 1])].join(" "));   // remove duplicates\n\nconst sam = new Set(["chess", "football", "art"]);\nconst riya = new Set(["art", "chess", "music"]);\nconsole.log([...sam].filter(x => riya.has(x)).join(", "));   // in both\nconsole.log([...sam].filter(x => !riya.has(x)).join(", "));  // only Sam',
    output: "3 true\n3 1 2\nchess, art\nfootball",
  },
  grids: {
    code: 'const grid = Array.from({ length: 3 }, () => Array(4).fill(0));  // 3 rows, 4 columns\ngrid[1][2] = 5;\ngrid[2][0] = 7;\n\nfor (const row of grid) console.log(row.join(" "));\n\nconst total = grid.flat().reduce((a, b) => a + b, 0);\nconsole.log("Rows:", grid.length, "Columns:", grid[0].length, "Total:", total);',
    output: "0 0 0 0\n0 0 5 0\n7 0 0 0\nRows: 3 Columns: 4 Total: 12",
  },
  nesteddata: {
    code: 'const school = {\n  "7A": [{ name: "Sam", scores: [8, 9] }, { name: "Riya", scores: [10, 7] }],\n  "7B": [{ name: "Leo", scores: [6, 9] }],\n};\nconsole.log(school["7A"][1].name);\n\nfor (const [cls, students] of Object.entries(school)) {\n  for (const s of students) {\n    console.log(cls, s.name, s.scores.reduce((a, b) => a + b, 0));\n  }\n}',
    output: "Riya\n7A Sam 17\n7A Riya 17\n7B Leo 15",
  },
  stacks: {
    code: 'const stack = [];\nstack.push("page 1");\nstack.push("page 2");\nstack.push("page 3");\nconsole.log("Back to:", stack.pop());      // last in, first out\nconsole.log("Stack:", stack.join(", "));\n\nconst queue = ["Sam", "Riya", "Leo"];\nconsole.log("Serving:", queue.shift());    // first in, first out\nconsole.log("Queue:", queue.join(", "));\n\nfunction balanced(text) {\n  const pairs = { ")": "(", "]": "[" };\n  const s = [];\n  for (const ch of text) {\n    if ("([".includes(ch)) s.push(ch);\n    else if (")]".includes(ch) && s.pop() !== pairs[ch]) return false;\n  }\n  return s.length === 0;\n}\nconsole.log(balanced("(a[1])"), balanced("(]"));',
    output: "Back to: page 3\nStack: page 1, page 2\nServing: Sam\nQueue: Riya, Leo\ntrue false",
  },
  linkedlists: {
    code: 'class Node {\n  constructor(value, next = null) {\n    this.value = value;\n    this.next = next;\n  }\n}\n\nlet head = new Node(1, new Node(2, new Node(3)));   // 1 -> 2 -> 3\nhead = new Node(0, head);                            // add to the front\n\nlet out = "";\nfor (let node = head; node; node = node.next) out += node.value + " -> ";\nconsole.log(out + "null");',
    output: "0 -> 1 -> 2 -> 3 -> null",
  },
  trees: {
    code: 'function insert(node, value) {\n  if (!node) return { value, left: null, right: null };\n  if (value < node.value) node.left = insert(node.left, value);\n  else node.right = insert(node.right, value);\n  return node;\n}\n\nconst inOrder = node => (node ? [...inOrder(node.left), node.value, ...inOrder(node.right)] : []);\n\nfunction contains(node, value) {\n  while (node) {\n    if (value === node.value) return true;\n    node = value < node.value ? node.left : node.right;\n  }\n  return false;\n}\n\nlet root = null;\nfor (const v of [50, 30, 70, 20, 40, 60]) root = insert(root, v);\nconsole.log(inOrder(root).join(" "));      // comes out sorted\nconsole.log(contains(root, 60), contains(root, 65));',
    output: "20 30 40 50 60 70\ntrue false",
  },
  graphs: {
    code: 'const roads = {\n  Harbour: ["Mill", "Market"],\n  Mill: ["Harbour", "Farm"],\n  Market: ["Harbour", "Castle"],\n  Farm: ["Mill", "Castle"],\n  Castle: ["Market", "Farm"],\n};\n\nfunction fewestSteps(start, goal) {\n  const queue = [[start, 0]];\n  const visited = new Set([start]);\n  while (queue.length) {\n    const [place, steps] = queue.shift();\n    if (place === goal) return steps;\n    for (const next of roads[place]) {\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push([next, steps + 1]);\n      }\n    }\n  }\n  return -1;\n}\n\nconsole.log(fewestSteps("Harbour", "Castle"));\nconsole.log(fewestSteps("Mill", "Market"));',
    output: "2\n2",
  },
  heaps: {
    code: 'class MinHeap {\n  constructor() { this.items = []; }\n  push(x) {\n    const a = this.items;\n    a.push(x);\n    let i = a.length - 1;\n    while (i > 0) {                          // bubble up\n      const p = Math.floor((i - 1) / 2);\n      if (a[p][0] <= a[i][0]) break;\n      [a[p], a[i]] = [a[i], a[p]];\n      i = p;\n    }\n  }\n  pop() {\n    const a = this.items;\n    const top = a[0];\n    const last = a.pop();\n    if (a.length) {\n      a[0] = last;\n      let i = 0;\n      while (true) {                         // sink down\n        const l = 2 * i + 1, r = l + 1;\n        let s = i;\n        if (l < a.length && a[l][0] < a[s][0]) s = l;\n        if (r < a.length && a[r][0] < a[s][0]) s = r;\n        if (s === i) break;\n        [a[s], a[i]] = [a[i], a[s]];\n        i = s;\n      }\n    }\n    return top;\n  }\n  get size() { return this.items.length; }\n}\n\nconst tasks = new MinHeap();\ntasks.push([3, "tidy room"]);\ntasks.push([1, "fight the dragon"]);\ntasks.push([2, "feed the cat"]);\nwhile (tasks.size) console.log(tasks.pop().join(" "));',
    output: "1 fight the dragon\n2 feed the cat\n3 tidy room",
  },
  tries: {
    code: 'class Trie {\n  constructor() { this.root = {}; }\n  add(word) {\n    let node = this.root;\n    for (const ch of word) node = node[ch] ??= {};\n    node.end = true;                     // a word ends here\n  }\n  startingWith(prefix) {\n    let node = this.root;\n    for (const ch of prefix) {\n      if (!node[ch]) return [];\n      node = node[ch];\n    }\n    const found = [];\n    const walk = (n, sofar) => {\n      if (n.end) found.push(sofar);\n      for (const ch of Object.keys(n).filter(k => k !== "end").sort()) walk(n[ch], sofar + ch);\n    };\n    walk(node, prefix);\n    return found;\n  }\n}\n\nconst t = new Trie();\nfor (const w of ["cat", "car", "card", "dog"]) t.add(w);\nconsole.log(t.startingWith("car").join(", "));\nconsole.log(t.startingWith("ca").join(", "));\nconsole.log(t.startingWith("z").length);',
    output: "car, card\ncar, card, cat\n0",
  },
  moresorting: {
    code: 'function insertionSort(a) {\n  for (let i = 1; i < a.length; i++) {\n    const current = a[i];\n    let j = i - 1;\n    while (j >= 0 && a[j] > current) {\n      a[j + 1] = a[j];       // slide bigger items right\n      j--;\n    }\n    a[j + 1] = current;\n  }\n  return a;\n}\n\nfunction mergeSort(a) {\n  if (a.length <= 1) return a;\n  const mid = Math.floor(a.length / 2);\n  const left = mergeSort(a.slice(0, mid)), right = mergeSort(a.slice(mid));\n  const merged = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length) merged.push(left[i] <= right[j] ? left[i++] : right[j++]);\n  return [...merged, ...left.slice(i), ...right.slice(j)];\n}\n\nconsole.log(insertionSort([5, 2, 9, 1, 7]).join(" "));\nconsole.log(mergeSort([38, 27, 43, 3, 9, 82, 10]).join(" "));',
    output: "1 2 5 7 9\n3 9 10 27 38 43 82",
  },
  prefixsums: {
    code: 'const steps = [3, 8, 2, 7, 5, 4];\nconst prefix = [0];\nfor (const s of steps) prefix.push(prefix[prefix.length - 1] + s);\nconsole.log(prefix.join(" "));\n\nconst total = (a, b) => prefix[b + 1] - prefix[a];   // days a to b\nconsole.log(total(1, 3));   // 8 + 2 + 7\nconsole.log(total(0, 5));',
    output: "0 3 11 13 20 25 29\n17\n29",
  },
  twopointers: {
    code: 'function pairWithSum(nums, target) {     // nums must be sorted\n  let left = 0, right = nums.length - 1;\n  while (left < right) {\n    const s = nums[left] + nums[right];\n    if (s === target) return [nums[left], nums[right]];\n    if (s < target) left++;\n    else right--;\n  }\n  return null;\n}\n\nfunction bestWindow(nums, k) {           // biggest total of k in a row\n  let window = nums.slice(0, k).reduce((a, b) => a + b, 0);\n  let best = window;\n  for (let i = k; i < nums.length; i++) {\n    window += nums[i] - nums[i - k];     // add new, drop old\n    best = Math.max(best, window);\n  }\n  return best;\n}\n\nconsole.log(pairWithSum([1, 3, 4, 6, 9], 10).join(" + "));\nconsole.log(bestWindow([2, 1, 5, 1, 3, 2], 3));',
    output: "1 + 9\n9",
  },
  greedy: {
    code: 'function makeChange(amount, coins) {\n  const used = [];\n  for (const coin of [...coins].sort((a, b) => b - a)) {   // biggest first\n    while (amount >= coin) {\n      amount -= coin;\n      used.push(coin);\n    }\n  }\n  return used;\n}\n\nconsole.log(makeChange(63, [1, 2, 5, 10, 20, 50]).join(" "));\nconsole.log(makeChange(6, [1, 3, 4]).join(" "));   // 3 coins, but 3+3 needs only 2!',
    output: "50 10 2 1\n4 1 1",
  },
  backtracking: {
    code: 'function subsets(items) {\n  const result = [], chosen = [];\n  const explore = i => {\n    if (i === items.length) { result.push("{" + chosen.join("") + "}"); return; }\n    chosen.push(items[i]);   // choose\n    explore(i + 1);          // explore\n    chosen.pop();            // un-choose\n    explore(i + 1);\n  };\n  explore(0);\n  return result;\n}\n\nfunction permutations(items, sofar = "") {\n  if (!items.length) { console.log(sofar); return; }\n  for (let i = 0; i < items.length; i++) {\n    permutations(items.slice(0, i) + items.slice(i + 1), sofar + items[i]);\n  }\n}\n\nconsole.log(subsets(["a", "b", "c"]).join(" "));\npermutations("abc");',
    output: "{abc} {ab} {ac} {a} {bc} {b} {c} {}\nabc\nacb\nbac\nbca\ncab\ncba",
  },
  dp: {
    code: 'const memo = new Map();\nfunction fib(n) {\n  if (n < 2) return n;\n  if (memo.has(n)) return memo.get(n);   // already worked out\n  const answer = fib(n - 1) + fib(n - 2);\n  memo.set(n, answer);\n  return answer;\n}\n\nfunction fewestCoins(amount, coins) {\n  const best = [0, ...Array(amount).fill(Infinity)];\n  for (let x = 1; x <= amount; x++) {\n    for (const c of coins) if (c <= x) best[x] = Math.min(best[x], best[x - c] + 1);\n  }\n  return best[amount];\n}\n\nconsole.log(fib(50));\nconsole.log(fewestCoins(6, [1, 3, 4]));\nconsole.log(fewestCoins(63, [1, 2, 5, 10, 20, 50]));',
    output: "12586269025\n2\n4",
  },
  bits: {
    code: 'const n = 13;\nconsole.log(n.toString(2));          // 1101\nconsole.log(n & 1);                   // 1: odd\nconsole.log(n << 1, n >> 1);          // double, halve\nconsole.log(5 & 3, 5 | 3, 5 ^ 3);\nconsole.log(n.toString(2).split("").filter(b => b === "1").length);\n\nconst READ = 1, WRITE = 2, RUN = 4;   // one bit each\nconst perms = READ | RUN;\nconsole.log(Boolean(perms & WRITE), Boolean(perms & RUN));',
    output: "1101\n1\n26 6\n1 7 6\n3\nfalse true",
  },
  lambdas: {
    code: 'const applyTwice = (f, x) => f(f(x));\nfunction addThree(x) { return x + 3; }\n\nconsole.log(applyTwice(addThree, 10));    // pass the function itself\nconsole.log(applyTwice(x => x * 2, 5));\n\nconst players = [["Sam", 95], ["Riya", 120], ["Leo", 80]];\nplayers.sort((a, b) => b[1] - a[1]);     // sort by score, biggest first\nconsole.log(players.map(p => p[0]).join(", "));\n\nconst actions = { double: x => x * 2, square: x => x * x };\nconsole.log(actions.square(7));\n\n[1, 2, 3].forEach(n => console.log("item", n));   // a callback',
    output: "16\n20\nRiya, Sam, Leo\n49\nitem 1\nitem 2\nitem 3",
  },
  mapfilter: {
    code: 'const nums = [1, 2, 3, 4, 5, 6];\nconsole.log(nums.map(x => x * 2).join(" "));\nconsole.log(nums.filter(x => x % 2 === 0).join(" "));\nconsole.log(nums.reduce((total, x) => total + x, 0));\n\nconst students = [{ name: "Sam", mark: 72 }, { name: "Riya", mark: 45 }, { name: "Leo", mark: 88 }];\nconst passed = students.filter(s => s.mark >= 50).map(s => s.name);\nconsole.log(passed.join(", "));\nconsole.log(students.find(s => s.mark > 80).name, students.some(s => s.mark < 50), students.every(s => s.mark > 40));',
    output: "2 4 6 8 10 12\n2 4 6\n21\nSam, Leo\nLeo true true",
  },
  closures: {
    code: 'function makeCounter() {\n  let count = 0;               // private: only the inner function can reach it\n  return () => ++count;\n}\n\nconst a = makeCounter();\nconst b = makeCounter();       // its own, separate count\nconsole.log(a(), a(), a());\nconsole.log(b());\n\nconst multiplier = n => x => x * n;   // remembers n\nconst triple = multiplier(3);\nconsole.log(triple(7));',
    output: "1 2 3\n1\n21",
  },
  iterators: {
    code: 'function* countdown(n) {\n  while (n > 0) yield n--;     // hand out one value, then pause\n}\nfor (const x of countdown(3)) console.log(x);\n\nfunction* evens() {\n  for (let n = 0; ; n += 2) yield n;   // endless, made on demand\n}\nconst gen = evens();\nconsole.log([1, 2, 3, 4, 5].map(() => gen.next().value).join(" "));\n\nconst range = {                // your own object in a for...of loop\n  from: 1, to: 3,\n  *[Symbol.iterator]() { for (let i = this.from; i <= this.to; i++) yield i; },\n};\nconsole.log([...range].join(", "));',
    output: "3\n2\n1\n0 2 4 6 8\n1, 2, 3",
  },
  encapsulation: {
    code: 'class BankAccount {\n  #balance = 0;                 // # makes it truly private\n  constructor(owner) { this.owner = owner; }\n  get balance() { return this.#balance; }\n  deposit(amount) {\n    if (amount <= 0) { console.log("Deposit must be positive"); return; }\n    this.#balance += amount;\n  }\n}\n\nconst acc = new BankAccount("Sam");\nacc.deposit(50);\nacc.deposit(-20);\nconsole.log(acc.owner, acc.balance);\ntry {\n  acc.balance = 1000000;        // there is no setter\n} catch (e) {\n  console.log("Can\'t change it from outside:", e.name);\n}\nconsole.log(acc.balance);',
    output: "Deposit must be positive\nSam 50\nCan't change it from outside: TypeError\n50",
  },
  objectmethods: {
    code: 'class Point {\n  constructor(x, y) { this.x = x; this.y = y; }\n  toString() { return `(${this.x}, ${this.y})`; }      // how it prints\n  equals(other) { return this.x === other.x && this.y === other.y; }\n  plus(other) { return new Point(this.x + other.x, this.y + other.y); }\n}\n\nconst a = new Point(1, 2);\nconst b = new Point(3, 4);\nconsole.log(`${a}`);\nconsole.log(`${a.plus(b)}`);\nconsole.log(a.equals(new Point(1, 2)), a === new Point(1, 2));   // === checks "same object"',
    output: "(1, 2)\n(4, 6)\ntrue false",
  },
  statics: {
    code: 'class Dog {\n  static count = 0;                 // shared by all dogs\n  constructor(name) {\n    this.name = name;               // each dog\'s own\n    Dog.count++;\n  }\n  static dogYears(years) { return years * 7; }\n}\n\nnew Dog("Rex");\nnew Dog("Buddy");\nconsole.log(Dog.count);\nconsole.log(Dog.dogYears(3));',
    output: "2\n21",
  },
  composition: {
    code: 'const sword = { attack: () => "slashes for 5" };\nconst bow = { attack: () => "shoots for 3" };\n\nclass Hero {\n  constructor(name, weapon) {\n    this.name = name;\n    this.weapon = weapon;            // a Hero HAS a weapon\n  }\n  fight() { return `${this.name} ${this.weapon.attack()}`; }\n}\n\nconst hero = new Hero("Sam", sword);\nconsole.log(hero.fight());\nhero.weapon = bow;                   // swap the part any time\nconsole.log(hero.fight());',
    output: "Sam slashes for 5\nSam shoots for 3",
  },
  enums: {
    code: 'const Light = Object.freeze({ RED: "RED", AMBER: "AMBER", GREEN: "GREEN" });\n\nlet now = Light.RED;\nif (now === Light.RED) console.log("Stop!");\nconsole.log(Object.keys(Light).join(", "));\n\ntry {\n  Light.BLUE = "BLUE";               // frozen: nothing can be added\n} catch (e) {\n  console.log("Can\'t add to it:", e.name);\n}',
    output: "Stop!\nRED, AMBER, GREEN\nCan't add to it: TypeError",
  },
  optional: {
    code: 'const player = { name: "Sam", pet: { name: "Rex" } };\nconst ghost = { name: "Ghost" };\n\nconsole.log(player.pet?.name);              // "Rex"\nconsole.log(ghost.pet?.name);               // undefined, no crash\nconsole.log(ghost.pet?.name ?? "no pet");   // a default\nconsole.log(0 ?? 5, 0 || 5);                // ?? only replaces null/undefined',
    output: "Rex\nundefined\nno pet\n0 5",
  },
  destructuring: {
    code: 'const player = { name: "Sam", level: 4, coins: 120 };\nconst { name, coins } = player;             // pull out properties\nconsole.log(name, coins);\n\nconst [first, second, ...rest] = [10, 20, 30, 40];\nconsole.log(first, second, rest.join(" "));\n\nconst more = { ...player, coins: 150 };     // copy and change one thing\nconsole.log(JSON.stringify(more));\n\nconst all = [...[1, 2], ...[3, 4]];\nconsole.log(all.join(" "));\n\nfunction greet({ name, title = "Captain" }) {   // destructure the argument\n  return `${title} ${name}`;\n}\nconsole.log(greet({ name: "Riya" }));',
    output: "Sam 120\n10 20 30 40\n{\"name\":\"Sam\",\"level\":4,\"coins\":150}\n1 2 3 4\nCaptain Riya",
  },
  thisbinding: {
    code: 'const player = {\n  name: "Sam",\n  greet() { return "Hi, I am " + (this ? this.name : "nobody"); },\n};\n\nconsole.log(player.greet());           // this = player\nconst loose = player.greet;\nconsole.log(loose());                  // this is lost\nconst fixed = player.greet.bind(player);\nconsole.log(fixed());                  // bind fixes it\nconsole.log(player.greet.call({ name: "Riya" }));   // call with a chosen this',
    output: "Hi, I am Sam\nHi, I am nobody\nHi, I am Sam\nHi, I am Riya",
  },
  files: {
    code: 'const fs = require("node:fs");\n\nfs.writeFileSync("scores.txt", "Sam 95\\nRiya 120\\n");   // write (replaces the file)\nfs.appendFileSync("scores.txt", "Leo 80\\n");               // add to the end\n\nlet total = 0;\nfor (const line of fs.readFileSync("scores.txt", "utf8").trim().split("\\n")) {\n  const [name, score] = line.split(" ");\n  total += Number(score);\n  console.log(`${name} scored ${score}`);\n}\nconsole.log("Total:", total);\n\ntry {\n  fs.readFileSync("missing.txt", "utf8");\n} catch (e) {\n  console.log("No such file:", e.code);\n}',
    output: "Sam scored 95\nRiya scored 120\nLeo scored 80\nTotal: 295\nNo such file: ENOENT", node: true,
    note: 'A web page can\'t read or write files on your computer (that keeps you safe), so this is Node.js, which runs JavaScript outside the browser.',
  },
  modules: {
    code: '// A module is a file that shares some of its things with other files.\n//\n// --- maths.js ---\n// export const PI = 3.14159;\n// export function square(x) { return x * x; }\n//\n// --- main.js ---\n// import { square, PI } from "./maths.js";\n// console.log(square(4), PI);\n//\n// Node.js also comes with built-in modules. This part runs as it is:\nconst path = require("node:path");\n\nconsole.log(path.basename("/games/bitborne/save.json"));\nconsole.log(path.extname("save.json"));\nconsole.log(path.parse("save.json").name);',
    output: "save.json\n.json\nsave", node: true,
    note: 'import and export need two separate files, so they are shown as comments. require() is the older way Node.js loads a module, and it still works everywhere.',
  },
  debugging: {
    code: 'function average(nums) {\n  let total = 0;\n  for (let i = 0; i < nums.length; i++) {\n    total += nums[i];\n    console.log("debug: i =", i, "total =", total);   // watch it work\n  }\n  return total / nums.length;\n}\n\nconsole.log(average([4, 8, 6]));\n// The bug that was here: the loop started at i = 1 and skipped the first number.',
    output: "debug: i = 0 total = 4\ndebug: i = 1 total = 12\ndebug: i = 2 total = 18\n6",
  },
  testing: {
    code: 'function isLeap(year) {\n  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);\n}\n\nfunction check(label, actual, expected) {\n  console.log((actual === expected ? "PASS " : "FAIL ") + label);\n}\n\ncheck("2024 is a leap year", isLeap(2024), true);\ncheck("2023 is not", isLeap(2023), false);\ncheck("1900 is not (every 100 years)", isLeap(1900), false);\ncheck("2000 is (every 400 years)", isLeap(2000), true);',
    output: "PASS 2024 is a leap year\nPASS 2023 is not\nPASS 1900 is not (every 100 years)\nPASS 2000 is (every 400 years)",
  },
  customerrors: {
    code: 'class NotEnoughCoins extends Error {}\n\nfunction buy(coins, price) {\n  if (price < 0) throw new RangeError("price can\'t be negative");\n  if (coins < price) throw new NotEnoughCoins(`need ${price - coins} more coins`);\n  return coins - price;\n}\n\nfor (const price of [30, 80, -5]) {\n  try {\n    console.log("Left:", buy(50, price));\n  } catch (e) {\n    if (e instanceof NotEnoughCoins) console.log("Can\'t buy:", e.message);\n    else console.log("Bad price:", e.message);\n  }\n}',
    output: "Left: 20\nCan't buy: need 30 more coins\nBad price: price can't be negative",
  },
  async: {
    code: 'const wait = ms => new Promise(resolve => setTimeout(resolve, ms));\n\nasync function download(name, ms) {\n  console.log("start", name);\n  await wait(ms);                 // wait without freezing anything\n  console.log("done", name);\n  return name.toUpperCase();\n}\n\nasync function main() {\n  const results = await Promise.all([download("map", 200), download("music", 100), download("photo", 300)]);\n  console.log(results.join(", "));\n}\n\nmain();\nconsole.log("main() started, but the program keeps going");',
    output: "start map\nstart music\nstart photo\nmain() started, but the program keeps going\ndone music\ndone map\ndone photo\nMAP, MUSIC, PHOTO", node: true,
    note: 'All three wait at the same time, so this takes about 0.3 seconds, not 0.6. The Workshop only runs code that finishes straight away, so try this one in a browser console or Node.js.',
  },
  references: {
    code: 'const a = [1, 2, 3];\nconst b = a;                  // b is the SAME array\nb.push(4);\nconsole.log(a.join(" "));     // a changed too!\n\nconst c = [...a];             // a real copy\nc.push(5);\nconsole.log(a.join(" "), "|", c.join(" "));\n\nconst p = { name: "Sam", pet: { name: "Rex" } };\nconst shallow = { ...p };\nshallow.pet.name = "Max";     // nested objects are still shared!\nconsole.log(p.pet.name);\nconst deep = structuredClone(p);\ndeep.pet.name = "Bo";\nconsole.log(p.pet.name, deep.pet.name);',
    output: "1 2 3 4\n1 2 3 4 | 1 2 3 4 5\nMax\nMax Bo", node: true,
    note: 'structuredClone makes a deep copy. It works in browsers and Node.js.',
  },
};
