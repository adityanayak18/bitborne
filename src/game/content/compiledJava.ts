/** Java Foundations: graded on the device (quizzes, blocks, spot-the-bug); the boss is a gauntlet. */
import { defineRoadmap } from './types.ts';
import { gauntlet, lines, q, quiz, s, slide, spot, tokens } from './kit.ts';

const MAIN = 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello");\n    }\n}';

export const javaBeginner = defineRoadmap(
  'java', 'beginner', 'Java Foundations',
  'Classes, types, methods, input, arrays and objects in the language behind Android and big business.',
  [
    // ── Day 1 ──
    {
      title: 'Hello, Java',
      lesson: [
        slide('Java runs Android apps, Minecraft and huge business systems. Its code always lives inside a class.'),
        slide('The program starts at the main method. System.out.println prints a line.', {
          kind: 'trace', code: MAIN,
          steps: [{ line: 2, note: 'Java starts here, at main.' }, { line: 3, out: 'Hello' }],
        }),
        slide('Curly brackets wrap each part: the class wraps main, and main wraps the statements.', { kind: 'boxes', boxes: [['class', 'Main { … }'], ['method', 'main { … }'], ['statement', 'println(…);']] }),
        slide('Java is case-sensitive: System has a capital S, println does not. Statements end with a semicolon.'),
      ],
      tasks: [
        quiz('Everything lives in a class', 'What does this print?', 'System.out.println("Score: " + 4 + 2);', ['Score: 6', 'Score: 42', 'Score: 4 + 2', 'An error'], 1,
          'Java works left to right. "Score: " + 4 is the text "Score: 4", and adding 2 to text joins it on: "Score: 42".',
          { teach: { text: 'Java code always sits inside a class. The program starts at the main method, and System.out.println prints a line.', code: MAIN } }),
        lines('Build hello world', 'Put the program in order.', ['public class Main {', '    public static void main(String[] args) {', '        System.out.println("Hello, World!");', '    }', '}'], ['        print("Hello, World!");'],
          'The class wraps the main method, and the main method wraps the statement.'),
        spot('Spot the bug', 'This will not compile. Tap the broken line.', 'public class Main {\n    public static void main(String[] args) {\n        system.out.println("Ready");\n    }\n}', 3, 'Java is case-sensitive. The class is System, with a capital S.'),
        quiz('Maths first', 'What does this print?', 'System.out.println(4 + 2 + " points");', ['42 points', '6 points', '4 + 2 points', 'error'], 1, 'Left to right: 4 + 2 is 6 first, then the text is joined.'),
        quiz('print vs println', 'What does this print?', 'System.out.print("A");\nSystem.out.print("B");', ['A\nB', 'AB', 'A B', 'BA'], 1, 'print does not start a new line; println does.'),
        tokens('Print a line', 'Print Go! on its own line.', ['System.out.println(', '"Go!"', ')', ';'], ['print(', 'System.out.printline('], 'System.out.println, the text, then the semicolon.'),
        spot('Missing semicolon', 'Tap the broken line.', 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hi")\n    }\n}', 3, 'The statement needs a ;.'),
        quiz('Where it starts', 'Which method does Java run first?', undefined, ['start', 'run', 'main', 'begin'], 2, 'public static void main(String[] args).'),
        lines('Two lines', 'Print Ready then Go.', ['System.out.println("Ready");', 'System.out.println("Go");'], ['System.out.println("Ready Go")'], 'Two println calls.'),
        spot('Comment', 'Tap the line that will not compile.', '// say hello\nSystem.out.println("hi");\n/ the end', 3, 'Single-line comments need two slashes.'),
      ],
    },
    // ── Day 2 ──
    {
      title: 'Types and variables',
      lesson: [
        slide('Every Java variable has a type, written before its name.', { kind: 'boxes', boxes: [['int', '3'], ['double', '1.5'], ['boolean', 'true'], ['String', '"Ada"']] }),
        slide('You can change a variable later, but only to a value of the same type.', {
          kind: 'trace', code: 'int coins = 5;\ncoins = coins + 3;\nSystem.out.println(coins);',
          steps: [{ line: 1, vars: [['coins', '5']] }, { line: 2, vars: [['coins', '8']] }, { line: 3, vars: [['coins', '8']], out: '8' }],
        }),
        slide('Dividing two ints drops the decimal: 9 / 2 is 4. Use a double to keep it: 9.0 / 2 is 4.5.'),
        slide('String has a capital S because it is a class. Compare Strings with .equals(), not ==.'),
      ],
      tasks: [
        quiz('Say the type', 'What does this print?', 'int a = 9;\nint b = 2;\nSystem.out.println(a / b);', ['4.5', '4', '5', '4.0'], 1, 'Dividing two ints gives an int: the decimal part is dropped. Make one of them a double to keep it.',
          { teach: { text: 'Every Java variable has a type: int for whole numbers, double for decimals, boolean for true/false, String for text.', code: 'int lives = 3;\ndouble speed = 1.5;\nString name = "Ada";' } }),
        tokens('Build a variable', 'Declare a text variable called hero holding "Ada".', ['String', 'hero', '=', '"Ada"', ';'], ['string', 'text'], 'String has a capital S because it is a class, unlike int and double.'),
        spot('Spot the bug', 'This compares two names but often gives the wrong answer. Tap the broken line.', 'String a = input.nextLine();\nString b = "admin";\nif (a == b) {\n    System.out.println("Welcome");\n}', 3,
          '== on Strings asks "are these the same object?", not "is the text the same?". Use a.equals(b).'),
        quiz('Pick the type', 'Which type should hold true or false?', undefined, ['int', 'String', 'boolean', 'double'], 2, 'boolean.'),
        quiz('Decimals', 'What does this print?', 'double d = 9.0 / 2;\nSystem.out.println(d);', ['4', '4.5', '4.0', '5'], 1, 'One side is a double, so the decimal is kept.'),
        tokens('An int', 'Declare an int lives = 3.', ['int', 'lives', '=', '3', ';'], ['Int', '"3"'], 'int is lower case.'),
        spot('Wrong type', 'Tap the line that will not compile.', 'int lives = 3;\nlives = 2.5;\nSystem.out.println(lives);', 2, 'An int cannot hold 2.5.'),
        quiz('Plus equals', 'What does this print?', 'int x = 7;\nx += 3;\nSystem.out.println(x);', ['7', '3', '10', '73'], 2, 'x += 3 means x = x + 3.'),
        quiz('String length', 'What does this print?', 'String s = "Java";\nSystem.out.println(s.length());', ['3', '4', '5', 'Java'], 1, 'J-a-v-a.'),
        lines('Swap in a value', 'Make score = 10, add 5, print it.', ['int score = 10;', 'score = score + 5;', 'System.out.println(score);'], ['int score = score + 5;'], 'You only write the type once.'),
      ],
    },
    // ── Day 3 ──
    {
      title: 'Methods and loops',
      lesson: [
        slide('A method is a named block of code. static int square(int n) takes an int and returns an int.', undefined, 'static int square(int n) {\n    return n * n;\n}'),
        slide('Call a method by its name with values in brackets. It hands back the result.', {
          kind: 'trace', code: 'static int twice(int n) {\n    return n * 2;\n}\n// in main:\nSystem.out.println(twice(5));',
          steps: [{ line: 5, note: 'main calls twice(5).' }, { line: 2, vars: [['n', '5']], note: 'Returns 10.' }, { line: 5, out: '10' }],
        }),
        slide('A for loop repeats code: start, test, step.', { kind: 'loop', counter: 'i', values: ['0', '1', '2'], body: 'println {i}' }, 'for (int i = 0; i < 3; i++) {\n    System.out.println(i);\n}'),
        slide('The for-each loop visits every item of an array.', undefined, 'for (int n : nums) {\n    total += n;\n}'),
      ],
      tasks: [
        quiz('Methods', 'What does this print?', 'static int twice(int n) {\n    return n * 2;\n}\n\n// in main:\nSystem.out.println(twice(twice(3)));', ['6', '9', '12', '3'], 2, 'The inner call gives 6, and twice(6) gives 12.',
          { teach: { text: 'A method is a named block of code. Its signature says what it returns and what it takes.', code: 'static int square(int n) {\n    return n * n;\n}' } }),
        lines('Build a loop', 'Add up every number in the int array nums.', ['int total = 0;', 'for (int n : nums) {', '    total += n;', '}'], ['for (n in nums) {', '    total = n;'],
          'The for-each loop hands you one item at a time. += adds it to the running total.'),
        spot('Spot the bug', 'This throws ArrayIndexOutOfBoundsException. Tap the broken line.', 'int[] scores = {70, 85, 92};\nfor (int i = 0; i <= scores.length; i++) {\n    System.out.println(scores[i]);\n}', 2,
          'Positions run from 0 to length - 1. With <= the loop asks for scores[3], which does not exist.'),
        quiz('How many?', 'How many lines does this print?', 'for (int i = 0; i < 5; i++) {\n    System.out.println(i);\n}', ['4', '5', '6', 'forever'], 1, '0 to 4.'),
        quiz('Sum', 'What does this print?', 'int t = 0;\nfor (int i = 1; i <= 4; i++) {\n    t += i;\n}\nSystem.out.println(t);', ['4', '10', '6', '1234'], 1, '1 + 2 + 3 + 4.'),
        lines('Write square', 'Write a method that returns n times n.', ['static int square(int n) {', '    return n * n;', '}'], ['static void square(int n) {'], 'void would return nothing.'),
        spot('Missing return', 'This method forgets its answer. Tap the line to fix.', 'static int add(int a, int b) {\n    int s = a + b;\n}', 2, 'It needs return s; (or return a + b;).'),
        quiz('while', 'What does this print?', 'int n = 3;\nwhile (n > 0) {\n    System.out.print(n);\n    n--;\n}', ['123', '321', '3210', '32'], 1, '3, 2, 1.'),
        tokens('Call it', 'Print square(6).', ['System.out.println(', 'square(6)', ')', ';'], ['"square(6)"', 'square 6'], 'The call goes inside println.'),
        quiz('void', 'What does a void method give back?', undefined, ['0', 'null', 'Nothing', 'An int'], 2, 'void means no value.'),
      ],
    },
    // ── Day 4 ──
    {
      title: 'Decisions and input',
      lesson: [
        slide('if runs a block only when its test is true. else runs otherwise.', { kind: 'branch', test: 'age >= 13', yes: 'println("teen")', no: 'println("child")', result: true }),
        slide('Scanner reads what the user types. nextInt reads a whole number; nextLine reads a line of text.', undefined, 'Scanner in = new Scanner(System.in);\nint age = in.nextInt();'),
        slide('Combine tests with && (and) and || (or). ! means not.', { kind: 'boxes', boxes: [['true && false', 'false'], ['true || false', 'true'], ['!true', 'false']] }),
      ],
      tasks: [
        quiz('Which branch?', 'What does this print?', 'int t = 12;\nif (t > 20) {\n    System.out.println("warm");\n} else {\n    System.out.println("cold");\n}', ['warm', 'cold', 'both', 'nothing'], 1, '12 > 20 is false.'),
        quiz('Read a number', 'Which reads a whole number with Scanner in?', undefined, ['in.nextInt()', 'in.readInt()', 'in.next(int)', 'in.int()'], 0, 'nextInt.'),
        quiz('AND', 'What does this print?', 'int a = 5;\nSystem.out.println(a > 0 && a < 3);', ['true', 'false', '5', 'error'], 1, '5 < 3 is false, so the whole && is false.'),
        lines('Even or odd', 'Print even or odd for n.', ['if (n % 2 == 0) {', '    System.out.println("even");', '} else {', '    System.out.println("odd");', '}'], ['if (n % 2 = 0) {'], '== compares.'),
        spot('Assignment in if', 'Tap the line that will not compile.', 'int lives = 3;\nif (lives = 0) {\n    System.out.println("over");\n}', 2, 'In Java, if needs a boolean. lives = 0 stores a number.'),
        quiz('else if', 'What does this print?', 'int m = 72;\nif (m >= 80) System.out.println("A");\nelse if (m >= 60) System.out.println("B");\nelse System.out.println("C");', ['A', 'B', 'C', 'AB'], 1, '72 is at least 60 but not 80.'),
        lines('Read and greet', 'Read a name and print Hi NAME.', ['Scanner in = new Scanner(System.in);', 'String name = in.nextLine();', 'System.out.println("Hi " + name);'], ['String name = in.nextInt();'], 'nextLine reads text.'),
        quiz('Not', 'What does !(3 > 1) give?', undefined, ['true', 'false', '3', 'error'], 1, '3 > 1 is true; ! flips it.'),
        spot('String compare', 'Tap the line that compares text the wrong way.', 'String pw = in.nextLine();\nif (pw == "secret") {\n    System.out.println("ok");\n}', 2, 'Use pw.equals("secret").'),
        tokens('A boolean', 'Make a boolean ready set to false.', ['boolean', 'ready', '=', 'false', ';'], ['Boolean ready = "false";', 'bool'], 'Java spells it boolean.'),
      ],
    },
    // ── Day 5 ──
    {
      title: 'Arrays and lists',
      lesson: [
        slide('An array holds a fixed number of values. Positions start at 0, and .length counts them.', { kind: 'list', name: 'int[] a', items: ['4', '8', '15'] }, 'int[] a = {4, 8, 15};'),
        slide('a[2] is the third item. The last one is always a[a.length - 1].', { kind: 'list', name: 'a[a.length - 1]', items: ['4', '8', '15'], highlight: 2 }),
        slide('An ArrayList can grow. add puts items on the end, get reads one, size counts them.', {
          kind: 'trace', code: 'ArrayList<String> bag = new ArrayList<>();\nbag.add("map");\nbag.add("key");\nSystem.out.println(bag.size());',
          steps: [{ line: 1, vars: [['bag', '[]']] }, { line: 2, vars: [['bag', '[map]']] }, { line: 3, vars: [['bag', '[map, key]']] }, { line: 4, vars: [['bag', '[map, key]']], out: '2' }],
        }),
      ],
      tasks: [
        quiz('First item', 'What does this print?', 'int[] a = {3, 6, 9};\nSystem.out.println(a[0]);', ['3', '6', '9', '0'], 0, 'Position 0.'),
        quiz('Length', 'What does this print?', 'int[] a = {3, 6, 9, 12};\nSystem.out.println(a.length);', ['3', '4', '12', '5'], 1, 'Four items. (No brackets for arrays: length, not length().)'),
        quiz('Last item', 'Which always gets the last item of array a?', undefined, ['a[a.length]', 'a[a.length - 1]', 'a[-1]', 'a.last()'], 1, 'length - 1.'),
        spot('Out of bounds', 'Tap the line that throws an exception.', 'int[] a = {1, 2, 3};\nSystem.out.println(a[1]);\nSystem.out.println(a[3]);', 3, 'Positions are 0 to 2.'),
        tokens('Make an array', 'Make an int array called days holding 1, 2, 3.', ['int[]', 'days', '=', '{1, 2, 3}', ';'], ['[1, 2, 3]', 'int days[3]'], 'Curly brackets hold the values.'),
        quiz('ArrayList size', 'What does this print?', 'ArrayList<Integer> v = new ArrayList<>();\nv.add(5);\nv.add(7);\nSystem.out.println(v.size());', ['1', '2', '12', '57'], 1, 'Two items.'),
        quiz('get', 'What does this print?', 'ArrayList<String> c = new ArrayList<>();\nc.add("red");\nc.add("blue");\nSystem.out.println(c.get(1));', ['red', 'blue', '1', 'error'], 1, 'get(1) is the second item.'),
        lines('Fill a list', 'Make a list, add "a" and "b", print its size.', ['ArrayList<String> list = new ArrayList<>();', 'list.add("a");', 'list.add("b");', 'System.out.println(list.size());'], ['list.push("b");'], 'ArrayList uses add.'),
        lines('Biggest', 'Find the largest number in nums.', ['int best = nums[0];', 'for (int n : nums) {', '    if (n > best) best = n;', '}'], ['int best = 0;'], 'Starting at nums[0] works even when all numbers are negative.'),
        spot('length vs length()', 'Tap the line that will not compile.', 'int[] a = {1, 2};\nString s = "hi";\nSystem.out.println(a.length());\nSystem.out.println(s.length());', 3, 'Arrays use .length without brackets; Strings use .length().'),
      ],
    },
    // ── Day 6 ──
    {
      title: 'Classes and objects',
      lesson: [
        slide('A class is a blueprint. Objects are made from it with new.', undefined, 'class Hero {\n    String name;\n    int hp = 100;\n}\nHero h = new Hero();'),
        slide('Fields are the object’s data. Use a dot to reach them.', { kind: 'boxes', boxes: [['h.name', '"Ada"'], ['h.hp', '100']] }),
        slide('Methods are actions the object can do. They can change its fields.', {
          kind: 'trace', code: 'class Hero {\n    int hp = 100;\n    void hit() { hp -= 10; }\n}\nHero h = new Hero();\nh.hit();\nSystem.out.println(h.hp);',
          steps: [{ line: 5, vars: [['h.hp', '100']] }, { line: 6, vars: [['h.hp', '90']] }, { line: 7, vars: [['h.hp', '90']], out: '90' }],
        }),
        slide('A constructor sets up a new object. It has the same name as the class and no return type.', undefined, 'Hero(String name) {\n    this.name = name;\n}'),
      ],
      tasks: [
        quiz('new', 'Which line makes a new Hero object?', undefined, ['Hero h = Hero();', 'Hero h = new Hero();', 'new h = Hero;', 'Hero = new h();'], 1, 'Objects are made with new.'),
        quiz('The dot', 'How do you read the hp field of h?', undefined, ['h->hp', 'h.hp', 'hp(h)', 'h[hp]'], 1, 'The dot reaches fields and methods.'),
        quiz('Method call', 'What does this print?', 'class Box {\n    int n = 1;\n    void grow() { n *= 3; }\n}\nBox b = new Box();\nb.grow();\nb.grow();\nSystem.out.println(b.n);', ['1', '3', '6', '9'], 3, '1 → 3 → 9.'),
        quiz('Constructor', 'What is special about a constructor?', undefined, ['It returns an int', 'It has the class name and no return type', 'It is called main', 'It must be static'], 1, 'Same name as the class, no return type.'),
        lines('A class', 'Make a Pet class with a name field.', ['class Pet {', '    String name;', '}'], ['Pet class {', '    string name;'], 'class, name, fields inside.'),
        tokens('Make an object', 'Make a Pet called p.', ['Pet', 'p', '=', 'new', 'Pet()', ';'], ['Pet()', 'make'], 'Type, name, =, new, constructor call.'),
        spot('Forgot new', 'Tap the line that will not compile.', 'class Car { int speed; }\nCar c = Car();\nc.speed = 10;', 2, 'Objects need new: new Car().'),
        quiz('Separate objects', 'What does this print?', 'class C { int v = 0; }\nC a = new C();\nC b = new C();\na.v = 5;\nSystem.out.println(b.v);', ['0', '5', '10', 'error'], 0, 'a and b are different objects.'),
        lines('A method', 'Give Hero a heal method adding 10 hp.', ['class Hero {', '    int hp = 50;', '    void heal() { hp += 10; }', '}'], ['    void heal() { hp + 10; }'], 'hp += 10 changes the field.'),
        quiz('this', 'In a constructor, what does this.name mean?', undefined, ['A new variable', 'The object’s own name field', 'The class name', 'Nothing'], 1, 'this is the object being built.'),
      ],
    },
    // ── Day 7: boss ──
    {
      title: 'Boss: the Null Pointer Kraken',
      lesson: [
        slide('Boss day! The Null Pointer Kraken hides in broken Java. Nine warm-ups, then five strikes.'),
        slide('The kraken’s favourite tricks: String + number joining, == on Strings, arrays read one step too far, and null.', { kind: 'boxes', boxes: [['"a" + 1 + 2', '"a12"'], ['a == b', 'a.equals(b)'], ['null.length()', 'crash']] }),
        slide('null means "no object at all". Calling a method on null throws a NullPointerException.'),
      ],
      tasks: [
        quiz('Warm-up: joining', 'What does this print?', 'System.out.println("x" + 1 + 1);', ['x2', 'x11', '2x', 'error'], 1, 'Text first, so both 1s are joined.'),
        quiz('Warm-up: division', 'What does this print?', 'System.out.println(7 / 2);', ['3.5', '3', '4', '3.0'], 1, 'int division.'),
        spot('Warm-up: case', 'Tap the line that will not compile.', 'String s = "hi";\nsystem.out.println(s);', 2, 'System with a capital S.'),
        spot('Warm-up: equals', 'Tap the line comparing text the wrong way.', 'String a = "x";\nString b = in.nextLine();\nboolean same = a == b;', 3, 'Use a.equals(b).'),
        quiz('Warm-up: loop', 'How many times does this run?', 'for (int i = 1; i < 10; i *= 2) { }', ['3', '4', '5', '9'], 1, 'i is 1, 2, 4, 8.'),
        lines('Warm-up: sum', 'Add up nums.', ['int t = 0;', 'for (int n : nums) {', '    t += n;', '}'], ['    t = n;'], '+= keeps a running total.'),
        quiz('Warm-up: method', 'What does this print?', 'static int dec(int n) { return n - 1; }\n// in main:\nSystem.out.println(dec(dec(5)));', ['5', '4', '3', '2'], 2, '5 → 4 → 3.'),
        quiz('Warm-up: list', 'What does this print?', 'ArrayList<Integer> v = new ArrayList<>();\nv.add(3);\nv.add(4);\nSystem.out.println(v.get(0) + v.get(1));', ['34', '7', '12', 'error'], 1, 'Both are numbers, so they add.'),
        quiz('Warm-up: null', 'What is null?', undefined, ['The number 0', 'An empty String', 'No object at all', 'false'], 2, 'null means nothing is there.'),
        gauntlet('Defeat the Bug Monster', 'Five strikes to bring the kraken down. Every correct answer is a hit.', [
          q('What does this print?', 'String s = "java";\nSystem.out.println(s.length() + s.toUpperCase());', ['4JAVA', 'JAVA4', '8', 'An error'], 0, 'length() is 4. Adding it to text joins them: "4" then "JAVA".'),
          s('Tap the line that stops this compiling.', 'int lives = 3;\nString name = "Ada";\nlives = "four";\nSystem.out.println(name);', 3, 'lives is an int, so it cannot hold text.'),
          { type: 'blocks', mode: 'token', prompt: 'Print the value of the variable score.', tiles: ['System.out.println(', 'score', ')', ';', '"score"', 'System.print('], solution: ['System.out.println(', 'score', ')', ';'], explain: 'No quotes around score, so its value is printed rather than the word.' },
          q('A String variable holds null. What happens when you call .length() on it?', undefined, ['It returns 0', 'It returns -1', 'A NullPointerException is thrown', 'It returns null'], 2, 'null means "no object", so there is nothing to call the method on.'),
          s('This method should return the larger number. Tap the broken line.', 'static int bigger(int a, int b) {\n    if (a > b) {\n        return b;\n    }\n    return b;\n}', 3, 'When a is larger it should return a.'),
        ]),
      ],
    },
  ],
  300,
);
