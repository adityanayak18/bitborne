import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

const SHOP = '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvoid show(const vector<string> &list) {\n    for (size_t i = 0; i < list.size(); i++)\n        cout << i + 1 << ". " << list[i] << "\\n";\n}\n\nint main() {\n    vector<string> list;\n    string item;\n    while (getline(cin, item) && item != "done") {\n        if (find(list.begin(), list.end(), item) == list.end())\n            list.push_back(item);\n    }\n    sort(list.begin(), list.end());\n    show(list);\n    cout << list.size() << " items\\n";\n}';

/** C++ Beginner, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cppBeginnerDeep: Deepening = {
  title: 'C++ Foundations in 14 Days',
  summary: 'Fast, powerful C++ from the start: streams, types and maths, strings, vectors and algorithms, functions and references, decisions, loops and classes, ending with a shopping-list program.',
  extra: {
    1: {
      slides: [slide('Several things can be chained into one cout with <<. "\\n" ends the line; endl does too, and also forces the output out straight away.', undefined, 'cout << "Score: " << 10 << "\\n";')],
      tasks: [
        quiz('Chained', 'What does this print?', 'cout << "A" << 1 + 2 << "B\\n";', ['A3B', 'A12B', 'A1+2B', '3AB'], 0, '1 + 2 is worked out first.'),
        quiz('using namespace', 'What does using namespace std; let you do?', undefined, ['Write cout instead of std::cout', 'Run faster', 'Use C code', 'Nothing'], 0, 'The standard library lives in the std namespace.'),
        tokens('Print a sum', 'Print 6 * 7 and a new line.', ['cout', '<< 6 * 7', '<< "\\n"', ';'], ['>>', 'print('], 'cout uses <<.'),
      ],
    },
    2: {
      slides: [slide('A vector can be filled when it is made, with curly brackets. empty() tells you whether it has no items.', undefined, 'vector<string> pets{"cat", "dog", "owl"};\ncout << pets.size() << "\\n";   // 3')],
      tasks: [
        quiz('Second item', 'What does this print?', 'vector<string> pets{"cat", "dog", "owl"};\ncout << pets[1] << "\\n";', ['dog', 'cat', 'owl', '1'], 0, 'Positions start at 0.'),
        quiz('Empty?', 'What does v.empty() return for a vector with no items?', undefined, ['true', 'false', '0 items', 'An error'], 0, 'empty() answers yes or no.'),
        lines('Fill and count', 'Add two numbers to an empty vector, then print how many there are.', ['vector<int> v;', 'v.push_back(5);', 'v.push_back(7);', 'cout << v.size() << "\\n";'], ['v[0] = 5;'], 'An empty vector has no v[0] yet: push_back adds items.'),
      ],
    },
    3: {
      slides: [slide('A reference is another name for an existing variable. Change it, and you change the original.', undefined, 'int a = 1;\nint &r = a;\nr = 7;   // a is now 7')],
      tasks: [
        quiz('Twice twice', 'What does this print?', 'int twice(int x) { return x * 2; }\n/* … in main: */\ncout << twice(twice(3)) << "\\n";', ['12', '6', '9', '3'], 0, 'twice(3) is 6, then twice(6) is 12.'),
        quiz('Another name', 'What does this print?', 'int a = 1;\nint &r = a;\nr = 7;\ncout << a << "\\n";', ['7', '1', '0', 'An error'], 0, 'r and a are the same variable.'),
        lines('isEven', 'Write a function that says whether n is even.', ['bool isEven(int n) {', '    return n % 2 == 0;', '}'], ['    return n / 2;'], 'A comparison is already true or false.'),
      ],
    },
    4: {
      slides: [slide('One cin can read several values in a row with >>. ifs can be nested inside each other.', undefined, 'int a, b;\ncin >> a >> b;')],
      tasks: [
        quiz('Two values', 'Which reads two ints?', undefined, ['cin >> a >> b;', 'cin << a << b;', 'cin(a, b);', 'cout >> a >> b;'], 0, 'cin uses >>, pointing into the variables.'),
        quiz('Nested', 'What does this print?', 'int t = 15;\nif (t > 10) {\n    if (t > 20) cout << "hot";\n    else cout << "warm";\n} else cout << "cold";', ['warm', 'hot', 'cold', 'warmcold'], 0, '15 is over 10 but not over 20.'),
        spot('Stores, not compares', 'This always prints boss!. Tap the line.', 'int level = 3;\nif (level = 5) cout << "boss!\\n";', 2, 'One = stores 5. Compare with ==.'),
      ],
    },
    5: {
      slides: [slide('A do-while loop runs its body first and tests after, so it always runs at least once.', undefined, 'int choice;\ndo {\n    cin >> choice;\n} while (choice != 0);')],
      tasks: [
        quiz('At least once', 'How many times does this print hi?', 'int n = 10;\ndo {\n    cout << "hi\\n";\n} while (n < 5);', ['1', '0', '5', '10'], 0, 'The test comes after the first run.'),
        quiz('Last value', 'What is the last number this prints?', 'for (int i = 0; i < 10; i += 3) cout << i << "\\n";', ['9', '10', '6', '12'], 0, '0, 3, 6, 9; then 12 is too big.'),
        lines('Countdown', 'Count down from 5 to 1, then print Liftoff!', ['for (int i = 5; i >= 1; i--) {', '    cout << i << "\\n";', '}', 'cout << "Liftoff!\\n";'], ['for (int i = 5; i >= 1; i++) {'], 'i-- counts down.'),
      ],
    },
    6: {
      slides: [slide('A constructor runs when an object is made and sets up its fields. The initialiser list after the colon fills them in.', undefined, 'struct Pet {\n    string name;\n    Pet(string n) : name(n) {}\n};\nPet p("Rex");')],
      tasks: [
        quiz('Constructor', 'What does this print?', 'struct Pet {\n    string name;\n    Pet(string n) : name(n) {}\n};\n/* … in main: */\nPet p("Rex");\ncout << p.name << "\\n";', ['Rex', 'n', 'name', 'An error'], 0, 'The constructor copied "Rex" into name.'),
        quiz('Private data', 'Why make a class’s data private?', undefined, ['So only its own methods can change it, keeping it valid', 'To make it faster', 'To hide it from the compiler', 'It is required'], 0, 'The class protects its own rules.'),
        lines('A counter class', 'Write a Counter with up() and value().', ['class Counter {', 'public:', '    void up() { n++; }', '    int value() const { return n; }', 'private:', '    int n = 0;', '};'], ['    int n;'], 'Give n a starting value.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Types ─────────────────────────
    {
      title: 'Numbers and types', key: 8,
      lesson: [
        slide('int holds whole numbers, double decimals, bool true or false, and char one character. auto lets the compiler pick the type from the value.', { kind: 'boxes', boxes: [['int', '42'], ['double', '3.5'], ['bool', 'true'], ['auto x = 2.5;', 'a double']] }),
        slide('int / int throws away the remainder; % gives it. static_cast<double>(a) makes the division exact.', undefined, 'int a = 7, b = 2;\ncout << a / b << " " << a % b << "\\n";          // 3 1\ncout << static_cast<double>(a) / b << "\\n";  // 3.5'),
        slide('const marks a value that never changes. cout prints true as 1 and false as 0 (add std::boolalpha to see the words).', undefined, 'const int MAX_LIVES = 3;\nbool alive = true;\ncout << alive << "\\n";   // 1'),
      ],
      tasks: [
        quiz('Whole division', 'What does this print?', 'cout << 7 / 2 << "\\n";', ['3', '3.5', '4', '1'], 0, 'Both are ints, so the remainder is dropped.',
          { teach: { text: 'Pick the type for the job; cast to double for exact division.', code: 'double avg = static_cast<double>(total) / count;' } }),
        quiz('Exact', 'What does this print?', 'int a = 7, b = 2;\ncout << static_cast<double>(a) / b << "\\n";', ['3.5', '3', '4', '3.0'], 0, 'The cast makes it 7.0 / 2.'),
        quiz('auto', 'What type does auto give x in auto x = 2.5;?', undefined, ['double', 'int', 'auto', 'float'], 0, '2.5 is a double.'),
        quiz('bool output', 'What does this print?', 'bool ready = true;\ncout << ready << "\\n";', ['1', 'true', '0', 'ready'], 0, 'Without boolalpha, true prints as 1.'),
        quiz('Remainder', 'What does this print?', 'cout << 17 % 5 << "\\n";', ['2', '3', '3.4', '12'], 0, '17 is 5 × 3 with 2 left over.'),
        quiz('Which first?', 'What does this print?', 'cout << 2 + 3 * 4 << "\\n";', ['14', '20', '24', '9'], 0, 'Times before plus.'),
        spot('Changing a const', 'Tap the line the compiler rejects.', 'const int LIVES = 3;\nint score = 0;\nLIVES = 2;', 3, 'LIVES is const and can’t be changed.'),
        spot('Lost half', 'The average of 3 and 4 prints 3. Tap the line.', 'int a = 3, b = 4;\ndouble avg = (a + b) / 2;\ncout << avg << "\\n";', 2, 'int division happens before storing. Divide by 2.0.'),
        lines('Minutes', 'Turn 125 seconds into minutes and seconds.', ['int total = 125;', 'int minutes = total / 60;', 'int seconds = total % 60;', 'cout << minutes << " min " << seconds << " s\\n";'], ['int seconds = total / 60;'], '/ for whole minutes, % for what is left.'),
        tokens('Exact cast', 'Divide total by count exactly.', ['double avg', '=', 'static_cast<double>(total)', '/ count', ';'], ['(int)', 'cast<double>'], 'static_cast<double>(…).'),
      ],
    },
    // ───────────────────────── Strings ─────────────────────────
    {
      title: 'Strings in depth', key: 9,
      lesson: [
        slide('std::string grows as needed. + joins strings, size() counts characters, and [i] reads one character.', undefined, 'string name = "Ada";\nstring hi = "Hi " + name + "!";\ncout << hi << " " << hi.size() << "\\n";   // Hi Ada! 7'),
        slide('substr(start, length) cuts out a piece; find gives the position of some text, or string::npos if it isn’t there.', { kind: 'boxes', boxes: [['"robot".substr(1, 3)', '"obo"'], ['"robot".find("bo")', '2'], ['"robot".find("x")', 'string::npos']] }),
        slide('cin >> word stops at the first space. getline(cin, line) reads the whole line.', undefined, 'string line;\ngetline(cin, line);   // "Ada Lovelace"'),
      ],
      tasks: [
        quiz('Size', 'What does this print?', 'string s = "hello";\ncout << s.size() << "\\n";', ['5', '6', '4', '0'], 0, 'Five letters.', { teach: { text: 'string: +, size(), substr, find, getline.', code: 'string first = full.substr(0, full.find(" "));' } }),
        quiz('A piece', 'What does this print?', 'string s = "robot";\ncout << s.substr(1, 3) << "\\n";', ['obo', 'rob', 'bot', 'obot'], 0, 'Start at position 1 and take 3 letters.'),
        quiz('find', 'What does this print?', 'string s = "banana";\ncout << s.find("an") << "\\n";', ['1', '2', '3', '0'], 0, 'The first "an" starts at position 1.'),
        quiz('Two letters', 'What does this print?', 'string s = "code";\ncout << s[0] << s[3] << "\\n";', ['ce', 'co', 'cd', 'de'], 0, 'Positions 0 and 3: c and e.'),
        quiz('One word', 'The user types Ada Lovelace. What does name hold after cin >> name;?', undefined, ['"Ada"', '"Ada Lovelace"', '"Lovelace"', '""'], 0, '>> stops at the space. Use getline for the whole line.'),
        spot('Two literals', 'Tap the line that won’t compile.', 'string name = "Bo";\nstring a = "Hi " + name;\nstring b = "Hi " + "there";', 3, 'You can’t add two text literals. Make one a string: string("Hi ") + "there".'),
        spot('Not found', 'This prints a huge number when "x" isn’t there. Tap the line.', 'string s = "robot";\ncout << s.find("x") << "\\n";', 2, 'find gives string::npos (a huge number) when nothing is found. Check for it first.'),
        lines('Whole name', 'Read a whole line and greet.', ['string name;', 'getline(cin, name);', 'cout << "Hello, " << name << "!\\n";'], ['cin >> name >> line;'], 'getline keeps the spaces.'),
        lines('Count a letter', 'Count the a’s in s.', ['int count = 0;', 'for (char c : s) {', '    if (c == \'a\') count++;', '}'], ['    if (c == "a") count++;'], 'A single char uses single quotes.'),
        tokens('Join', 'Make greeting: "Hi, " followed by name.', ['string greeting', '=', '"Hi, "', '+ name', ';'], ['.join(', '& name'], '+ joins strings.'),
      ],
    },
    // ───────────────────────── Functions ─────────────────────────
    {
      title: 'Functions in depth', key: 12,
      lesson: [
        slide('A parameter can have a default value, used when the caller leaves it out.', undefined, 'void greet(string name = "friend") {\n    cout << "Hi " << name << "\\n";\n}\ngreet();        // Hi friend\ngreet("Zoe");   // Hi Zoe'),
        slide('Overloading: functions can share a name if their parameters differ. The compiler picks one by the arguments.', undefined, 'int area(int side) { return side * side; }\nint area(int w, int h) { return w * h; }\narea(3);      // 9\narea(2, 5);   // 10'),
        slide('Pass with & to let a function change the caller’s variable, and with const & to read big things like strings without copying them.', undefined, 'void addBonus(int &score) { score += 10; }\nint count(const string &text);'),
      ],
      tasks: [
        quiz('Default', 'What does greet() print?', 'void greet(string name = "friend") {\n    cout << "Hi " << name << "\\n";\n}', ['Hi friend', 'Hi', 'Hi name', 'An error'], 0, 'No argument, so the default is used.',
          { teach: { text: 'Defaults, overloads and references make functions flexible.', code: 'void addBonus(int &score) { score += 10; }' } }),
        quiz('Which one?', 'With both area functions from the lesson, what is area(2, 5)?', undefined, ['10', '4', '25', '7'], 0, 'Two arguments pick the rectangle version.'),
        quiz('By reference', 'What does this print?', 'void addBonus(int &s) { s += 10; }\n/* … in main: */\nint score = 5;\naddBonus(score);\ncout << score << "\\n";', ['15', '5', '10', 'An error'], 0, 's is another name for score.'),
        quiz('By value', 'What does this print?', 'void addBonus(int s) { s += 10; }\n/* … in main: */\nint score = 5;\naddBonus(score);\ncout << score << "\\n";', ['5', '15', '10', 'An error'], 0, 'Without &, the function changes a copy.'),
        quiz('const &', 'Why write void show(const string &s)?', undefined, ['No copy is made, and show promises not to change s', 'To copy s', 'To change s', 'It is required'], 0, 'Fast and safe.'),
        spot('Default in the middle', 'Tap the line the compiler rejects.', 'int box(int w = 1, int h) {\n    return w * h;\n}', 1, 'Defaults must come at the end: int box(int h, int w = 1).'),
        spot('A copy again', 'The score never goes up. Tap the line.', 'void addPoint(int score) {\n    score++;\n}', 1, 'It changes a copy. Use int &score.'),
        lines('Swap', 'Write a swap for two ints.', ['void swapInts(int &a, int &b) {', '    int t = a;', '    a = b;', '    b = t;', '}'], ['void swapInts(int a, int b) {'], 'References let it change the originals.'),
        lines('Overloads', 'Write area for a square and for a rectangle.', ['int area(int side) { return side * side; }', 'int area(int w, int h) { return w * h; }'], ['int area(int side) { return side + side; }'], 'Same name, different parameters.'),
        tokens('Read-only and fast', 'Declare count, which reads a string without copying it.', ['int count(', 'const', 'string', '&text', ');'], ['string text&', '*text'], 'const string &.'),
      ],
    },
    // ───────────────────────── Range loops ─────────────────────────
    {
      title: 'Range loops and nested loops', key: 10,
      lesson: [
        slide('A range-for loop visits every item of a vector or string.', undefined, 'vector<int> v{3, 1, 4};\nfor (int x : v) cout << x << " ";   // 3 1 4'),
        slide('The loop variable is a copy. Write auto &x to change the real items.', undefined, 'for (auto &x : v) x *= 2;   // v is now 6 2 8'),
        slide('Loops can nest, and break and continue work as usual.', undefined, 'for (int r = 1; r <= 3; r++) {\n    for (int c = 1; c <= r; c++) cout << "*";\n    cout << "\\n";\n}'),
      ],
      tasks: [
        quiz('Copy or real?', 'What does this print?', 'vector<int> v{1, 2, 3};\nfor (int x : v) x *= 10;\ncout << v[0] << "\\n";', ['1', '10', '0', 'An error'], 0, 'x was a copy, so v didn’t change.',
          { teach: { text: 'for (auto x : v) reads; for (auto &x : v) can change the items.', code: 'for (auto &s : scores) s += 5;' } }),
        quiz('Doubling', 'What does this print?', 'vector<int> v{1, 2, 3};\nfor (auto &x : v) x *= 2;\ncout << v[2] << "\\n";', ['6', '3', '2', '4'], 0, 'With & the real items were doubled.'),
        quiz('Stars', 'How many * does this print?', 'for (int r = 1; r <= 3; r++)\n    for (int c = 1; c <= r; c++) cout << "*";', ['6', '9', '3', '4'], 0, '1 + 2 + 3.'),
        quiz('Letters', 'What does this print?', 'string s = "hey";\nfor (char c : s) cout << c << "-";', ['h-e-y-', 'hey-', 'h e y', 'hey'], 0, 'One letter and a dash each round.'),
        quiz('continue', 'What does this print?', 'for (int i = 1; i <= 5; i++) {\n    if (i % 2 == 0) continue;\n    cout << i;\n}', ['135', '12345', '24', '15'], 0, 'Even numbers are skipped.'),
        spot('Doubling a copy', 'The prices never change. Tap the line.', 'for (auto x : prices) {\n    x = x * 2;\n}', 1, 'x is a copy. Use auto &x.'),
        spot('Growing while looping', 'This can crash. Tap the line.', 'for (int x : v) {\n    v.push_back(x);\n}', 2, 'Adding to a vector while looping over it can move its storage and break the loop.'),
        lines('Total', 'Add up a vector with a range-for.', ['int total = 0;', 'for (int x : v) {', '    total += x;', '}', 'cout << total << "\\n";'], ['for (int x = v) {'], 'for (type x : container).'),
        lines('Times table', 'Print a 3 × 3 times table.', ['for (int r = 1; r <= 3; r++) {', '    for (int c = 1; c <= 3; c++) cout << r * c << " ";', '    cout << "\\n";', '}'], ['    for (int c = 1; c <= r; c++) cout << r + c << " ";'], 'Rows outside, columns inside.'),
        tokens('Change each one', 'Loop over scores so each one can be changed.', ['for (', 'auto', '&s', ': scores', ')'], ['auto s', 'in scores'], 'The & makes s the real item.'),
      ],
    },
    // ───────────────────────── Vectors ─────────────────────────
    {
      title: 'Vectors and algorithms', key: 11,
      lesson: [
        slide('push_back adds to the end, pop_back removes the last item, size() counts, and front()/back() read the ends.', undefined, 'vector<string> bag;\nbag.push_back("key");\nbag.push_back("map");\ncout << bag.size() << " " << bag.back() << "\\n";   // 2 map'),
        slide('v[i] doesn’t check the position; v.at(i) does, and throws an error if it is out of range.', { kind: 'boxes', boxes: [['v[10]', 'no check: undefined'], ['v.at(10)', 'throws out_of_range']] }),
        slide('<algorithm> has ready-made tools: sort, reverse, find, count, max_element.', undefined, '#include <algorithm>\nsort(v.begin(), v.end());\nreverse(v.begin(), v.end());\nint n = count(v.begin(), v.end(), 3);'),
      ],
      tasks: [
        quiz('back', 'What does this print?', 'vector<int> v{4, 8, 15};\nv.push_back(16);\ncout << v.back() << " " << v.size() << "\\n";', ['16 4', '15 3', '16 3', '4 4'], 0, '16 was added at the end, making 4 items.',
          { teach: { text: 'Use the standard algorithms instead of writing every loop yourself.', code: 'sort(v.begin(), v.end());' } }),
        quiz('Sorted', 'What does this print?', 'vector<int> v{3, 1, 2};\nsort(v.begin(), v.end());\ncout << v[0] << v[1] << v[2] << "\\n";', ['123', '312', '321', '132'], 0, 'sort puts them small to big.'),
        quiz('Checked', 'What does v.at(10) do on a vector of 3 items?', undefined, ['Throws an out_of_range error', 'Returns 0', 'Returns garbage', 'Grows the vector'], 0, 'at() checks the position.'),
        quiz('count', 'What does this print?', 'vector<int> v{1, 3, 3, 7, 3};\ncout << count(v.begin(), v.end(), 3) << "\\n";', ['3', '2', '1', '5'], 0, 'Three 3s.'),
        quiz('pop_back', 'What does this print?', 'vector<int> v{1, 2, 3};\nv.pop_back();\ncout << v.size() << "\\n";', ['2', '3', '1', '0'], 0, 'The last item is gone.'),
        spot('Empty back', 'This is undefined when the list is empty. Tap the line.', 'vector<int> v;\ncout << v.back() << "\\n";', 2, 'An empty vector has no back. Check v.empty() first.'),
        spot('Half sorted', 'Only part of the vector gets sorted. Tap the line.', 'vector<int> v{5, 2, 9, 1};\nsort(v.begin(), v.begin() + 2);', 2, 'Use v.end() to sort the whole vector.'),
        lines('Biggest', 'Find the biggest number with max_element.', ['#include <algorithm>', 'auto it = max_element(v.begin(), v.end());', 'cout << *it << "\\n";'], ['cout << it << "\\n";'], 'max_element gives an iterator; * reads its value.'),
        lines('Average', 'Average a vector of doubles safely.', ['double total = 0;', 'for (double x : v) total += x;', 'double avg = v.empty() ? 0 : total / v.size();'], ['double avg = total / 0;'], 'Never divide by an empty size.'),
        tokens('Big to small', 'Sort v from big to small.', ['sort(', 'v.begin(), v.end(),', 'greater<int>()', ');'], ['less<int>()', 'v.size()'], 'greater<int>() flips the order.'),
      ],
    },
    // ───────────────────────── Debugging ─────────────────────────
    {
      title: 'Finding and fixing bugs', key: 13,
      lesson: [
        slide('Bugs come in three kinds.', { kind: 'list', name: 'kinds of bugs', items: ['compile errors: the compiler refuses (a missing ; or #include)', 'crashes: the program stops while running (reading past a vector)', 'logic bugs: it runs, but the answer is wrong'] }),
        slide('C++ error messages can be long. Read the FIRST error: it names the file and line. The rest often follow from it.', undefined, 'game.cpp:12:5: error: \'string\' was not declared in this scope'),
        slide('Turn on warnings with -Wall -Wextra, use at() instead of [] while testing, and print debug values to cerr so they don’t mix with real output.', undefined, 'g++ -Wall -Wextra game.cpp -o game\ncerr << "DEBUG total=" << total << "\\n";'),
      ],
      tasks: [
        quiz('Which kind?', 'A program runs but says the average of 2 and 3 is 2. What kind of bug is it?', undefined, ['A logic bug', 'A compile error', 'A crash', 'Not a bug'], 0, 'It runs; the maths is wrong (int division).',
          { teach: { text: 'Read the first error, turn on warnings, and print values to cerr.', code: 'g++ -Wall -Wextra game.cpp -o game' } }),
        quiz('Long messages', 'C++ errors can be very long. Which part should you read first?', undefined, ['The first error, with its file and line number', 'The last line', 'The middle', 'None of it'], 0, 'Later errors are often caused by the first.'),
        quiz('Not declared', 'error: \'string\' was not declared. What is probably missing?', undefined, ['#include <string> (or std::)', 'A semicolon', 'int main', 'A loop'], 0, 'string lives in <string>, in namespace std.'),
        quiz('A safer index', 'Which helps catch out-of-range bugs while testing?', undefined, ['Using v.at(i) instead of v[i]', 'Using bigger vectors', 'Removing loops', 'Printing less'], 0, 'at() throws instead of quietly reading garbage.'),
        quiz('Warnings', 'Which flags turn on many helpful warnings?', undefined, ['-Wall -Wextra', '-O2', '-o', '-c'], 0, 'They catch mistakes before you run anything.'),
        spot('No starting value', 'The total comes out as a random number. Tap the line.', 'int total;\nfor (int x : v) total += x;', 1, 'total never starts at 0. Write int total = 0;'),
        spot('Never true', 'Game over never prints, even with 0 lives. Tap the line.', 'if (lives = 0) {\n    cout << "game over\\n";\n}', 1, 'One = sets lives to 0, and 0 is false. Compare with ==.'),
        spot('One too far', 'This reads past the end of the vector. Tap the line.', 'vector<int> v{1, 2, 3};\nfor (size_t i = 0; i <= v.size(); i++)\n    cout << v[i];', 2, 'Positions go up to size() - 1. Use i < v.size().'),
        lines('Debug print', 'Watch total grow without mixing with the real output.', ['int total = 0;', 'for (int x : v) {', '    total += x;', '    cerr << "DEBUG x=" << x << " total=" << total << "\\n";', '}'], ['cerr << "DEBUG";'],
          'cerr goes to the error stream, separate from cout.'),
        tokens('Warnings on', 'Compile game.cpp with the usual warnings.', ['g++', '-Wall', '-Wextra', 'game.cpp', '-o game'], ['-nowarn', 'gcc game'], 'g++ for C++ files.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a shopping list', key: 14,
      lesson: [
        slide('Project: a shopping list program. You type items one per line, then done. It skips repeats, sorts the list and prints it numbered.'),
        slide('Build it in pieces:', { kind: 'list', name: 'the plan', items: ['the includes', 'show(list): print it numbered', 'read items until "done"', 'skip repeats with find', 'sort, show and count'] }),
        slide('The finished program:', undefined, SHOP),
      ],
      tasks: [
        quiz('Which container?', 'Which container holds a list of words that grows as you type?', undefined, ['vector<string>', 'int', 'string', 'bool'], 0, 'A vector grows with push_back.', { teach: 'Plan the data, write one small function at a time, then main.' }),
        lines('Step 1: includes', 'Bring in the tools the program needs.', ['#include <iostream>', '#include <string>', '#include <vector>', '#include <algorithm>', 'using namespace std;'], ['#include <stdio.h>'], 'algorithm gives find and sort.'),
        lines('Step 2: show', 'Print the list with numbers starting at 1.', ['void show(const vector<string> &list) {', '    for (size_t i = 0; i < list.size(); i++)', '        cout << i + 1 << ". " << list[i] << "\\n";', '}'], ['void show(vector<string> list) {'],
          'const & reads the list without copying it.'),
        quiz('Numbering', 'Why print i + 1 instead of i?', undefined, ['People count from 1; vectors count from 0', 'i is wrong', 'To skip the first item', 'It is faster'], 0, 'Lists for people start at 1.'),
        lines('Step 3: reading', 'Read items until done, skipping repeats.', ['vector<string> list;', 'string item;', 'while (getline(cin, item) && item != "done") {', '    if (find(list.begin(), list.end(), item) == list.end())', '        list.push_back(item);', '}'],
          ['    if (find(list.begin(), list.end(), item) != list.end())'], 'find returns end() when the item isn’t there yet.'),
        quiz('No repeats', 'The user types milk, eggs, milk, bread, done. How many items does the list end up with?', undefined, ['3', '4', '5', '2'], 0, 'The second milk is skipped.'),
        lines('Step 4: finish', 'Sort, show and count.', ['sort(list.begin(), list.end());', 'show(list);', 'cout << list.size() << " items\\n";'], ['sort(list);'], 'sort takes a range: begin and end.'),
        quiz('First line', 'For that input, what is the first line shown?', undefined, ['1. bread', '1. milk', '1. eggs', 'bread'], 0, 'Sorted alphabetically: bread, eggs, milk.'),
        spot('Backwards test', 'The list always stays empty. Tap the line.', 'if (find(list.begin(), list.end(), item) != list.end())\n    list.push_back(item);', 1, 'This only adds items that are ALREADY there. Use == list.end().'),
        lines('The whole main', 'Put main together.', ['int main() {', '    vector<string> list;', '    string item;', '    while (getline(cin, item) && item != "done") {', '        if (find(list.begin(), list.end(), item) == list.end())', '            list.push_back(item);', '    }', '    sort(list.begin(), list.end());', '    show(list);', '    cout << list.size() << " items\\n";', '}'],
          ['    show();'], 'Read, sort, show, count.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 9, 3, 12, 4, 5, 10, 11, 6, 13, 14, 7],
};
