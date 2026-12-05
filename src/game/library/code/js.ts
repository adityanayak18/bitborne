import type { Example } from '../types.ts';

/** JavaScript examples, one per topic id. Checked by `npm test` with the Workshop's own runner. */
export const JS: Record<string, Example> = {
  program: {
    code: 'console.log("Step 1: wake up");\nconsole.log("Step 2: brush teeth");\nconsole.log("Step 3: write code!");',
    output: 'Step 1: wake up\nStep 2: brush teeth\nStep 3: write code!',
  },
  output: {
    code: 'console.log("Hello, world!");\nconsole.log(42);\nconsole.log("Coins:", 15);\nconsole.log("Level " + "up!");',
    output: 'Hello, world!\n42\nCoins: 15\nLevel up!',
  },
  comments: {
    code: '// This line is a comment: JavaScript skips it\nconsole.log("Comments are for humans"); // so is this part\n/* A comment\n   over several lines */',
    output: 'Comments are for humans',
  },
  variables: {
    code: 'let score = 0;          // let: a box you can change\nconst name = "Sam";     // const: a box that never changes\nconsole.log(name, "has", score, "points");\n\nscore = score + 10;\nscore += 5;\nconsole.log(name, "now has", score, "points");',
    output: 'Sam has 0 points\nSam now has 15 points',
  },
  types: {
    code: 'const age = 12;          // number\nconst height = 1.45;     // number too (JS has one number type)\nconst name = "Sam";      // string\nconst isPlayer = true;   // boolean\n\nconsole.log(typeof age, typeof height, typeof name, typeof isPlayer);\nconsole.log(5 + 5);           // numbers add\nconsole.log("5" + "5");       // text joins\nconsole.log(Number("5") + 5); // turn text into a number first\nconsole.log(7 / 2, Math.floor(7 / 2));',
    output: 'number number string boolean\n10\n55\n10\n3.5 3',
  },
  input: {
    code: 'const name = prompt("What is your name?");\nconst age = Number(prompt("How old are you?")); // input is text: make it a number\nconsole.log("Hi " + name + "!");\nconsole.log("Next year you will be", age + 1);',
    stdin: 'Sam\n11',
    output: 'Hi Sam!\nNext year you will be 12',
    note: 'In a web page, prompt() pops up a box. In the Workshop it reads the Input panel. Here the answers were Sam and 11.',
  },
  maths: {
    code: 'console.log(7 + 3, 7 - 3, 7 * 3);\nconsole.log(7 / 2);            // division\nconsole.log(Math.floor(7 / 2)); // whole-number part\nconsole.log(7 % 3);            // remainder\nconsole.log(2 ** 3);           // power\nconsole.log(2 + 3 * 4, (2 + 3) * 4);\n\nconst n = 10;\nconsole.log(n, "is even?", n % 2 === 0);',
    output: '10 4 21\n3.5\n3\n1\n8\n14 20\n10 is even? true',
  },
  strings: {
    code: 'const word = "JavaScript";\nconsole.log(word.length);\nconsole.log(word[0], word[word.length - 1]);\nconsole.log(word.slice(0, 4));\nconsole.log(word.toUpperCase(), word.toLowerCase());\nconsole.log(word.split("").reverse().join(""));\n\nconst name = "Sam";\nconst coins = 20;\nconsole.log(`${name} has ${coins} coins`); // a template literal',
    output: '10\nJ t\nJava\nJAVASCRIPT javascript\ntpircSavaJ\nSam has 20 coins',
  },
  booleans: {
    code: 'const coins = 50;\nconsole.log(coins > 30);\nconsole.log(coins === 40);   // === compares value AND type\nconsole.log(coins !== 40);\nconsole.log(3 == "3", 3 === "3");\n\nconst hasTicket = true;\nconst tallEnough = false;\nconsole.log(hasTicket && tallEnough);\nconsole.log(hasTicket || tallEnough);\nconsole.log(!hasTicket);',
    output: 'true\nfalse\ntrue\ntrue false\nfalse\ntrue\nfalse',
  },
  ifelse: {
    code: 'const marks = 72;\n\nif (marks >= 90) {\n  console.log("Grade A");\n} else if (marks >= 70) {\n  console.log("Grade B");\n} else if (marks >= 50) {\n  console.log("Grade C");\n} else {\n  console.log("Keep practising!");\n}\n\nconst health = 0;\nif (health <= 0) console.log("Game over");',
    output: 'Grade B\nGame over',
  },
  switch: {
    code: 'function menu(choice) {\n  switch (choice) {\n    case 1:\n      return "Start game";\n    case 2:\n      return "Settings";\n    case 3:\n      return "Quit";\n    default:\n      return "Not an option";\n  }\n}\n\nfor (const c of [1, 3, 9]) {\n  console.log(c, "->", menu(c));\n}',
    output: '1 -> Start game\n3 -> Quit\n9 -> Not an option',
    note: 'Here each case returns. Cases that don’t return need break; at the end.',
  },
  forloop: {
    code: 'for (let i = 0; i < 5; i++) {\n  console.log("Push-up", i + 1);\n}\n\nconst fruits = ["apple", "mango", "kiwi"];\nfor (const fruit of fruits) {\n  console.log("I like", fruit);\n}\n\nfor (let n = 2; n < 11; n += 4) {\n  console.log(n);\n}',
    output: 'Push-up 1\nPush-up 2\nPush-up 3\nPush-up 4\nPush-up 5\nI like apple\nI like mango\nI like kiwi\n2\n6\n10',
  },
  whileloop: {
    code: 'let fuel = 3;\nwhile (fuel > 0) {\n  console.log("Flying... fuel left:", fuel);\n  fuel--;              // without this, the loop never ends\n}\nconsole.log("Out of fuel, landing!");\n\nlet n = 1;\nwhile (n < 100) n *= 2;\nconsole.log("First power of 2 over 100:", n);',
    output: 'Flying... fuel left: 3\nFlying... fuel left: 2\nFlying... fuel left: 1\nOut of fuel, landing!\nFirst power of 2 over 100: 128',
  },
  breakcontinue: {
    code: 'for (let n = 1; n < 10; n++) {\n  if (n % 2 === 0) continue;  // skip even numbers\n  if (n > 7) break;            // stop completely\n  console.log(n);\n}\nconsole.log("Done");',
    output: '1\n3\n5\n7\nDone',
  },
  nested: {
    code: 'for (let row = 1; row <= 3; row++) {\n  let line = "";\n  for (let col = 0; col < row; col++) {\n    line += "*";\n  }\n  console.log(line);\n}\n\nfor (let a = 1; a <= 2; a++) {\n  for (let b = 1; b <= 3; b++) {\n    console.log(a, "x", b, "=", a * b);\n  }\n}',
    output: '*\n**\n***\n1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6',
  },
  lists: {
    code: 'const scores = [40, 75, 90];\nconsole.log(scores[0]);\nconsole.log(scores.length);\n\nscores.push(60);      // add to the end\nscores[1] = 80;       // change an item\nconsole.log(scores.join(", "));\n\nlet total = 0;\nfor (const s of scores) total += s;\nconsole.log("Total:", total, "Highest:", Math.max(...scores));',
    output: '40\n3\n40, 80, 90, 60\nTotal: 270 Highest: 90',
  },
  maps: {
    code: 'const prices = { apple: 3, bread: 5 };\nconsole.log(prices.apple);\n\nprices.milk = 4;          // add a new pair\nprices["apple"] = 2;      // same key: replace the value\n\nfor (const [item, cost] of Object.entries(prices)) {\n  console.log(item, "costs", cost);\n}\n\nconsole.log(prices.cake); // a missing key',
    output: '3\napple costs 2\nbread costs 5\nmilk costs 4\nundefined',
  },
  functions: {
    code: 'function greet() {\n  console.log("Welcome, adventurer!");\n  console.log("Your quest begins.");\n}\n\ngreet();   // call it once\ngreet();   // and again',
    output: 'Welcome, adventurer!\nYour quest begins.\nWelcome, adventurer!\nYour quest begins.',
  },
  params: {
    code: 'function area(width, height) {\n  return width * height;   // hand the answer back\n}\n\nconst isEven = n => n % 2 === 0;  // an arrow function\n\nconst room = area(4, 3);\nconsole.log("Room area:", room);\nconsole.log("Two rooms:", area(4, 3) + area(2, 5));\nconsole.log(isEven(10), isEven(7));',
    output: 'Room area: 12\nTwo rooms: 22\ntrue false',
  },
  scope: {
    code: 'let level = 1;                // global: seen everywhere\n\nfunction play() {\n  const bonus = 50;           // local: only inside play()\n  console.log("Level", level, "bonus", bonus);\n}\n\nfunction levelUp() {\n  level += 1;\n}\n\nplay();\nlevelUp();\nplay();\nconsole.log(typeof bonus);    // bonus doesn\'t exist out here',
    output: 'Level 1 bonus 50\nLevel 2 bonus 50\nundefined',
  },
  recursion: {
    code: 'function factorial(n) {\n  if (n <= 1) return 1;          // base case\n  return n * factorial(n - 1);   // smaller problem\n}\n\nfunction countdown(n) {\n  if (n === 0) {\n    console.log("Lift off!");\n    return;\n  }\n  console.log(n);\n  countdown(n - 1);\n}\n\nconsole.log(factorial(5));\ncountdown(3);',
    output: '120\n3\n2\n1\nLift off!',
  },
  classes: {
    code: 'class Dog {\n  constructor(name, age) {\n    this.name = name;\n    this.age = age;\n  }\n  bark() {\n    return this.name + " says woof!";\n  }\n  birthday() {\n    this.age++;\n  }\n}\n\nconst rex = new Dog("Rex", 3);\nconst buddy = new Dog("Buddy", 5);\nconsole.log(rex.bark());\nconsole.log(buddy.bark());\nrex.birthday();\nconsole.log(rex.name, "is now", rex.age);',
    output: 'Rex says woof!\nBuddy says woof!\nRex is now 4',
  },
  inheritance: {
    code: 'class Animal {\n  constructor(name) {\n    this.name = name;\n  }\n  speak() {\n    return "...";\n  }\n  introduce() {\n    return `I am ${this.name} and I say ${this.speak()}`;\n  }\n}\n\nclass Dog extends Animal {\n  speak() { return "Woof"; }   // override\n}\n\nclass Cat extends Animal {\n  speak() { return "Meow"; }\n}\n\nfor (const pet of [new Dog("Rex"), new Cat("Tom")]) {\n  console.log(pet.introduce());\n}',
    output: 'I am Rex and I say Woof\nI am Tom and I say Meow',
  },
  errors: {
    code: 'function toNumber(text) {\n  const n = Number(text);\n  if (Number.isNaN(n)) throw new Error(`"${text}" is not a number`);\n  return n;\n}\n\nfor (const t of ["42", "abc"]) {\n  try {\n    console.log(toNumber(t));\n  } catch (e) {\n    console.log("Oops:", e.message);\n  } finally {\n    console.log("This always runs");\n  }\n}',
    output: '42\nThis always runs\nOops: "abc" is not a number\nThis always runs',
  },
  searching: {
    code: 'function linearSearch(items, target) {\n  for (let i = 0; i < items.length; i++) {\n    if (items[i] === target) return i;\n  }\n  return -1;\n}\n\nfunction binarySearch(items, target) {  // items must be sorted\n  let low = 0, high = items.length - 1;\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (items[mid] === target) return mid;\n    if (items[mid] < target) low = mid + 1;   // throw away the left half\n    else high = mid - 1;                       // throw away the right half\n  }\n  return -1;\n}\n\nconst nums = [3, 8, 12, 19, 25, 31];\nconsole.log(linearSearch(nums, 19));\nconsole.log(binarySearch(nums, 25));\nconsole.log(binarySearch(nums, 7));',
    output: '3\n4\n-1',
  },
  sorting: {
    code: 'function bubbleSort(items) {\n  for (let i = 0; i < items.length - 1; i++) {\n    for (let j = 0; j < items.length - 1 - i; j++) {\n      if (items[j] > items[j + 1]) {\n        [items[j], items[j + 1]] = [items[j + 1], items[j]];  // swap\n      }\n    }\n  }\n  return items;\n}\n\nconsole.log(bubbleSort([5, 2, 9, 1, 7]).join(" "));\nconsole.log([10, 9, 100].sort().join(" "));                 // sorted as TEXT!\nconsole.log([10, 9, 100].sort((a, b) => a - b).join(" ")); // sorted as numbers',
    output: '1 2 5 7 9\n10 100 9\n9 10 100',
  },
  bigo: {
    code: 'function countSteps(n) {\n  const constant = 1;                 // O(1)\n  let linear = 0;                     // O(n)\n  for (let i = 0; i < n; i++) linear++;\n  let quadratic = 0;                  // O(n^2)\n  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) quadratic++;\n  return [constant, linear, quadratic].join(", ");\n}\n\nfor (const n of [10, 100]) console.log(n, "items ->", countSteps(n));',
    output: '10 items -> 1, 10, 100\n100 items -> 1, 100, 10000',
  },
};
