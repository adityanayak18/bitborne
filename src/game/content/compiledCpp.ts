/** C++ Foundations: graded on the device (quizzes, blocks, spot-the-bug); the boss is a gauntlet. */
import { defineRoadmap } from './types.ts';
import { gauntlet, lines, q, quiz, s, slide, spot, tokens } from './kit.ts';

export const cppBeginner = defineRoadmap(
  'cpp', 'beginner', 'C++ Foundations',
  'C with superpowers: streams, strings, vectors, references, input, loops and classes.',
  [
    // ── Day 1 ──
    {
      title: 'Hello, C++',
      lesson: [
        slide('C++ powers games, game engines and apps that must be very fast. It grew out of C and added many tools.'),
        slide('C++ prints by sending things to std::cout with the << arrows. You can chain many in one line.', {
          kind: 'trace', code: '#include <iostream>\n\nint main() {\n    std::cout << "Score: " << 10 << "\\n";\n}',
          steps: [{ line: 3, note: 'The program starts at main.' }, { line: 4, out: 'Score: 10', note: 'Each << sends the next piece.' }],
        }),
        slide('std:: means "from the standard library". cout lives there, so we write std::cout.', { kind: 'boxes', boxes: [['std::', 'the library'], ['cout', 'console output'], ['<<', 'send to']] }),
        slide('Statements end with a semicolon, and blocks live inside curly brackets, just like C.'),
      ],
      tasks: [
        quiz('Streams', 'What does this print?', 'std::cout << "A" << 1 + 2 << "B\\n";', ['A1 + 2B', 'A3B', 'A12B', 'An error'], 1, '1 + 2 is worked out first, then everything is sent to the output in order.',
          { teach: { text: 'C++ prints by sending values to std::cout with <<. You can chain several in a row.', code: '#include <iostream>\n\nint main() {\n    std::cout << "Score: " << 10 << "\\n";\n}' } }),
        lines('Build hello world', 'Put the program in order.', ['#include <iostream>', 'int main() {', '    std::cout << "Hello, World!\\n";', '}'], ['    std::cout >> "Hello, World!\\n";', '#include <stdio>'],
          '<< points towards cout: data flows into the output stream. >> is for reading with std::cin.'),
        spot('Spot the bug', 'This will not compile. Tap the broken line.', '#include <iostream>\n\nint main() {\n    cout << "Ready\\n";\n}', 4, 'cout lives in the std namespace. Write std::cout (or add a using declaration).'),
        quiz('Which header?', 'Which line brings in std::cout?', undefined, ['#include <iostream>', '#include <cout>', 'import iostream;', '#include <print>'], 0, 'iostream is input/output streams.'),
        tokens('Print a word', 'Print Go! and a new line.', ['std::cout', '<<', '"Go!\\n"', ';'], ['>>', 'print'], '<< sends the text to cout.'),
        quiz('Chained', 'What does this print?', 'std::cout << 2 << 3 << "\\n";', ['5', '23', '2 3', '6'], 1, 'Each value is printed one after the other, with nothing between.'),
        quiz('endl', 'What does std::endl do?', undefined, ['Ends the program', 'Starts a new line', 'Deletes a line', 'Prints "endl"'], 1, 'std::endl ends the line, like "\\n".'),
        spot('Wrong arrows', 'Tap the line that will not print.', 'int main() {\n    std::cout >> "Hi\\n";\n}', 2, 'Output uses <<, pointing into cout.'),
        lines('Two lines', 'Print Ready then Go on separate lines.', ['std::cout << "Ready\\n";', 'std::cout << "Go\\n";'], ['std::cout << "Go\\n"'], 'Each line needs its semicolon.'),
        quiz('Maths in a stream', 'What does this print?', 'std::cout << 10 / 4 << "\\n";', ['2.5', '2', '3', '10/4'], 1, 'Both are ints, so the decimal is dropped.'),
      ],
    },
    // ── Day 2 ──
    {
      title: 'Strings and vectors',
      lesson: [
        slide('std::string holds text. You can join strings with + and ask for .size().', { kind: 'boxes', boxes: [['"bit" + "borne"', '"bitborne"'], ['"code".size()', '4']] }),
        slide('std::vector is a list that can grow. push_back adds to the end.', {
          kind: 'trace', code: 'std::vector<int> v = {1, 2};\nv.push_back(3);\nstd::cout << v.size() << "\\n";',
          steps: [{ line: 1, vars: [['v', '{1, 2}']] }, { line: 2, vars: [['v', '{1, 2, 3}']] }, { line: 3, vars: [['v', '{1, 2, 3}']], out: '3' }],
        }),
        slide('Positions start at 0, like arrays. The last item is at size() - 1.', { kind: 'list', name: 'v', items: ['4', '8', '15'], highlight: 2 }),
        slide('A range-based for loop visits every item.', { kind: 'loop', counter: 'x', values: ['4', '8', '15'], body: 'cout {x}' }, 'for (int x : v) {\n    std::cout << x << "\\n";\n}'),
      ],
      tasks: [
        quiz('Growable lists', 'What does this print?', 'std::vector<int> v = {4, 8};\nv.push_back(15);\nstd::cout << v[v.size() - 1] << "\\n";', ['4', '8', '15', '3'], 2,
          'After push_back there are three items. size() - 1 is position 2, the last one.',
          { teach: { text: 'std::vector is a list that can grow. push_back adds to the end and size() counts the items. std::string is text you can join with +.', code: 'std::vector<int> v = {1, 2};\nv.push_back(3);\nv.size();  // 3' } }),
        lines('Build a loop', 'Print every name in the vector names, one per line.', ['for (const std::string& name : names) {', '    std::cout << name << "\\n";', '}'], ['for (name in names) {', '    std::cout << names << "\\n";'],
          'A range-based for loop visits each item in turn. const & means "look, do not copy or change".'),
        spot('Spot the bug', 'This crashes or prints garbage. Tap the broken line.', 'std::vector<int> scores;\nscores[0] = 70;\nscores.push_back(85);\nstd::cout << scores.size() << "\\n";', 2,
          'The vector is empty, so position 0 does not exist yet. Use push_back(70) to add the first item.'),
        quiz('Join text', 'What does this print?', 'std::string a = "Hi ";\nstd::string b = "there";\nstd::cout << a + b << "\\n";', ['Hi there', 'Hithere', 'a + b', 'Hi  there'], 0, '"Hi " already has the space.'),
        quiz('Size', 'What does this print?', 'std::string s = "quest";\nstd::cout << s.size() << "\\n";', ['4', '5', '6', 'quest'], 1, 'q-u-e-s-t is 5.'),
        quiz('First letter', 'What does this print?', 'std::string s = "game";\nstd::cout << s[0] << "\\n";', ['g', 'a', 'e', 'game'], 0, 'Position 0 is the first character.'),
        tokens('Add to the end', 'Add 9 to the vector v.', ['v', '.push_back(', '9', ');'], ['.add(', '.append('], 'Vectors grow with push_back.'),
        lines('Make a vector', 'Make a vector of ints holding 1, 2, 3.', ['std::vector<int> nums = {1, 2, 3};'], ['std::vector nums = [1, 2, 3];', 'int nums = {1, 2, 3};'], 'The type goes in the angle brackets.'),
        quiz('Sum loop', 'What does this print?', 'std::vector<int> v = {2, 3, 5};\nint t = 0;\nfor (int x : v) {\n    t += x;\n}\nstd::cout << t << "\\n";', ['5', '10', '30', '235'], 1, '2 + 3 + 5 is 10.'),
        spot('One too far', 'Tap the line that reads past the end.', 'std::vector<int> v = {5, 6, 7};\nfor (size_t i = 0; i <= v.size(); i++) {\n    std::cout << v[i] << "\\n";\n}', 2, 'Use i < v.size().'),
      ],
    },
    // ── Day 3 ──
    {
      title: 'Functions and references',
      lesson: [
        slide('A function packs up code you can call by name. The first word is the type it returns.', undefined, 'int square(int n) {\n    return n * n;\n}'),
        slide('Normally a function gets a COPY of each value. Changing the copy does not change the original.', {
          kind: 'trace', code: 'void boost(int n) { n += 5; }\nint main() {\n    int p = 10;\n    boost(p);\n    std::cout << p;\n}',
          steps: [{ line: 3, vars: [['p', '10']] }, { line: 1, vars: [['p', '10'], ['n', '15']], note: 'Only the copy n changes.' }, { line: 5, vars: [['p', '10']], out: '10' }],
        }),
        slide('Add & to the parameter and the function works on the ORIGINAL instead.', { kind: 'boxes', boxes: [['int n', 'a copy'], ['int& n', 'the original']] }),
      ],
      tasks: [
        quiz('Copies and references', 'What does this print?', 'void boost(int n) { n = n + 5; }\n\nint main() {\n    int power = 10;\n    boost(power);\n    std::cout << power << "\\n";\n}', ['15', '10', '5', 'An error'], 1,
          'boost received a copy, so the original power is untouched. With int& n it would print 15.',
          { teach: { text: 'By default a function gets a COPY of each argument. Add & to the parameter to work on the caller’s original variable.', code: 'void heal(int& hp) { hp += 10; }' } }),
        lines('Build a function', 'Write a function that doubles the caller’s variable.', ['void twice(int& n) {', '    n = n * 2;', '}'], ['void twice(int n) {', '    return n * 2;'],
          'The & makes n another name for the caller’s variable. A void function returns nothing.'),
        spot('Spot the bug', 'This function should return the larger value. Tap the broken line.', 'int bigger(int a, int b) {\n    if (a > b) {\n        return a;\n    }\n}', 5,
          'When b is larger (or equal) the function reaches the end without returning anything, which is undefined behaviour. It needs "return b;" before the closing bracket.'),
        quiz('Call it', 'What does this print?', 'int square(int n) { return n * n; }\n// in main:\nstd::cout << square(6) << "\\n";', ['12', '36', '66', '6'], 1, '6 × 6.'),
        quiz('With a reference', 'What does this print?', 'void heal(int& hp) { hp += 10; }\n// in main:\nint hp = 5;\nheal(hp);\nstd::cout << hp << "\\n";', ['5', '10', '15', '510'], 2, 'The & lets heal change the real hp.'),
        lines('Write add', 'Write a function that returns a + b.', ['int add(int a, int b) {', '    return a + b;', '}'], ['void add(int a, int b) {'], 'It returns an int.'),
        tokens('Call and print', 'Print add(2, 3).', ['std::cout', '<<', 'add(2, 3)', ';'], ['"add(2, 3)"', '>>'], 'The call goes after <<.'),
        quiz('void', 'Which function returns nothing?', undefined, ['int f()', 'void f()', 'double f()', 'bool f()'], 1, 'void means no value comes back.'),
        spot('Wrong return type', 'Tap the line that loses the decimal.', 'int half(double x) {\n    return x / 2;\n}', 1, 'The return type should be double.'),
        quiz('Nested calls', 'What does this give?', 'int inc(int n) { return n + 1; }\n// inc(inc(inc(0)))', ['0', '1', '2', '3'], 3, '0 → 1 → 2 → 3.'),
      ],
    },
    // ── Day 4 ──
    {
      title: 'Input and decisions',
      lesson: [
        slide('std::cin reads what the user types. The arrows point FROM cin INTO the variable: >>.', undefined, 'int age;\nstd::cin >> age;'),
        slide('if runs a block only when its test is true. else runs otherwise.', { kind: 'branch', test: 'age >= 13', yes: 'std::cout << "teen";', no: 'std::cout << "child";', result: false }),
        slide('Compare with == and !=. Combine tests with && (and) and || (or). bool holds true or false.', { kind: 'boxes', boxes: [['5 == 5', 'true'], ['3 > 4', 'false'], ['true && false', 'false']] }),
      ],
      tasks: [
        quiz('Read a number', 'Which line reads into n?', undefined, ['std::cin << n;', 'std::cin >> n;', 'std::cout >> n;', 'cin(n);'], 1, 'Input flows from cin into n: >>.'),
        quiz('bool', 'What can a bool hold?', undefined, ['Any number', 'true or false', 'Text', 'One letter'], 1, 'bool is true or false.'),
        quiz('Which branch?', 'What does this print?', 'int t = 35;\nif (t > 30) {\n    std::cout << "hot";\n} else {\n    std::cout << "ok";\n}', ['hot', 'ok', 'hotok', 'nothing'], 0, '35 > 30.'),
        spot('Arrows backwards', 'Tap the line that will not read input.', 'int n;\nstd::cin << n;\nstd::cout << n;', 2, 'Reading uses >>.'),
        lines('Even or odd', 'Print even or odd for n.', ['if (n % 2 == 0) {', '    std::cout << "even";', '} else {', '    std::cout << "odd";', '}'], ['if (n % 2 = 0) {'], '== compares.'),
        quiz('OR', 'What does this print?', 'bool a = false, b = true;\nstd::cout << (a || b);', ['0', '1', 'false', 'error'], 1, 'A true bool prints as 1 by default.'),
        lines('Read and print', 'Read a name and greet it.', ['std::string name;', 'std::cin >> name;', 'std::cout << "Hi " << name;'], ['std::cin << name;'], 'Read with >>, print with <<.'),
        spot('Assign in if', 'Tap the line that is always true.', 'int lives = 0;\nif (lives = 3) {\n    std::cout << "alive";\n}', 2, 'Use == to compare.'),
        quiz('else if', 'What does this print?', 'int m = 65;\nif (m >= 80) std::cout << "A";\nelse if (m >= 60) std::cout << "B";\nelse std::cout << "C";', ['A', 'B', 'C', 'AB'], 1, '65 is not >= 80 but is >= 60.'),
        tokens('Make a bool', 'Make a bool called ready set to true.', ['bool', 'ready', '=', 'true', ';'], ['"true"', 'int'], 'bool values are true and false.'),
      ],
    },
    // ── Day 5 ──
    {
      title: 'Loops',
      lesson: [
        slide('A for loop: start, test, step. The body runs while the test is true.', { kind: 'loop', counter: 'i', values: ['1', '2', '3'], body: 'cout {i}' }, 'for (int i = 1; i <= 3; i++) {\n    std::cout << i;\n}'),
        slide('A while loop keeps going while its test is true. Make sure something changes each time.', {
          kind: 'trace', code: 'int n = 3;\nwhile (n > 0) {\n    std::cout << n;\n    n--;\n}',
          steps: [{ line: 1, vars: [['n', '3']] }, { line: 3, vars: [['n', '3']], out: '3' }, { line: 3, vars: [['n', '2']], out: '2' }, { line: 3, vars: [['n', '1']], out: '1' }, { line: 2, vars: [['n', '0']], note: '0 > 0 is false: stop.' }],
        }),
        slide('break leaves a loop early. continue skips to the next round.'),
      ],
      tasks: [
        quiz('How many?', 'How many stars?', 'for (int i = 0; i < 4; i++) std::cout << "*";', ['3', '4', '5', 'forever'], 1, '0, 1, 2, 3.'),
        quiz('Countdown', 'What does this print?', 'for (int i = 3; i > 0; i--) std::cout << i;', ['123', '321', '3210', '32'], 1, '3, 2, 1.'),
        quiz('Sum', 'What does this print?', 'int t = 0;\nfor (int i = 1; i <= 5; i++) t += i;\nstd::cout << t;', ['5', '10', '15', '12345'], 2, '1+2+3+4+5.'),
        spot('Never ends', 'Tap the line that makes this run forever.', 'int n = 1;\nwhile (n < 10) {\n    std::cout << n;\n    n--;\n}', 4, 'n-- moves away from 10. It should be n++.'),
        lines('Print 1 to 5', 'Print 1 to 5.', ['for (int i = 1; i <= 5; i++) {', '    std::cout << i << "\\n";', '}'], ['for (int i = 1; i < 5; i++) {'], '<= 5 includes 5.'),
        quiz('break', 'What does this print?', 'for (int i = 1; i <= 5; i++) {\n    if (i == 3) break;\n    std::cout << i;\n}', ['12', '123', '12345', '45'], 0, 'At 3 the loop stops before printing.'),
        quiz('continue', 'What does this print?', 'for (int i = 1; i <= 4; i++) {\n    if (i == 2) continue;\n    std::cout << i;\n}', ['1234', '134', '34', '1'], 1, '2 is skipped.'),
        lines('while countdown', 'Count down from 3 with while.', ['int n = 3;', 'while (n > 0) {', '    std::cout << n;', '    n--;', '}'], ['    n++;'], 'n-- moves towards 0.'),
        quiz('Step by two', 'What does this print?', 'for (int i = 0; i <= 6; i += 2) std::cout << i;', ['0246', '246', '0123456', '02468'], 0, '0, 2, 4, 6.'),
        spot('Off by one', 'This should print 1 to 10. Tap the line.', 'for (int i = 1; i < 10; i++) {\n    std::cout << i << "\\n";\n}', 1, 'i < 10 stops at 9; use <= 10.'),
      ],
    },
    // ── Day 6 ──
    {
      title: 'Classes',
      lesson: [
        slide('A class is a blueprint for your own type. It groups data (members) and actions (methods) together.', undefined, 'class Hero {\npublic:\n    std::string name;\n    int hp = 100;\n};'),
        slide('An object is one thing made from the blueprint. Use a dot to reach its members.', { kind: 'boxes', boxes: [['hero.name', '"Ada"'], ['hero.hp', '100']] }),
        slide('Methods are functions inside the class. They can change the object.', {
          kind: 'trace', code: 'struct Hero {\n    int hp = 100;\n    void hit() { hp -= 10; }\n};\nHero h;\nh.hit();\nstd::cout << h.hp;',
          steps: [{ line: 5, vars: [['h.hp', '100']] }, { line: 6, vars: [['h.hp', '90']], note: 'hit() takes 10 away.' }, { line: 7, vars: [['h.hp', '90']], out: '90' }],
        }),
        slide('public: means code outside the class can use those members. A struct is a class where everything is public by default.'),
      ],
      tasks: [
        quiz('Blueprint', 'What is a class?', undefined, ['A loop', 'A blueprint for your own type', 'A kind of number', 'A file'], 1, 'Objects are made from the class blueprint.'),
        quiz('The dot', 'How do you read the hp of an object called hero?', undefined, ['hero->hp only', 'hero.hp', 'hero[hp]', 'hp(hero)'], 1, 'The dot reaches a member.'),
        quiz('Method call', 'What does this print?', 'struct Box {\n    int n = 1;\n    void grow() { n *= 2; }\n};\nBox b;\nb.grow();\nb.grow();\nstd::cout << b.n;', ['1', '2', '4', '8'], 2, '1 → 2 → 4.'),
        spot('Missing semicolon', 'A class must end with a semicolon. Tap the line.', 'class Pet {\npublic:\n    std::string name;\n}', 4, 'The closing bracket of a class needs a ;.'),
        lines('Make a struct', 'Make a Point with x and y.', ['struct Point {', '    int x;', '    int y;', '};'], ['}', 'Point struct {'], 'struct, name, members, then };'),
        tokens('Make an object', 'Make a Point object called p.', ['Point', 'p', ';'], ['new', 'p = Point'], 'Type, then the name.'),
        quiz('public', 'Why write public: in a class?', undefined, ['To make it faster', 'So code outside can use those members', 'To print them', 'It is required for main'], 1, 'Members of a class are private by default.'),
        lines('A method', 'Give Hero a method heal that adds 10 hp.', ['struct Hero {', '    int hp = 50;', '    void heal() { hp += 10; }', '};'], ['    void heal() { hp + 10; }'], 'hp += 10 changes hp.'),
        quiz('Two objects', 'What does this print?', 'struct C { int v = 0; };\nC a, b;\na.v = 5;\nstd::cout << b.v;', ['0', '5', '10', 'error'], 0, 'a and b are separate objects.'),
        spot('Wrong access', 'Tap the line that will not compile.', 'class Bank {\n    int money = 0;\n};\nBank b;\nb.money = 10;', 5, 'money is private (no public:), so outside code cannot change it.'),
      ],
    },
    // ── Day 7: boss ──
    {
      title: 'Boss: the Dangling Dragon',
      lesson: [
        slide('Boss day! The Dangling Dragon lurks in broken C++. Nine warm-ups, then five strikes.'),
        slide('Watch for: empty vectors used with [ ], loops that run one step too far, copies when you wanted a reference, and missing semicolons.', { kind: 'boxes', boxes: [['empty vector', 'push_back first'], ['i <= size()', 'i < size()'], ['int n', 'int& n']] }),
        slide('Take each question slowly and trace the values in your head.'),
      ],
      tasks: [
        quiz('Warm-up: stream', 'What does this print?', 'std::cout << "a" << 2 * 3;', ['a23', 'a6', 'a2*3', '6a'], 1, '2 * 3 is worked out first.'),
        quiz('Warm-up: size', 'What does this print?', 'std::vector<int> v = {1, 1, 1};\nv.push_back(1);\nstd::cout << v.size();', ['3', '4', '1', '5'], 1, 'Four items now.'),
        spot('Warm-up: empty vector', 'Tap the line that writes to a position that does not exist.', 'std::vector<int> v;\nv.push_back(3);\nv[1] = 4;', 3, 'Only position 0 exists.'),
        quiz('Warm-up: reference', 'Which parameter changes the caller’s variable?', undefined, ['int n', 'int& n', 'const int& n', 'int* n only'], 1, 'A plain reference.'),
        spot('Warm-up: semicolon', 'Tap the line missing a semicolon.', 'int main() {\n    int a = 1\n    std::cout << a;\n}', 2, 'int a = 1 needs ;.'),
        quiz('Warm-up: loop', 'How many times does this run?', 'for (int i = 10; i > 0; i -= 4) { }', ['2', '3', '4', 'forever'], 1, '10, 6, 2.'),
        lines('Warm-up: print all', 'Print every number in v.', ['for (int x : v) {', '    std::cout << x;', '}'], ['for (x in v) {'], 'Range-based for.'),
        quiz('Warm-up: string', 'What does this print?', 'std::string s = "ab";\ns += "cd";\nstd::cout << s.size();', ['2', '4', 'abcd', '6'], 1, '"abcd" has 4 characters.'),
        quiz('Warm-up: object', 'What does this print?', 'struct P { int x = 2; };\nP p;\np.x += 3;\nstd::cout << p.x;', ['2', '3', '5', '23'], 2, '2 + 3.'),
        gauntlet('Defeat the Bug Monster', 'Five strikes to bring the dragon down. Every correct answer is a hit.', [
          q('What does this print?', 'std::string a = "bit";\nstd::string b = a + "borne";\nstd::cout << b.size() << "\\n";', ['3', '5', '8', 'bitborne'], 2, '"bit" has 3 characters and "borne" has 5. Joined, that is 8.'),
          s('Tap the line that stops this compiling.', 'int main() {\n    std::vector<int> v = {1, 2, 3};\n    std::cout << v.size() << "\\n"\n}', 3, 'The statement is missing its semicolon.'),
          { type: 'blocks', mode: 'token', prompt: 'Add the number 7 to the end of the vector v.', tiles: ['v', '.push_back(', '7', ');', '.add(', '.append('], solution: ['v', '.push_back(', '7', ');'], explain: 'Vectors grow with push_back.' },
          q('Which parameter lets a function change the caller’s variable?', undefined, ['int n', 'int& n', 'const int n', 'const int& n'], 1, 'A plain reference (int&) is another name for the original. const forbids changing it.'),
          s('This loop runs one step too far. Tap the line.', 'std::vector<int> v = {5, 6, 7};\nfor (size_t i = 0; i <= v.size(); i++) {\n    std::cout << v[i] << "\\n";\n}', 2, 'Valid positions are 0 to size() - 1, so the test must be i < v.size().'),
        ]),
      ],
    },
  ],
  300,
);
