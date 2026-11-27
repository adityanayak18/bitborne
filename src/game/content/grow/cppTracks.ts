import type { Growth } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

// ─────────────────────── C++ Intermediate ───────────────────────

export const cppIntermediateGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('std::vector is a growable array. push_back adds to the end, size() counts, and [i] reads an item.', {
          kind: 'trace', code: 'std::vector<int> v = {3, 1};\nv.push_back(4);\nstd::cout << v.size() << " " << v[2];',
          steps: [{ line: 1, vars: [['v', '{3, 1}']] }, { line: 2, vars: [['v', '{3, 1, 4}']] }, { line: 3, vars: [['v', '{3, 1, 4}']], out: '3 4' }],
        }),
        slide('.at(i) is like [i] but checks the position and throws if it is out of range.', { kind: 'boxes', boxes: [['v[10]', 'undefined behaviour'], ['v.at(10)', 'throws out_of_range']] }),
        slide('A range-based for loop visits every item: for (int x : v).'),
      ],
      more: [
        quiz('back', 'What does this print?', 'std::vector<int> v = {5, 6, 7};\nstd::cout << v.back();', ['5', '7', '3', '6'], 1, 'back() is the last item.'),
        quiz('pop_back', 'What does this print?', 'std::vector<int> v = {1, 2, 3};\nv.pop_back();\nstd::cout << v.size();', ['3', '2', '1', '0'], 1, 'One removed.'),
        quiz('at', 'v has 3 items. What does v.at(5) do?', undefined, ['Returns 0', 'Throws std::out_of_range', 'Returns garbage', 'Grows v'], 1, 'at checks bounds.'),
        tokens('Empty?', 'Check whether v has no items.', ['if', '(v.empty())'], ['(v.size == 0)', '(v.isEmpty())'], 'empty() is a method.'),
        spot('Copy in the loop', 'This copies every string. Tap the line.', 'std::vector<std::string> names = load();\nfor (std::string n : names) {\n    std::cout << n;\n}', 2, 'Use const std::string& n to avoid copies.'),
        lines('Sum', 'Sum the vector.', ['int total = 0;', 'for (int x : v) {', '    total += x;', '}'], ['    total = x;'], '+= keeps adding.'),
        quiz('clear', 'After v.clear(), v.size() is…', undefined, ['the old size', '0', '1', 'undefined'], 1, 'All items removed.'),
      ],
    },
    {
      lesson: [
        slide('std::string is text that manages its own memory. Join with +, compare with ==, and find pieces with find and substr.', { kind: 'boxes', boxes: [['s.size()', 'length'], ['s.substr(1, 3)', '3 chars from 1'], ['s.find("x")', 'position or npos']] }),
        slide('A reference (&) is another name for an existing variable. Changing it changes the original.', {
          kind: 'trace', code: 'int hp = 10;\nint& r = hp;\nr += 5;\nstd::cout << hp;',
          steps: [{ line: 1, vars: [['hp', '10']] }, { line: 2, vars: [['hp', '10'], ['r', '→ hp']] }, { line: 3, vars: [['hp', '15']] }, { line: 4, out: '15' }],
        }),
        slide('Pass big objects as const std::string& to avoid copying without allowing changes.'),
      ],
      more: [
        quiz('substr', 'What does this print?', 'std::string s = "rocket";\nstd::cout << s.substr(2, 3);', ['roc', 'cke', 'ock', 'ket'], 1, 'Three characters from position 2.'),
        quiz('find', 'What does this print?', 'std::string s = "banana";\nstd::cout << s.find("na");', ['2', '4', '1', '0'], 0, 'The first "na" starts at 2.'),
        quiz('Not found', 's.find("z") on "banana" returns…', undefined, ['-1 as int', 'std::string::npos', '0', 'an exception'], 1, 'npos means not found.'),
        tokens('Read-only param', 'Declare a parameter that reads a string without copying.', ['const', 'std::string&', 'name'], ['std::string', 'string*'], 'const reference.'),
        spot('Reference to nothing', 'Tap the line that will not compile.', 'int a = 4;\nint& r;\nr = a;', 2, 'A reference must be bound when it is created.'),
        lines('Shout', 'Upper-case a string in place.', ['for (char& c : s) {', '    c = std::toupper(c);', '}'], ['for (char c : s) {'], 'char& changes the real characters.'),
        quiz('Join', 'What does this print?', 'std::string a = "Bit";\na += "borne";\nstd::cout << a.size();', ['3', '5', '8', 'Bitborne'], 2, '"Bitborne" has 8.'),
      ],
    },
    {
      lesson: [
        slide('std::map stores key → value pairs, sorted by key. std::unordered_map is faster but unsorted.', { kind: 'boxes', boxes: [['map', 'sorted, O(log n)'], ['unordered_map', 'unsorted, about O(1)']] }),
        slide('m[key] creates the key with a default value if it is missing, which is perfect for counting.', undefined, 'std::map<std::string, int> count;\nfor (auto& w : words) count[w]++;'),
        slide('<algorithm> has ready-made tools: sort, find, count, max_element, reverse.'),
      ],
      more: [
        quiz('Default', 'What does this print?', 'std::map<std::string, int> m;\nstd::cout << m["new"];', ['an error', '0', 'garbage', 'new'], 1, 'operator[] inserts a zero.'),
        quiz('Sorted keys', 'Keys "pear", "apple", "fig" in a std::map are visited in which order?', undefined, ['as inserted', 'apple, fig, pear', 'pear, fig, apple', 'random'], 1, 'std::map keeps keys sorted.'),
        quiz('count', 'What does this print?', 'std::vector<int> v = {1, 2, 1, 1};\nstd::cout << std::count(v.begin(), v.end(), 1);', ['1', '3', '4', '2'], 1, 'Three 1s.'),
        tokens('Check a key', 'Test whether key k is in map m.', ['if', '(m.count(k))'], ['(m[k])', '(m.has(k))'], 'count (or contains in C++20) does not insert.'),
        spot('Accidental insert', 'This adds keys while only checking. Tap the line.', 'if (m["admin"] == 1) {\n    grant();\n}', 1, 'operator[] inserts "admin". Use m.count or find.'),
        lines('Reverse', 'Reverse a vector.', ['#include <algorithm>', 'std::reverse(v.begin(), v.end());'], ['v.reverse();'], 'Algorithms take iterators.'),
        quiz('Biggest', 'What does this print?', 'std::vector<int> v = {4, 9, 2};\nstd::cout << *std::max_element(v.begin(), v.end());', ['4', '9', '2', '1'], 1, 'max_element returns an iterator; * reads it.'),
      ],
    },
  ],
  added: [
    {
      title: 'Sets and pairs',
      lesson: [
        slide('std::set keeps unique values, sorted. Inserting a value that is already there does nothing.', { kind: 'boxes', boxes: [['insert 3, 1, 3', '{1, 3}'], ['s.count(3)', '1'], ['s.size()', '2']] }),
        slide('std::pair holds two values: .first and .second. Maps are made of pairs.', undefined, 'std::pair<std::string, int> p = {"Ada", 90};\nstd::cout << p.first << p.second;'),
        slide('Structured bindings unpack a pair neatly: auto [name, score] = p;'),
      ],
      tasks: [
        quiz('Unique', 'What does this print?', 'std::set<int> s = {3, 1, 3, 2};\nstd::cout << s.size();', ['4', '3', '2', '1'], 1, 'Duplicates are dropped.'),
        quiz('Sorted', 'What is *s.begin() for std::set<int> s = {5, 2, 8}?', undefined, ['5', '2', '8', '15'], 1, 'The smallest.'),
        quiz('pair', 'What does this print?', 'std::pair<int, int> p = {4, 7};\nstd::cout << p.second;', ['4', '7', '11', '47'], 1, 'second is the second value.'),
        quiz('Binding', 'What does this print?', 'std::pair<std::string, int> p = {"Zed", 3};\nauto [n, v] = p;\nstd::cout << n;', ['Zed', '3', 'n', 'p'], 0, 'n is the first value.'),
        quiz('Map entry', 'In for (auto& [k, v] : m), what is v?', undefined, ['the key', 'the value', 'the map', 'the index'], 1, 'Each map entry is a pair.'),
        tokens('Insert', 'Add 5 to set s.', ['s', '.insert(', '5', ');'], ['.push_back(', '.add('], 'Sets use insert.'),
        spot('Set has no index', 'Tap the line that will not compile.', 'std::set<int> s = {1, 2};\nstd::cout << s[0];', 2, 'Sets have no [ ]; iterate instead.'),
        lines('Unique words', 'Count different words.', ['std::set<std::string> seen;', 'for (const auto& w : words) seen.insert(w);', 'std::cout << seen.size();'], ['seen.push_back(w);'], 'The set ignores repeats.'),
        tokens('Make a pair', 'Make a pair of "hp" and 100.', ['auto', 'p', '=', 'std::make_pair("hp", 100)', ';'], ['pair("hp")', '{100}'], 'make_pair or braces.'),
        quiz('unordered_set', 'std::unordered_set compared to std::set is…', undefined, ['sorted', 'faster on average but unsorted', 'slower always', 'the same'], 1, 'Hashing instead of a tree.'),
      ],
    },
    {
      title: 'Iterators and ranges',
      lesson: [
        slide('An iterator points at an element of a container. begin() points at the first; end() points ONE PAST the last.', { kind: 'list', name: 'begin() … end()', items: ['4', '8', '15', '(end)'], highlight: 0 }),
        slide('Algorithms take a range [begin, end): they work on everything from begin up to, but not including, end.', undefined, 'std::sort(v.begin(), v.end());\nstd::sort(v.begin(), v.begin() + 3);  // first three only'),
        slide('Never dereference end(): there is nothing there.'),
      ],
      tasks: [
        quiz('end', 'What does end() point at?', undefined, ['the last item', 'one past the last item', 'the first item', 'nullptr'], 1, 'It is a stop marker.'),
        quiz('Read', 'What does this print?', 'std::vector<int> v = {7, 8, 9};\nauto it = v.begin();\n++it;\nstd::cout << *it;', ['7', '8', '9', '1'], 1, 'One step from the start.'),
        quiz('Partial sort', 'std::sort(v.begin(), v.begin() + 2) sorts…', undefined, ['the whole vector', 'the first two items', 'the last two', 'nothing'], 1, 'Range [begin, begin + 2).'),
        quiz('find result', 'std::find returns end() when…', undefined, ['the item is first', 'the item is not found', 'always', 'the vector is sorted'], 1, 'end() means not found.'),
        quiz('Distance', 'std::distance(v.begin(), v.end()) equals…', undefined, ['0', 'v.size()', '1', 'v.back()'], 1, 'The number of steps.'),
        spot('Deref end', 'Tap the line with undefined behaviour.', 'std::vector<int> v = {1, 2};\nauto it = v.end();\nstd::cout << *it;', 3, 'end() is past the last element.'),
        lines('Found?', 'Check if 5 is in v.', ['auto it = std::find(v.begin(), v.end(), 5);', 'if (it != v.end()) {', '    std::cout << "found";', '}'], ['if (it == nullptr) {'], 'Compare with end().'),
        tokens('Reverse iterate', 'Start iterating from the back.', ['auto', 'it', '=', 'v.rbegin()', ';'], ['v.end() - 0', 'v.back()'], 'rbegin is a reverse iterator.'),
        spot('Invalidated', 'Tap the line that may break the iterator.', 'auto it = v.begin();\nv.push_back(9);\nstd::cout << *it;', 2, 'push_back may reallocate, invalidating it.'),
        quiz('Erase', 'v.erase(v.begin()) removes…', undefined, ['the last item', 'the first item', 'everything', 'nothing'], 1, 'The item at begin().'),
      ],
    },
    {
      title: 'Stacks, queues and deques',
      lesson: [
        slide('std::stack is last-in, first-out: push, top, pop. std::queue is first-in, first-out: push, front, pop.', { kind: 'boxes', boxes: [['stack.top()', 'newest'], ['queue.front()', 'oldest']] }),
        slide('pop() removes but does NOT return the item. Read top() or front() first.', undefined, 'int x = st.top();\nst.pop();'),
        slide('std::deque adds and removes quickly at both ends. std::priority_queue always gives the biggest first.'),
      ],
      tasks: [
        quiz('Stack top', 'Push 1, 2, 3 on a stack. top()?', undefined, ['1', '2', '3', '6'], 2, 'Newest on top.'),
        quiz('Queue front', 'Push 1, 2, 3 on a queue. front()?', undefined, ['1', '2', '3', '6'], 0, 'Oldest at the front.'),
        quiz('pop returns', 'What does st.pop() return?', undefined, ['the top item', 'nothing (void)', 'the new size', 'true'], 1, 'Read top() first.'),
        quiz('Priority', 'Push 4, 9, 2 on a std::priority_queue<int>. top()?', undefined, ['4', '9', '2', '15'], 1, 'Largest first by default.'),
        quiz('Deque', 'Which can push and pop quickly at BOTH ends?', undefined, ['vector', 'deque', 'stack', 'map'], 1, 'Double-ended queue.'),
        spot('pop as value', 'Tap the line that will not compile.', 'std::stack<int> st;\nst.push(5);\nint x = st.pop();', 3, 'pop returns void; use st.top() then st.pop().'),
        lines('Drain a queue', 'Print and remove every item.', ['while (!q.empty()) {', '    std::cout << q.front();', '    q.pop();', '}'], ['    std::cout << q.pop();'], 'front, then pop.'),
        tokens('Min-heap', 'A priority queue with the SMALLEST first.', ['std::priority_queue<int, std::vector<int>, std::greater<int>>', 'pq', ';'], ['std::priority_queue<int> pq', 'std::min_queue'], 'greater flips the order.'),
        spot('Empty top', 'Tap the line that can crash.', 'std::stack<int> st;\nstd::cout << st.top();', 2, 'The stack is empty; check st.empty() first.'),
        quiz('push_front', 'Which container has push_front?', undefined, ['vector', 'deque', 'stack', 'set'], 1, 'deque (and list).'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Copy Mimic copies things it should not: whole vectors passed by value, loops that copy every string.'),
      slide('Pass big objects by const reference, loop with const auto&, and use references when you need to change the original.', { kind: 'boxes', boxes: [['void f(std::vector<int> v)', 'copies'], ['void f(const std::vector<int>& v)', 'no copy']] }),
      slide('Five strikes. Think about what gets copied at each step.'),
    ],
    warmups: [
      quiz('Warm-up: by value', 'void f(std::vector<int> v) receives…', undefined, ['the original', 'a copy', 'a pointer', 'nothing'], 1, 'By value means a copy.'),
      quiz('Warm-up: const ref', 'Which avoids a copy but forbids changes?', undefined, ['std::string s', 'std::string& s', 'const std::string& s', 'std::string* s'], 2, 'const reference.'),
      quiz('Warm-up: change', 'Which lets a function change the caller’s vector?', undefined, ['std::vector<int> v', 'std::vector<int>& v', 'const std::vector<int>& v', 'none'], 1, 'Non-const reference.'),
      spot('Warm-up: loop copy', 'Tap the line that copies each string.', 'for (std::string s : names) {\n    total += s.size();\n}', 1, 'Use const std::string& s.'),
      tokens('Warm-up: loop', 'Loop without copying.', ['for', '(const auto& x : items)'], ['(auto x : items)', '(x in items)'], 'const auto&.'),
      lines('Warm-up: double in place', 'Double every number in v.', ['for (int& x : v) {', '    x *= 2;', '}'], ['for (int x : v) {'], 'int& changes the real items.'),
      quiz('Warm-up: map copy', 'auto m2 = m; for a std::map makes…', undefined, ['a reference', 'a full copy', 'nothing', 'an error'], 1, 'auto by value copies.'),
      quiz('Warm-up: move', 'std::move(v) lets you…', undefined, ['copy v twice', 'transfer v’s contents instead of copying', 'delete v', 'sort v'], 1, 'Moving steals the insides.'),
      quiz('Warm-up: return', 'Returning a local vector from a function usually…', undefined, ['copies it slowly', 'is moved or elided (cheap)', 'is not allowed', 'returns a reference'], 1, 'Return value optimisation.'),
    ],
  },
};

// ─────────────────────── C++ Advanced ───────────────────────

export const cppAdvancedGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('A class bundles data and functions. Members are private by default; public: opens them up.', undefined, 'class Account {\npublic:\n    void deposit(int n) { balance += n; }\n    int get() const { return balance; }\nprivate:\n    int balance = 0;\n};'),
        slide('Private data can only be changed through methods, so the class can protect its rules (like "no negative balance").', { kind: 'branch', test: 'outside code wants balance', yes: 'call get()', no: 'balance stays private', result: true }),
        slide('A const method promises not to change the object.'),
      ],
      more: [
        quiz('Default access', 'In a class, members are … by default.', undefined, ['public', 'private', 'protected', 'static'], 1, 'struct defaults to public instead.'),
        quiz('const method', 'What does const after a method mean?', undefined, ['It returns a const', 'It does not change the object', 'It is static', 'It is fast'], 1, 'Read-only method.'),
        quiz('Method call', 'What does this print?', 'class C {\npublic:\n    int n = 2;\n    void twice() { n *= 2; }\n};\nC c; c.twice(); c.twice();\nstd::cout << c.n;', ['2', '4', '8', '16'], 2, '2 → 4 → 8.'),
        tokens('Getter', 'Write a const getter for hp.', ['int', 'getHp()', 'const', '{ return hp; }'], ['void', 'getHp() mutable'], 'const before the body.'),
        spot('Private access', 'Tap the line that will not compile.', 'class Vault {\n    int gold = 100;\n};\nVault v;\nv.gold = 0;', 5, 'gold is private.'),
        lines('Protect a rule', 'Only allow positive deposits.', ['void deposit(int n) {', '    if (n <= 0) return;', '    balance += n;', '}'], ['    balance = n;'], 'The method enforces the rule.'),
        quiz('this', 'Inside a method, this is…', undefined, ['the class', 'a pointer to the current object', 'a copy', 'nullptr'], 1, 'this->balance is the same as balance.'),
      ],
    },
    {
      lesson: [
        slide('Inheritance: a derived class gets the base class’s members and can add more. virtual lets derived classes override behaviour.', undefined, 'class Shape {\npublic:\n    virtual double area() const = 0;\n    virtual ~Shape() = default;\n};'),
        slide('Calling a virtual function through a base pointer runs the DERIVED version.', { kind: 'branch', test: 'is area() virtual?', yes: 'Circle::area runs', no: 'Shape::area runs', result: true }),
        slide('A base class used through pointers needs a virtual destructor, or derived parts are not cleaned up.'),
      ],
      more: [
        quiz('override', 'What does the override keyword do?', undefined, ['Makes it faster', 'Asks the compiler to check it really overrides a virtual function', 'Hides the base', 'Makes it static'], 1, 'Catches typos in signatures.'),
        quiz('Pure virtual', '= 0 on a virtual function means…', undefined, ['it returns 0', 'derived classes must implement it', 'it is deleted', 'it is inline'], 1, 'The class becomes abstract.'),
        quiz('Abstract', 'Can you create an object of an abstract class?', undefined, ['Yes', 'No', 'Only with new', 'Only on the stack'], 1, 'It has unfinished functions.'),
        tokens('Override', 'Override speak in Dog.', ['std::string', 'speak()', 'const', 'override', '{ return "Woof"; }'], ['virtual = 0', 'overrides'], 'override after const.'),
        spot('Not virtual', 'This always prints "...". Tap the line to fix.', 'struct Animal { std::string speak() const { return "..."; } };\nstruct Dog : Animal { std::string speak() const { return "Woof"; } };\nAnimal* a = new Dog;\nstd::cout << a->speak();', 1, 'Make Animal::speak virtual.'),
        lines('Derive', 'Make Circle a Shape.', ['class Circle : public Shape {', 'public:', '    double r;', '    double area() const override { return 3.14159 * r * r; }', '};'], ['class Circle extends Shape {'], 'C++ uses : public.'),
        quiz('Slicing', 'Copying a Dog into an Animal variable (by value) loses…', undefined, ['nothing', 'the Dog-specific parts (slicing)', 'the Animal parts', 'the name'], 1, 'Use references or pointers.'),
      ],
    },
    {
      lesson: [
        slide('RAII: an object grabs a resource in its constructor and releases it in its destructor. When it goes out of scope, cleanup is automatic.', { kind: 'boxes', boxes: [['constructor', 'open / allocate'], ['destructor', 'close / free']] }),
        slide('std::unique_ptr owns heap memory and deletes it automatically. std::make_unique creates one.', undefined, 'auto p = std::make_unique<Hero>("Ada");\n// no delete needed'),
        slide('unique_ptr cannot be copied, only moved. std::shared_ptr allows several owners.'),
      ],
      more: [
        quiz('Automatic', 'When is a unique_ptr’s object deleted?', undefined, ['Never', 'When the unique_ptr goes out of scope', 'When you call free', 'At program start'], 1, 'Its destructor deletes it.'),
        quiz('Copy', 'Can you copy a std::unique_ptr?', undefined, ['Yes', 'No, only move it', 'Only to a raw pointer', 'Only twice'], 1, 'Unique ownership.'),
        quiz('shared', 'A shared_ptr’s object is deleted when…', undefined, ['the first owner goes', 'the last owner goes', 'never', 'immediately'], 1, 'Reference counted.'),
        tokens('Make one', 'Create a unique_ptr to an int holding 5.', ['auto', 'p', '=', 'std::make_unique<int>(5)', ';'], ['new int(5)', 'std::unique_ptr(5)'], 'make_unique.'),
        spot('Copying unique', 'Tap the line that will not compile.', 'auto a = std::make_unique<int>(1);\nauto b = a;', 2, 'Use auto b = std::move(a);.'),
        lines('Hand over', 'Move ownership to b.', ['auto a = std::make_unique<int>(7);', 'auto b = std::move(a);'], ['auto b = a;'], 'std::move transfers.'),
        quiz('Raw new', 'Why prefer make_unique over new?', undefined, ['It is shorter only', 'No leaks if something throws, and no manual delete', 'It is required', 'It is slower'], 1, 'Safer ownership.'),
      ],
    },
  ],
  added: [
    {
      title: 'Operator overloading',
      lesson: [
        slide('You can define what +, == or << mean for your own types.', undefined, 'struct Vec {\n    int x, y;\n    Vec operator+(const Vec& o) const { return {x + o.x, y + o.y}; }\n};'),
        slide('Overloading << lets you print your type with std::cout.', { kind: 'boxes', boxes: [['a + b', 'a.operator+(b)'], ['a == b', 'operator=='], ['cout << a', 'operator<<']] }),
        slide('Keep operators unsurprising: + should add, == should compare.'),
      ],
      tasks: [
        quiz('Add vectors', 'With the Vec above, what is (Vec{1, 2} + Vec{3, 4}).y?', undefined, ['4', '6', '3', '10'], 1, '2 + 4.'),
        quiz('Equality', 'What should operator== return?', undefined, ['int', 'bool', 'void', 'Vec'], 1, 'true or false.'),
        quiz('Printing', 'operator<< for printing should return…', undefined, ['void', 'std::ostream&', 'int', 'std::string'], 1, 'So prints can chain.'),
        quiz('Default ==', 'In C++20, bool operator==(const Vec&) const = default; does what?', undefined, ['deletes ==', 'compares every member', 'always returns true', 'nothing'], 1, 'Memberwise comparison.'),
        tokens('Declare ==', 'Declare operator== for Vec as a const member.', ['bool', 'operator==(const Vec& o)', 'const;'], ['void', 'operator=(const Vec& o)'], 'Two equals signs.'),
        spot('Wrong operator', 'Tap the line that assigns instead of compares.', 'bool same(Vec a, Vec b) {\n    return a = b;\n}', 2, 'Use a == b.'),
        lines('Print', 'Let Vec print as (x, y).', ['std::ostream& operator<<(std::ostream& os, const Vec& v) {', '    return os << "(" << v.x << ", " << v.y << ")";', '}'], ['void operator<<(Vec v) {'], 'Return the stream.'),
        tokens('Add assign', 'Declare operator+= for Vec.', ['Vec&', 'operator+=(const Vec& o)', ';'], ['void operator+', 'Vec operator=+'], 'Returns *this by reference.'),
        quiz('Surprise', 'Should operator+ change the left operand?', undefined, ['Yes', 'No, it returns a new value', 'Sometimes', 'Only for ints'], 1, 'That is what += is for.'),
        quiz('Less than', 'Which operator does std::sort use by default?', undefined, ['>', '<', '==', '<<'], 1, 'operator<.'),
      ],
    },
    {
      title: 'Constructors',
      lesson: [
        slide('A constructor sets up a new object. The member initialiser list sets members before the body runs.', undefined, 'class Hero {\npublic:\n    Hero(std::string n, int hp) : name(std::move(n)), hp(hp) {}\nprivate:\n    std::string name;\n    int hp;\n};'),
        slide('explicit stops surprise conversions, like a number quietly becoming a Hero.', { kind: 'boxes', boxes: [['Hero h = 5;', 'blocked by explicit'], ['Hero h{5};', 'fine']] }),
        slide('Default member values (int hp = 100;) are used when a constructor does not set them.'),
      ],
      tasks: [
        quiz('Init list', 'What does : hp(hp) do?', undefined, ['Calls a function', 'Sets the member hp from the parameter hp', 'Copies the class', 'Nothing'], 1, 'Member initialiser list.'),
        quiz('explicit', 'What does explicit prevent?', undefined, ['Copies', 'Implicit conversions through that constructor', 'Moves', 'Destructors'], 1, 'No silent conversions.'),
        quiz('Default member', 'class C { int n = 3; }; C c; c.n is…', undefined, ['0', '3', 'garbage', 'error'], 1, 'The default member value.'),
        quiz('Delegating', 'A constructor can call another constructor of the same class. This is called…', undefined, ['inheriting', 'delegating', 'overriding', 'casting'], 1, 'Delegating constructors.'),
        tokens('Explicit', 'Make the Meters(double) constructor explicit.', ['explicit', 'Meters(double v)', ';'], ['implicit', 'static'], 'explicit before the name.'),
        spot('Order matters', 'Members are set in DECLARATION order. Tap the line that reads an unset member.', 'class Box {\n    int area;\n    int side;\npublic:\n    Box(int s) : side(s), area(side * side) {}\n};', 5, 'area is declared first, so it is set before side.'),
        lines('Init list', 'Initialise x and y.', ['struct Point {', '    int x, y;', '    Point(int a, int b) : x(a), y(b) {}', '};'], ['    Point(int a, int b) { x(a); y(b); }'], 'Use the list after the colon.'),
        quiz('Default constructor', 'If you write any constructor, does C++ still make a default one?', undefined, ['Yes always', 'No, unless you ask with = default', 'Only for structs', 'Only in C++20'], 1, 'You must request it.'),
        tokens('Ask for default', 'Bring back the default constructor.', ['Hero()', '=', 'default;'], ['= delete;', '{ default; }'], '= default.'),
        quiz('Brace init', 'Hero h{"Ada", 90}; calls…', undefined, ['the destructor', 'the Hero(std::string, int) constructor', 'operator=', 'nothing'], 1, 'Brace initialisation.'),
      ],
    },
    {
      title: 'Exceptions',
      lesson: [
        slide('throw reports an error; try/catch handles it somewhere up the call chain.', {
          kind: 'trace', code: 'try {\n    throw std::runtime_error("bad");\n    std::cout << "never";\n} catch (const std::exception& e) {\n    std::cout << e.what();\n}',
          steps: [{ line: 2, note: 'An exception is thrown.' }, { line: 5, out: 'bad', note: 'Line 3 is skipped.' }],
        }),
        slide('Catch by const reference. Thanks to RAII, destructors still run while the exception travels up.', { kind: 'boxes', boxes: [['catch (std::exception e)', 'copies, can slice'], ['catch (const std::exception& e)', 'best']] }),
        slide('noexcept marks functions that promise never to throw.'),
      ],
      tasks: [
        quiz('what()', 'What does e.what() return?', undefined, ['the error type', 'the message text', 'the line number', 'void'], 1, 'The message.'),
        quiz('Skipped', 'Code after a throw in the same try block…', undefined, ['still runs', 'is skipped', 'runs twice', 'crashes'], 1, 'Control jumps to catch.'),
        quiz('Catch style', 'Best way to catch?', undefined, ['catch (std::exception e)', 'catch (const std::exception& e)', 'catch (int)', 'catch (void)'], 1, 'By const reference.'),
        quiz('Cleanup', 'Do destructors of local objects run when an exception leaves a function?', undefined, ['No', 'Yes', 'Only for pointers', 'Only in main'], 1, 'Stack unwinding.'),
        quiz('Uncaught', 'An exception nobody catches…', undefined, ['is ignored', 'ends the program (std::terminate)', 'prints a warning only', 'returns 0'], 1, 'terminate is called.'),
        tokens('Throw', 'Throw an out_of_range error saying "index".', ['throw', 'std::out_of_range("index")', ';'], ['raise', 'return std::out_of_range'], 'throw.'),
        spot('Order', 'Tap the catch that grabs everything too early.', 'try { work(); }\ncatch (const std::exception& e) { log(e); }\ncatch (const std::out_of_range& e) { fix(); }', 2, 'The general handler catches first; put out_of_range before it.'),
        lines('Handle', 'Catch any standard exception.', ['try {', '    risky();', '} catch (const std::exception& e) {', '    std::cerr << e.what();', '}'], ['} except (std::exception e) {'], 'C++ uses catch.'),
        tokens('Promise', 'Mark a function that never throws.', ['void', 'swap(Node& a, Node& b)', 'noexcept;'], ['nothrow', 'throws()'], 'noexcept.'),
        quiz('at throws', 'v.at(100) on a short vector throws…', undefined, ['std::runtime_error', 'std::out_of_range', 'nothing', 'int'], 1, 'out_of_range.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Leaky Lich hides in raw new and delete: memory that is never freed, or freed twice.'),
      slide('Replace owning raw pointers with std::unique_ptr, give base classes virtual destructors, and let RAII clean up.', { kind: 'boxes', boxes: [['new without delete', 'leak'], ['delete twice', 'crash'], ['unique_ptr', 'automatic']] }),
      slide('Five strikes. Ask "who owns this memory?" at each step.'),
    ],
    warmups: [
      quiz('Warm-up: leak', 'new int[10] without delete[] causes…', undefined, ['nothing', 'a memory leak', 'a crash immediately', 'a compile error'], 1, 'Memory is never returned.'),
      quiz('Warm-up: array delete', 'Memory from new int[10] must be freed with…', undefined, ['delete', 'delete[]', 'free', 'nothing'], 1, 'Arrays need delete[].'),
      quiz('Warm-up: virtual dtor', 'Deleting a Derived through a Base* without a virtual destructor…', undefined, ['is fine', 'is undefined behaviour', 'calls both', 'does not compile'], 1, 'The Derived part may never be destroyed.'),
      spot('Warm-up: double delete', 'Tap the line that deletes twice.', 'int* p = new int(3);\ndelete p;\ndelete p;', 3, 'Delete once.'),
      tokens('Warm-up: owner', 'Own a Hero with a smart pointer.', ['auto', 'h', '=', 'std::make_unique<Hero>()', ';'], ['new Hero()', 'Hero* h'], 'make_unique.'),
      lines('Warm-up: virtual destructor', 'Give Base a virtual destructor.', ['class Base {', 'public:', '    virtual ~Base() = default;', '};'], ['    ~Base() = delete;'], 'virtual ~Base.'),
      quiz('Warm-up: scope', 'A std::vector local variable frees its memory when…', undefined, ['you call free', 'it goes out of scope', 'the program ends only', 'never'], 1, 'RAII.'),
      quiz('Warm-up: shared cycle', 'Two shared_ptrs pointing at each other…', undefined, ['are freed normally', 'leak (a cycle)', 'crash', 'cannot compile'], 1, 'Use weak_ptr to break cycles.'),
      quiz('Warm-up: get', 'unique_ptr::get() gives…', undefined, ['ownership', 'a raw pointer without ownership', 'a copy', 'the size'], 1, 'Borrowed, not owned.'),
    ],
  },
};

