import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

const GAME = '#include <stdio.h>\n\nint main(void) {\n    int secret = 42, guess = 0, tries = 0;\n    do {\n        printf("Guess: ");\n        scanf("%d", &guess);\n        tries++;\n        if (guess < secret) printf("Higher!\\n");\n        else if (guess > secret) printf("Lower!\\n");\n    } while (guess != secret);\n    printf("Got it in %d tries!\\n", tries);\n    return 0;\n}';

/** C Beginner, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cBeginnerDeep: Deepening = {
  title: 'C Foundations in 14 Days',
  summary: 'The language underneath almost everything: printing, types, maths, input, decisions, loops, arrays, characters, functions, scope and debugging, ending with a guessing game.',
  extra: {
    1: {
      slides: [slide('One printf can print several lines: every \\n starts a new one. \\t adds a tab, handy for lining things up.', undefined, 'printf("Name\\tAge\\n");\nprintf("Ada\\t11\\n");')],
      tasks: [
        quiz('Two lines in one', 'How many lines does this print?', 'printf("Hi\\nthere\\n");', ['2', '1', '3', '0'], 0, 'Each \\n ends a line.'),
        quiz('Long comments', 'Which comment can stretch over several lines?', undefined, ['/* … */', '// …', '# …', '<!-- … -->'], 0, '// only lasts to the end of its line.'),
        tokens('A tab', 'Print Name, a tab, then Age.', ['printf(', '"Name\\tAge\\n"', ');'], ['"Name\\nAge"', 'print('], '\\t is a tab; \\n would start a new line.'),
      ],
    },
    2: {
      slides: [slide('printf placeholders: %d for int, %f for double (%.2f shows 2 decimals), %c for one char and %s for text.', { kind: 'boxes', boxes: [['%d', 'int'], ['%.2f', 'double, 2 decimals'], ['%c', 'one char'], ['%s', 'text']] })],
      tasks: [
        quiz('Two decimals', 'What does this print?', 'printf("%.2f\\n", 3.14159);', ['3.14', '3.14159', '3.1', '3'], 0, '.2 rounds to two decimal places.'),
        quiz('Which type?', 'Which type fits a price like 4.99?', undefined, ['double', 'int', 'char', 'void'], 0, 'int can’t hold the .99.'),
        spot('No value', 'This prints a random number. Tap the line.', 'int age = 11;\nprintf("I am %d years old\\n");', 2, 'There is a %d but no value to put in it: add , age before the bracket.'),
      ],
    },
    3: {
      slides: [slide('A for loop has three parts: start; keep-going test; step. The step runs after every round.', undefined, 'for (int i = 2; i <= 10; i += 2) {\n    printf("%d\\n", i);   // 2 4 6 8 10\n}')],
      tasks: [
        quiz('The step', 'In for (int i = 0; i < 5; i++), what does i++ do?', undefined, ['Adds 1 to i after each round', 'Runs once at the start', 'Checks whether to keep going', 'Prints i'], 0, 'Start, test, step.'),
        quiz('How many rounds?', 'How many times does this loop run?', 'for (int i = 2; i <= 10; i += 2) { }', ['5', '4', '8', '10'], 0, 'i is 2, 4, 6, 8 and 10.'),
        lines('Even numbers', 'Print the even numbers from 2 to 10.', ['for (int i = 2; i <= 10; i += 2) {', '    printf("%d\\n", i);', '}'], ['for (int i = 2; i < 10; i++) {'], 'Start at 2 and step by 2; <= includes 10.'),
      ],
    },
    4: {
      slides: [slide('scanf can read several values at once, each with its own placeholder and its own &.', undefined, 'int a, b;\nscanf("%d %d", &a, &b);\ndouble price;\nscanf("%lf", &price);')],
      tasks: [
        quiz('Two numbers', 'Which reads two ints into a and b?', undefined, ['scanf("%d %d", &a, &b);', 'scanf("%d", a, b);', 'scanf(a, b);', 'scanf("%d %d", a, b);'], 0, 'One placeholder and one & per value.'),
        quiz('Reading a double', 'Which placeholder does scanf use for a double?', undefined, ['%lf', '%d', '%c', '%s'], 0, 'printf uses %f, but scanf needs %lf for a double.'),
        spot('Wrong placeholder', 'Typing 2.5 doesn’t work. Tap the line.', 'double price;\nscanf("%d", &price);', 2, 'For a double, scanf needs %lf.'),
      ],
    },
    5: {
      slides: [slide('An array can be filled when it is made. If you leave out the size, C counts the items for you.', undefined, 'int a[] = {4, 8, 15, 16};   // 4 items\na[1] = 9;                  // change one')],
      tasks: [
        quiz('Counted for you', 'How many items does int a[] = {4, 8, 15, 16}; have?', undefined, ['4', '3', '16', '5'], 0, 'One item per value in the list.'),
        quiz('Change one', 'What does this print?', 'int a[3] = {1, 2, 3};\na[1] = 9;\nprintf("%d\\n", a[0] + a[1]);', ['10', '3', '12', '11'], 0, 'a[0] is 1 and a[1] is now 9.'),
        lines('Biggest', 'Find the biggest of the 5 numbers in a.', ['int best = a[0];', 'for (int i = 1; i < 5; i++) {', '    if (a[i] > best) best = a[i];', '}'], ['    if (a[i] < best) best = a[i];'], 'Keep the biggest so far; replace it when you find a bigger one.'),
      ],
    },
    6: {
      slides: [slide('A function gets COPIES of the values you pass. Changing a parameter inside the function doesn’t change the caller’s variable.', undefined, 'void addOne(int x) { x = x + 1; }   // changes only its copy')],
      tasks: [
        quiz('Only a copy', 'What does this print?', 'void addOne(int x) { x = x + 1; }\n\nint main(void) {\n    int n = 5;\n    addOne(n);\n    printf("%d\\n", n);\n    return 0;\n}', ['5', '6', '0', 'An error'], 0, 'addOne changed its own copy; n is still 5.'),
        quiz('Use the answer', 'What does this print?', 'int triple(int x) { return x * 3; }\n\nint main(void) {\n    printf("%d\\n", triple(4) + 1);\n    return 0;\n}', ['13', '12', '15', '4'], 0, 'triple(4) is 12, plus 1.'),
        lines('max', 'Write a function that returns the bigger of two ints.', ['int max(int a, int b) {', '    if (a > b) return a;', '    return b;', '}'], ['    return a > b;'], 'a > b is 1 or 0, not the bigger number.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Maths ─────────────────────────
    {
      title: 'Operators and maths', key: 8,
      lesson: [
        slide('When both numbers are int, / throws away the remainder: 7 / 2 is 3. % gives that remainder: 7 % 2 is 1.', { kind: 'boxes', boxes: [['7 / 2', '3'], ['7 % 2', '1'], ['7.0 / 2', '3.5']] }),
        slide('For the exact answer, make one side a double. A cast like (double)a converts a value for one calculation.', undefined, 'int a = 7, b = 2;\nprintf("%.1f\\n", (double)a / b);   // 3.5'),
        slide('++ adds one and -- takes one away. x += 5 is short for x = x + 5. * / % happen before + and -.', {
          kind: 'trace', code: 'int x = 5;\nx += 3;\nx++;\nprintf("%d\\n", x * 2 - 1);',
          steps: [{ line: 1, vars: [['x', '5']] }, { line: 2, vars: [['x', '8']] }, { line: 3, vars: [['x', '9']] }, { line: 4, out: '17', note: '9 × 2 = 18, minus 1.' }],
        }),
      ],
      tasks: [
        quiz('Whole numbers', 'What does this print?', 'printf("%d\\n", 7 / 2);', ['3', '3.5', '4', '1'], 0, 'Both are ints, so the remainder is thrown away.',
          { teach: { text: 'int ÷ int gives an int; % gives the remainder; a cast to double gives the exact answer.', code: 'printf("%d %d\\n", 7 / 2, 7 % 2);   // 3 1' } }),
        quiz('Remainder', 'What does this print?', 'printf("%d\\n", 17 % 5);', ['2', '3', '3.4', '12'], 0, '17 is 5 × 3 with 2 left over.'),
        quiz('The exact answer', 'What does this print?', 'int a = 7, b = 2;\nprintf("%.1f\\n", (double)a / b);', ['3.5', '3.0', '3', '4.0'], 0, 'The cast makes it 7.0 / 2.'),
        quiz('Which first?', 'What does this print?', 'printf("%d\\n", 2 + 3 * 4);', ['14', '20', '24', '9'], 0, 'Times first: 3 × 4 = 12, then + 2.'),
        quiz('Short forms', 'What does this print?', 'int x = 5;\nx += 3;\nx++;\nprintf("%d\\n", x);', ['9', '8', '6', '10'], 0, '5 + 3 = 8, then one more.'),
        quiz('Even', 'Which test is true when n is even?', undefined, ['n % 2 == 0', 'n / 2 == 0', 'n % 2 == 1', 'n == 2'], 0, 'Even numbers leave no remainder when divided by 2.'),
        spot('Lost half', 'The average of 3 and 4 should be 3.5 but prints 3.0. Tap the line.', 'int a = 3, b = 4;\ndouble avg = (a + b) / 2;\nprintf("%.1f\\n", avg);', 2, '(a + b) / 2 is int division (7 / 2 = 3) before it is stored. Divide by 2.0.'),
        tokens('Exact division', 'Divide total by count with decimals.', ['double avg', '=', '(double)total', '/ count', ';'], ['(int)total', '% count'], 'Cast one side to double first.'),
        lines('Minutes and seconds', 'Turn 125 seconds into minutes and seconds.', ['int total = 125;', 'int minutes = total / 60;', 'int seconds = total % 60;', 'printf("%d:%02d\\n", minutes, seconds);'], ['int seconds = total / 60;'],
          '125 / 60 is 2 and 125 % 60 is 5, printed as 2:05 (%02d adds the zero).'),
        spot('Wrong placeholder', 'This prints a strange number. Tap the line.', 'double price = 2.5;\nprintf("%d\\n", price);', 2, '%d is for ints. A double needs %f (or %.2f).'),
      ],
    },
    // ───────────────────────── Decisions ─────────────────────────
    {
      title: 'More decisions', key: 9,
      lesson: [
        slide('else if tests several things in order; the first true one wins and the rest are skipped.', undefined, 'if (score >= 90) {\n    printf("A\\n");\n} else if (score >= 70) {\n    printf("B\\n");\n} else {\n    printf("C\\n");\n}'),
        slide('&& means AND, || means OR and ! means NOT. In C, 0 counts as false and any other number as true.', { kind: 'boxes', boxes: [['a > 0 && b > 0', 'both'], ['a > 0 || b > 0', 'at least one'], ['!done', 'not done']] }),
        slide('switch picks a case by value. Each case needs a break, or it falls through into the next case!', undefined, 'switch (day) {\n    case 1: printf("Mon\\n"); break;\n    case 2: printf("Tue\\n"); break;\n    default: printf("?\\n");\n}'),
        slide('The ternary operator is a tiny if/else that gives a value: test ? a : b.', undefined, 'int max = (a > b) ? a : b;'),
      ],
      tasks: [
        quiz('First true wins', 'What does this print?', 'int t = 30;\nif (t > 10) printf("warm\\n");\nelse if (t > 25) printf("hot\\n");\nelse printf("cold\\n");', ['warm', 'hot', 'warm and hot', 'cold'], 0, 't > 10 is checked first and is true.',
          { teach: { text: 'else if chains, && || !, switch with break, and test ? a : b.', code: 'int max = (a > b) ? a : b;' } }),
        quiz('AND', 'What does this print?', 'int a = 5;\nif (a > 2 && a < 4) printf("yes\\n");\nelse printf("no\\n");', ['no', 'yes', 'yes no', 'Nothing'], 0, '5 < 4 is false, and AND needs both.'),
        quiz('Falling through', 'What does this print?', 'int d = 1;\nswitch (d) {\n    case 1: printf("A");\n    case 2: printf("B"); break;\n    case 3: printf("C");\n}\nprintf("\\n");', ['AB', 'A', 'ABC', 'B'], 0,
          'case 1 has no break, so it carries on into case 2, which breaks.'),
        quiz('Ternary', 'What does this print?', 'int a = 4, b = 9;\nprintf("%d\\n", a > b ? a : b);', ['9', '4', '1', '0'], 0, 'a > b is false, so it picks b.'),
        quiz('Zero is false', 'What does this print?', 'int lives = 0;\nif (lives) printf("playing\\n");\nelse printf("game over\\n");', ['game over', 'playing', '0', 'Nothing'], 0, '0 counts as false.'),
        quiz('NOT', 'What does this print?', 'int done = 0;\nprintf("%d\\n", !done);', ['1', '0', '-1', 'done'], 0, '!0 is 1 (true).'),
        spot('Missing break', 'Choosing 1 prints both Start and Help. Tap the line to fix.', 'switch (choice) {\n    case 1: printf("Start\\n");\n    case 2: printf("Help\\n"); break;\n}', 2, 'case 1 has no break, so it falls through into case 2.'),
        spot('Always in range', 'This says EVERY number is between 1 and 10. Tap the line.', 'int n = 50;\nif (n >= 1 || n <= 10) {\n    printf("in range\\n");\n}', 2, '|| needs only one side true. "Between" needs &&.'),
        lines('Grades', 'Print A for 90 and up, B for 70 and up, otherwise C.', ['if (score >= 90) {', '    printf("A\\n");', '} else if (score >= 70) {', '    printf("B\\n");', '} else {', '    printf("C\\n");', '}'], ['} else if (score >= 90) {'],
          'Test the highest grade first.'),
        tokens('The bigger one', 'Store the bigger of a and b in big, using the ternary operator.', ['int big', '=', '(a > b)', '?', 'a : b', ';'], ['if', 'else'], 'test ? value-if-true : value-if-false.'),
      ],
    },
    // ───────────────────────── Loops ─────────────────────────
    {
      title: 'Loops in depth', key: 10,
      lesson: [
        slide('A while loop tests first, so it might run zero times. A do-while runs the body first and tests after, so it always runs at least once.', undefined, 'int n = 10;\ndo {\n    printf("%d\\n", n);\n    n++;\n} while (n < 5);   // still prints 10 once'),
        slide('break leaves the loop at once; continue skips the rest of this round.', undefined, 'for (int i = 1; i <= 6; i++) {\n    if (i == 3) continue;\n    if (i == 5) break;\n    printf("%d", i);   // prints 124\n}'),
        slide('A loop inside a loop runs the whole inner loop for every round of the outer one: perfect for rows and columns.', {
          kind: 'trace', code: 'for (int r = 1; r <= 2; r++) {\n    for (int c = 1; c <= 3; c++) printf("*");\n    printf("\\n");\n}',
          steps: [{ line: 2, out: '***', note: 'Row 1: the inner loop prints three stars.' }, { line: 2, out: '***', note: 'Row 2: three more.' }],
        }),
      ],
      tasks: [
        quiz('At least once', 'How many times does this print hi?', 'int n = 10;\ndo {\n    printf("hi\\n");\n} while (n < 5);', ['1', '0', '5', '10'], 0, 'do-while runs the body before it tests.',
          { teach: { text: 'while tests first; do-while tests after. break leaves; continue skips a round.', code: 'do {\n    /* … */\n} while (choice != 0);' } }),
        quiz('Skip and stop', 'What does this print?', 'for (int i = 1; i <= 6; i++) {\n    if (i == 3) continue;\n    if (i == 5) break;\n    printf("%d", i);\n}', ['124', '1234', '1246', '12'], 0, '3 is skipped, and the loop stops when i reaches 5.'),
        quiz('Stars', 'How many * does this print?', 'for (int r = 0; r < 3; r++)\n    for (int c = 0; c < 4; c++)\n        printf("*");', ['12', '7', '3', '4'], 0, '3 rows × 4 stars.'),
        quiz('Counting down', 'What is the last number this prints?', 'for (int i = 10; i > 0; i -= 3)\n    printf("%d\\n", i);', ['1', '0', '3', '-2'], 0, 'It prints 10, 7, 4, 1; then i is -2 and the loop stops.'),
        quiz('Adding up', 'What does this print?', 'int sum = 0;\nfor (int i = 1; i <= 4; i++) sum += i;\nprintf("%d\\n", sum);', ['10', '4', '24', '9'], 0, '1 + 2 + 3 + 4.'),
        quiz('Which loop?', 'A menu must show at least once, and repeat until the user picks 0. Which loop fits best?', undefined, ['do-while', 'A for loop with a fixed count', 'No loop', 'while (0)'], 0, 'It always runs once, then checks.'),
        spot('One short', 'This should print 1 to 5 but prints 1 to 4. Tap the line.', 'for (int i = 1; i < 5; i++) {\n    printf("%d\\n", i);\n}', 1, 'i < 5 stops before 5. Use i <= 5.'),
        spot('Stuck', 'This loop never ends. Tap the line whose test can never become false.', 'int i = 0;\nwhile (i < 10) {\n    printf("%d\\n", i);\n}', 2, 'Nothing in the loop changes i, so i < 10 stays true. Add i++; inside.'),
        lines('Triangle', 'Print a triangle: 1 star, then 2, then 3.', ['for (int r = 1; r <= 3; r++) {', '    for (int c = 1; c <= r; c++) printf("*");', '    printf("\\n");', '}'], ['    for (int c = 1; c <= 3; c++) printf("*");'],
          'The inner loop runs r times, so each row is one longer.'),
        tokens('End the menu loop', 'Finish a do-while that repeats while choice is not 0.', ['}', 'while', '(choice != 0)', ';'], ['while (choice == 0)', 'do'], 'A do-while ends with while (…); including the semicolon.'),
      ],
    },
    // ───────────────────────── Characters ─────────────────────────
    {
      title: 'Characters and strings', key: 11,
      lesson: [
        slide('A char holds one character in single quotes. Underneath it is a number, its ASCII code.', { kind: 'boxes', boxes: [['\'A\'', '65'], ['\'B\'', '66'], ['\'a\'', '97'], ['\'0\'', '48']] }),
        slide('Because chars are numbers you can do maths with them: \'A\' + 2 is \'C\'. %c prints the character; %d prints its number.', undefined, 'char c = \'A\' + 2;\nprintf("%c %d\\n", c, c);   // C 67'),
        slide('A string is an array of chars ending in a hidden \'\\0\'. Loop until you reach it. <ctype.h> has helpers like toupper, tolower and isdigit.', undefined,
          '#include <ctype.h>\nchar word[] = "cat";\nfor (int i = 0; word[i] != \'\\0\'; i++)\n    printf("%c", toupper(word[i]));   // CAT'),
      ],
      tasks: [
        quiz('Two letters on', 'What does this print?', 'char c = \'A\' + 2;\nprintf("%c\\n", c);', ['C', 'B', 'A2', '67'], 0, 'A, B, C: two steps after A.',
          { teach: { text: 'chars are small numbers: you can compare them, add to them and print them as letters or numbers.', code: 'printf("%c %d\\n", \'A\', \'A\');   // A 65' } }),
        quiz('As a number', 'What does this print?', 'printf("%d\\n", \'a\');', ['97', '65', 'a', '1'], 0, 'Small a is 97; capital A is 65.'),
        quiz('One char', 'Which is a single char?', undefined, ['\'x\'', '"x"', 'x', '<x>'], 0, 'Single quotes for one char, double quotes for text.'),
        quiz('The hidden end', 'How many chars does char s[] = "dog"; take?', undefined, ['4', '3', '5', '2'], 0, 'd, o, g and the hidden \'\\0\'.'),
        quiz('toupper', 'What does this print? (ctype.h is included.)', 'printf("%c\\n", toupper(\'q\'));', ['Q', 'q', '81', '?'], 0, 'toupper gives the capital letter.'),
        quiz('Digit to number', 'What does this print?', 'char d = \'7\';\nprintf("%d\\n", d - \'0\');', ['7', '55', '0', '48'], 0, '\'7\' is 55 and \'0\' is 48: the difference is 7.'),
        spot('Double quotes', 'Tap the line that stores text where one char is needed.', 'char grade = "A";\nprintf("%c\\n", grade);', 1, 'A single char uses single quotes: \'A\'.'),
        spot('Wrong end marker', 'This loop runs past the end of the word. Tap the line.', 'char w[] = "hi";\nfor (int i = 0; w[i] != \'0\'; i++)\n    printf("%c", w[i]);', 2, 'It looks for the digit \'0\', not the end marker \'\\0\'.'),
        lines('Count vowels', 'Count the vowels in word.', ['int count = 0;', 'for (int i = 0; word[i] != \'\\0\'; i++) {', '    char c = tolower(word[i]);', '    if (c == \'a\' || c == \'e\' || c == \'i\' || c == \'o\' || c == \'u\') count++;', '}'],
          ['    if (c == "a") count++;'], 'Compare chars with single quotes.'),
        tokens('Shout', 'Print the letter word[i] as a capital.', ['printf(', '"%c"', ',', 'toupper(word[i])', ');'], ['"%s"', 'upper('], '%c for one char.'),
      ],
    },
    // ───────────────────────── Scope ─────────────────────────
    {
      title: 'Constants and scope', key: 12,
      lesson: [
        slide('const makes a variable that can’t change. #define makes a name that the compiler swaps for its value before compiling.', undefined, '#define MAX_LIVES 3\nconst double PI = 3.14159;'),
        slide('A variable only exists inside the curly brackets where it was declared: that’s its scope. When the block ends, it’s gone.', undefined, 'for (int i = 0; i < 3; i++) {\n    int doubled = i * 2;\n}\n// i and doubled don’t exist here'),
        slide('A variable declared outside every function is global: every function can see and change it. Prefer local variables and pass values as parameters; globals make bugs hard to find.'),
      ],
      tasks: [
        quiz('Can’t change', 'What happens with PI = 3; after const double PI = 3.14159;?', undefined, ['The compiler refuses: PI is const', 'PI becomes 3', 'It prints 3', 'Nothing'], 0, 'That is the whole point of const.',
          { teach: { text: 'const and #define name fixed values; scope is where a variable exists.', code: '#define SIZE 10\nconst int LIMIT = 5;' } }),
        quiz('#define', 'What does #define SIZE 10 do?', undefined, ['Replaces SIZE with 10 everywhere before compiling', 'Makes a variable called SIZE', 'Prints 10', 'Reserves 10 bytes'], 0, 'It is a find-and-replace done before compiling.'),
        quiz('Out of scope', 'What happens here?', 'for (int i = 0; i < 3; i++) { }\nprintf("%d\\n", i);', ['A compile error: i only exists inside the loop', 'It prints 3', 'It prints 0', 'It prints 2'], 0, 'i was declared in the for, so it ends with the loop.'),
        quiz('Same name inside', 'What does this print?', 'int x = 1;\n{\n    int x = 2;\n    printf("%d", x);\n}\nprintf("%d\\n", x);', ['21', '22', '11', '12'], 0, 'The inner x hides the outer one until its block ends.'),
        quiz('Globals', 'Why are global variables risky?', undefined, ['Any function can change them, so bugs are hard to track down', 'They are slower', 'They use more memory', 'They can’t hold numbers'], 0, 'Keep data local and pass it around.'),
        quiz('Written right', 'Which #define is written correctly?', undefined, ['#define MAX 100', '#define MAX = 100;', '#define MAX 100;', 'define MAX 100'], 0, 'No =, no semicolon.'),
        spot('Changing a constant', 'Tap the line the compiler rejects.', 'const int LIMIT = 5;\nint count = 0;\nLIMIT = 6;\ncount++;', 3, 'LIMIT is const, so it can’t be given a new value.'),
        spot('Already gone', 'Tap the line that uses a variable outside its block.', 'if (score > 10) {\n    int bonus = 5;\n}\nprintf("%d\\n", bonus);', 4, 'bonus only exists inside the if’s brackets. Declare it before the if.'),
        lines('Use a constant', 'Use a named constant for the number of lives.', ['#define MAX_LIVES 3', 'int lives = MAX_LIVES;', 'lives--;', 'printf("%d of %d\\n", lives, MAX_LIVES);'], ['#define MAX_LIVES = 3;'], '#define lines have no = and no semicolon.'),
        tokens('A constant', 'Declare a constant double called GRAVITY worth 9.8.', ['const', 'double', 'GRAVITY', '= 9.8', ';'], ['#const', 'final'], 'const goes before the type.'),
      ],
    },
    // ───────────────────────── Debugging ─────────────────────────
    {
      title: 'Finding and fixing bugs', key: 13,
      lesson: [
        slide('There are three kinds of bugs.', { kind: 'list', name: 'kinds of bugs', items: ['compile errors: the compiler refuses (a missing ;)', 'crashes: the program stops while running (reading past an array)', 'logic bugs: it runs, but the answer is wrong (< instead of <=)'] }),
        slide('Read the compiler’s first error first: it gives the file, line and reason. Later errors are often caused by the first.', undefined, 'game.c:7:5: error: expected \';\' before \'return\''),
        slide('To find a logic bug, print what your variables hold as the program runs, and compare it with what you expected.', undefined, 'printf("DEBUG i=%d total=%d\\n", i, total);'),
        slide('Turn on warnings with gcc -Wall. They catch mistakes like = inside an if, or a variable used before it has a value.'),
      ],
      tasks: [
        quiz('Which kind?', 'A program runs but says 2 + 2 is 5. What kind of bug is it?', undefined, ['A logic bug', 'A compile error', 'A crash', 'Not a bug'], 0, 'It compiles and runs; the thinking is wrong.',
          { teach: { text: 'Read the first error, print your variables, and switch on warnings.', code: 'gcc -Wall game.c -o game' } }),
        quiz('Fix first', 'The compiler shows 12 errors. Which should you fix first?', undefined, ['The first one', 'The last one', 'The longest one', 'Any of them'], 0, 'One mistake can cause many messages after it.'),
        quiz('Reading the message', 'What does game.c:7:5 mean in an error message?', undefined, ['File game.c, line 7, column 5', '7 errors and 5 warnings', 'Version 7.5', 'Line 5, column 7'], 0, 'File, line, column.'),
        quiz('Garbage', 'What does an int inside a function hold before you give it a value?', undefined, ['Unknown leftover garbage', 'Always 0', 'Always 1', 'Nothing: it crashes'], 0, 'Always give variables a starting value.'),
        quiz('= in an if', 'What does if (x = 5) do?', undefined, ['Stores 5 in x, and the test is always true', 'Compares x with 5', 'A compile error', 'Nothing'], 0, '5 is not 0, so it counts as true. -Wall warns about this.'),
        spot('No starting value', 'The total comes out as a random number. Tap the line.', 'int total;\nfor (int i = 1; i <= 3; i++) {\n    total += i;\n}\nprintf("%d\\n", total);', 1, 'total never starts at 0. Write int total = 0;'),
        spot('Stores, not compares', 'This always prints won. Tap the line.', 'int score = 3;\nif (score = 10) {\n    printf("won\\n");\n}', 2, 'One = stores 10 in score. Compare with ==.'),
        spot('One too far', 'This prints junk at the end. Tap the line.', 'int a[3] = {1, 2, 3};\nfor (int i = 0; i <= 3; i++)\n    printf("%d\\n", a[i]);', 2, 'Positions are 0 to 2; i <= 3 also reads a[3], which doesn’t exist.'),
        lines('Debug print', 'Add a debug print inside the loop to watch total grow.', ['int total = 0;', 'for (int i = 1; i <= 3; i++) {', '    total += i;', '    printf("DEBUG i=%d total=%d\\n", i, total);', '}'], ['printf("DEBUG");'], 'Print the values you want to check, every round.'),
        tokens('Warnings on', 'Compile game.c with all the usual warnings switched on.', ['gcc', '-Wall', 'game.c', '-o game'], ['-nowarn', 'gcc game'], '-Wall turns on the common warnings.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a guessing game', key: 14,
      lesson: [
        slide('Project: a guessing game. The computer has a secret number; you guess, it says higher or lower, and it counts your tries.'),
        slide('Here is the plan, one piece at a time:', { kind: 'list', name: 'the plan', items: ['variables: secret, guess, tries', 'read a guess with scanf', 'say higher or lower', 'repeat until the guess is right', 'print how many tries it took'] }),
        slide('The finished program:', undefined, GAME),
      ],
      tasks: [
        quiz('Which loop?', 'The game must ask at least once and keep asking until the guess is right. Which loop fits?', undefined, ['do-while', 'for (i = 0; i < 3; i++)', 'if', 'switch'], 0, 'It always asks once, then checks.',
          { teach: 'Plan the variables, then the loop, then what happens inside it.' }),
        lines('Step 1: variables', 'Set up the game’s variables.', ['int secret = 42;', 'int guess = 0;', 'int tries = 0;'], ['int secret = "42";'], 'Numbers, not text.'),
        lines('Step 2: read a guess', 'Ask for a guess, read it, and count it.', ['printf("Guess: ");', 'scanf("%d", &guess);', 'tries++;'], ['scanf("%d", guess);'], 'scanf needs the address: &guess.'),
        lines('Step 3: hints', 'Tell the player which way to go.', ['if (guess < secret) printf("Higher!\\n");', 'else if (guess > secret) printf("Lower!\\n");'], ['if (guess = secret)'], 'Too low means go higher.'),
        quiz('Keep going', 'Which condition keeps the loop going while the guess is wrong?', undefined, ['guess != secret', 'guess == secret', 'guess < 0', 'tries > 0'], 0, 'Repeat while they are different.'),
        lines('Step 4: the loop', 'Wrap the guessing in a do-while, then congratulate.', ['do {', '    /* read a guess and give a hint */', '} while (guess != secret);', 'printf("Got it in %d tries!\\n", tries);'], ['} while (guess == secret);'],
          'The message comes after the loop ends.'),
        quiz('Play it', 'The secret is 42. The player types 50, then 30, then 42. What is printed after the last guess?', undefined, ['Got it in 3 tries!', 'Higher!', 'Got it in 2 tries!', 'Lower!'], 0, 'Three guesses, and the third is right.'),
        quiz('First hint', 'The secret is 42. What does the game say after a guess of 50?', undefined, ['Lower!', 'Higher!', 'Got it in 1 tries!', 'Nothing'], 0, '50 is too big.'),
        spot('Never counted', 'The game always says Got it in 0 tries!. Tap the line.', 'do {\n    printf("Guess: ");\n    scanf("%d", &guess);\n    tries + 1;\n} while (guess != secret);\nprintf("Got it in %d tries!\\n", tries);', 4,
          'tries + 1 works out a value and throws it away. Write tries++;'),
        lines('The whole game', 'Put the whole program in order.', GAME.split('\n').filter(l => l.trim()), ['        scanf("%d", guess);'], 'Includes, main, the variables, the loop, then the result.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 2, 8, 4, 3, 9, 10, 5, 11, 6, 12, 13, 14, 7],
};
