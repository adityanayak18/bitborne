import { defineRoadmap } from './types.ts';

export const jsBeginner = defineRoadmap(
  'js', 'beginner', 'JavaScript Basics in 7 Days',
  'The language of the web, from your first console.log to functions and arrays.',
  [
    {
      title: 'Hello, console',
      tasks: [
        {
          title: 'Your first line',
          teach: { text: 'console.log() prints a message. Text goes inside quotes, and each statement ends with a semicolon.', code: 'console.log("Hi there");' },
          content: {
            type: 'blocks', mode: 'token', prompt: 'Build a line that prints Hello, World!',
            tiles: ['console', '.log', '(', '"Hello, World!"', ')', ';', 'print', '.write'],
            solution: ['console', '.log', '(', '"Hello, World!"', ')', ';'],
            explain: 'console is the browser’s message area, and .log is the command that writes to it.',
          },
        },
        {
          title: 'What gets printed?',
          content: {
            type: 'quiz', prompt: 'What does this show?', code: 'console.log("3" + 4);',
            options: ['7', '34', 'NaN', 'An error'], answer: 1,
            explain: 'When one side of + is text, JavaScript turns the other side into text too and joins them: "3" + "4" is "34".',
          },
        },
        {
          title: 'Two lines',
          content: {
            type: 'code', prompt: 'Print two lines: first "Ready", then "Go!".',
            starter: '// Write your code below\n',
            solution: 'console.log("Ready");\nconsole.log("Go!");',
            tests: [{ label: 'prints Ready then Go!', expect: 'Ready\nGo!' }],
            hints: ['You need two console.log() lines.', 'console.log("Ready"); goes first.'],
          },
        },
      ],
    },
    {
      title: 'Variables',
      tasks: [
        {
          title: 'let and const',
          teach: { text: 'let makes a variable you can change later. const makes one that stays the same.', code: 'let score = 10;\nscore = 11;\nconst name = "Ada";' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Make a lives counter that starts at 3, take one away, then print it.',
            tiles: ['let lives = 3;', 'lives = lives - 1;', 'console.log(lives);', 'const lives = 3;', 'console.log("lives");'],
            solution: ['let lives = 3;', 'lives = lives - 1;', 'console.log(lives);'],
            explain: 'The counter changes, so it has to be let. A const cannot be given a new value.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This program crashes. Tap the broken line.',
            code: 'const level = 1;\nconsole.log(level);\nlevel = 2;\nconsole.log(level);',
            bugLine: 3, explain: 'level was made with const, so it cannot be reassigned. Declare it with let if it needs to change.',
          },
        },
        {
          title: 'Do the maths',
          content: {
            type: 'code', prompt: 'A pizza has 8 slices. Store that in a variable and print how many slices 3 pizzas have.',
            starter: 'const slices = 8;\n// print the slices in 3 pizzas\n',
            solution: 'const slices = 8;\nconsole.log(slices * 3);',
            tests: [{ label: 'prints 24', expect: '24' }],
            hints: ['Multiply with *.', 'console.log(slices * 3);'],
          },
        },
      ],
    },
    {
      title: 'Text',
      tasks: [
        {
          title: 'Template strings',
          teach: { text: 'Backticks make a template string. ${...} drops a value into the text.', code: 'const name = "Ada";\nconsole.log(`Hi ${name}!`);' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'const n = 4;\nconsole.log(`${n} + 1 = ${n + 1}`);',
            options: ['n + 1 = n + 1', '4 + 1 = 5', '${n} + 1 = ${n + 1}', '5 = 5'], answer: 1,
            explain: 'Each ${...} is worked out and replaced. Everything outside them is printed as written.',
          },
        },
        {
          title: 'Build a greeting',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Print Welcome, followed by the value of user.',
            tiles: ['console.log(', '`Welcome, ${user}`', ')', ';', '"Welcome, ${user}"', '\'Welcome, user\''],
            solution: ['console.log(', '`Welcome, ${user}`', ')', ';'],
            explain: '${...} only works inside backticks. In ordinary quotes it is printed as plain text.',
          },
        },
        {
          title: 'Shout it',
          teach: { text: 'Text has built-in tools. .toUpperCase() makes capitals and .length counts characters.', code: '"hey".toUpperCase()  // "HEY"\n"hey".length         // 3' },
          content: {
            type: 'code', prompt: 'Finish shout(word). It returns the word in capitals with an exclamation mark, e.g. shout("go") gives "GO!".',
            starter: 'function shout(word) {\n  // return the result\n}\n',
            solution: 'function shout(word) {\n  return word.toUpperCase() + "!";\n}',
            tests: [
              { label: 'shout("go")', append: 'console.log(shout("go"));', expect: 'GO!' },
              { label: 'shout("Level up")', append: 'console.log(shout("Level up"));', expect: 'LEVEL UP!' },
            ],
            hints: ['Use word.toUpperCase().', 'Join the "!" on with +, and remember the return.'],
          },
        },
      ],
    },
    {
      title: 'Decisions',
      tasks: [
        {
          title: 'if and else',
          teach: { text: 'if runs a block only when its test is true. The block lives inside curly brackets.', code: 'if (score > 5) {\n  console.log("Win");\n} else {\n  console.log("Try again");\n}' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print "Adult" when age is 18 or more, otherwise "Minor".',
            tiles: ['if (age >= 18) {', '  console.log("Adult");', '} else {', '  console.log("Minor");', '}', 'if (age > 18) {'],
            solution: ['if (age >= 18) {', '  console.log("Adult");', '} else {', '  console.log("Minor");', '}'],
            explain: '>= means "greater than or equal to", so exactly 18 counts as an adult.',
          },
        },
        {
          title: 'Three equals signs',
          teach: { text: '=== checks that two values are the same AND the same type. Prefer it over ==, which quietly converts types.' },
          content: {
            type: 'quiz', prompt: 'Which line prints true?',
            options: ['console.log(5 === "5");', 'console.log(5 === 5);', 'console.log("5" === 5);', 'console.log(5 = 5);'], answer: 1,
            explain: 'Only 5 === 5 compares two numbers with the same value. 5 and "5" are different types, and 5 = 5 is an error.',
          },
        },
        {
          title: 'Pass or fail',
          content: {
            type: 'code', prompt: 'Finish grade(score). Return "pass" when the score is 50 or more, otherwise "fail".',
            starter: 'function grade(score) {\n\n}\n',
            solution: 'function grade(score) {\n  if (score >= 50) {\n    return "pass";\n  }\n  return "fail";\n}',
            tests: [
              { label: 'grade(72)', append: 'console.log(grade(72));', expect: 'pass' },
              { label: 'grade(50)', append: 'console.log(grade(50));', expect: 'pass' },
              { label: 'grade(49)', append: 'console.log(grade(49));', expect: 'fail' },
            ],
            hints: ['Test score >= 50.', 'Return "pass" inside the if, and "fail" after it.'],
          },
        },
      ],
    },
    {
      title: 'Loops',
      tasks: [
        {
          title: 'The for loop',
          teach: { text: 'A for loop has three parts: where to start, when to keep going, and how to step.', code: 'for (let i = 0; i < 3; i++) {\n  console.log(i);\n}' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print the numbers 1, 2, 3.',
            tiles: ['for (let i = 1; i <= 3; i++) {', '  console.log(i);', '}', 'for (let i = 1; i < 3; i++) {', '  console.log("i");'],
            solution: ['for (let i = 1; i <= 3; i++) {', '  console.log(i);', '}'],
            explain: 'i starts at 1 and the loop keeps going while i <= 3. With i < 3 it would stop after 2.',
          },
        },
        {
          title: 'How many times?',
          content: {
            type: 'quiz', prompt: 'How many times does this print "hi"?', code: 'for (let i = 0; i < 5; i += 2) {\n  console.log("hi");\n}',
            options: ['2', '3', '5', '6'], answer: 1,
            explain: 'i takes the values 0, 2 and 4. At 6 the test i < 5 fails, so that is three times.',
          },
        },
        {
          title: 'Add them up',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish sumTo(n). It returns 1 + 2 + ... + n.',
            starter: 'function sumTo(n) {\n  let total = 0;\n\n  return total;\n}\n',
            solution: 'function sumTo(n) {\n  let total = 0;\n  for (let i = 1; i <= n; i++) {\n    total += i;\n  }\n  return total;\n}',
            tests: [
              { label: 'sumTo(4)', append: 'console.log(sumTo(4));', expect: '10' },
              { label: 'sumTo(1)', append: 'console.log(sumTo(1));', expect: '1' },
              { label: 'sumTo(100)', append: 'console.log(sumTo(100));', expect: '5050' },
            ],
            hints: ['Loop i from 1 while i <= n.', 'Add i to total each time: total += i;'],
          },
        },
      ],
    },
    {
      title: 'Arrays',
      tasks: [
        {
          title: 'Lists of things',
          teach: { text: 'An array holds values in order. Positions start at 0. .push() adds to the end and .length counts the items.', code: 'const pets = ["cat", "dog"];\npets.push("fish");\npets.length  // 3' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'const bag = ["map", "rope"];\nbag.push("torch");\nconsole.log(bag[bag.length - 1]);',
            options: ['map', 'rope', 'torch', 'undefined'], answer: 2,
            explain: 'After the push there are 3 items at positions 0, 1, 2. length - 1 is 2, the last one.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This should print every score, but it also prints undefined. Tap the broken line.',
            code: 'const scores = [70, 85, 92];\nfor (let i = 0; i <= scores.length; i++) {\n  console.log(scores[i]);\n}',
            bugLine: 2, explain: 'With <=, i reaches 3, and scores[3] does not exist. The test should be i < scores.length.',
          },
        },
        {
          title: 'Keep the even ones',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Finish evens(numbers). It returns a new array with only the even numbers, in the same order.',
            starter: 'function evens(numbers) {\n  const result = [];\n\n  return result;\n}\n',
            solution: 'function evens(numbers) {\n  const result = [];\n  for (const n of numbers) {\n    if (n % 2 === 0) {\n      result.push(n);\n    }\n  }\n  return result;\n}',
            tests: [
              { label: 'evens([1, 2, 3, 4])', append: 'console.log(evens([1, 2, 3, 4]));', expect: '[2,4]' },
              { label: 'evens([7, 9])', append: 'console.log(evens([7, 9]));', expect: '[]' },
              { label: 'evens([0, -2, 5])', append: 'console.log(evens([0, -2, 5]));', expect: '[0,-2]' },
            ],
            hints: ['Loop with: for (const n of numbers) { ... }', 'A number is even when n % 2 === 0. Push those into result.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Cart Gremlin',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'cartTotal(items) should add up price × qty for every item, and take 10% off when the total is 100 or more. The gremlin left three bugs.',
            starter: 'function cartTotal(items) {\n  const total = 0;\n  for (let i = 0; i <= items.length; i++) {\n    total += items[i].price + items[i].qty;\n  }\n  if (total >= 100) {\n    total = total * 0.9;\n  }\n  return total;\n}\n',
            solution: 'function cartTotal(items) {\n  let total = 0;\n  for (let i = 0; i < items.length; i++) {\n    total += items[i].price * items[i].qty;\n  }\n  if (total >= 100) {\n    total = total * 0.9;\n  }\n  return total;\n}',
            tests: [
              { label: 'one item', append: 'console.log(cartTotal([{ price: 5, qty: 2 }]));', expect: '10' },
              { label: 'two items', append: 'console.log(cartTotal([{ price: 20, qty: 1 }, { price: 3, qty: 4 }]));', expect: '32' },
              { label: 'discount at 100', append: 'console.log(cartTotal([{ price: 50, qty: 2 }]));', expect: '90' },
              { label: 'empty cart', append: 'console.log(cartTotal([]));', expect: '0' },
            ],
            hints: ['A const cannot be changed.', 'The loop runs one step too far.', 'Price times quantity, not plus.'],
          },
        },
      ],
    },
  ],
);
