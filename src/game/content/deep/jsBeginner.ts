import type { Deepening } from '../kit.ts';
import { lines, out, quiz, slide, spot, tokens, write } from '../kit.ts';

/** Runs a function call and prints the result (for tests). */
const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `console.log(${expr});`);

const IS_PRIME = 'function isPrime(n) {\n  for (let d = 2; d * d <= n; d++) {\n    if (n % d === 0) return false;\n  }\n  return true;\n}\n';
const AVERAGE = 'function average(marks) {\n  let total = 0;\n  for (const m of marks) total += m;\n  return total / marks.length;\n}\n';
const GRADE = 'function grade(avg) {\n  if (avg >= 80) return "A";\n  if (avg >= 65) return "B";\n  if (avg >= 50) return "C";\n  return "F";\n}\n';
const STUDENTS = 'const students = [\n  { name: "Ada", marks: [90, 80, 70] },\n  { name: "Max", marks: [60, 75, 45] },\n  { name: "Zoe", marks: [40, 55, 46] },\n];\n';

/** JavaScript Beginner, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const jsBeginnerDeep: Deepening = {
  title: 'JavaScript Basics in 14 Days',
  summary: 'The language of the web: printing, maths, text, decisions, loops, arrays, functions and objects, ending with a gradebook you build yourself.',
  extra: {
    1: {
      slides: [slide('console.log can show several things at once. Separate them with commas and it puts a space between them.', {
        kind: 'trace', code: 'console.log("Score:", 10);', steps: [{ line: 1, out: 'Score: 10', note: 'Text and a number, with a space added.' }],
      })],
      tasks: [
        quiz('Commas', 'What does this print?', 'console.log("I am", 11, "years old");', ['I am 11 years old', 'I am11years old', 'I am, 11, years old', 'An error'], 0, 'Commas separate the values, and console.log puts one space between them.'),
        spot('Missing bracket', 'Tap the line JavaScript cannot finish reading.', 'console.log("Hi";\nconsole.log("Bye");', 1, 'Line 1 opens a bracket but closes the line without closing it. Every ( needs a ).'),
        write('Two things, one line', 'Use ONE console.log with a comma to print: Level 5 (the text "Level" and the number 5).', '// one console.log\n', 'console.log("Level", 5);',
          [out('prints Level 5', 'Level 5')], ['console.log("Level", 5);', 'The comma adds the space for you.']),
      ],
    },
    2: {
      slides: [slide('Name variables so they say what they hold. Names can’t start with a digit or contain spaces, so join words with capitals: playerScore, bestTime.', {
        kind: 'boxes', boxes: [['playerScore', 'good'], ['2players', 'not allowed'], ['player score', 'not allowed']],
      })],
      tasks: [
        quiz('Good names', 'Which is a valid variable name?', undefined, ['2players', 'player score', 'playerScore', 'let'], 2, 'Names can’t start with a digit, can’t have spaces and can’t be a word JavaScript already uses, like let.'),
        quiz('Follow the boxes', 'What does this print?', 'let a = 4;\nlet b = a;\na = 10;\nconsole.log(b);', ['4', '10', '14', 'undefined'], 0, 'b got a copy of 4. Changing a afterwards does not change b.'),
        write('Swap', 'Swap the values so a holds "right" and b holds "left". Use a third variable called temp.', 'let a = "left";\nlet b = "right";\n// swap them here\n',
          'let a = "left";\nlet b = "right";\nlet temp = a;\na = b;\nb = temp;', [out('a and b are swapped', 'right left', undefined, 'console.log(a, b);')],
          ['First copy a into temp.', 'Then a = b; and b = temp;'], { teach: 'To swap two boxes you need a spare box, or one of the values gets lost.' }),
      ],
    },
    3: {
      slides: [slide('Text has handy tools. includes asks whether some text is inside, and slice(start, end) cuts out a piece (end not included).', {
        kind: 'boxes', boxes: [['"banana".includes("nan")', 'true'], ['"Bitborne".slice(0, 3)', '"Bit"'], ['"hi".toUpperCase()', '"HI"']],
      })],
      tasks: [
        quiz('includes', 'What does this print?', 'console.log("banana".includes("nan"));', ['true', 'false', '2', 'nan'], 0, '"nan" appears inside "banana", so includes gives true.'),
        quiz('slice', 'What does this print?', 'console.log("Bitborne".slice(0, 3));', ['Bit', 'Bitb', 'itb', 'Bi'], 0, 'slice(0, 3) takes positions 0, 1 and 2.'),
        write('Shout the name', 'Finish shout(name) so it returns the name in capitals with ! at the end.', 'function shout(name) {\n  return name;\n}\n',
          'function shout(name) {\n  return name.toUpperCase() + "!";\n}', [call('ada', 'shout("ada")', 'ADA!'), call('Max', 'shout("Max")', 'MAX!')],
          ['name.toUpperCase() gives the capitals.', 'Join "!" on the end with +.']),
      ],
    },
    4: {
      slides: [slide('In an if / else if chain only the FIRST true test runs. Put the most specific test first.', undefined,
        'if (t > 25) {\n  console.log("hot");\n} else if (t > 10) {\n  console.log("warm");\n} else {\n  console.log("cold");\n}')],
      tasks: [
        quiz('Order matters', 'What does this print?', 'const t = 30;\nif (t > 10) {\n  console.log("warm");\n} else if (t > 25) {\n  console.log("hot");\n} else {\n  console.log("cold");\n}',
          ['warm', 'hot', 'warm and hot', 'cold'], 0, 't > 10 is checked first and is true, so "hot" is never reached.'),
        spot('Text is not a number', 'This should print match but prints nothing. Tap the line.', 'const age = "12";\nif (age === 12) {\n  console.log("match");\n}', 2,
          '"12" is text and 12 is a number, and === needs the same type. Compare Number(age) === 12.'),
        write('Grade', 'Finish grade(score): "A" for 90 and up, "B" for 70 and up, "C" for 50 and up, otherwise "F".', 'function grade(score) {\n  return "F";\n}\n',
          'function grade(score) {\n  if (score >= 90) {\n    return "A";\n  } else if (score >= 70) {\n    return "B";\n  } else if (score >= 50) {\n    return "C";\n  } else {\n    return "F";\n  }\n}',
          [call('95', 'grade(95)', 'A'), call('70', 'grade(70)', 'B'), call('50', 'grade(50)', 'C'), call('10', 'grade(10)', 'F')],
          ['Check the highest grade first.', 'if, else if, else if, else.'], { kind: 'challenge' }),
      ],
    },
    5: {
      slides: [slide('The last part of a for loop can be any step: i += 2 jumps by two, and i-- counts down.', { kind: 'list', name: 'for (let i = 0; i < 10; i += 2)', items: ['0', '2', '4', '6', '8'] })],
      tasks: [
        quiz('Step of two', 'What is the LAST number this prints?', 'for (let i = 0; i < 10; i += 2) {\n  console.log(i);\n}', ['10', '8', '9', '2'], 1, 'It counts 0, 2, 4, 6, 8 and stops before 10.'),
        write('Liftoff', 'Finish liftoff(n): print n down to 1, one per line, then Liftoff!', 'function liftoff(n) {\n}\n',
          'function liftoff(n) {\n  for (let i = n; i >= 1; i--) {\n    console.log(i);\n  }\n  console.log("Liftoff!");\n}',
          [out('from 3', '3\n2\n1\nLiftoff!', undefined, 'liftoff(3);'), out('from 1', '1\nLiftoff!', undefined, 'liftoff(1);')], ['for (let i = n; i >= 1; i--)', 'Print Liftoff! after the loop.']),
        write('Sum to n', 'Finish sumTo(n): return 1 + 2 + … + n.', 'function sumTo(n) {\n  let total = 0;\n  return total;\n}\n',
          'function sumTo(n) {\n  let total = 0;\n  for (let i = 1; i <= n; i++) {\n    total += i;\n  }\n  return total;\n}',
          [call('to 4', 'sumTo(4)', '10'), call('to 10', 'sumTo(10)', '55')], ['Loop i from 1 to n.', 'total += i; inside the loop.']),
      ],
    },
    6: {
      slides: [slide('Arrays can grow. push adds an item to the end and .length tells you how many there are now.', {
        kind: 'trace', code: 'const bag = ["key"];\nbag.push("map");\nconsole.log(bag.length);',
        steps: [{ line: 1, vars: [['bag', '["key"]']] }, { line: 2, vars: [['bag', '["key", "map"]']] }, { line: 3, out: '2' }],
      })],
      tasks: [
        quiz('push', 'What does this print?', 'const bag = ["key"];\nbag.push("map");\nbag.push("rope");\nconsole.log(bag.length);', ['1', '2', '3', 'rope'], 2, 'Two items were pushed onto one, so there are three.'),
        spot('One too far', 'Tap the line that prints undefined.', 'const pets = ["cat", "dog", "owl"];\nconsole.log(pets[3]);', 2, 'Positions go 0, 1, 2. pets[3] does not exist; the last one is pets[2].'),
        write('Average', 'Finish average(nums): return the average of the numbers.', 'function average(nums) {\n  return 0;\n}\n',
          'function average(nums) {\n  let total = 0;\n  for (let i = 0; i < nums.length; i++) {\n    total += nums[i];\n  }\n  return total / nums.length;\n}',
          [call('2, 4, 6', 'average([2, 4, 6])', '4'), call('1 and 2', 'average([1, 2])', '1.5')], ['Add them all up with a loop.', 'Divide by nums.length.']),
      ],
    },
  },
  days: [
    // ───────────────────────── Numbers and maths ─────────────────────────
    {
      title: 'Numbers and maths', key: 8,
      lesson: [
        slide('JavaScript has + - * / for maths, ** for powers, and % for the remainder after dividing.', { kind: 'boxes', boxes: [['7 / 2', '3.5'], ['7 % 2', '1'], ['2 ** 3', '8']] }),
        slide('Brackets go first, then * and /, then + and -, just like in maths class.', undefined, 'console.log(2 + 3 * 4);   // 14\nconsole.log((2 + 3) * 4); // 20'),
        slide('Math has ready-made helpers: Math.round to the nearest whole number, Math.floor down, Math.ceil up, Math.max and Math.min to pick.', undefined,
          'Math.round(2.6)    // 3\nMath.floor(2.6)    // 2\nMath.ceil(2.1)     // 3\nMath.max(4, 9, 1)  // 9'),
        slide('Text that looks like a number is still text. Number("5") turns it into a real number.', {
          kind: 'trace', code: 'const a = "5";\nconsole.log(a + 1);\nconsole.log(Number(a) + 1);',
          steps: [{ line: 2, out: '51', note: 'Text joins.' }, { line: 3, out: '6', note: 'Now it is a number.' }],
        }),
      ],
      tasks: [
        quiz('Remainder', 'What does this print?', 'console.log(17 % 5);', ['3', '2', '3.4', '12'], 1, '17 is 5 × 3 + 2, so the remainder is 2.',
          { teach: { text: '% gives the remainder after dividing. It is perfect for checking even and odd numbers.', code: 'console.log(10 % 3); // 1' } }),
        quiz('Which first?', 'What does this print?', 'console.log(10 - 2 * 3);', ['24', '4', '16', '6'], 1, 'Times goes first: 2 * 3 is 6, then 10 - 6 is 4.'),
        quiz('Round down', 'What does this print?', 'console.log(Math.floor(7.9));', ['8', '7', '7.9', '0.9'], 1, 'Math.floor always rounds down.'),
        quiz('Text plus one', 'What does this print?', 'const n = "4";\nconsole.log(n + 1);', ['5', '41', '4 1', 'An error'], 1, 'n holds text, so + joins: "4" and 1 make "41".'),
        tokens('Make it a number', 'Turn the text "12" into a number and add 3.', ['Number(', '"12"', ')', '+ 3'], ['String(', '+ "3"'], 'Number() converts text into a number, then + adds.'),
        spot('Joined, not added', 'This should print 15 but prints 105. Tap the line that causes it.', 'const a = "10";\nconst b = 5;\nconsole.log(a + b);', 1,
          'a holds the text "10", so + joins. Write const a = 10; without quotes.'),
        write('Pizza slices', 'Finish leftover(slices, people): everyone gets the same whole number of slices. Return how many slices are left over.', 'function leftover(slices, people) {\n  return 0;\n}\n',
          'function leftover(slices, people) {\n  return slices % people;\n}', [call('8 for 3', 'leftover(8, 3)', '2'), call('9 for 3', 'leftover(9, 3)', '0')],
          ['What is left after sharing equally is the remainder.', 'return slices % people;']),
        write('Round the price', 'Finish roundPrice(p): return the price rounded to the nearest whole number.', 'function roundPrice(p) {\n  return p;\n}\n',
          'function roundPrice(p) {\n  return Math.round(p);\n}', [call('4.6', 'roundPrice(4.6)', '5'), call('4.4', 'roundPrice(4.4)', '4')], ['Math.round(p)']),
        write('Biggest of three', 'Finish biggest(a, b, c) using Math.max.', 'function biggest(a, b, c) {\n  return a;\n}\n',
          'function biggest(a, b, c) {\n  return Math.max(a, b, c);\n}', [call('3, 9, 4', 'biggest(3, 9, 4)', '9'), call('1, 2, 8', 'biggest(1, 2, 8)', '8')], ['Math.max takes as many numbers as you like.']),
        write('Minutes and seconds', 'Finish clock(total): turn seconds into text like "2:05" (125 seconds). Seconds always have two digits.', 'function clock(total) {\n  return "";\n}\n',
          'function clock(total) {\n  const m = Math.floor(total / 60);\n  const s = total % 60;\n  let secs = String(s);\n  if (s < 10) {\n    secs = "0" + s;\n  }\n  return m + ":" + secs;\n}',
          [call('125', 'clock(125)', '2:05'), call('60', 'clock(60)', '1:00'), call('59', 'clock(59)', '0:59')],
          ['Whole minutes: Math.floor(total / 60).', 'Seconds left over: total % 60.', 'If the seconds are under 10, put a "0" in front.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Logic ─────────────────────────
    {
      title: 'AND, OR and NOT', key: 9,
      lesson: [
        slide('&& means AND: both sides must be true. || means OR: at least one side must be true. ! means NOT: it flips true and false.', {
          kind: 'boxes', boxes: [['true && false', 'false'], ['true || false', 'true'], ['!true', 'false']],
        }),
        slide('Combine tests to make decisions with more than one condition.', undefined, 'if (age >= 8 && height >= 120) {\n  console.log("You can ride!");\n}'),
        slide('The ternary operator is a one-line if / else: test ? valueIfTrue : valueIfFalse.', {
          kind: 'trace', code: 'const score = 72;\nconst result = score >= 50 ? "pass" : "fail";\nconsole.log(result);',
          steps: [{ line: 1, vars: [['score', '72']] }, { line: 2, vars: [['score', '72'], ['result', '"pass"']], note: '72 >= 50 is true, so the first value is picked.' }, { line: 3, out: 'pass' }],
        }),
        slide('Some values count as false in a test: 0, "" (empty text), null, undefined and NaN. Everything else counts as true.', { kind: 'list', name: 'count as false', items: ['false', '0', '""', 'null', 'undefined', 'NaN'] }),
      ],
      tasks: [
        quiz('AND', 'What does this print?', 'const a = 5;\nconsole.log(a > 2 && a < 4);', ['true', 'false', '5', 'An error'], 1, '5 > 2 is true but 5 < 4 is false, and AND needs both.',
          { teach: { text: '&& is AND, || is OR and ! is NOT. They combine true/false tests.', code: 'console.log(true && false); // false\nconsole.log(true || false); // true' } }),
        quiz('OR', 'What does this print?', 'const day = "Sat";\nconsole.log(day === "Sat" || day === "Sun");', ['true', 'false', 'Sat', 'Sun'], 0, 'The first test is true, and OR only needs one.'),
        quiz('NOT', 'What does this print?', 'const raining = false;\nconsole.log(!raining);', ['true', 'false', 'undefined', '!false'], 0, '! flips false to true.'),
        quiz('Ternary', 'What does this print?', 'const n = 7;\nconsole.log(n % 2 === 0 ? "even" : "odd");', ['even', 'odd', 'true', '7'], 1, '7 % 2 is 1, so the test is false and the second value is used.'),
        quiz('Empty text', 'What does this print?', 'const name = "";\nif (name) {\n  console.log("Hi " + name);\n} else {\n  console.log("No name");\n}', ['Hi', 'No name', 'Hi undefined', 'An error'], 1, 'Empty text counts as false in a test.'),
        spot('AND or OR?', 'This should print Weekend! for a Sunday but never does. Tap the line.', 'const day = "Sun";\nif (day === "Sat" && day === "Sun") {\n  console.log("Weekend!");\n}', 2,
          'A day can’t be Saturday AND Sunday at once. Use || (OR).'),
        tokens('Ride check', 'Build the test: at least 8 years old AND at least 120 cm tall.', ['age >= 8', '&&', 'height >= 120'], ['||', 'age > 8'], 'Both must be true, so use &&. "At least 8" means >= 8.'),
        write('Can ride', 'Finish canRide(age, height): true only if age is at least 8 AND height is at least 120.', 'function canRide(age, height) {\n  return false;\n}\n',
          'function canRide(age, height) {\n  return age >= 8 && height >= 120;\n}', [call('10, 130', 'canRide(10, 130)', 'true'), call('7, 130', 'canRide(7, 130)', 'false'), call('9, 110', 'canRide(9, 110)', 'false')],
          ['A test is already true or false: return it directly.', 'return age >= 8 && height >= 120;']),
        write('Weekend', 'Finish isWeekend(day): true for "Sat" or "Sun", false for any other day.', 'function isWeekend(day) {\n  return false;\n}\n',
          'function isWeekend(day) {\n  return day === "Sat" || day === "Sun";\n}', [call('Sat', 'isWeekend("Sat")', 'true'), call('Sun', 'isWeekend("Sun")', 'true'), call('Mon', 'isWeekend("Mon")', 'false')],
          ['Use || between two === tests.']),
        write('Leap year', 'Finish isLeap(year). A year is a leap year if it divides by 4, except years that divide by 100 are not, unless they also divide by 400.', 'function isLeap(year) {\n  return false;\n}\n',
          'function isLeap(year) {\n  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;\n}',
          [call('2024', 'isLeap(2024)', 'true'), call('1900', 'isLeap(1900)', 'false'), call('2000', 'isLeap(2000)', 'true'), call('2023', 'isLeap(2023)', 'false')],
          ['"Divides by 4" is year % 4 === 0.', '(divides by 4 AND not by 100) OR divides by 400.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── While loops ─────────────────────────
    {
      title: 'While loops, break and continue', key: 10,
      lesson: [
        slide('A while loop repeats as long as its test is true. Use it when you don’t know in advance how many rounds you need.', {
          kind: 'trace', code: 'let n = 1;\nwhile (n < 20) {\n  n = n * 2;\n}\nconsole.log(n);',
          steps: [{ line: 1, vars: [['n', '1']] }, { line: 3, vars: [['n', '2']] }, { line: 3, vars: [['n', '4']] }, { line: 3, vars: [['n', '8']] }, { line: 3, vars: [['n', '16']] },
            { line: 3, vars: [['n', '32']], note: 'Now 32 < 20 is false, so the loop stops.' }, { line: 5, out: '32' }],
        }),
        slide('break leaves a loop straight away. continue skips the rest of this round and moves on to the next one.', undefined,
          'for (let i = 1; i <= 5; i++) {\n  if (i === 2) continue; // skip 2\n  if (i === 4) break;    // stop at 4\n  console.log(i);        // prints 1, then 3\n}'),
        slide('Something inside the loop must move it towards the end, or it runs forever.', undefined, 'let lives = 3;\nwhile (lives > 0) {\n  lives--; // without this the loop never ends\n}'),
      ],
      tasks: [
        quiz('How many rounds?', 'How many times does this print tick?', 'let t = 3;\nwhile (t > 0) {\n  console.log("tick");\n  t--;\n}', ['2', '3', '4', 'Forever'], 1, 't goes 3, 2, 1, then 0 stops the loop: three rounds.',
          { teach: { text: 'while (test) { … } repeats while the test is true.', code: 'let n = 3;\nwhile (n > 0) {\n  n--;\n}' } }),
        quiz('break', 'What is the LAST number this prints?', 'for (let i = 1; i <= 10; i++) {\n  if (i === 4) break;\n  console.log(i);\n}', ['3', '4', '10', '1'], 0, 'When i reaches 4 the loop stops before printing it.'),
        quiz('continue', 'What does this print?', 'let s = "";\nfor (let i = 1; i <= 5; i++) {\n  if (i % 2 === 0) continue;\n  s += i;\n}\nconsole.log(s);', ['135', '12345', '24', '15'], 0, 'Even numbers are skipped, and the odd ones are joined into the text.'),
        quiz('Never starts', 'How many times does the loop body run?', 'let x = 10;\nwhile (x < 5) {\n  x++;\n}', ['0', '5', '10', 'Forever'], 0, '10 < 5 is false from the start, so the body never runs.'),
        spot('Forever', 'Tap the line that makes this loop run forever.', 'let n = 5;\nwhile (n > 0) {\n  console.log(n);\n  n++;\n}', 4, 'n++ makes n bigger, so n > 0 stays true. It should be n--.'),
        lines('Doubling', 'Keep doubling money (starting at 1) until it is 100 or more, then print it.', ['let money = 1;', 'while (money < 100) {', '  money = money * 2;', '}', 'console.log(money);'], ['while (money > 100) {'],
          'The loop runs while money is still under 100.'),
        write('Halvings', 'Finish halvings(n): how many times can you halve n (rounding down) before it reaches 1?', 'function halvings(n) {\n  let count = 0;\n  return count;\n}\n',
          'function halvings(n) {\n  let count = 0;\n  while (n > 1) {\n    n = Math.floor(n / 2);\n    count++;\n  }\n  return count;\n}',
          [call('16', 'halvings(16)', '4'), call('1', 'halvings(1)', '0'), call('10', 'halvings(10)', '3')], ['while (n > 1)', 'n = Math.floor(n / 2); then count++.']),
        write('First multiple', 'Finish firstMultiple(n, start): the first number at or after start that divides evenly by n.', 'function firstMultiple(n, start) {\n  return start;\n}\n',
          'function firstMultiple(n, start) {\n  let x = start;\n  while (x % n !== 0) {\n    x++;\n  }\n  return x;\n}',
          [call('7 from 20', 'firstMultiple(7, 20)', '21'), call('5 from 15', 'firstMultiple(5, 15)', '15'), call('3 from 10', 'firstMultiple(3, 10)', '12')], ['Start at start and add 1 while it doesn’t divide evenly.']),
        write('Count digits', 'Finish countDigits(n) for a positive whole number, using a while loop that divides by 10.', 'function countDigits(n) {\n  return 0;\n}\n',
          'function countDigits(n) {\n  let count = 0;\n  while (n > 0) {\n    n = Math.floor(n / 10);\n    count++;\n  }\n  return count;\n}',
          [call('7', 'countDigits(7)', '1'), call('12345', 'countDigits(12345)', '5'), call('100', 'countDigits(100)', '3')], ['Each Math.floor(n / 10) removes one digit.', 'Count rounds until n is 0.']),
        write('Guess the number', 'Finish game(secret, guesses): go through the guesses in order. Print higher if a guess is too low, lower if too high, and "got it in N" when correct (N = guesses used), then stop.',
          'function game(secret, guesses) {\n}\n',
          'function game(secret, guesses) {\n  let i = 0;\n  while (i < guesses.length) {\n    const g = guesses[i];\n    i++;\n    if (g === secret) {\n      console.log("got it in " + i);\n      break;\n    }\n    console.log(g < secret ? "higher" : "lower");\n  }\n}',
          [out('three tries', 'higher\nlower\ngot it in 3', undefined, 'game(7, [3, 9, 7, 1]);'), out('first try', 'got it in 1', undefined, 'game(4, [4]);')],
          ['Loop through the guesses with a counter.', 'When a guess is right, print and break.', 'Otherwise print higher or lower.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Functions ─────────────────────────
    {
      title: 'Functions', key: 11,
      lesson: [
        slide('A function is a named recipe. Define it once, then call it as many times as you like.', undefined, 'function greet(name) {\n  console.log("Hello, " + name);\n}\ngreet("Ada");\ngreet("Max");'),
        slide('return hands a value back to whoever called the function. Nothing after return runs.', {
          kind: 'trace', code: 'function double(n) {\n  return n * 2;\n}\nconst x = double(4);\nconsole.log(x);',
          steps: [{ line: 4, note: 'Call double with n = 4.' }, { line: 2, vars: [['n', '4']], note: 'Hand back 8.' }, { line: 4, vars: [['x', '8']] }, { line: 5, out: '8' }],
        }),
        slide('A parameter can have a default value, used when the caller leaves it out.', undefined, 'function hello(name = "friend") {\n  return "Hi " + name;\n}\nhello();      // "Hi friend"\nhello("Zoe"); // "Hi Zoe"'),
        slide('Arrow functions are a short way to write small functions.', undefined, 'const square = n => n * n;\nconst add = (a, b) => a + b;\nconsole.log(square(5), add(2, 3)); // 25 5'),
      ],
      tasks: [
        quiz('Print or return?', 'What does this print?', 'function f() {\n  return 5;\n  console.log("hi");\n}\nconsole.log(f());', ['5', 'hi', 'hi and then 5', 'undefined'], 0, 'return ends the function at once, so "hi" is never printed.',
          { teach: { text: 'return sends a value back from a function and ends it.', code: 'function add(a, b) {\n  return a + b;\n}' } }),
        quiz('No return', 'What does this print?', 'function add(a, b) {\n  a + b;\n}\nconsole.log(add(2, 3));', ['5', 'undefined', '23', 'An error'], 1, 'Without return a function hands back undefined.'),
        quiz('Default', 'What does this print?', 'function hi(name = "friend") {\n  return "Hi " + name;\n}\nconsole.log(hi());', ['Hi', 'Hi undefined', 'Hi friend', 'An error'], 2, 'No name was given, so the default "friend" is used.'),
        quiz('Arrow', 'What does this print?', 'const triple = n => n * 3;\nconsole.log(triple(4));', ['7', '12', '43', 'n * 3'], 1, 'triple(4) is 4 * 3.'),
        spot('Forgot to return', 'area(3, 4) should be 12, but this prints undefined. Tap the line that needs fixing.', 'function area(w, h) {\n  const a = w * h;\n}\nconsole.log(area(3, 4));', 2,
          'a is worked out but never handed back. Write return w * h; instead.'),
        tokens('An arrow', 'Write an arrow function called half that returns n divided by 2.', ['const half', '=', 'n', '=>', 'n / 2', ';'], ['function', 'return'], 'name = parameter => result.'),
        write('Celsius to Fahrenheit', 'Finish toF(c): return c * 9 / 5 + 32.', 'function toF(c) {\n}\n', 'function toF(c) {\n  return c * 9 / 5 + 32;\n}',
          [call('0', 'toF(0)', '32'), call('100', 'toF(100)', '212'), call('-40', 'toF(-40)', '-40')], ['return c * 9 / 5 + 32;']),
        write('Greeting', 'Finish greet(name, time): return "Good TIME, NAME!" and use "morning" when time is left out.', 'function greet(name, time) {\n  return "";\n}\n',
          'function greet(name, time = "morning") {\n  return "Good " + time + ", " + name + "!";\n}', [call('with a time', 'greet("Ada", "evening")', 'Good evening, Ada!'), call('default', 'greet("Max")', 'Good morning, Max!')],
          ['Give time a default: time = "morning".', 'Join the pieces with +.']),
        write('Is it prime?', 'Finish isPrime(n): true if n (2 or more) divides evenly only by 1 and itself.', 'function isPrime(n) {\n  return false;\n}\n', IS_PRIME,
          [call('7', 'isPrime(7)', 'true'), call('12', 'isPrime(12)', 'false'), call('2', 'isPrime(2)', 'true'), call('9', 'isPrime(9)', 'false')],
          ['Try every divisor d from 2 while d * d <= n.', 'If n % d === 0 it is not prime.']),
        write('Count the primes', 'Finish countPrimes(n): how many primes are there from 2 to n? isPrime is written for you.', IS_PRIME + '\nfunction countPrimes(n) {\n  return 0;\n}\n',
          IS_PRIME + '\nfunction countPrimes(n) {\n  let count = 0;\n  for (let i = 2; i <= n; i++) {\n    if (isPrime(i)) count++;\n  }\n  return count;\n}',
          [call('to 10', 'countPrimes(10)', '4'), call('to 20', 'countPrimes(20)', '8')], ['Loop i from 2 to n.', 'Call isPrime(i) and count the trues.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Objects ─────────────────────────
    {
      title: 'Objects', key: 12,
      lesson: [
        slide('An object groups related values under names called keys.', { kind: 'boxes', boxes: [['name', '"Ada"'], ['level', '3'], ['alive', 'true']] },
          'const hero = { name: "Ada", level: 3, alive: true };'),
        slide('Read a key with a dot, or with square brackets and the key as text. Change or add a key the same way.', {
          kind: 'trace', code: 'const hero = { name: "Ada", level: 3 };\nhero.level = 4;\nhero.coins = 10;\nconsole.log(hero["level"], hero.coins);',
          steps: [{ line: 1, vars: [['hero', '{ name: "Ada", level: 3 }']] }, { line: 2, vars: [['hero', '{ name: "Ada", level: 4 }']] },
            { line: 3, vars: [['hero', '{ name: "Ada", level: 4, coins: 10 }']], note: 'A new key is added.' }, { line: 4, out: '4 10' }],
        }),
        slide('for…in goes through every key of an object.', undefined, 'const prices = { apple: 2, pear: 3 };\nfor (const fruit in prices) {\n  console.log(fruit, prices[fruit]);\n}'),
        slide('An array of objects is how real apps keep lists of things: players, products, messages.', undefined,
          'const players = [\n  { name: "Ada", score: 7 },\n  { name: "Max", score: 9 },\n];\nconsole.log(players[1].name); // Max'),
      ],
      tasks: [
        quiz('Read a key', 'What does this print?', 'const pet = { name: "Rex", age: 3 };\nconsole.log(pet.name);', ['Rex', '3', 'name', 'pet'], 0, 'pet.name reads the value stored under the key name.',
          { teach: { text: 'An object stores values under keys. Read them with object.key.', code: 'const pet = { name: "Rex" };\nconsole.log(pet.name);' } }),
        quiz('Missing key', 'What does this print?', 'const pet = { name: "Rex" };\nconsole.log(pet.colour);', ['null', 'undefined', 'Rex', 'An error'], 1, 'Reading a key that isn’t there gives undefined, not an error.'),
        quiz('Brackets', 'What does this print?', 'const scores = { ada: 7, max: 9 };\nconst who = "max";\nconsole.log(scores[who]);', ['7', '9', 'undefined', 'who'], 1, 'scores[who] uses the VALUE of who ("max") as the key.'),
        quiz('Array of objects', 'What does this print?', 'const team = [{ n: "A", s: 3 }, { n: "B", s: 5 }];\nconsole.log(team[1].s + team[0].s);', ['8', '35', 'B', '53'], 0, 'team[1].s is 5 and team[0].s is 3: both numbers, so they add up to 8.'),
        spot('Dot with a variable', 'This should print 9 but prints undefined. Tap the line.', 'const scores = { ada: 7, max: 9 };\nconst who = "max";\nconsole.log(scores.who);', 3,
          'scores.who looks for a key literally called "who". Use scores[who].'),
        lines('Update a book', 'Make a book object, change its pages to 320, then print its title.', ['const book = { title: "Dune", pages: 300 };', 'book.pages = 320;', 'console.log(book.title);'], ['book = { pages: 320 };'],
          'You can change one key without rebuilding the whole object.'),
        write('Describe', 'Finish describe(p): return "NAME is AGE" for an object like { name: "Ada", age: 11 }.', 'function describe(p) {\n  return "";\n}\n',
          'function describe(p) {\n  return p.name + " is " + p.age;\n}', [call('Ada', 'describe({ name: "Ada", age: 11 })', 'Ada is 11'), call('Max', 'describe({ name: "Max", age: 9 })', 'Max is 9')], ['p.name and p.age']),
        write('Total value', 'Finish total(prices): add up every value in an object like { apple: 2, pear: 3 }.', 'function total(prices) {\n  let sum = 0;\n  return sum;\n}\n',
          'function total(prices) {\n  let sum = 0;\n  for (const key in prices) {\n    sum += prices[key];\n  }\n  return sum;\n}',
          [call('two fruits', 'total({ apple: 2, pear: 3 })', '5'), call('three', 'total({ a: 1, b: 10, c: 100 })', '111')], ['for (const key in prices)', 'sum += prices[key];']),
        write('Top scorer', 'Finish best(players): return the name of the player with the highest score.', 'function best(players) {\n  return "";\n}\n',
          'function best(players) {\n  let top = players[0];\n  for (let i = 1; i < players.length; i++) {\n    if (players[i].score > top.score) top = players[i];\n  }\n  return top.name;\n}',
          [call('three players', 'best([{ name: "Ada", score: 7 }, { name: "Max", score: 9 }, { name: "Zoe", score: 4 }])', 'Max'), call('first is best', 'best([{ name: "Kai", score: 10 }, { name: "Lu", score: 2 }])', 'Kai')],
          ['Remember the best player so far.', 'Replace it when you find a higher score.']),
        write('Count by colour', 'Finish countColours(items): return an object counting how many items have each colour. Each item looks like { colour: "red" }.', 'function countColours(items) {\n  return {};\n}\n',
          'function countColours(items) {\n  const counts = {};\n  for (let i = 0; i < items.length; i++) {\n    const c = items[i].colour;\n    if (counts[c] === undefined) counts[c] = 0;\n    counts[c]++;\n  }\n  return counts;\n}',
          [call('three items', 'JSON.stringify(countColours([{ colour: "red" }, { colour: "blue" }, { colour: "red" }]))', '{"red":2,"blue":1}')],
          ['Start with an empty object.', 'If a colour isn’t a key yet, set it to 0 first.', 'Then add 1.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Array tools ─────────────────────────
    {
      title: 'Array tools', key: 13,
      lesson: [
        slide('for…of walks through the items of an array one by one, without counting positions.', undefined, 'const pets = ["cat", "dog"];\nfor (const pet of pets) {\n  console.log(pet);\n}'),
        slide('push adds to the end and pop takes from the end. unshift adds to the front and shift takes from the front.', {
          kind: 'list', name: 'queue = ["A", "B"]', items: ['queue.push("C")  →  ["A", "B", "C"]', 'queue.shift()  →  ["B", "C"]'],
        }),
        slide('includes asks "is it in there?". indexOf tells you where it is, or gives -1 if it isn’t there.', { kind: 'boxes', boxes: [['["a", "b"].includes("b")', 'true'], ['["a", "b"].indexOf("z")', '-1']] }),
        slide('split cuts text into an array. join glues an array back into text.', {
          kind: 'trace', code: 'const words = "red,green,blue".split(",");\nconsole.log(words.length);\nconsole.log(words.join(" + "));',
          steps: [{ line: 1, vars: [['words', '["red", "green", "blue"]']] }, { line: 2, out: '3' }, { line: 3, out: 'red + green + blue' }],
        }),
      ],
      tasks: [
        quiz('for…of', 'What does this print?', 'let s = 0;\nfor (const n of [2, 4, 6]) {\n  s += n;\n}\nconsole.log(s);', ['12', '246', '6', '3'], 0, 'n is each number in turn: 2 + 4 + 6.',
          { teach: { text: 'for (const item of array) gives you each item in turn.', code: 'for (const n of [1, 2, 3]) {\n  console.log(n);\n}' } }),
        quiz('pop', 'What does this print?', 'const a = [1, 2, 3];\nconst last = a.pop();\nconsole.log(last, a.length);', ['3 2', '3 3', '1 2', '2 3'], 0, 'pop removes and returns the last item, leaving two.'),
        quiz('indexOf', 'What does this print?', 'console.log(["red", "green"].indexOf("blue"));', ['0', '-1', 'undefined', '2'], 1, '"blue" isn’t in the array, so indexOf gives -1.'),
        quiz('split', 'What does this print?', 'console.log("a-b-c".split("-").length);', ['3', '5', '1', '2'], 0, 'Cutting at each - gives ["a", "b", "c"].'),
        quiz('shift', 'What does this print?', 'const queue = ["Ada", "Max", "Zoe"];\nqueue.shift();\nconsole.log(queue[0]);', ['Ada', 'Max', 'Zoe', 'undefined'], 1, 'shift removes Ada from the front, so Max is first now.'),
        spot('Wrong loop', 'This should print each pet, but prints 0, 1, 2. Tap the line.', 'const pets = ["cat", "dog", "owl"];\nfor (const p in pets) {\n  console.log(p);\n}', 2,
          'for…in gives the positions. Use for…of to get the items.'),
        tokens('Glue it', 'Join the words array into one piece of text with spaces between.', ['words', '.join(', '" "', ')'], ['.split(', '.push('], 'join glues the items together with the text you give it.'),
        write('Reverse words', 'Finish reverseWords(text): return the words in the opposite order, separated by spaces.', 'function reverseWords(text) {\n  return text;\n}\n',
          'function reverseWords(text) {\n  const result = [];\n  for (const w of text.split(" ")) {\n    result.unshift(w);\n  }\n  return result.join(" ");\n}',
          [call('three words', 'reverseWords("I like cats")', 'cats like I'), call('two words', 'reverseWords("hello world")', 'world hello')], ['split(" ") makes the array of words.', 'unshift puts each word at the front.', 'join(" ") glues them back.']),
        write('Shopping list', 'Finish addItem(list, item): add item to the end only if it isn’t in the list already, then return the list.', 'function addItem(list, item) {\n  return list;\n}\n',
          'function addItem(list, item) {\n  if (!list.includes(item)) {\n    list.push(item);\n  }\n  return list;\n}',
          [call('new item', 'addItem(["milk"], "eggs").join(",")', 'milk,eggs'), call('already there', 'addItem(["milk", "eggs"], "milk").join(",")', 'milk,eggs')], ['!list.includes(item) means "not in the list".', 'Then push it.']),
        write('Longest word', 'Finish longest(text): return the longest word (the first one if there’s a tie).', 'function longest(text) {\n  return "";\n}\n',
          'function longest(text) {\n  let best = "";\n  for (const w of text.split(" ")) {\n    if (w.length > best.length) best = w;\n  }\n  return best;\n}',
          [call('fox', 'longest("a quick brown fox")', 'quick'), call('tie', 'longest("cat dog")', 'cat')], ['Keep the longest so far.', 'Only replace it when a word is strictly longer.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: the gradebook', key: 14,
      lesson: [
        slide('Today you build a real program: a gradebook that works out each student’s average and grade, and finds the best student.'),
        slide('Big programs are made of small functions. Write one, test it, then build the next on top of it.', { kind: 'list', name: 'the plan', items: ['average(marks)', 'grade(avg)', 'report(student)', 'bestStudent(students)'] }),
        slide('The data lives in an array of objects, one per student.', undefined, STUDENTS),
      ],
      tasks: [
        quiz('Plan first', 'Why split a program into small functions?', undefined, ['It runs faster', 'Each part can be written and tested on its own', 'JavaScript requires it', 'It uses less memory'], 1,
          'Small pieces are easy to check. When one is right, you can build on it without worrying.', { teach: 'Programmers break big problems into small functions and test each one before moving on.' }),
        write('Step 1: average', 'Finish average(marks): the average of an array of numbers.', 'function average(marks) {\n  return 0;\n}\n', AVERAGE,
          [call('90, 80, 70', 'average([90, 80, 70])', '80'), call('60, 75, 45', 'average([60, 75, 45])', '60')], ['Add them with for…of.', 'Divide by marks.length.']),
        write('Step 2: grade', 'Finish grade(avg): "A" for 80 and up, "B" for 65 and up, "C" for 50 and up, otherwise "F".', 'function grade(avg) {\n  return "F";\n}\n', GRADE,
          [call('80', 'grade(80)', 'A'), call('70', 'grade(70)', 'B'), call('50', 'grade(50)', 'C'), call('49', 'grade(49)', 'F')], ['Test the highest grade first.', 'Each if can return straight away.']),
        quiz('Rounding', 'What does this print?', 'console.log(Math.round(72.5));', ['72', '73', '72.5', '70'], 1, 'Math.round rounds .5 up.'),
        write('Step 3: report line', 'Finish report(s): return "NAME: AVERAGE (GRADE)" with the average rounded. average and grade are written for you.',
          AVERAGE + GRADE + '\nfunction report(s) {\n  return "";\n}\n',
          AVERAGE + GRADE + '\nfunction report(s) {\n  const avg = Math.round(average(s.marks));\n  return s.name + ": " + avg + " (" + grade(avg) + ")";\n}',
          [call('Ada', 'report({ name: "Ada", marks: [90, 80, 70] })', 'Ada: 80 (A)'), call('Max', 'report({ name: "Max", marks: [60, 75, 45] })', 'Max: 60 (C)')],
          ['const avg = Math.round(average(s.marks));', 'Join name, ": ", avg, " (", grade, ")".']),
        spot('Shared total', 'The first average is right but the second comes out wrong. Tap the line that causes it.', 'let total = 0;\nfunction average(marks) {\n  for (const m of marks) total += m;\n  return total / marks.length;\n}', 1,
          'total lives outside the function, so it keeps growing from one call to the next. Create it inside the function.'),
        write('Step 4: best student', 'Finish bestStudent(students): the name of the student with the highest average. average is written for you.', AVERAGE + '\nfunction bestStudent(students) {\n  return "";\n}\n',
          AVERAGE + '\nfunction bestStudent(students) {\n  let best = students[0];\n  for (const s of students) {\n    if (average(s.marks) > average(best.marks)) best = s;\n  }\n  return best.name;\n}',
          [call('Max wins', 'bestStudent([{ name: "Ada", marks: [50] }, { name: "Max", marks: [90, 80] }])', 'Max'), call('Ada wins', 'bestStudent([{ name: "Ada", marks: [99] }, { name: "Max", marks: [10] }])', 'Ada')],
          ['Start with the first student as the best.', 'Compare averages as you go.']),
        lines('Print every report', 'Print a report line for every student.', ['for (const s of students) {', '  console.log(report(s));', '}'], ['for (const s in students) {'], 'for…of gives each student object; for…in would give positions.'),
        quiz('Class average', 'What does this print?', 'const avgs = [80, 60, 70];\nlet t = 0;\nfor (const a of avgs) t += a;\nconsole.log(t / avgs.length);', ['70', '210', '3', '60'], 0, '210 divided by 3 is 70.'),
        write('The whole gradebook', 'Print a report line for every student, then "Best: NAME", then "Passed: N/TOTAL" (passing means a rounded average of 50 or more).',
          STUDENTS + '\n// build the whole program here\n',
          STUDENTS + AVERAGE + GRADE +
            'function report(s) {\n  const avg = Math.round(average(s.marks));\n  return s.name + ": " + avg + " (" + grade(avg) + ")";\n}\n' +
            'let best = students[0];\nlet passed = 0;\nfor (const s of students) {\n  console.log(report(s));\n  if (average(s.marks) > average(best.marks)) best = s;\n  if (Math.round(average(s.marks)) >= 50) passed++;\n}\nconsole.log("Best: " + best.name);\nconsole.log("Passed: " + passed + "/" + students.length);',
          [out('the class', 'Ada: 80 (A)\nMax: 60 (C)\nZoe: 47 (F)\nBest: Ada\nPassed: 2/3')],
          ['Reuse average, grade and report from the steps.', 'One loop can print, track the best and count passes.', 'Print Best and Passed after the loop.'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 2, 8, 3, 4, 9, 5, 10, 6, 13, 11, 12, 14, 7],
};