// ─────────────────────── C++ Master ───────────────────────

export const cppMasterGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Templates write code once for any type. The compiler makes a version for each type you use.', undefined, 'template <typename T>\nT biggest(T a, T b) {\n    return a > b ? a : b;\n}'),
        slide('Class templates work the same way: std::vector<int> and std::vector<std::string> are two instantiations.', { kind: 'boxes', boxes: [['biggest(3, 7)', 'T = int'], ['biggest(2.5, 1.0)', 'T = double']] }),
        slide('The type must support everything the template uses, like > in biggest.'),
      ],
      more: [
        quiz('Deduce', 'In biggest(4, 9), what is T?', undefined, ['double', 'int', 'auto', 'char'], 1, 'Both arguments are int.'),
        quiz('Mismatch', 'biggest(3, 2.5) with one T fails because…', undefined, ['it is too slow', 'T cannot be both int and double', 'templates cannot use numbers', 'it works fine'], 1, 'Deduction conflicts.'),
        quiz('Explicit', 'How do you force T to be double?', undefined, ['biggest(double)(3, 2.5)', 'biggest<double>(3, 2.5)', 'biggest[double]', 'double biggest'], 1, 'Angle brackets.'),
        tokens('Template head', 'Start a template on type T.', ['template', '<typename T>'], ['template(T)', '<T typename>'], 'template <typename T>.'),
        spot('Missing operator', 'This template fails for Point. Tap the line it needs.', 'template <typename T>\nT biggest(T a, T b) { return a > b ? a : b; }\nstruct Point { int x; };\nbiggest(Point{1}, Point{2});', 2, 'Point has no operator>.'),
        lines('Generic swap', 'Write a template swap.', ['template <typename T>', 'void swapIt(T& a, T& b) {', '    T t = std::move(a);', '    a = std::move(b);', '    b = std::move(t);', '}'], ['void swapIt(T a, T b) {'], 'References so the caller’s values change.'),
        quiz('Instantiation', 'Using a template with 3 different types creates…', undefined, ['1 function', '3 versions', 'no code', 'an error'], 1, 'One per type.'),
      ],
    },
    {
      lesson: [
        slide('Moving transfers an object’s insides instead of copying them, which is much cheaper for big things like vectors.', { kind: 'boxes', boxes: [['copy', 'duplicate every item'], ['move', 'steal the pointer']] }),
        slide('std::move turns a variable into something that can be moved from. Afterwards the old variable is valid but unspecified.', {
          kind: 'trace', code: 'std::vector<int> a = {1, 2, 3};\nstd::vector<int> b = std::move(a);\nstd::cout << b.size();',
          steps: [{ line: 1, vars: [['a', '{1,2,3}']] }, { line: 2, vars: [['a', '(moved-from)'], ['b', '{1,2,3}']] }, { line: 3, out: '3' }],
        }),
        slide('emplace_back builds an element directly inside the container, avoiding a temporary.'),
      ],
      more: [
        quiz('After move', 'After b = std::move(a) for vectors, a is…', undefined, ['unchanged', 'valid but unspecified (usually empty)', 'deleted', 'a dangling pointer'], 1, 'Do not rely on its contents.'),
        quiz('Cheap', 'Why is moving a vector cheap?', undefined, ['It copies faster', 'It only transfers the internal pointer', 'It skips items', 'It is not cheap'], 1, 'No element copies.'),
        quiz('emplace', 'v.emplace_back("Ada", 90) for vector<Hero>…', undefined, ['copies a Hero', 'builds the Hero in place', 'does nothing', 'needs std::move'], 1, 'Constructor arguments are forwarded.'),
        tokens('Move in', 'Move name into the member.', ['this->name', '=', 'std::move(name)', ';'], ['copy(name)', 'move name'], 'std::move.'),
        spot('Use after move', 'Tap the line that relies on a moved-from string.', 'std::string s = "hello";\nstd::string t = std::move(s);\nstd::cout << s.size();', 3, 's is moved-from; its value is unspecified.'),
        lines('Sink parameter', 'Take a string by value and move it in.', ['void setName(std::string n) {', '    name = std::move(n);', '}'], ['    name = n;'], 'Move the local copy into place.'),
        quiz('const move', 'std::move on a const object…', undefined, ['moves it', 'falls back to a copy', 'deletes it', 'does not compile'], 1, 'You cannot steal from const.'),
      ],
    },
    {
      lesson: [
        slide('A lambda is a small unnamed function you write right where you need it.', undefined, 'auto twice = [](int n) { return n * 2; };\nstd::cout << twice(5);  // 10'),
        slide('The capture list [ ] says which outside variables the lambda can use: [x] copies, [&x] refers.', { kind: 'boxes', boxes: [['[]', 'nothing'], ['[x]', 'copy of x'], ['[&x]', 'reference to x'], ['[=] / [&]', 'everything']] }),
        slide('Lambdas pair perfectly with algorithms: count_if, sort, find_if, transform.'),
      ],
      more: [
        quiz('Call', 'What does this print?', 'auto add = [](int a, int b) { return a + b; };\nstd::cout << add(2, 5);', ['25', '7', '10', 'add'], 1, '2 + 5.'),
        quiz('Copy capture', 'What does this print?', 'int x = 1;\nauto f = [x] { return x; };\nx = 9;\nstd::cout << f();', ['1', '9', '10', '0'], 0, '[x] copied 1 when the lambda was made.'),
        quiz('Ref capture', 'What does this print?', 'int x = 1;\nauto f = [&x] { return x; };\nx = 9;\nstd::cout << f();', ['1', '9', '10', '0'], 1, '[&x] sees the current x.'),
        tokens('count_if', 'Count the even numbers in v.', ['std::count_if(', 'v.begin(), v.end(),', '[](int n) { return n % 2 == 0; }', ');'], ['std::count(', '[](int n) { n % 2; }'], 'count_if with a lambda.'),
        spot('Dangling capture', 'This lambda outlives x. Tap the line.', 'std::function<int()> make() {\n    int x = 5;\n    return [&x] { return x; };\n}', 3, 'Capturing a local by reference dangles once make returns. Capture by value.'),
        lines('Sort by length', 'Sort words shortest first.', ['std::sort(w.begin(), w.end(),', '    [](const std::string& a, const std::string& b) {', '        return a.size() < b.size();', '    });'], ['        return a.size() > b.size() > 0;'], 'Return true when a should go first.'),
        quiz('mutable', 'What does mutable on a lambda allow?', undefined, ['Changing its copied captures', 'Changing the caller’s variables', 'Recursion', 'Nothing'], 0, 'By-value captures are const otherwise.'),
      ],
    },
  ],
  added: [
    {
      title: 'Compile-time C++',
      lesson: [
        slide('constexpr lets the compiler work things out while compiling, so there is no cost at run time.', undefined, 'constexpr int square(int n) { return n * n; }\nconstexpr int area = square(12);  // 144, at compile time'),
        slide('static_assert checks a condition at compile time and stops the build if it is false.', { kind: 'boxes', boxes: [['static_assert(sizeof(int) == 4)', 'build stops if not']] }),
        slide('consteval forces a function to run at compile time; if constexpr picks a branch at compile time inside templates.'),
      ],
      tasks: [
        quiz('When', 'constexpr int x = 2 + 3; is computed…', undefined, ['at run time', 'at compile time', 'never', 'twice'], 1, 'The compiler works it out.'),
        quiz('static_assert', 'What happens when a static_assert is false?', undefined, ['The program prints a warning', 'The build fails', 'It returns false', 'Nothing'], 1, 'Compile-time error.'),
        quiz('consteval', 'A consteval function…', undefined, ['may run at run time', 'must run at compile time', 'cannot return', 'is virtual'], 1, 'Immediate function.'),
        quiz('if constexpr', 'if constexpr in a template…', undefined, ['runs both branches', 'keeps only the branch that applies at compile time', 'is a runtime if', 'is not C++'], 1, 'The other branch is discarded.'),
        tokens('Compile-time constant', 'Declare a compile-time constant SIZE of 64.', ['constexpr', 'int', 'SIZE', '=', '64;'], ['#define SIZE', 'const_time'], 'constexpr.'),
        spot('Not constant', 'Tap the line that cannot be constexpr.', 'int n;\nstd::cin >> n;\nconstexpr int m = n * 2;', 3, 'n is only known at run time.'),
        lines('Check a size', 'Fail the build if Packet is not 16 bytes.', ['struct Packet { char data[16]; };', 'static_assert(sizeof(Packet) == 16, "Packet must be 16 bytes");'], ['assert(sizeof(Packet) == 16);'], 'static_assert runs at compile time.'),
        tokens('constexpr function', 'Make cube usable at compile time.', ['constexpr', 'int', 'cube(int n)', '{ return n * n * n; }'], ['static', 'inline const'], 'constexpr before the return type.'),
        quiz('Array size', 'Can a constexpr int be used as an array size?', undefined, ['Yes', 'No', 'Only in C', 'Only negative'], 0, 'It is a constant expression.'),
        quiz('Benefit', 'Main benefit of compile-time computation?', undefined, ['Shorter code always', 'No run-time cost and early error checking', 'Smaller compiler', 'None'], 1, 'Work is done before the program runs.'),
      ],
    },
    {
      title: 'Optional, variant and auto',
      lesson: [
        slide('std::optional<T> holds a value or nothing, which is clearer than returning -1 for "not found".', undefined, 'std::optional<int> find(const std::vector<int>& v, int x);\nif (auto pos = find(v, 5)) std::cout << *pos;'),
        slide('std::variant holds ONE of several types; std::visit runs code for whichever one it holds.', { kind: 'boxes', boxes: [['optional<int>', 'int or nothing'], ['variant<int, std::string>', 'int or text']] }),
        slide('auto lets the compiler deduce a type; structured bindings unpack pairs and structs.'),
      ],
      tasks: [
        quiz('Empty optional', 'What is std::nullopt?', undefined, ['0', 'an empty optional', 'nullptr', 'an error'], 1, 'No value.'),
        quiz('has_value', 'opt.has_value() is false. Reading *opt is…', undefined, ['0', 'undefined behaviour', 'an empty string', 'safe'], 1, 'Check first, or use value_or.'),
        quiz('value_or', 'What does this print?', 'std::optional<int> o;\nstd::cout << o.value_or(7);', ['0', '7', 'nothing', 'an error'], 1, 'The fallback is used.'),
        quiz('variant', 'std::variant<int, std::string> v = "hi"; holds…', undefined, ['an int', 'a std::string', 'both', 'neither'], 1, 'One alternative at a time.'),
        quiz('auto', 'auto x = 3.5; makes x a…', undefined, ['int', 'double', 'float', 'auto'], 1, '3.5 is a double literal.'),
        tokens('Return optional', 'Declare a function returning an optional int.', ['std::optional<int>', 'findAge(const std::string& name)', ';'], ['int?', 'std::maybe<int>'], 'std::optional<int>.'),
        spot('Unchecked', 'Tap the line that may read an empty optional.', 'auto age = findAge("Zed");\nstd::cout << *age;', 2, 'Check if (age) first.'),
        lines('Safe read', 'Print the age if found.', ['if (auto age = findAge("Ada")) {', '    std::cout << *age;', '}'], ['if (age == -1) {'], 'An optional converts to bool.'),
        tokens('Bindings', 'Unpack a pair p into name and score.', ['auto', '[name, score]', '=', 'p;'], ['auto (name, score)', 'auto {name, score}'], 'Square brackets.'),
        quiz('holds_alternative', 'std::holds_alternative<int>(v) asks…', undefined, ['is v empty?', 'does v currently hold an int?', 'how many types?', 'is v sorted?'], 1, 'Which alternative is active.'),
      ],
    },
    {
      title: 'Threads',
      lesson: [
        slide('std::thread runs a function at the same time as the rest of the program. join() waits for it to finish.', undefined, 'std::thread t([] { work(); });\nt.join();'),
        slide('Two threads changing the same variable at once is a data race: undefined behaviour. Protect shared data with a std::mutex or use std::atomic.', { kind: 'boxes', boxes: [['int counter', 'race'], ['std::atomic<int>', 'safe'], ['mutex + lock_guard', 'safe']] }),
        slide('std::lock_guard locks a mutex and unlocks it automatically at the end of the scope (RAII again).'),
      ],
      tasks: [
        quiz('join', 'What does t.join() do?', undefined, ['Starts the thread', 'Waits for it to finish', 'Stops it immediately', 'Copies it'], 1, 'Blocks until done.'),
        quiz('Forgot join', 'A std::thread destroyed while still joinable…', undefined, ['is fine', 'calls std::terminate', 'detaches itself', 'joins itself'], 1, 'Join or detach before it is destroyed.'),
        quiz('Race', 'Two threads doing counter++ on a plain int is…', undefined, ['safe', 'a data race (undefined behaviour)', 'faster', 'a compile error'], 1, 'Unsynchronised writes race.'),
        quiz('atomic', 'std::atomic<int> makes ++ …', undefined, ['slower and unsafe', 'safe across threads', 'compile-time', 'impossible'], 1, 'Atomic increments.'),
        quiz('lock_guard', 'std::lock_guard unlocks the mutex when…', undefined, ['you call unlock()', 'it goes out of scope', 'the program ends', 'never'], 1, 'RAII lock.'),
        tokens('Atomic counter', 'Declare an atomic int counter starting at 0.', ['std::atomic<int>', 'counter{0}', ';'], ['int atomic counter', 'std::mutex<int>'], 'std::atomic<int>.'),
        spot('Unprotected', 'Tap the line that races.', 'std::mutex m;\nint total = 0;\nvoid add() { total += 1; }', 3, 'Lock m (lock_guard) around total += 1.'),
        lines('Locked add', 'Protect the shared total.', ['void add() {', '    std::lock_guard<std::mutex> lock(m);', '    total += 1;', '}'], ['    m.lock; total += 1;'], 'lock_guard locks and unlocks.'),
        tokens('Start and wait', 'Run work on a thread and wait.', ['std::thread', 't(work);', 't.join();'], ['t.wait();', 'std::run'], 'Construct, then join.'),
        quiz('Deadlock', 'Two threads each waiting for the other’s lock is a…', undefined, ['race', 'deadlock', 'leak', 'move'], 1, 'Both wait forever.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Template Titan mixes templates, moves and lambdas. Five strikes to win.'),
      slide('Remember: T is deduced from the arguments, std::move steals contents, and [&] lambdas must not outlive what they capture.', { kind: 'boxes', boxes: [['template <typename T>', 'any type'], ['std::move(x)', 'transfer'], ['[x] / [&x]', 'copy / refer']] }),
      slide('Read each strike carefully: the trick is usually in the details.'),
    ],
    warmups: [
      quiz('Warm-up: deduce', 'In biggest(1.5, 2.5), T is…', undefined, ['int', 'double', 'float', 'auto'], 1, 'Double literals.'),
      quiz('Warm-up: capture', '[=] in a lambda captures…', undefined, ['nothing', 'used variables by copy', 'used variables by reference', 'only this'], 1, 'By value.'),
      quiz('Warm-up: moved string', 'After t = std::move(s) for strings, should you read s?', undefined, ['Yes, it is unchanged', 'No, its value is unspecified', 'Only its size', 'Only in C++20'], 1, 'Reassign before using.'),
      spot('Warm-up: copy in template', 'Tap the parameter that copies big objects.', 'template <typename T>\nvoid show(T value) { std::cout << value; }', 2, 'Use const T& value.'),
      tokens('Warm-up: generic print', 'Take any type by const reference.', ['template <typename T>', 'void show(const T& v)'], ['void show(T v)', 'template(T)'], 'const T&.'),
      lines('Warm-up: transform', 'Double every number into out.', ['std::transform(v.begin(), v.end(), out.begin(),', '    [](int n) { return n * 2; });'], ['    [](int n) { n * 2; });'], 'The lambda must return.'),
      quiz('Warm-up: emplace', 'emplace_back vs push_back(T(...)): emplace_back…', undefined, ['copies more', 'constructs in place', 'is slower', 'needs a pointer'], 1, 'No temporary.'),
      quiz('Warm-up: auto lambda', 'A lambda with auto parameters is…', undefined, ['not allowed', 'a generic lambda (a template)', 'slower', 'only for ints'], 1, '[](auto x) works for any type.'),
      quiz('Warm-up: unique_ptr move', 'Passing a unique_ptr into a function by value needs…', undefined, ['nothing', 'std::move', 'a copy', 'new'], 1, 'Ownership must be moved.'),
    ],
  },
};
