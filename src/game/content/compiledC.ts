/**
 * C Foundations. C needs a compiler, which can't run in the browser, so tasks are graded on the
 * device: predict-the-output quizzes, block coding and spot-the-bug. The boss is a gauntlet.
 */
import { defineRoadmap } from './types.ts';
import { gauntlet, lines, q, quiz, s, slide, spot, tokens } from './kit.ts';

const MAIN = '#include <stdio.h>\n\nint main(void) {\n    printf("Hello\\n");\n    return 0;\n}';

export const cBeginner = defineRoadmap(
  'c', 'beginner', 'C Foundations',
  'The language underneath almost everything: types, printf, input, conditions, loops, arrays and functions.',
  [
    // ── Day 1 ──
    {
      title: 'Hello, C',
      lesson: [
        slide('C is one of the oldest and fastest languages. Operating systems, game engines and even other languages are written in it.'),
        slide('Every C program starts running in a function called main. The code inside its curly brackets runs from top to bottom.', {
          kind: 'trace', code: MAIN,
          steps: [{ line: 3, note: 'The program starts at main.' }, { line: 4, out: 'Hello', note: 'printf prints. \\n ends the line.' }, { line: 5, note: 'return 0 means "finished OK".' }],
        }),
        slide('#include <stdio.h> brings in the printing tools, like printf. Without it, C does not know what printf is.'),
        slide('Every statement ends with a semicolon. Forgetting one is the most common C mistake!', { kind: 'boxes', boxes: [['statement', 'printf("Hi\\n");'], ['ends with', ';']] }),
      ],
      tasks: [
        quiz('The shape of a program', 'Where does a C program start running?', undefined, ['At the first line of the file', 'At #include', 'At the main function', 'At printf'], 2,
          'The system calls main() to start the program. #include lines only pull in declarations.',
          { teach: { text: 'Every C program starts running at main(). printf prints text; \\n ends the line. Statements end with a semicolon.', code: MAIN } }),
        lines('Build hello world', 'Put the program in order.', ['#include <stdio.h>', 'int main(void) {', '    printf("Hello, World!\\n");', '    return 0;', '}'], ['    print("Hello, World!")'],
          'The include comes first so the compiler knows printf. The body of main sits between the curly brackets.'),
        spot('Spot the bug', 'This will not compile. Tap the broken line.', '#include <stdio.h>\n\nint main(void) {\n    printf("Level 1\\n")\n    return 0;\n}', 4, 'The printf statement is missing its semicolon.'),
        quiz('New line', 'What does \\n do inside printf?', undefined, ['Prints the letter n', 'Starts a new line', 'Ends the program', 'Nothing'], 1, '\\n is the new-line character.'),
        quiz('Two printfs', 'What does this print?', 'printf("Hi ");\nprintf("there\\n");', ['Hi\nthere', 'Hi there', 'Hithere', 'there Hi'], 1, 'There is no \\n after "Hi ", so "there" carries on the same line.'),
        tokens('One printf', 'Build a line that prints Ready and a new line.', ['printf(', '"Ready\\n"', ');'], ['print(', '"Ready"n'], 'printf, the text in quotes ending with \\n, then the semicolon.'),
        spot('Missing include', 'The compiler does not know printf. Tap the line that is wrong.', '#include <stdlib.h>\n\nint main(void) {\n    printf("Hi\\n");\n    return 0;\n}', 1, 'printf lives in stdio.h, not stdlib.h.'),
        quiz('return 0', 'What does return 0 at the end of main mean?', undefined, ['Print 0', 'The program finished successfully', 'Loop again', 'Delete the program'], 1, '0 tells the system everything went fine.'),
        lines('Three lines', 'Print 1, 2, 3 on separate lines, in order.', ['printf("1\\n");', 'printf("2\\n");', 'printf("3\\n");'], ['printf("3\\n")'], 'Each printf ends with \\n and a semicolon.'),
        spot('Comment trouble', 'Tap the line that will not compile.', '// my first program\nint main(void) {\n    / say hi\n    return 0;\n}', 3, 'A comment needs two slashes: //.'),
      ],
    },
    // ── Day 2 ──
    {
      title: 'Types and printf',
      lesson: [
        slide('In C every variable has a type, and you must say it when you make the variable.', { kind: 'boxes', boxes: [['int', 'whole number: 3'], ['double', 'decimal: 2.5'], ['char', "one letter: 'A'"]] }),
        slide('printf uses placeholders to show values: %d for int, %f for double, %c for char.', {
          kind: 'trace', code: 'int lives = 3;\ndouble speed = 1.5;\nprintf("%d lives\\n", lives);\nprintf("speed %.1f\\n", speed);',
          steps: [{ line: 1, vars: [['lives', '3']] }, { line: 2, vars: [['lives', '3'], ['speed', '1.5']] }, { line: 3, vars: [['lives', '3'], ['speed', '1.5']], out: '3 lives' }, { line: 4, vars: [['lives', '3'], ['speed', '1.5']], out: 'speed 1.5', note: '%.1f shows one decimal place.' }],
        }),
        slide('Dividing two ints gives an int: the decimal part is thrown away. 7 / 2 is 3, not 3.5.', { kind: 'boxes', boxes: [['7 / 2', '3'], ['7.0 / 2', '3.5'], ['7 % 2', '1']] }),
      ],
      tasks: [
        quiz('Every variable has a type', 'What does this print?', 'int a = 7;\nint b = 2;\nprintf("%d\\n", a / b);', ['3.5', '3', '4', '3.500000'], 1,
          'Dividing two ints gives an int: the decimal part is thrown away. Use a double to keep it.',
          { teach: { text: 'In C you must say what kind of value a variable holds. int is a whole number, double has decimals, char is one character. printf uses placeholders: %d for int, %f for double, %c for char.', code: 'int lives = 3;\nprintf("Lives: %d\\n", lives);' } }),
        tokens('Build a printf', 'Print the value of the int variable score, followed by a new line.', ['printf(', '"%d\\n"', ',', 'score', ');'], ['"%s\\n"', '"score"'],
          '%d is the placeholder for an int. The variable goes after the comma, without quotes.'),
        spot('Spot the bug', 'The price prints as garbage. Tap the broken line.', 'double price = 4.50;\nint qty = 3;\nprintf("Price: %d\\n", price);\nprintf("Qty: %d\\n", qty);', 3,
          '%d expects an int, but price is a double. It needs %f (or %.2f for two decimal places).'),
        quiz('Pick the type', 'Which type should hold 9.75?', undefined, ['int', 'char', 'double', 'void'], 2, 'Decimals need double (or float).'),
        quiz('One letter', 'Which is a valid char?', undefined, ["'A'", '"A"', 'A', "'AB'"], 0, 'A char is one character in single quotes.'),
        tokens('Declare an int', 'Declare an int called coins holding 50.', ['int', 'coins', '=', '50', ';'], ['double', '"50"'], 'Type, name, =, value, semicolon.'),
        quiz('Remainder', 'What does this print?', 'printf("%d\\n", 17 % 5);', ['3', '2', '3.4', '12'], 1, '17 = 3 × 5 + 2.'),
        quiz('Two decimals', 'What does this print?', 'double p = 2.5;\nprintf("%.2f\\n", p);', ['2.5', '2.50', '2', '2.500000'], 1, '%.2f shows exactly two decimal places.'),
        spot('Wrong placeholder', 'Tap the line that prints garbage.', "char grade = 'A';\nint marks = 91;\nprintf(\"%d\\n\", grade);\nprintf(\"%d\\n\", marks);", 3, 'A char needs %c to print as a letter. %d prints its code number (65).'),
        lines('Two values', 'Make two ints and print their sum.', ['int a = 4;', 'int b = 5;', 'printf("%d\\n", a + b);'], ['printf("%d\\n", "a + b");'], 'The sum a + b goes after the comma, not in quotes.'),
      ],
    },
    // ── Day 3 ──
    {
      title: 'Conditions and loops',
      lesson: [
        slide('if runs a block only when its test is true. In C, the test goes in round brackets and the block in curly brackets.', { kind: 'branch', test: 'n % 2 == 0', yes: 'printf("even\\n");', no: 'printf("odd\\n");', result: true }),
        slide('A for loop has a start, a test and a step. The body runs while the test is true.', { kind: 'loop', counter: 'i', values: ['0', '1', '2'], body: 'printf {i}' }, 'for (int i = 0; i < 3; i++) {\n    printf("%d\\n", i);\n}'),
        slide('Watch a total being built up, one step at a time.', {
          kind: 'trace', code: 'int total = 0;\nfor (int i = 1; i <= 3; i++) {\n    total += i;\n}\nprintf("%d\\n", total);',
          steps: [{ line: 1, vars: [['total', '0']] }, { line: 3, vars: [['total', '1'], ['i', '1']] }, { line: 3, vars: [['total', '3'], ['i', '2']] }, { line: 3, vars: [['total', '6'], ['i', '3']] }, { line: 5, vars: [['total', '6']], out: '6' }],
        }),
        slide('Remember: == compares, = stores. if (x = 5) is a famous bug because it stores 5 and is always true.'),
      ],
      tasks: [
        quiz('Counting loops', 'What does this print?', 'int total = 0;\nfor (int i = 1; i <= 4; i++) {\n    total += i;\n}\nprintf("%d\\n", total);', ['4', '6', '10', '15'], 2, 'i takes 1, 2, 3 and 4. 1 + 2 + 3 + 4 is 10.',
          { teach: { text: 'A for loop has a start, a test and a step. The body runs while the test is true.', code: 'for (int i = 0; i < 3; i++) {\n    printf("%d\\n", i);\n}' } }),
        lines('Build a check', 'Print "even" when n is even, otherwise "odd".', ['if (n % 2 == 0) {', '    printf("even\\n");', '} else {', '    printf("odd\\n");', '}'], ['if (n % 2 = 0) {'],
          '% gives the remainder, and == compares. A single = would assign, which is a classic C bug.'),
        spot('Spot the bug', 'This reads past the end of the array. Tap the broken line.', 'int scores[3] = {70, 85, 92};\nfor (int i = 0; i <= 3; i++) {\n    printf("%d\\n", scores[i]);\n}', 2,
          'Three items sit at positions 0 to 2. With <= the loop also reads scores[3], which is memory that does not belong to the array. C will not stop you.'),
        quiz('Which branch?', 'What does this print?', 'int t = 25;\nif (t > 30) {\n    printf("hot\\n");\n} else {\n    printf("ok\\n");\n}', ['hot', 'ok', 'hot ok', 'nothing'], 1, '25 > 30 is false.'),
        quiz('How many?', 'How many times does this print?', 'for (int i = 0; i < 5; i++) {\n    printf("*");\n}', ['4', '5', '6', 'forever'], 1, 'i goes 0, 1, 2, 3, 4.'),
        quiz('while', 'What does this print?', 'int n = 3;\nwhile (n > 0) {\n    printf("%d", n);\n    n--;\n}', ['123', '321', '3210', '32'], 1, '3, 2, 1, then n is 0 and the loop stops.'),
        lines('Count to three', 'Print 1, 2, 3 with a for loop.', ['for (int i = 1; i <= 3; i++) {', '    printf("%d\\n", i);', '}'], ['for (int i = 1; i < 3; i++) {'], '<= 3 includes 3.'),
        spot('Never stops', 'This loop runs forever. Tap the line to blame.', 'int n = 5;\nwhile (n > 0) {\n    printf("%d\\n", n);\n    n++;\n}', 4, 'n++ makes n bigger, so n > 0 is always true. It should be n--.'),
        quiz('AND', 'What does this print?', 'int a = 5;\nif (a > 0 && a < 10) {\n    printf("yes\\n");\n} else {\n    printf("no\\n");\n}', ['yes', 'no', 'yesno', 'error'], 0, '&& needs both: 5 > 0 and 5 < 10 are both true.'),
        lines('Grade', 'Print "pass" for 50 and above, else "retry".', ['if (score >= 50) {', '    printf("pass\\n");', '} else {', '    printf("retry\\n");', '}'], ['if (score => 50) {'], 'The operator is >=, not =>.'),
      ],
    },
    // ── Day 4 ──
    {
      title: 'Reading input',
      lesson: [
        slide('scanf reads what the user types. It uses the same placeholders as printf.', undefined, 'int age;\nscanf("%d", &age);'),
        slide('The & before the variable is important: it tells scanf WHERE the box is, so it can put the value inside.', { kind: 'boxes', boxes: [['age', '?'], ['&age', 'address of the box']] }),
        slide('Then you can use the value like any other variable.', {
          kind: 'trace', code: 'int age;\nscanf("%d", &age);\nprintf("Next year: %d\\n", age + 1);',
          steps: [{ line: 1, vars: [['age', '?']] }, { line: 2, vars: [['age', '11']], note: 'The user types 11.' }, { line: 3, vars: [['age', '11']], out: 'Next year: 12' }],
        }),
        slide('C has shortcuts: x += 3 adds 3, x++ adds 1, x-- takes 1 away.'),
      ],
      tasks: [
        quiz('Reading a number', 'Which line reads a whole number into n?', undefined, ['scanf("%d", n);', 'scanf("%d", &n);', 'scanf(n);', 'read(&n);'], 1, 'scanf needs the address of n: &n.'),
        quiz('The ampersand', 'What does &n mean?', undefined, ['n times two', 'the address of n', 'n and', 'a new n'], 1, '& gives the address (where n lives in memory).'),
        spot('Forgot the &', 'This crashes when you type a number. Tap the line.', 'int lives;\nscanf("%d", lives);\nprintf("%d\\n", lives);', 2, 'scanf needs &lives so it knows where to store the value.'),
        tokens('Read a decimal', 'Read a double into price.', ['scanf(', '"%lf"', ',', '&price', ');'], ['"%d"', 'price'], 'For double, scanf uses %lf.'),
        quiz('Plus equals', 'What does this print?', 'int x = 10;\nx += 5;\nprintf("%d\\n", x);', ['5', '10', '15', '105'], 2, 'x += 5 means x = x + 5.'),
        quiz('Plus plus', 'What does this print?', 'int c = 7;\nc++;\nc++;\nprintf("%d\\n", c);', ['7', '8', '9', '14'], 2, 'Each c++ adds one.'),
        lines('Double it', 'Read n and print double.', ['int n;', 'scanf("%d", &n);', 'printf("%d\\n", n * 2);'], ['scanf("%d", n);'], 'Read with &n, then print n * 2.'),
        lines('Add two', 'Read two numbers and print their sum.', ['int a, b;', 'scanf("%d %d", &a, &b);', 'printf("%d\\n", a + b);'], ['scanf("%d %d", a, b);'], 'One scanf can read two values.'),
        quiz('Order of operations', 'What does this print?', 'printf("%d\\n", 2 + 3 * 4);', ['20', '14', '24', '9'], 1, '* first: 3 × 4 is 12, plus 2 is 14.'),
        spot('Wrong placeholder', 'This reads garbage into the double. Tap the line.', 'double h;\nscanf("%d", &h);\nprintf("%f\\n", h);', 2, 'A double needs %lf in scanf.'),
      ],
    },
    // ── Day 5 ──
    {
      title: 'Arrays and text',
      lesson: [
        slide('An array stores many values of the same type, side by side. Positions start at 0.', { kind: 'list', name: 'int scores[3]', items: ['70', '85', '92'] }, 'int scores[3] = {70, 85, 92};'),
        slide('scores[1] is the second item. The last item of a 3-item array is scores[2].', { kind: 'list', name: 'scores[2]', items: ['70', '85', '92'], highlight: 2 }),
        slide('Text in C is an array of chars that ends with a hidden zero character. %s prints it.', { kind: 'list', name: 'char name[] = "Ada"', items: ["'A'", "'d'", "'a'", "'\\0'"] }),
        slide('C does not check positions for you. Reading past the end is a bug C will not warn you about!'),
      ],
      tasks: [
        quiz('First item', 'What does this print?', 'int a[3] = {4, 8, 15};\nprintf("%d\\n", a[0]);', ['4', '8', '15', '0'], 0, 'Position 0 is the first item.'),
        quiz('Middle item', 'What does this print?', 'int a[3] = {4, 8, 15};\nprintf("%d\\n", a[1]);', ['4', '8', '15', '1'], 1, 'Position 1 is the second item.'),
        quiz('Last position', 'An array has 5 items. What is the last position?', undefined, ['5', '4', '6', '0'], 1, 'Positions run 0 to 4.'),
        quiz('Text', 'Which placeholder prints a string?', undefined, ['%d', '%c', '%s', '%f'], 2, '%s is for strings.'),
        tokens('Declare an array', 'Make an int array called days holding 1, 2, 3.', ['int', 'days[3]', '=', '{1, 2, 3}', ';'], ['[1, 2, 3]', 'days[]'], 'Curly brackets hold the values.'),
        lines('Sum an array', 'Add up the three numbers in a.', ['int total = 0;', 'for (int i = 0; i < 3; i++) {', '    total += a[i];', '}'], ['for (int i = 1; i <= 3; i++) {'], 'Positions 0, 1, 2.'),
        spot('Out of range', 'Tap the line that reads outside the array.', 'int a[4] = {1, 2, 3, 4};\nprintf("%d\\n", a[0]);\nprintf("%d\\n", a[4]);', 3, 'a[4] does not exist; the last is a[3].'),
        quiz('Loop output', 'What does this print?', 'int a[3] = {2, 4, 6};\nfor (int i = 0; i < 3; i++) {\n    printf("%d", a[i] * 2);\n}', ['246', '4812', '2468', '12'], 1, '2×2, 4×2, 6×2 printed side by side: 4, 8, 12.'),
        quiz('String length', 'How many letters does "code" have (not counting the hidden zero)?', undefined, ['3', '4', '5', '0'], 1, 'c-o-d-e is 4.'),
        lines('Print a name', 'Store "Ada" and print it.', ['char name[] = "Ada";', 'printf("%s\\n", name);'], ['printf("%d\\n", name);'], '%s prints the whole string.'),
      ],
    },
    // ── Day 6 ──
    {
      title: 'Functions',
      lesson: [
        slide('A function is a named piece of code you can use again and again. main is a function too!', undefined, 'int square(int n) {\n    return n * n;\n}'),
        slide('The first word says what the function gives back (its return type). Inside the brackets are its inputs (parameters).', { kind: 'boxes', boxes: [['returns', 'int'], ['name', 'square'], ['takes', 'int n']] }),
        slide('Calling a function runs its code and hands back the value.', {
          kind: 'trace', code: 'int square(int n) {\n    return n * n;\n}\nint main(void) {\n    printf("%d\\n", square(4));\n    return 0;\n}',
          steps: [{ line: 5, note: 'main calls square(4).' }, { line: 2, vars: [['n', '4']], note: 'Inside square, n is 4. It returns 16.' }, { line: 5, out: '16' }],
        }),
        slide('void means a function gives nothing back. It just does something, like printing.'),
      ],
      tasks: [
        quiz('Return type', 'What does "int" mean in int twice(int n)?', undefined, ['It takes an int', 'It returns an int', 'It is called int', 'Nothing'], 1, 'The word before the name is what comes back.'),
        quiz('Calling', 'What does this print?', 'int twice(int n) {\n    return n * 2;\n}\n// in main:\nprintf("%d\\n", twice(5));', ['5', '10', '25', '52'], 1, 'twice(5) returns 10.'),
        quiz('Twice twice', 'What does twice(twice(3)) give?', 'int twice(int n) {\n    return n * 2;\n}', ['6', '9', '12', '3'], 2, 'twice(3) is 6, twice(6) is 12.'),
        quiz('void', 'What does a void function return?', undefined, ['0', 'Nothing', 'An int', 'void'], 1, 'void means no value.'),
        lines('Write square', 'Write a function that returns n times n.', ['int square(int n) {', '    return n * n;', '}'], ['void square(int n) {', '    print n * n;'], 'Return type int, then return the value.'),
        spot('Missing return', 'This function forgets to give back its answer. Tap the line to fix.', 'int add(int a, int b) {\n    int s = a + b;\n}', 2, 'It works out s but never returns it. It needs return s; (or return a + b;).'),
        tokens('Call it', 'Print the result of square(7).', ['printf(', '"%d\\n"', ',', 'square(7)', ');'], ['"square(7)"', 'square 7'], 'The call goes after the comma.'),
        quiz('Two parameters', 'What does this print?', 'int sub(int a, int b) {\n    return a - b;\n}\n// in main:\nprintf("%d\\n", sub(10, 4));', ['14', '6', '-6', '104'], 1, '10 - 4 is 6.'),
        lines('A greeting', 'Write a void function that prints Hi.', ['void hi(void) {', '    printf("Hi\\n");', '}'], ['int hi(void) {', '    return "Hi";'], 'void because it gives nothing back.'),
        spot('Wrong type back', 'This should return a decimal. Tap the line.', 'int half(double x) {\n    return x / 2;\n}', 1, 'It returns int, so 2.5 becomes 2. The return type should be double.'),
      ],
    },
    // ── Day 7: boss ──
    {
      title: 'Boss: the Segfault Serpent',
      lesson: [
        slide('Boss day! The Segfault Serpent lives in broken C code. Nine warm-ups, then five strikes to win.'),
        slide('The serpent loves three bugs: missing semicolons, = instead of ==, and reading past the end of an array.', { kind: 'boxes', boxes: [['bug 1', 'no ;'], ['bug 2', 'if (x = 5)'], ['bug 3', 'a[size]']] }),
        slide('Read each question slowly. Work out the numbers in your head, step by step, like the trace pictures.'),
      ],
      tasks: [
        quiz('Warm-up: maths', 'What does this print?', 'printf("%d\\n", 10 / 4);', ['2.5', '2', '3', '2.0'], 1, 'int division drops the decimal.'),
        quiz('Warm-up: remainder', 'What is 10 % 4?', undefined, ['2', '2.5', '1', '6'], 0, '10 = 2 × 4 + 2.'),
        spot('Warm-up: semicolon', 'Tap the line missing its semicolon.', 'int a = 1;\nint b = 2\nprintf("%d\\n", a + b);', 2, 'int b = 2 needs a ;.'),
        spot('Warm-up: assign vs compare', 'Tap the line that is always true.', 'int x = 3;\nif (x = 7) {\n    printf("seven\\n");\n}', 2, 'Use == to compare.'),
        quiz('Warm-up: loop count', 'How many times does this run?', 'for (int i = 2; i <= 6; i += 2) { }', ['2', '3', '4', '6'], 1, 'i is 2, 4, 6.'),
        lines('Warm-up: declare and print', 'Make an int x = 9 and print it.', ['int x = 9;', 'printf("%d\\n", x);'], ['printf("%d\\n", "x");'], 'No quotes around the variable.'),
        quiz('Warm-up: array', 'What does this print?', 'int a[] = {3, 6, 9};\nprintf("%d\\n", a[2]);', ['3', '6', '9', 'error'], 2, 'Position 2 is the third item.'),
        quiz('Warm-up: function', 'What does this print?', 'int inc(int n) {\n    return n + 1;\n}\n// in main:\nprintf("%d\\n", inc(inc(1)));', ['1', '2', '3', '4'], 2, 'inc(1) is 2, inc(2) is 3.'),
        quiz('Warm-up: scanf', 'Which reads an int into lives correctly?', undefined, ['scanf("%d", lives);', 'scanf("%d", &lives);', 'scanf(&lives);', 'scanf("%lf", &lives);'], 1, 'Placeholder %d and the address &lives.'),
        gauntlet('Defeat the Bug Monster', 'Five strikes to bring the serpent down. Every correct answer is a hit.', [
          q('What does this print?', 'int x = 5;\nx = x * 2 + 1;\nprintf("%d\\n", x);', ['11', '15', '10', '6'], 0, 'Multiplication happens first: 5 × 2 is 10, plus 1 is 11.'),
          s('Tap the line that stops this compiling.', 'int main(void) {\n    int lives = 3\n    printf("%d\\n", lives);\n    return 0;\n}', 2, 'The declaration is missing its semicolon.'),
          { type: 'blocks', mode: 'token', prompt: 'Declare a whole-number variable called age holding 12.', tiles: ['int', 'age', '=', '12', ';', 'double', '"12"'], solution: ['int', 'age', '=', '12', ';'], explain: 'Type first, then the name, then the value.' },
          q('How many times does this loop run?', 'for (int i = 10; i > 0; i -= 3) { }', ['3', '4', '10', 'Forever'], 1, 'i takes 10, 7, 4 and 1. At -2 the test fails.'),
          s('This always prints "Winner". Tap the line that causes it.', 'int score = 2;\nif (score = 10) {\n    printf("Winner\\n");\n}', 2, 'score = 10 assigns 10, and any non-zero value counts as true. It should be ==.'),
        ]),
      ],
    },
  ],
  300,
);

