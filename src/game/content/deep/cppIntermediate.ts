import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** C++ Intermediate, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cppIntermediateDeep: Deepening = {
  title: 'C++ Intermediate in 14 Days',
  summary: 'The standard library in depth: vectors, strings, maps, sets, iterators, sorting your own types, hash maps, string streams, grids, files and namespaces, ending with a word-frequency counter.',
  extra: {
    1: {
      slides: [slide('reserve(n) makes room for n items up front, so push_back doesn’t have to keep moving the data as the vector grows.', undefined, 'vector<int> v;\nv.reserve(1000);\nfor (int i = 0; i < 1000; i++) v.push_back(i);')],
      tasks: [
        quiz('insert', 'What does this print?', 'vector<int> v{1, 3};\nv.insert(v.begin() + 1, 2);\ncout << v[1] << v.size() << "\\n";', ['23', '32', '13', '22'], 0, '2 goes in at position 1, making 3 items.'),
        quiz('reserve', 'What does v.reserve(100) change about v.size()?', undefined, ['Nothing: size stays the same; only the room grows', 'size becomes 100', 'size becomes 0', 'It doubles'], 0, 'reserve only prepares space.'),
        lines('Remove the evens', 'Remove every even number from v (erase–remove).', ['v.erase(', '    remove_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; }),', '    v.end()', ');'], ['v.remove(2);'],
          'remove_if moves the keepers forward; erase cuts off the rest.'),
      ],
    },
    2: {
      slides: [slide('Turn numbers into text with to_string, and text into numbers with stoi (int) and stod (double). stoi throws an exception for text that isn’t a number.', undefined, 'string s = to_string(42);   // "42"\nint n = stoi("17");         // 17')],
      tasks: [
        quiz('stoi', 'What does stoi("17") + 3 give?', undefined, ['20', '"173"', '173', 'An error'], 0, 'stoi turns the text into the number 17.'),
        quiz('to_string', 'What does this print?', 'string s = "Level " + to_string(5);\ncout << s << "\\n";', ['Level 5', 'Level5', '5', 'An error'], 0, 'to_string makes "5"; + joins.'),
        spot('Not a number', 'This throws when the user types "ten". Tap the line.', 'string typed = "ten";\nint n = stoi(typed);', 2, 'stoi throws invalid_argument for text that isn’t a number. Catch it, or check first.'),
      ],
    },
    3: {
      slides: [slide('map keeps its keys sorted. m[key] creates the key if it is missing (with a default value); m.count(key) or m.find(key) only look.', undefined, 'map<string, int> age{{"Bo", 9}};\nif (age.count("Ada")) { /* only if present */ }')],
      tasks: [
        quiz('Sorted keys', 'What does this print?', 'map<string, int> m{{"pear", 1}, {"apple", 2}};\ncout << m.begin()->first << "\\n";', ['apple', 'pear', '1', '2'], 0, 'Keys are kept in sorted order.'),
        quiz('Accidental insert', 'What is m.size() after this?', 'map<string, int> m;\nif (m["x"] == 0) { }', ['1', '0', '2', 'An error'], 0, 'Reading m["x"] created the key "x" with value 0.'),
        lines('Increase a count', 'Add one to the count for word.', ['map<string, int> counts;', 'counts[word]++;'], ['counts.word++;'], 'A missing key starts at 0, so ++ works straight away.'),
      ],
    },
    4: {
      slides: [slide('Structured bindings unpack a pair (or a map entry) into named variables.', undefined, 'map<string, int> scores{{"Ada", 7}, {"Bo", 9}};\nfor (const auto &[name, points] : scores)\n    cout << name << " " << points << "\\n";')],
      tasks: [
        quiz('Bindings', 'What does this print?', 'pair<string, int> p{"Ada", 7};\nauto [name, n] = p;\ncout << name << n << "\\n";', ['Ada7', '7Ada', 'Ada 7', 'An error'], 0, 'name gets first, n gets second.'),
        quiz('Set size', 'What does this print?', 'set<int> s{3, 1, 3, 2, 1};\ncout << s.size() << "\\n";', ['3', '5', '2', '1'], 0, 'A set keeps only unique values: 1, 2, 3.'),
        lines('Print a map', 'Print every name and points with structured bindings.', ['for (const auto &[name, points] : scores) {', '    cout << name << ": " << points << "\\n";', '}'], ['for (auto name, points : scores) {'], 'Square brackets unpack the pair.'),
      ],
    },
    5: {
      slides: [slide('Algorithms can return an iterator: compare it with end() to know whether something was found, then * reads the value.', undefined, 'auto it = find(v.begin(), v.end(), 7);\nif (it != v.end()) cout << "found at " << (it - v.begin()) << "\\n";')],
      tasks: [
        quiz('Position', 'What does this print?', 'vector<int> v{4, 7, 9};\nauto it = find(v.begin(), v.end(), 9);\ncout << it - v.begin() << "\\n";', ['2', '9', '3', '1'], 0, 'Subtracting begin() gives the index.'),
        quiz('Not found', 'What does find return when the value isn’t there?', undefined, ['The end() iterator', 'nullptr', '-1', '0'], 0, 'Always compare with end().'),
        lines('Found it?', 'Print whether 7 is in v.', ['auto it = find(v.begin(), v.end(), 7);', 'if (it != v.end()) cout << "yes\\n";', 'else cout << "no\\n";'], ['if (it) cout << "yes\\n";'], 'An iterator is not true or false.'),
      ],
    },
    6: {
      slides: [slide('priority_queue keeps the biggest item on top by default. Give it greater<int> to keep the smallest on top instead.', undefined, 'priority_queue<int> big;                                // biggest first\npriority_queue<int, vector<int>, greater<int>> small;    // smallest first')],
      tasks: [
        quiz('Top', 'What does this print?', 'priority_queue<int> q;\nq.push(3); q.push(9); q.push(5);\ncout << q.top() << "\\n";', ['9', '3', '5', '17'], 0, 'The biggest is on top.'),
        quiz('Queue order', 'What does this print?', 'queue<char> q;\nq.push(\'a\'); q.push(\'b\'); q.push(\'c\');\nq.pop();\ncout << q.front() << "\\n";', ['b', 'a', 'c', 'An error'], 0, 'pop removed a from the front.'),
        tokens('Smallest first', 'Make a priority_queue of ints with the smallest on top.', ['priority_queue<', 'int,', 'vector<int>,', 'greater<int>', '> q;'], ['less<int>', 'stack<int>'], 'greater<int> flips the order.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Sorting your own types ─────────────────────────
    {
      title: 'Sorting your own types', key: 8,
      lesson: [
        slide('sort can sort anything if you tell it how to compare two items. Give it a function that returns true when a should come before b.', undefined,
          'struct Pet { string name; int age; };\nbool byAge(const Pet &a, const Pet &b) { return a.age < b.age; }\nsort(pets.begin(), pets.end(), byAge);'),
        slide('Or give your type an operator<, and sort, set and map will use it automatically.', undefined, 'struct Pet {\n    string name;\n    int age;\n    bool operator<(const Pet &o) const { return age < o.age; }\n};'),
        slide('A short lambda can be the comparison too. For ties, compare a second field.', undefined, 'sort(pets.begin(), pets.end(), [](const Pet &a, const Pet &b) {\n    if (a.age != b.age) return a.age < b.age;\n    return a.name < b.name;\n});'),
      ],
      tasks: [
        quiz('The rule', 'A comparison function for sort must return true when…', undefined, ['a should come before b', 'a equals b', 'a should come after b', 'a is bigger'], 0, 'It answers "does a go first?".',
          { teach: { text: 'Tell sort how to compare, with a function, operator< or a lambda.', code: 'sort(v.begin(), v.end(), [](const Pet &a, const Pet &b) { return a.age < b.age; });' } }),
        quiz('Oldest first', 'Which comparison sorts pets from oldest to youngest?', undefined, ['a.age > b.age', 'a.age < b.age', 'a.age == b.age', 'a.name < b.name'], 0, 'Bigger ages go first.'),
        quiz('Sorted result', 'What does this print?', 'struct Pet { string name; int age; };\nvector<Pet> p{{"Rex", 5}, {"Tom", 2}, {"Kit", 3}};\nsort(p.begin(), p.end(), [](const Pet &a, const Pet &b) { return a.age < b.age; });\ncout << p[0].name << "\\n";', ['Tom', 'Rex', 'Kit', 'An error'], 0,
          'Youngest first: Tom is 2.'),
        quiz('Automatic', 'Why add operator< to a struct?', undefined, ['sort, set and map can then compare it without being told how', 'To print it', 'To copy it', 'It is required for every struct'], 0, 'They all use < by default.'),
        quiz('Tie-breaker', 'Two pets are both 3. How does the lambda in the lesson order them?', undefined, ['By name, alphabetically', 'Randomly', 'By who was added first, always', 'It crashes'], 0, 'When ages are equal, names decide.'),
        spot('Not a valid comparison', 'sort behaves strangely with this comparison. Tap the line.', 'bool byAge(const Pet &a, const Pet &b) {\n    return a.age <= b.age;\n}', 2, 'A comparison must be false for equal items. Use < (not <=).'),
        spot('No comparison', 'This won’t compile: Pet has no <. Tap the line.', 'struct Pet { string name; int age; };\nvector<Pet> pets;\nsort(pets.begin(), pets.end());', 3, 'Give sort a comparison, or add operator< to Pet.'),
        lines('Sort by name', 'Sort pets alphabetically by name with a lambda.', ['sort(pets.begin(), pets.end(),', '    [](const Pet &a, const Pet &b) {', '        return a.name < b.name;', '    });'], ['        return a.name > b.name;'], 'Strings compare alphabetically with <.'),
        lines('operator<', 'Give Score an operator< so higher points come first.', ['struct Score {', '    string name;', '    int points;', '    bool operator<(const Score &o) const { return points > o.points; }', '};'], ['    bool operator<(Score o) { return points < o.points; }'],
          'It answers "does this one come first?"; for "highest first", that is points > o.points.'),
        tokens('Biggest first', 'Sort the ints in v from big to small with a lambda.', ['sort(v.begin(), v.end(),', '[](int a, int b)', '{ return a > b; }', ');'], ['{ return a < b; }', '[](a, b)'], '> puts big ones first.'),
      ],
    },
    // ───────────────────────── unordered_map ─────────────────────────
    {
      title: 'Hash maps: unordered_map', key: 9,
      lesson: [
        slide('unordered_map is a hash table: finding a key takes about the same time however big it gets. map keeps keys sorted but is a little slower.', { kind: 'boxes', boxes: [['map', 'sorted keys, about log n'], ['unordered_map', 'no order, about constant time']] }),
        slide('It is used just like map: [] to read or create, count or find to check, and a range-for to visit every entry (in no particular order).', undefined, 'unordered_map<string, int> stock{{"apple", 5}};\nstock["pear"] += 3;\nif (stock.count("kiwi") == 0) cout << "no kiwis\\n";'),
        slide('unordered_set is the same idea for unique values: very fast "have I seen this?" checks.', undefined, 'unordered_set<int> seen;\nfor (int x : v) {\n    if (seen.count(x)) cout << "repeat: " << x << "\\n";\n    seen.insert(x);\n}'),
      ],
      tasks: [
        quiz('Which is faster?', 'For looking up keys in a huge table where order doesn’t matter, which is usually faster?', undefined, ['unordered_map', 'map', 'vector', 'They are identical'], 0, 'Hashing jumps straight to the bucket.',
          { teach: { text: 'unordered_map for fast lookups; map when you need the keys in order.', code: 'unordered_map<string, int> counts;\ncounts[word]++;' } }),
        quiz('Order', 'In what order does a range-for visit an unordered_map?', undefined, ['No particular order', 'Sorted by key', 'In the order added', 'Sorted by value'], 0, 'Use map if you need sorted keys.'),
        quiz('Creating', 'What is stock["kiwi"] for a key that isn’t there (values are ints)?', undefined, ['0, and the key is now in the map', 'An error', 'It is skipped', '-1'], 0, '[] creates missing keys with a default value.'),
        quiz('First repeat', 'What does this print?', 'vector<int> v{4, 2, 7, 2, 4};\nunordered_set<int> seen;\nfor (int x : v) {\n    if (seen.count(x)) { cout << x << "\\n"; break; }\n    seen.insert(x);\n}', ['2', '4', '7', 'Nothing'], 0, '2 is the first value seen a second time.'),
        quiz('Checking', 'Which checks for a key without adding it?', undefined, ['m.count(key)', 'm[key]', 'm.insert(key)', 'm.at(key) = 0'], 0, '[] would create it.'),
        spot('Accidental key', 'Checking for "ghost" adds it to the map. Tap the line.', 'unordered_map<string, int> m;\nif (m["ghost"] > 0) cout << "found\\n";', 2, 'Use m.count("ghost") or m.find to check without creating it.'),
        spot('Sorted output expected', 'The report should be in alphabetical order but isn’t. Tap the line to change.', 'unordered_map<string, int> counts;\nfor (const auto &[w, n] : counts) cout << w << " " << n << "\\n";', 1, 'unordered_map has no order. Use map for sorted keys.'),
        lines('Count fruit', 'Count each fruit in a vector of names.', ['unordered_map<string, int> counts;', 'for (const string &f : fruits) {', '    counts[f]++;', '}'], ['    counts.push_back(f);'], 'Missing keys start at 0.'),
        lines('Has duplicates?', 'Return true if v has any repeated value.', ['unordered_set<int> seen;', 'for (int x : v) {', '    if (!seen.insert(x).second) return true;', '}', 'return false;'], ['    seen.push_back(x);'],
          'insert(...).second is false when the value was already there.'),
        tokens('A hash map', 'Declare a hash map from names (string) to ages (int).', ['unordered_map<', 'string,', 'int', '>', 'ages;'], ['map[', 'hash<'], 'Key type first, then value type.'),
      ],
    },
    // ───────────────────────── String streams ─────────────────────────
    {
      title: 'String streams and parsing', key: 10,
      lesson: [
        slide('istringstream lets you read from a string as if it were cin: >> pulls out words or numbers one at a time.', undefined, '#include <sstream>\nistringstream in("12 7 30");\nint x, total = 0;\nwhile (in >> x) total += x;   // 49'),
        slide('getline with a separator splits on any character, like commas in a CSV line.', undefined, 'istringstream row("Ada,11,Pune");\nstring field;\nwhile (getline(row, field, \',\')) cout << field << "\\n";'),
        slide('ostringstream builds text by << just like cout, then .str() hands back the string.', undefined, 'ostringstream out;\nout << "x=" << 5 << ", y=" << 7;\nstring s = out.str();   // "x=5, y=7"'),
      ],
      tasks: [
        quiz('Adding up', 'What does this print?', 'istringstream in("12 7 30");\nint x, total = 0;\nwhile (in >> x) total += x;\ncout << total << "\\n";', ['49', '12730', '3', '30'], 0, '12 + 7 + 30.',
          { teach: { text: 'String streams read and build text with >> and <<.', code: 'istringstream in(line);\nwhile (in >> word) count++;' } }),
        quiz('Counting words', 'What does this print?', 'istringstream in("the cat sat");\nstring w;\nint n = 0;\nwhile (in >> w) n++;\ncout << n << "\\n";', ['3', '11', '1', '0'], 0, '>> reads one word at a time.'),
        quiz('Fields', 'What is the second field printed?', 'istringstream row("Ada,11,Pune");\nstring f;\nwhile (getline(row, f, \',\')) cout << f << "\\n";', ['11', 'Ada', 'Pune', ','], 0, 'The line is cut at each comma.'),
        quiz('Building', 'What does s hold?', 'ostringstream out;\nout << "x=" << 5 << ", y=" << 7;\nstring s = out.str();', ['"x=5, y=7"', '"x=, y="', '"57"', '"x=5y=7"'], 0, 'Exactly what cout would have printed.'),
        quiz('Stops early', 'What does this print?', 'istringstream in("4 5 six 7");\nint x, n = 0;\nwhile (in >> x) n++;\ncout << n << "\\n";', ['2', '3', '4', '0'], 0, 'Reading "six" as an int fails, so the loop stops.'),
        spot('Wrong header', 'istringstream isn’t found. Tap the line.', '#include <string>\nistringstream in("1 2 3");', 1, 'String streams live in <sstream>.'),
        spot('Spaces lost', 'Fields with spaces get split in two. Tap the line.', 'istringstream row("New York,Pune");\nstring f;\nwhile (row >> f) cout << f << "\\n";', 3, '>> splits at spaces. Use getline(row, f, \',\') to split at commas.'),
        lines('Average a line', 'Read numbers from a line and print their average.', ['istringstream in(line);', 'double x, total = 0;', 'int n = 0;', 'while (in >> x) { total += x; n++; }', 'if (n > 0) cout << total / n << "\\n";'], ['while (in << x) { total += x; n++; }'],
          'Reading uses >>.'),
        lines('Make a label', 'Build the text "Ada: 7 pts".', ['ostringstream out;', 'out << name << ": " << points << " pts";', 'string label = out.str();'], ['string label = out;'], '.str() gives the finished string.'),
        tokens('Split at commas', 'Read the next comma-separated field from row into f.', ['getline(', 'row,', 'f,', '\',\'', ')'], ['row >> f', '","'], 'The separator is a char in single quotes.'),
      ],
    },
    // ───────────────────────── 2D vectors ─────────────────────────
    {
      title: 'Grids with vectors', key: 13,
      lesson: [
        slide('A vector of vectors makes a grid. This one has 3 rows of 4 zeros.', undefined, 'vector<vector<int>> g(3, vector<int>(4, 0));\ng[1][2] = 7;   // row 1, column 2'),
        slide('g.size() is the number of rows and g[r].size() the number of columns in row r. Nested range-fors visit every cell.', undefined, 'for (const auto &row : g) {\n    for (int cell : row) cout << cell << " ";\n    cout << "\\n";\n}'),
        slide('Grid puzzles often look at the four neighbours of a cell. Always check you stay inside the grid.', undefined, 'int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};\nfor (int k = 0; k < 4; k++) {\n    int nr = r + dr[k], nc = c + dc[k];\n    if (nr >= 0 && nr < R && nc >= 0 && nc < C) { /* neighbour */ }\n}'),
      ],
      tasks: [
        quiz('Sizes', 'For vector<vector<int>> g(3, vector<int>(4, 0)), what are g.size() and g[0].size()?', undefined, ['3 and 4', '4 and 3', '12 and 4', '3 and 3'], 0, '3 rows of 4.',
          { teach: { text: 'g[row][col]; g.size() rows; g[r].size() columns.', code: 'vector<vector<char>> board(3, vector<char>(3, \'.\'));' } }),
        quiz('A cell', 'What does this print?', 'vector<vector<int>> g{{1, 2, 3}, {4, 5, 6}};\ncout << g[1][0] << "\\n";', ['4', '2', '1', '5'], 0, 'Row 1 is {4, 5, 6}; column 0 is 4.'),
        quiz('Sum', 'What does this print?', 'vector<vector<int>> g{{1, 2}, {3, 4}};\nint s = 0;\nfor (const auto &row : g) for (int x : row) s += x;\ncout << s << "\\n";', ['10', '4', '7', '3'], 0, '1 + 2 + 3 + 4.'),
        quiz('Neighbours', 'How many neighbours (up, down, left, right) does a corner cell have?', undefined, ['2', '4', '3', '1'], 0, 'Two of the four directions leave the grid.'),
        quiz('Jagged', 'Can different rows of a vector<vector<int>> have different lengths?', undefined, ['Yes: each row is its own vector', 'No, never', 'Only the first row', 'Only if empty'], 0, 'Handy for triangle shapes.'),
        spot('Rows and columns swapped', 'This reads outside the grid (3 rows, 5 columns). Tap the line.', 'for (int r = 0; r < 5; r++)\n    for (int c = 0; c < 3; c++)\n        cout << g[r][c];', 1, 'There are only 3 rows. Loop r < g.size() and c < g[r].size().'),
        spot('Off the edge', 'This crashes for cells on the top row. Tap the line.', 'int up = g[r - 1][c];', 1, 'For r == 0, r - 1 is -1. Check r > 0 first.'),
        lines('Print the board', 'Print a grid of chars, one row per line.', ['for (const auto &row : board) {', '    for (char cell : row) cout << cell;', '    cout << "\\n";', '}'], ['    for (char cell : board) cout << cell;'], 'The inner loop goes over row.'),
        lines('Count neighbours', 'Count the inside-the-grid neighbours of (r, c).', ['int count = 0;', 'for (int k = 0; k < 4; k++) {', '    int nr = r + dr[k], nc = c + dc[k];', '    if (nr >= 0 && nr < R && nc >= 0 && nc < C) count++;', '}'], ['    if (nr < R && nc < C) count++;'],
          'Check all four edges.'),
        tokens('A board', 'Make a 3 × 3 board of \'.\' characters.', ['vector<vector<char>>', 'board(', '3,', 'vector<char>(3, \'.\')', ');'], ['char board[3]', 'vector<char>(3)'], 'Rows, then a row to copy.'),
      ],
    },
    // ───────────────────────── Files ─────────────────────────
    {
      title: 'Files with fstream', key: 11,
      lesson: [
        slide('<fstream> gives ifstream for reading files and ofstream for writing them. They work just like cin and cout.', undefined, '#include <fstream>\nofstream out("scores.txt");\nout << "Ada 7\\n";\n// the file closes itself when out goes out of scope'),
        slide('Check a file opened before using it, then read line by line with getline.', undefined, 'ifstream in("scores.txt");\nif (!in) { cerr << "can’t open\\n"; return 1; }\nstring line;\nwhile (getline(in, line)) cout << line << "\\n";'),
        slide('ios::app adds to the end of a file instead of wiping it. You can read with >> too, word by word or number by number.', undefined, 'ofstream log("log.txt", ios::app);\nlog << "started\\n";'),
      ],
      tasks: [
        quiz('Reading', 'Which type reads from a file?', undefined, ['ifstream', 'ofstream', 'iostream', 'fstring'], 0, 'i for input, o for output.',
          { teach: { text: 'ifstream reads, ofstream writes; both close themselves at the end of their scope.', code: 'ifstream in("a.txt");\nwhile (getline(in, line)) { … }' } }),
        quiz('Closing', 'When does an ofstream close its file if you don’t call close()?', undefined, ['When the ofstream goes out of scope', 'Never', 'When the program starts', 'After every write'], 0, 'RAII: the destructor closes it.'),
        quiz('Append', 'Which keeps what is already in log.txt and adds to the end?', undefined, ['ofstream out("log.txt", ios::app);', 'ofstream out("log.txt");', 'ifstream out("log.txt");', 'ofstream out("log.txt", ios::in);'], 0, 'Plain ofstream wipes the file first.'),
        quiz('Did it open?', 'What does if (!in) check after ifstream in("data.txt");?', undefined, ['Whether the file failed to open', 'Whether it is empty', 'Whether it has 0 lines', 'Nothing'], 0, 'A stream turns false when something has gone wrong.'),
        quiz('Numbers', 'scores.txt holds "4 9 2". What does this print?', 'ifstream in("scores.txt");\nint x, best = 0;\nwhile (in >> x) if (x > best) best = x;\ncout << best << "\\n";', ['9', '4', '2', '15'], 0, '>> reads one number at a time.'),
        spot('Unchecked', 'If data.txt is missing, this quietly does nothing. Tap the line that needs a check after it.', 'ifstream in("data.txt");\nstring line;\nwhile (getline(in, line)) cout << line;', 1, 'Check if (!in) and report the problem.'),
        spot('Wiped', 'Every run erases the old log. Tap the line.', 'ofstream log("log.txt");\nlog << "run finished\\n";', 1, 'Open with ios::app to add to the end.'),
        lines('Save scores', 'Write every name and score to scores.txt.', ['ofstream out("scores.txt");', 'if (!out) return 1;', 'for (const auto &[name, s] : scores)', '    out << name << " " << s << "\\n";'], ['cout << name << " " << s << "\\n";'], 'Write to out, not cout.'),
        lines('Count lines', 'Count the lines in story.txt.', ['ifstream in("story.txt");', 'string line;', 'int n = 0;', 'while (getline(in, line)) n++;', 'cout << n << " lines\\n";'], ['while (in >> line) n++;'], '>> would count words, not lines.'),
        tokens('Open for reading', 'Open words.txt for reading.', ['ifstream', 'in(', '"words.txt"', ');'], ['ofstream', 'fopen('], 'ifstream reads.'),
      ],
    },
    // ───────────────────────── Namespaces ─────────────────────────
    {
      title: 'Namespaces and headers', key: 12,
      lesson: [
        slide('A namespace groups names so they don’t clash with names elsewhere. Reach inside with ::.', undefined, 'namespace game {\n    int score = 0;\n    void reset() { score = 0; }\n}\ngame::score = 10;\ngame::reset();'),
        slide('Splitting a program: declarations go in a header (.hpp), definitions in a .cpp. #pragma once stops a header being included twice.', undefined,
          '// shapes.hpp\n#pragma once\nnamespace shapes {\n    double area(double w, double h);\n}\n\n// shapes.cpp\n#include "shapes.hpp"\ndouble shapes::area(double w, double h) { return w * h; }'),
        slide('Avoid using namespace std; in headers: it would leak into every file that includes them. In your own .cpp files it is fine.'),
      ],
      tasks: [
        quiz('Reaching in', 'How do you call reset from namespace game?', undefined, ['game::reset();', 'game.reset();', 'reset::game();', 'game->reset();'], 0, ':: reaches into a namespace.',
          { teach: { text: 'Namespaces keep names apart; headers declare, .cpp files define.', code: 'namespace audio { void play(); }\naudio::play();' } }),
        quiz('Why namespaces?', 'Two libraries both have a function called load. How do namespaces help?', undefined, ['Each lives in its own namespace, so they don’t clash', 'They merge them', 'They delete one', 'They don’t'], 0, 'graphics::load and sound::load can both exist.'),
        quiz('#pragma once', 'What does #pragma once at the top of a header do?', undefined, ['Stops the header being included twice', 'Runs it once', 'Makes it faster', 'Hides it'], 0, 'The same job as an include guard.'),
        quiz('Headers', 'Why avoid using namespace std; in a header?', undefined, ['It would affect every file that includes the header', 'It doesn’t compile', 'It is slower', 'Headers can’t use std'], 0, 'It forces the choice on others.'),
        quiz('Build', 'main.cpp uses shapes.cpp. Which command builds it?', undefined, ['g++ main.cpp shapes.cpp -o app', 'g++ main.cpp -o app', 'g++ shapes.hpp -o app', 'g++ main.cpp shapes.hpp'], 0, 'Compile every .cpp file.'),
        spot('Not qualified', 'Tap the line the compiler rejects.', 'namespace game {\n    int score = 0;\n}\nint main() {\n    score = 5;\n}', 5, 'score lives in game: write game::score = 5;'),
        spot('Dot instead', 'Tap the line that won’t compile.', 'namespace math {\n    int sq(int x) { return x * x; }\n}\nint y = math.sq(3);', 4, 'Use math::sq(3), not a dot.'),
        lines('A header', 'Write a header declaring shapes::area.', ['#pragma once', 'namespace shapes {', '    double area(double w, double h);', '}'], ['using namespace std;'], 'Just declarations; no using in headers.'),
        lines('Its definition', 'Define shapes::area in shapes.cpp.', ['#include "shapes.hpp"', 'double shapes::area(double w, double h) {', '    return w * h;', '}'], ['double area(double w, double h) {'], 'shapes:: says which area this is.'),
        tokens('Call it', 'Call area from the shapes namespace with 3 and 4.', ['double a', '=', 'shapes::', 'area(3, 4)', ';'], ['shapes.', '::shapes'], 'namespace::function.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a word counter', key: 14,
      lesson: [
        slide('Project: a word-frequency counter. It reads text, splits it into words, counts each one and prints the three most common.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['clean a word: lower case, no punctuation', 'count words with a map', 'move the counts into a vector', 'sort by count, then alphabetically', 'print the top three'] }),
        slide('Every step uses something from this track: strings, maps, string streams, sorting your own order, and pairs.'),
      ],
      tasks: [
        quiz('Which container?', 'Which container counts how often each word appears?', undefined, ['map<string, int> (or unordered_map)', 'vector<int>', 'string', 'set<string>'], 0, 'Word → count.', { teach: 'One function per step: clean, count, rank, print.' }),
        lines('Step 1: clean', 'Lower-case a word and drop anything that isn’t a letter.', ['string clean(const string &w) {', '    string out;', '    for (char c : w) if (isalpha((unsigned char)c)) out += (char)tolower((unsigned char)c);', '    return out;', '}'], ['    return w;'],
          'isalpha and tolower come from <cctype>.'),
        quiz('Cleaned', 'What does clean("Hello!") return?', undefined, ['"hello"', '"Hello"', '"hello!"', '""'], 0, 'Lower case, and the ! is dropped.'),
        lines('Step 2: count', 'Count every cleaned word in the text.', ['map<string, int> counts;', 'istringstream in(text);', 'string w;', 'while (in >> w) {', '    string c = clean(w);', '    if (!c.empty()) counts[c]++;', '}'], ['    counts[w]++;'], 'Count the cleaned word, and skip empty ones.'),
        lines('Step 3: rank', 'Move the counts into a vector and sort by count, then alphabetically.', ['vector<pair<string, int>> ranked(counts.begin(), counts.end());', 'sort(ranked.begin(), ranked.end(), [](const auto &a, const auto &b) {', '    if (a.second != b.second) return a.second > b.second;', '    return a.first < b.first;', '});'],
          ['sort(counts.begin(), counts.end());'], 'A map can’t be re-sorted; copy it into a vector first.'),
        quiz('Ranking', 'Counts: the 3, cat 2, sat 2, mat 1. In what order are the top three ranked?', undefined, ['the, cat, sat', 'the, sat, cat', 'cat, sat, the', 'mat, cat, sat'], 0, 'Most first; cat beats sat alphabetically.'),
        spot('Not cleaned', '"The" and "the" are counted separately. Tap the line.', 'while (in >> w) {\n    counts[w]++;\n}', 2, 'Clean the word first: counts[clean(w)]++.'),
        lines('Step 4: print', 'Print the top three (or fewer).', ['for (size_t i = 0; i < ranked.size() && i < 3; i++)', '    cout << ranked[i].first << " " << ranked[i].second << "\\n";'], ['for (size_t i = 0; i < 3; i++)'], 'There might be fewer than 3 words.'),
        quiz('Top line', 'For the text "The cat sat. The cat!", what is the first line printed?', undefined, ['cat 2', 'the 2', 'the 3', 'cat 3'], 0, 'the and cat both appear twice; cat comes first alphabetically.'),
        lines('The whole counter', 'Put the main part together.', ['int main() {', '    string text = "The cat sat on the mat. The cat!";', '    map<string, int> counts;', '    istringstream in(text);', '    string w;', '    while (in >> w) { string c = clean(w); if (!c.empty()) counts[c]++; }',
          '    vector<pair<string, int>> ranked(counts.begin(), counts.end());', '    sort(ranked.begin(), ranked.end(), [](const auto &a, const auto &b) { return a.second != b.second ? a.second > b.second : a.first < b.first; });',
          '    for (size_t i = 0; i < ranked.size() && i < 3; i++) cout << ranked[i].first << " " << ranked[i].second << "\\n";', '}'], ['    sort(counts.begin(), counts.end());'], 'Count, copy, sort, print.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 2, 10, 3, 9, 4, 8, 5, 13, 6, 11, 12, 14, 7],
};
