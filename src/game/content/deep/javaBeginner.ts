import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** Java Beginner, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const javaBeginnerDeep: Deepening = {
  title: 'Java Beginner in 14 Days',
  summary: 'Your first steps in Java: printing, variables, methods and loops, decisions, arrays and lists, classes, then text, maths, deeper loops and arrays, your own methods and reading errors, ending with a number-guessing game.',
  extra: {
    1: {
      slides: [slide('Java reads your program from the top of main, one line at a time. Every statement ends with a semicolon, like a full stop.', undefined, 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Line 1");\n        System.out.println("Line 2");\n    }\n}')],
      tasks: [
        quiz('In order', 'What does this print?', 'System.out.println("Ready");\nSystem.out.println("Go!");', ['Ready, then Go! on the next line', 'Go! then Ready', 'ReadyGo!', 'Nothing'], 0, 'Lines run top to bottom.'),
        quiz('Text and numbers', 'What does this print?', 'System.out.println("2 + 2");', ['2 + 2', '4', '22', 'An error'], 0, 'Inside quotes it is just text.'),
        spot('Missing quote', 'Tap the line that won’t compile.', 'System.out.println("Hi");\nSystem.out.println("Bye);', 2, 'Text needs a quote at both ends.'),
      ],
    },
    2: {
      slides: [slide('A boolean holds true or false. A char holds one letter in single quotes. A String holds text in double quotes.', undefined, 'boolean ready = true;\nchar grade = \'A\';\nString name = "Mo";')],
      tasks: [
        quiz('Which type?', 'Which type holds true or false?', undefined, ['boolean', 'int', 'String', 'char'], 0, 'Yes-or-no values.'),
        quiz('Change it', 'What does this print?', 'int coins = 5;\ncoins = coins + 3;\nSystem.out.println(coins);', ['8', '5', '53', '3'], 0, 'The new value replaces the old one.'),
        tokens('A letter', 'Store the letter B in a char called grade.', ['char', 'grade', '=', "'B'", ';'], ['"B"', 'String'], 'One letter uses single quotes.'),
      ],
    },
    3: {
      slides: [slide('A method can take parameters (inputs) and return a result. The return type goes before the method name.', undefined, 'static int add(int a, int b) {\n    return a + b;\n}\nSystem.out.println(add(2, 3));   // 5')],
      tasks: [
        quiz('Return', 'What does this print?', 'static int twice(int n) {\n    return n * 2;\n}\n// … in main:\nSystem.out.println(twice(6));', ['12', '6', '62', '2'], 0, 'twice gives back 6 × 2.'),
        quiz('Loop count', 'What does this print?', 'for (int i = 0; i < 3; i++) {\n    System.out.print(i);\n}', ['012', '123', '0123', '3'], 0, 'i is 0, 1, 2 and stops before 3.'),
        lines('Count down', 'Print 3, 2, 1.', ['for (int i = 3; i >= 1; i--) {', '    System.out.println(i);', '}'], ['for (int i = 3; i >= 1; i++) {'], 'i-- counts down.'),
      ],
    },
    4: {
      slides: [slide('|| means OR: true if at least one side is true. && means AND: true only if both are.', undefined, 'int age = 9;\nif (age < 5 || age > 65) System.out.println("Free ticket");\nelse System.out.println("Pay");')],
      tasks: [
        quiz('OR', 'What does this print?', 'int age = 9;\nif (age < 5 || age > 65) System.out.println("Free");\nelse System.out.println("Pay");', ['Pay', 'Free', 'Both', 'Nothing'], 0, '9 is neither under 5 nor over 65.'),
        quiz('Equal', 'Which compares two ints?', undefined, ['a == b', 'a = b', 'a === b', 'a.equals(b) only'], 0, '= stores a value; == compares.'),
        lines('Grade', 'Print "Pass" for a score of 50 or more, otherwise "Try again".', ['if (score >= 50) {', '    System.out.println("Pass");', '} else {', '    System.out.println("Try again");', '}'], ['if (score => 50) {'], 'The operator is >=.'),
      ],
    },
    5: {
      slides: [slide('ArrayList can grow and shrink. Use add to put items in, get(i) to read, set(i, x) to change and remove(i) to take one out.', undefined, 'ArrayList<String> bag = new ArrayList<>();\nbag.add("apple");\nbag.add("rope");\nbag.set(0, "pear");\nSystem.out.println(bag);   // [pear, rope]')],
      tasks: [
        quiz('After set', 'What does this print?', 'ArrayList<String> bag = new ArrayList<>();\nbag.add("apple");\nbag.add("rope");\nbag.set(0, "pear");\nSystem.out.println(bag);', ['[pear, rope]', '[apple, rope]', '[pear, apple, rope]', '[rope]'], 0, 'set replaces item 0.'),
        quiz('After remove', 'A list holds [a, b, c]. What is it after list.remove(0)?', undefined, ['[b, c]', '[a, b]', '[a, c]', '[]'], 0, 'Item 0 (a) is taken out and the rest move up.'),
        lines('Loop the list', 'Print every item in bag.', ['for (String item : bag) {', '    System.out.println(item);', '}'], ['for (item : bag) {'], 'For-each needs the type.'),
      ],
    },
    6: {
      slides: [slide('Each object has its own copy of the fields. Changing one object doesn’t change another.', undefined, 'Dog a = new Dog("Rex");\nDog b = new Dog("Bo");\na.name = "Max";\nSystem.out.println(b.name);   // Bo')],
      tasks: [
        quiz('Own copy', 'What does this print?', 'Dog a = new Dog("Rex");\nDog b = new Dog("Bo");\na.name = "Max";\nSystem.out.println(b.name);', ['Bo', 'Max', 'Rex', 'null'], 0, 'Only a changed.'),
        quiz('Same object', 'What does this print?', 'Dog a = new Dog("Rex");\nDog b = a;\nb.name = "Max";\nSystem.out.println(a.name);', ['Max', 'Rex', 'null', 'An error'], 0, 'a and b point at the SAME dog.'),
        lines('A method on a class', 'Give Dog a bark method that prints its name and "says woof".', ['void bark() {', '    System.out.println(name + " says woof");', '}'], ['void bark() { return name; }'], 'void methods do something and return nothing.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Strings ─────────────────────────
    {
      title: 'Playing with text', key: 8,
      lesson: [
        slide('Strings come with many handy methods. Call them with a dot.', undefined, 'String name = "Bitborne";\nSystem.out.println(name.length());        // 8\nSystem.out.println(name.toUpperCase());   // BITBORNE\nSystem.out.println(name.charAt(0));       // B'),
        slide('Letters are counted from 0. substring(a, b) gives the letters from a up to (but not including) b.', undefined, 'String word = "dragon";\nSystem.out.println(word.substring(0, 4));   // drag'),
        slide('+ joins strings. Compare text with equals, never with ==.', undefined, 'String a = "cat";\nif (a.equals("cat")) System.out.println("Meow!");\nString b = a + "fish";   // catfish'),
      ],
      tasks: [
        quiz('Length', 'What does this print?', 'String word = "castle";\nSystem.out.println(word.length());', ['6', '5', '7', 'castle'], 0, 'c-a-s-t-l-e.', { teach: { text: 'Strings have methods: length, toUpperCase, charAt, substring, equals.', code: 'word.length()\nword.charAt(0)' } }),
        quiz('First letter', 'What does this print?', 'String word = "castle";\nSystem.out.println(word.charAt(0));', ['c', 'a', 'e', '0'], 0, 'Counting starts at 0.'),
        quiz('Shout', 'What does this print?', 'String word = "hi there";\nSystem.out.println(word.toUpperCase());', ['HI THERE', 'Hi There', 'hi there', 'HI'], 0, 'Every letter becomes a capital.'),
        quiz('Slice', 'What does this print?', 'String word = "dragon";\nSystem.out.println(word.substring(2, 5));', ['ago', 'rag', 'drag', 'agon'], 0, 'Letters 2, 3 and 4.'),
        quiz('Join', 'What does this print?', 'String a = "sun";\nString b = "flower";\nSystem.out.println(a + b);', ['sunflower', 'sun flower', 'sun+flower', 'An error'], 0, '+ glues them with no space.'),
        spot('Wrong compare', 'This never says "Welcome" even when the name is Mo. Tap the line.', 'String name = scanner.nextLine();\nif (name == "Mo") System.out.println("Welcome");', 2, 'Compare text with name.equals("Mo").'),
        spot('Too far', 'This crashes. Tap the line.', 'String word = "cat";\nSystem.out.println(word.charAt(3));', 2, 'cat has letters 0, 1 and 2. There is no letter 3.'),
        lines('Greeting', 'Print "Hello, " and the name in capitals.', ['String name = "ada";', 'System.out.println("Hello, " + name.toUpperCase());'], ['System.out.println("Hello, " + name.toUpperCase);'], 'Methods need () after their name.'),
        lines('Last letter', 'Print the last letter of word.', ['String word = "robot";', 'System.out.println(word.charAt(word.length() - 1));'], ['System.out.println(word.charAt(word.length()));'], 'The last letter is at length - 1.'),
        tokens('Same text?', 'Check if answer is "yes".', ['if (', 'answer', '.equals(', '"yes"', '))'], ['==', '.equal('], 'equals compares the letters.'),
      ],
    },
    // ───────────────────────── Maths ─────────────────────────
    {
      title: 'Numbers and maths', key: 9,
      lesson: [
        slide('Dividing two ints throws away the part after the point. % gives the remainder.', undefined, 'System.out.println(7 / 2);   // 3\nSystem.out.println(7 % 2);   // 1\nSystem.out.println(7.0 / 2); // 3.5'),
        slide('The Math class has ready-made helpers.', undefined, 'Math.max(4, 9)    // 9\nMath.min(4, 9)    // 4\nMath.abs(-5)      // 5\nMath.sqrt(16)     // 4.0\nMath.round(2.6)   // 3'),
        slide('Random numbers make games fun. Math.random() gives a decimal from 0 up to (not including) 1. Multiply and cast to get a whole number.', undefined, 'int dice = (int) (Math.random() * 6) + 1;   // 1 to 6'),
      ],
      tasks: [
        quiz('Whole division', 'What does this print?', 'System.out.println(9 / 4);', ['2', '2.25', '3', '1'], 0, 'Two ints give an int: the .25 is dropped.', { teach: { text: 'int / int drops the decimals; % is the remainder; Math has helpers.', code: '9 / 4   // 2\n9 % 4   // 1' } }),
        quiz('Remainder', 'What does this print?', 'System.out.println(9 % 4);', ['1', '2', '0', '4'], 0, '9 = 4 × 2 + 1.'),
        quiz('Decimals', 'What does this print?', 'System.out.println(9.0 / 4);', ['2.25', '2', '2.0', '3'], 0, 'One decimal number makes the answer a decimal.'),
        quiz('Biggest', 'What does this print?', 'System.out.println(Math.max(12, 30));', ['30', '12', '42', '18'], 0, 'max gives the larger one.'),
        quiz('Dice', 'What values can (int) (Math.random() * 6) + 1 be?', undefined, ['1 to 6', '0 to 6', '0 to 5', '1 to 7'], 0, 'random × 6 is 0 to just under 6; cast gives 0–5; +1 gives 1–6.'),
        spot('Lost decimals', 'The average of 3 and 4 prints 3, not 3.5. Tap the line.', 'int a = 3, b = 4;\ndouble avg = (a + b) / 2;\nSystem.out.println(avg);', 2, '(a + b) / 2 is int division. Use / 2.0.'),
        spot('Even check', 'This calls every number odd. Tap the line.', 'if (n % 2 == 1) System.out.println("even");\nelse System.out.println("odd");', 1, 'n % 2 == 1 means odd. Even numbers have remainder 0.'),
        lines('Roll a dice', 'Store a random number from 1 to 6 and print it.', ['int dice = (int) (Math.random() * 6) + 1;', 'System.out.println("You rolled " + dice);'], ['int dice = Math.random() * 6;'], 'Cast to int, then add 1.'),
        lines('Minutes', 'Turn 135 minutes into hours and minutes.', ['int total = 135;', 'int hours = total / 60;', 'int mins = total % 60;', 'System.out.println(hours + "h " + mins + "m");'], ['int mins = total / 60;'], '/ for whole hours, % for what is left.'),
        tokens('Square root', 'Store the square root of 25.', ['double r', '=', 'Math.sqrt(', '25', ');'], ['Math.root(', 'int r'], 'sqrt returns a double.'),
      ],
    },
    // ───────────────────────── Loops deeper ─────────────────────────
    {
      title: 'More loops: break, continue and nesting', key: 10,
      lesson: [
        slide('break stops a loop straight away. continue skips to the next round.', undefined, 'for (int i = 1; i <= 10; i++) {\n    if (i == 4) break;\n    System.out.print(i);   // 123\n}'),
        slide('A loop inside a loop runs the inner one completely, every time the outer one goes round. Great for grids.', undefined, 'for (int row = 1; row <= 3; row++) {\n    for (int col = 1; col <= 3; col++) {\n        System.out.print("*");\n    }\n    System.out.println();\n}'),
        slide('do-while runs the body at least once, then checks. Perfect for "ask until the answer is right".', undefined, 'int guess;\ndo {\n    guess = scanner.nextInt();\n} while (guess != 7);'),
      ],
      tasks: [
        quiz('break', 'What does this print?', 'for (int i = 1; i <= 10; i++) {\n    if (i == 4) break;\n    System.out.print(i);\n}', ['123', '1234', '12345678910', '4'], 0, 'The loop stops when i is 4.', { teach: { text: 'break ends the loop; continue skips one round; loops can nest.', code: 'if (done) break;' } }),
        quiz('continue', 'What does this print?', 'for (int i = 1; i <= 5; i++) {\n    if (i == 3) continue;\n    System.out.print(i);\n}', ['1245', '12', '12345', '345'], 0, '3 is skipped.'),
        quiz('Nested', 'How many stars does the 3-by-3 grid above print?', undefined, ['9', '3', '6', '27'], 0, '3 rows of 3.'),
        quiz('do-while', 'What does this print?', 'int n = 10;\ndo {\n    System.out.print(n);\n} while (n < 5);', ['10', 'Nothing', '5', '1010'], 0, 'The body runs once before the check.'),
        quiz('Stars', 'What does this print?', 'for (int i = 1; i <= 3; i++) {\n    for (int j = 0; j < i; j++) System.out.print("*");\n    System.out.println();\n}', ['*, **, *** on three lines', '***, ***, ***', '***', '*, *, *'], 0, 'Row i has i stars: a triangle.'),
        spot('Forever', 'This loop never ends. Tap the line.', 'int i = 0;\nwhile (i < 5) {\n    System.out.println(i);\n}', 2, 'i never changes. Add i++ inside the loop.'),
        spot('Wrong skip', 'This should skip only the 5 but stops the loop there. Tap the line.', 'for (int i = 1; i <= 10; i++) {\n    if (i == 5) break;\n    System.out.println(i);\n}', 2, 'break ends the loop. Use continue to skip one.'),
        lines('Times table', 'Print the 3 times table from 3 × 1 to 3 × 5.', ['for (int i = 1; i <= 5; i++) {', '    System.out.println("3 x " + i + " = " + (3 * i));', '}'], ['    System.out.println("3 x " + i + " = " + 3 * i)'], 'Brackets around 3 * i do the maths first.'),
        lines('Find the first', 'Find the first number above 50 in nums and stop.', ['for (int n : nums) {', '    if (n > 50) {', '        System.out.println("Found " + n);', '        break;', '    }', '}'], ['        continue;'], 'break stops once it is found.'),
        tokens('Skip odds', 'Skip odd numbers inside a loop.', ['if (', 'i % 2 != 0', ')', 'continue;'], ['break;', 'i % 2 == 0'], 'Odd numbers leave a remainder.'),
      ],
    },
    // ───────────────────────── Arrays deeper ─────────────────────────
    {
      title: 'Arrays: sorting, searching and grids', key: 11,
      lesson: [
        slide('The Arrays class can print and sort an array for you.', undefined, 'import java.util.Arrays;\nint[] scores = {40, 10, 30};\nArrays.sort(scores);\nSystem.out.println(Arrays.toString(scores));   // [10, 30, 40]'),
        slide('To find something, loop and compare. Keep a "best so far" to find the biggest or smallest.', undefined, 'int best = scores[0];\nfor (int s : scores) {\n    if (s > best) best = s;\n}'),
        slide('A 2D array is an array of rows: perfect for game boards.', undefined, 'char[][] board = {\n    {\'X\', \'O\', \'X\'},\n    {\' \', \'X\', \'O\'},\n    {\'O\', \' \', \'X\'}\n};\nSystem.out.println(board[1][2]);   // O'),
      ],
      tasks: [
        quiz('Sorted', 'What does this print?', 'int[] a = {5, 2, 9, 1};\nArrays.sort(a);\nSystem.out.println(Arrays.toString(a));', ['[1, 2, 5, 9]', '[9, 5, 2, 1]', '[5, 2, 9, 1]', '1259'], 0, 'Smallest to biggest.', { teach: { text: 'Arrays.sort and Arrays.toString save you work; 2D arrays are rows of columns.', code: 'Arrays.sort(a);\nboard[row][col]' } }),
        quiz('Print an array', 'What does System.out.println(a) print for an int array a?', undefined, ['Something like [I@1b6d3586, not the numbers', 'The numbers', 'The length', 'An error'], 0, 'Use Arrays.toString(a) to see the numbers.'),
        quiz('Grid cell', 'With the board above, what is board[0][1]?', undefined, ["'O'", "'X'", "' '", 'An error'], 0, 'Row 0, column 1.'),
        quiz('Rows', 'How many rows does int[][] g = new int[4][6]; have?', undefined, ['4', '6', '24', '10'], 0, 'The first number is the rows.'),
        quiz('Sum', 'What does this print?', 'int[] a = {3, 4, 5};\nint total = 0;\nfor (int x : a) total += x;\nSystem.out.println(total);', ['12', '345', '5', '3'], 0, '3 + 4 + 5.'),
        spot('Wrong start', 'This finds the wrong smallest number when every score is above 0. Tap the line.', 'int low = 0;\nfor (int s : scores) {\n    if (s < low) low = s;\n}', 1, 'Start with low = scores[0], not 0.'),
        spot('Past the end', 'This crashes. Tap the line.', 'int[] a = {1, 2, 3};\nfor (int i = 0; i <= a.length; i++) System.out.println(a[i]);', 2, 'Use i < a.length: the last index is length - 1.'),
        lines('Biggest score', 'Find and print the biggest score.', ['int best = scores[0];', 'for (int s : scores) {', '    if (s > best) best = s;', '}', 'System.out.println(best);'], ['    if (s < best) best = s;'], 'Keep the bigger one.'),
        lines('Print the board', 'Print every row of a 2D char board.', ['for (int r = 0; r < board.length; r++) {', '    for (int c = 0; c < board[r].length; c++) {', '        System.out.print(board[r][c]);', '    }', '    System.out.println();', '}'],
          ['    for (int c = 0; c < board.length[r]; c++) {'], 'board[r].length is the length of one row.'),
        tokens('Sort it', 'Sort the array scores.', ['Arrays', '.sort(', 'scores', ');'], ['scores.sort()', 'Array.sort('], 'The helper class is Arrays.'),
      ],
    },
    // ───────────────────────── Methods deeper ─────────────────────────
    {
      title: 'Your own methods', key: 12,
      lesson: [
        slide('Split a big program into small methods, each with one job and a clear name. Then main reads like a story.', undefined, 'public static void main(String[] args) {\n    showTitle();\n    int score = playRound();\n    showScore(score);\n}'),
        slide('Variables made inside a method only exist inside it (their scope). To share a result, return it.', undefined, 'static int bonus() {\n    int extra = 10;\n    return extra;\n}\n// extra doesn’t exist out here'),
        slide('Overloading: methods can share a name if their parameters differ. Java picks the one that matches.', undefined, 'static int area(int side) { return side * side; }\nstatic int area(int w, int h) { return w * h; }\narea(3);      // 9\narea(2, 5);   // 10'),
      ],
      tasks: [
        quiz('Overload', 'What does area(2, 5) return with the methods above?', undefined, ['10', '4', '25', '7'], 0, 'Two numbers: the w × h version.', { teach: { text: 'Small methods with clear names; return results; overload by parameters.', code: 'static int area(int w, int h) { return w * h; }' } }),
        quiz('Scope', 'Can main use the variable extra from inside bonus()?', undefined, ['No, it only exists inside bonus', 'Yes, always', 'Only if it is an int', 'Only after bonus runs'], 0, 'Return it instead.'),
        quiz('Boolean method', 'What does this print?', 'static boolean isAdult(int age) {\n    return age >= 18;\n}\n// … in main:\nSystem.out.println(isAdult(12));', ['false', 'true', '12', '18'], 0, '12 >= 18 is false.'),
        quiz('Good name', 'Which is the best method name for working out a shop price with tax?', undefined, ['priceWithTax', 'doStuff', 'x', 'method1'], 0, 'Say what it does.'),
        quiz('Changing a copy', 'What does this print?', 'static void addOne(int n) {\n    n = n + 1;\n}\n// … in main:\nint x = 5;\naddOne(x);\nSystem.out.println(x);', ['5', '6', '1', 'An error'], 0, 'The method changes its own copy. Return the new value instead.'),
        spot('Missing return', 'Tap the line the compiler rejects.', 'static int twice(int n) {\n    int r = n * 2;\n}', 3, 'twice promises an int but never returns one. Add return r; before the }.'),
        spot('Result lost', 'This prints 0. Tap the line.', 'int total = 0;\nadd(total, 5);\nSystem.out.println(total);', 2, 'The result was thrown away. Write total = add(total, 5);'),
        lines('Average', 'Write a method that returns the average of two ints as a double.', ['static double average(int a, int b) {', '    return (a + b) / 2.0;', '}'], ['    return (a + b) / 2;'], 'Dividing by 2.0 keeps the decimals.'),
        lines('Tidy main', 'Write main that calls three methods in order.', ['public static void main(String[] args) {', '    showTitle();', '    int score = playRound();', '    showScore(score);', '}'], ['    showScore(playRound);'], 'Each method does one job.'),
        tokens('Call and keep', 'Call square with 4 and keep the answer.', ['int s', '=', 'square(', '4', ');'], ['square 4', 'int s = square;'], 'Store what the method returns.'),
      ],
    },
    // ───────────────────────── Errors ─────────────────────────
    {
      title: 'Reading errors like a detective', key: 13,
      lesson: [
        slide('Two kinds of error: compile errors stop the program from starting (typos, missing semicolons); runtime errors happen while it runs (dividing by zero, going past the end of an array).', { kind: 'boxes', boxes: [['compile error', 'Main.java:5: error: \';\' expected'], ['runtime error', 'Exception in thread "main" java.lang.ArithmeticException: / by zero']] }),
        slide('Read the message from the top. It names the file, the LINE NUMBER and what went wrong. Go to that line first.', undefined, 'Main.java:7: error: cannot find symbol\n        System.out.println(scroe);\n                           ^\n  symbol: variable scroe'),
        slide('Common runtime errors:', { kind: 'list', name: 'exceptions you will meet', items: ['ArrayIndexOutOfBoundsException: index past the end', 'NullPointerException: using something that is null', 'ArithmeticException: dividing an int by zero', 'NumberFormatException: turning "abc" into a number', 'InputMismatchException: typing words where a number was expected'] }),
      ],
      tasks: [
        quiz('Which kind?', 'You forget a semicolon. Which kind of error is it?', undefined, ['A compile error', 'A runtime error', 'No error', 'A warning only'], 0, 'The program can’t even start.', { teach: { text: 'Read the first error, find its line number, and fix one thing at a time.', code: 'Main.java:7: error: cannot find symbol' } }),
        quiz('Cannot find symbol', 'What does "cannot find symbol … variable scroe" most likely mean?', undefined, ['A typo: there is no variable called scroe', 'The computer is broken', 'scroe is too big', 'You need a new file'], 0, 'Check the spelling against where you made it.'),
        quiz('Divide by zero', 'Which exception does int x = 10 / 0; cause?', undefined, ['ArithmeticException', 'NullPointerException', 'NumberFormatException', 'None'], 0, 'Whole numbers can’t be divided by zero.'),
        quiz('Not a number', 'Which exception does Integer.parseInt("abc") cause?', undefined, ['NumberFormatException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException', 'None'], 0, '"abc" isn’t a number.'),
        quiz('Many errors', 'The compiler shows 12 errors. Which should you fix first?', undefined, ['The first one: later errors are often caused by it', 'The last one', 'The longest one', 'Any random one'], 0, 'One missing bracket can cause many messages.'),
        spot('Line 3', 'The error says: Main.java:3: error: \';\' expected. Tap the line.', 'int a = 5;\nint b = 6;\nint c = a + b\nSystem.out.println(c);', 3, 'Line 3 is missing its semicolon.'),
        spot('Index 3', 'The error says: Index 3 out of bounds for length 3. Tap the line.', 'int[] lives = {3, 3, 3};\nlives[0]--;\nlives[3]--;', 3, 'Length 3 means indexes 0, 1 and 2.'),
        lines('Safe input', 'Turn text into a number without crashing.', ['try {', '    int n = Integer.parseInt(text);', '    System.out.println(n * 2);', '} catch (NumberFormatException e) {', '    System.out.println("That isn’t a number!");', '}'], ['} catch (ArithmeticException e) {'], 'Catch the exception parseInt throws.'),
        lines('Check before dividing', 'Avoid dividing by zero.', ['if (count == 0) {', '    System.out.println("No players yet");', '} else {', '    System.out.println(total / count);', '}'], ['System.out.println(total / count);  // always'], 'Check first, then divide.'),
        tokens('Catch it', 'Catch a dividing-by-zero error.', ['catch (', 'ArithmeticException', 'e', ')'], ['NullPointerException', 'catch ArithmeticException'], 'Name the exception in brackets.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a number-guessing game', key: 14,
      lesson: [
        slide('Project: the computer thinks of a number from 1 to 100. You guess, and it says "higher" or "lower" until you get it, then tells you how many guesses you took.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['pick a secret number', 'read a guess', 'say higher or lower', 'loop until correct', 'count the guesses', 'ask to play again'] }),
        slide('You will use random numbers, Scanner input, if/else, a loop and a counter: almost everything from these two weeks.'),
      ],
      tasks: [
        quiz('Which loop?', 'Which loop fits "keep asking until the guess is right"?', undefined, ['do-while (or while)', 'A for loop from 1 to 10', 'No loop', 'for-each'], 0, 'We don’t know how many guesses it will take.', { teach: 'Random number, Scanner, if/else, a loop and a counter.' }),
        lines('Step 1: secret number', 'Pick a secret number from 1 to 100.', ['import java.util.Scanner;', 'Scanner in = new Scanner(System.in);', 'int secret = (int) (Math.random() * 100) + 1;'], ['int secret = Math.random() * 100;'], 'Cast to int, then add 1.'),
        lines('Step 2: one guess', 'Read a guess and give a hint.', ['System.out.print("Your guess: ");', 'int guess = in.nextInt();', 'if (guess < secret) System.out.println("Higher!");', 'else if (guess > secret) System.out.println("Lower!");', 'else System.out.println("Correct!");'],
          ['if (guess < secret) System.out.println("Lower!");'], 'Too small means the answer is higher.'),
        quiz('Hint', 'The secret is 42 and you guess 60. What should the game say?', undefined, ['Lower!', 'Higher!', 'Correct!', 'Nothing'], 0, '60 is too big.'),
        lines('Step 3: the loop', 'Keep asking until the guess is right, counting tries.', ['int guess;', 'int tries = 0;', 'do {', '    System.out.print("Your guess: ");', '    guess = in.nextInt();', '    tries++;', '    if (guess < secret) System.out.println("Higher!");', '    else if (guess > secret) System.out.println("Lower!");', '} while (guess != secret);'],
          ['} while (guess == secret);'], 'Loop while the guess is NOT right.'),
        lines('Step 4: the result', 'Tell the player how many tries it took.', ['System.out.println("You got it in " + tries + " tries!");'], ['System.out.println("You got it in tries tries!");'], 'Join the variable with +.'),
        spot('Counter reset', 'tries always shows 1. Tap the line.', 'do {\n    int tries = 0;\n    guess = in.nextInt();\n    tries++;\n} while (guess != secret);', 2, 'tries is reset to 0 every round. Create it once, before the loop.'),
        quiz('Smart guessing', 'What is the smartest first guess from 1 to 100?', undefined, ['50: it cuts the choices in half', '1', '100', '7'], 0, 'Halving each time finds any number in 7 guesses or fewer.'),
        lines('Step 5: play again', 'Wrap the game in a loop that asks "Play again? (y/n)".', ['String again;', 'do {', '    playRound(in);', '    System.out.print("Play again? (y/n) ");', '    again = in.next();', '} while (again.equals("y"));'], ['} while (again == "y");'],
          'Compare text with equals.', { kind: 'challenge' }),
        tokens('Not yet', 'Write the loop check that keeps going while the guess is wrong.', ['while (', 'guess', '!=', 'secret', ');'], ['==', '.equals(secret)'], '!= means "not equal".'),
      ],
    },
  ],
  order: [1, 2, 8, 3, 9, 10, 4, 5, 11, 12, 6, 13, 14, 7],
};
