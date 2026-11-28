import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** C++ Advanced, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cppAdvancedDeep: Deepening = {
  title: 'C++ Advanced in 14 Days',
  summary: 'Object-oriented C++ done right: classes, constructors, copying and the rule of five, inheritance and polymorphism, composition, RAII and smart pointers, operators, function objects, exceptions and testing, ending with a game entity system.',
  extra: {
    1: {
      slides: [slide('A const method promises not to change the object, so it can be called on const objects. Getters should always be const.', undefined, 'class Player {\n    int hp = 10;\npublic:\n    int health() const { return hp; }\n};')],
      tasks: [
        quiz('const method', 'Which methods can be called on a const Player?', undefined, ['Only the const ones', 'All of them', 'None', 'Only constructors'], 0, 'A const object can only use methods that promise not to change it.'),
        quiz('struct or class', 'What is the only difference between struct and class?', undefined, ['Members are public by default in a struct, private in a class', 'structs can’t have methods', 'classes are faster', 'structs can’t be inherited'], 0, 'Otherwise they are the same.'),
        spot('Changing in a const method', 'Tap the line the compiler rejects.', 'class Counter {\n    int n = 0;\npublic:\n    int next() const { return ++n; }\n};', 4, 'A const method can’t change n. Drop const (it does change the object).'),
      ],
    },
    2: {
      slides: [slide('Mark overriding functions with override: the compiler then checks that they really override a virtual function in the base class.', undefined, 'struct Animal { virtual string sound() const { return "..."; } virtual ~Animal() = default; };\nstruct Dog : Animal { string sound() const override { return "Woof"; } };')],
      tasks: [
        quiz('Through a base pointer', 'What does this print?', 'struct Animal { virtual string sound() const { return "..."; } virtual ~Animal() = default; };\nstruct Dog : Animal { string sound() const override { return "Woof"; } };\n/* … in main: */\nunique_ptr<Animal> a = make_unique<Dog>();\ncout << a->sound() << "\\n";', ['Woof', '...', 'An error', 'Nothing'], 0,
          'virtual picks the Dog version at run time.'),
        quiz('override catches typos', 'What does override do if the base has no matching virtual function?', undefined, ['The compiler reports an error', 'Nothing', 'It creates one', 'It runs the base version'], 0, 'It turns silent bugs into compile errors.'),
        spot('Typo hidden', 'Cat’s sound never gets called through an Animal pointer. Tap the line.', 'struct Animal { virtual string sound() const { return "..."; } };\nstruct Cat : Animal { string sound() { return "Meow"; } };', 2,
          'Without const it is a different function, so nothing is overridden. Add const and override.'),
      ],
    },
    3: {
      slides: [slide('shared_ptr counts how many owners share an object and deletes it when the last one goes. weak_ptr watches without owning, which breaks reference cycles.', undefined, 'auto a = make_shared<Node>();\nauto b = a;                // 2 owners\ncout << a.use_count();     // 2')],
      tasks: [
        quiz('Owners', 'What does this print?', 'auto a = make_shared<int>(5);\nauto b = a;\n{\n    auto c = a;\n}\ncout << a.use_count() << "\\n";', ['2', '3', '1', '0'], 0, 'c was destroyed at the end of its block.'),
        quiz('Cycle', 'Two objects hold shared_ptrs to each other. What happens?', undefined, ['Neither is ever freed: a leak', 'They are freed twice', 'A compile error', 'Nothing special'], 0, 'Each keeps the other alive. Make one link a weak_ptr.'),
        lines('Hand over ownership', 'Move a unique_ptr into a vector.', ['auto p = make_unique<Enemy>();', 'enemies.push_back(std::move(p));', '// p is now empty'], ['enemies.push_back(p);'], 'unique_ptr can’t be copied, only moved.'),
      ],
    },
    4: {
      slides: [slide('operator<< as a free function lets your type be printed with cout. It returns the stream so prints can be chained.', undefined, 'ostream &operator<<(ostream &os, const Point &p) {\n    return os << "(" << p.x << ", " << p.y << ")";\n}')],
      tasks: [
        quiz('Printing', 'With the operator<< above, what does cout << Point{1, 2} << "!"; print?', undefined, ['(1, 2)!', '1 2!', 'Point!', 'An error'], 0, 'It writes the brackets and returns os for the "!".'),
        quiz('Return the stream', 'Why does operator<< return the ostream?', undefined, ['So prints can be chained with more <<', 'It is required by C++', 'To save memory', 'To print twice'], 0, 'cout << a << b needs the stream back.'),
        lines('Compare points', 'Write == for Point.', ['bool operator==(const Point &a, const Point &b) {', '    return a.x == b.x && a.y == b.y;', '}'], ['    return a == b;'], 'Compare each field.'),
      ],
    },
    5: {
      slides: [slide('Members are initialised in the order they are DECLARED in the class, not the order in the initialiser list.', undefined, 'class Box {\n    int w;\n    int area;   // declared after w\npublic:\n    Box(int x) : w(x), area(w * w) {}   // fine: w is ready first\n};')],
      tasks: [
        quiz('Order', 'In what order are members initialised?', undefined, ['The order they are declared in the class', 'The order in the initialiser list', 'Alphabetical', 'Random'], 0, 'Compilers warn when the list is in a different order.'),
        quiz('= default', 'What does Point() = default; ask for?', undefined, ['The compiler-made default constructor', 'A constructor that deletes the object', 'Nothing', 'A copy'], 0, 'Handy when other constructors exist.'),
        tokens('No accidental conversions', 'Stop Meters being created silently from a double.', ['explicit', 'Meters(', 'double m', ')', ': value(m) {}'], ['implicit', 'const Meters('], 'explicit blocks silent conversions.'),
      ],
    },
    6: {
      slides: [slide('Throw your own exception types (derived from std::exception or std::runtime_error) and catch them by const reference, most specific first.', undefined, 'struct NotEnoughGold : std::runtime_error {\n    using std::runtime_error::runtime_error;\n};\nthrow NotEnoughGold("need 50 gold");')],
      tasks: [
        quiz('Catch style', 'How should exceptions be caught?', undefined, ['By const reference: catch (const std::exception &e)', 'By value', 'By pointer', 'By name only'], 0, 'No copying, and no slicing of derived types.'),
        quiz('Most specific first', 'Why put catch (const NotEnoughGold &) before catch (const std::exception &)?', undefined, ['The first matching catch wins, and std::exception matches everything', 'It is faster', 'It is required alphabetically', 'No reason'], 0, 'The general catch would hide the specific one.'),
        lines('Your own exception', 'Declare NotEnoughGold based on runtime_error.', ['struct NotEnoughGold : std::runtime_error {', '    using std::runtime_error::runtime_error;', '};'], ['struct NotEnoughGold : std::exception("gold") {'], 'Reusing the base constructors keeps it short.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Rule of five ─────────────────────────
    {
      title: 'Copying: the rule of zero, three and five', key: 8,
      lesson: [
        slide('If a class owns a raw resource (memory from new, a file handle), the copy the compiler writes for you only copies the POINTER: two objects then think they own the same thing.', undefined,
          'class Buffer {\n    int *data;\npublic:\n    Buffer() : data(new int[100]) {}\n    ~Buffer() { delete[] data; }\n};   // copying a Buffer → both delete the same array!'),
        slide('Rule of three: a class that needs a destructor usually also needs a copy constructor and copy assignment. Rule of five adds the move versions.', { kind: 'list', name: 'the five', items: ['destructor', 'copy constructor', 'copy assignment', 'move constructor', 'move assignment'] }),
        slide('Rule of zero: better still, let members like vector, string and unique_ptr manage resources. Then you write none of the five. Use = delete to forbid copying.', undefined, 'class Buffer {\n    std::vector<int> data = std::vector<int>(100);   // copies itself correctly\n};\n\nclass Window {\npublic:\n    Window(const Window &) = delete;\n};'),
      ],
      tasks: [
        quiz('Shallow copy', 'Buffer holds int *data and deletes it in its destructor. What happens when a copy of a Buffer is destroyed, then the original?', undefined, ['The same array is deleted twice: undefined behaviour', 'Each deletes its own array', 'Nothing', 'A compile error'], 0,
          'The default copy only copied the pointer.', { teach: { text: 'Prefer the rule of zero: hold resources in members that manage themselves.', code: 'std::vector<int> data;   // not int *data' } }),
        quiz('Rule of three', 'Which three go together?', undefined, ['Destructor, copy constructor, copy assignment', 'Constructor, getter, setter', 'new, delete, malloc', 'public, private, protected'], 0, 'If you need one, you usually need all three.'),
        quiz('Rule of zero', 'How do you follow the rule of zero?', undefined, ['Use members like vector, string and unique_ptr, and write none of the five', 'Write all five', 'Never copy anything', 'Use only ints'], 0, 'The members already copy, move and free themselves.'),
        quiz('Forbid copying', 'What does Window(const Window &) = delete; do?', undefined, ['Makes copying a Window a compile error', 'Deletes the window', 'Makes a copy', 'Nothing'], 0, 'Some things, like a window or a file, shouldn’t be copied.'),
        quiz('unique_ptr member', 'A class has a unique_ptr member. Can it be copied by default?', undefined, ['No, only moved', 'Yes', 'Only once', 'Only if public'], 0, 'unique_ptr can’t be copied, so neither can the class.'),
        spot('Double delete', 'This crashes at the end of main. Tap the line that causes the second delete.', 'Buffer a;\nBuffer b = a;', 2, 'b copies a’s pointer, so both destructors delete the same array. Use a vector, or write a proper copy constructor.'),
        spot('Missing copy assignment', 'Copying works but assigning leaks and double-deletes. Tap the class part that is missing.', 'class Buffer {\n    int *data;\npublic:\n    Buffer(const Buffer &o);\n    ~Buffer();\n};', 1,
          'With a destructor and copy constructor, it also needs operator= (the rule of three).'),
        lines('Rule of zero', 'Rewrite Buffer so the compiler-made copies are correct.', ['class Buffer {', '    std::vector<int> data;', 'public:', '    Buffer() : data(100) {}', '};'], ['    int *data = new int[100];'], 'vector copies and frees itself.'),
        lines('No copies', 'Make a FileHandle that can be moved but not copied.', ['class FileHandle {', 'public:', '    FileHandle(const FileHandle &) = delete;', '    FileHandle &operator=(const FileHandle &) = delete;', '    FileHandle(FileHandle &&) = default;', '};'],
          ['    FileHandle(const FileHandle &) = default;'], 'Delete the copies, keep the moves.'),
        tokens('Forbid it', 'Forbid copying a Window.', ['Window(', 'const Window &', ')', '= delete;'], ['= default;', 'Window &'], '= delete removes the function.'),
      ],
    },
    // ───────────────────────── Polymorphism ─────────────────────────
    {
      title: 'Polymorphism in practice', key: 9,
      lesson: [
        slide('Keep different shapes in ONE container through base-class pointers. Each call runs the right version.', undefined,
          'vector<unique_ptr<Shape>> shapes;\nshapes.push_back(make_unique<Circle>(1.0));\nshapes.push_back(make_unique<Square>(2.0));\nfor (const auto &s : shapes) cout << s->area() << "\\n";'),
        slide('A virtual destructor in the base makes sure the right destructor runs when an object is deleted through a base pointer.', undefined, 'struct Shape {\n    virtual double area() const = 0;\n    virtual ~Shape() = default;\n};'),
        slide('dynamic_cast asks "is this really a Circle?": it gives a Circle* or nullptr. Needing it often is a hint the design could use a virtual function instead.', undefined, 'if (auto *c = dynamic_cast<Circle *>(s.get())) cout << c->radius();'),
      ],
      tasks: [
        quiz('One container', 'Why store vector<unique_ptr<Shape>> instead of vector<Shape>?', undefined, ['A vector<Shape> would slice off the derived parts', 'It is shorter', 'unique_ptr is faster than everything', 'Shape can’t be stored'], 0, 'Only pointers keep the real type.',
          { teach: { text: 'Base pointers + virtual functions: one container, many kinds of object.', code: 'for (const auto &s : shapes) total += s->area();' } }),
        quiz('Which area?', 'shapes holds a Square(2) (area = side × side). What does shapes[0]->area() return?', undefined, ['4', '2', '0', 'Shape’s area'], 0, 'The Square version runs.'),
        quiz('Not a circle', 'What does dynamic_cast<Circle *>(p) return when p points at a Square?', undefined, ['nullptr', 'A broken Circle', 'An exception', 'The Square'], 0, 'Check the result before using it.'),
        quiz('Destructor', 'What can go wrong deleting a Circle through a Shape* when ~Shape isn’t virtual?', undefined, ['Only ~Shape runs, so the Circle part isn’t cleaned up', 'Nothing', 'It deletes twice', 'A compile error'], 0, 'That is undefined behaviour.'),
        quiz('Pure virtual', 'What does = 0 in virtual double area() const = 0; mean?', undefined, ['Every derived class must provide area, and Shape can’t be created by itself', 'area returns 0', 'area is private', 'It is deleted'], 0, 'Shape becomes an abstract interface.'),
        spot('Sliced', 'Every area prints as the base version. Tap the line.', 'vector<Shape> shapes;\nshapes.push_back(Circle(1.0));', 1, 'Storing Shape by value slices the Circle. Use vector<unique_ptr<Shape>>.'),
        spot('Unchecked cast', 'This crashes when the shape isn’t a circle. Tap the line.', 'Circle *c = dynamic_cast<Circle *>(s.get());\ncout << c->radius() << "\\n";', 2, 'dynamic_cast gives nullptr for other shapes. Check if (c) first.'),
        lines('Total area', 'Add up every shape’s area.', ['double total = 0;', 'for (const auto &s : shapes) {', '    total += s->area();', '}'], ['    total += s.area();'], 's is a pointer: use ->.'),
        lines('A shape', 'Define Circle, overriding area.', ['struct Circle : Shape {', '    double r;', '    explicit Circle(double r) : r(r) {}', '    double area() const override { return 3.14159 * r * r; }', '};'], ['    double area() { return 3.14159 * r * r; }'],
          'const and override must match the base.'),
        tokens('Add a square', 'Add a Square of side 2 to shapes.', ['shapes.push_back(', 'make_unique<Square>(', '2.0', '));'], ['new Square', 'Square(2.0)'], 'make_unique creates it on the heap, owned.'),
      ],
    },
    // ───────────────────────── Composition ─────────────────────────
    {
      title: 'Composition over inheritance', key: 10,
      lesson: [
        slide('Inheritance means "is a" (a Dog is an Animal). Composition means "has a" (a Car has an Engine). When in doubt, prefer has-a: it is more flexible.', { kind: 'boxes', boxes: [['is a', 'class Dog : public Animal'], ['has a', 'class Car { Engine engine; }']] }),
        slide('An interface is a base class with only pure virtual functions. Code that talks to the interface works with any class that implements it.', undefined, 'struct Logger {\n    virtual void log(const string &msg) = 0;\n    virtual ~Logger() = default;\n};\nstruct ConsoleLogger : Logger {\n    void log(const string &msg) override { cout << msg << "\\n"; }\n};'),
        slide('Pass the parts an object needs into its constructor (dependency injection). Then a test can pass in a fake one.', undefined, 'class Game {\n    Logger &logger;\npublic:\n    explicit Game(Logger &l) : logger(l) {}\n    void start() { logger.log("start"); }\n};'),
      ],
      tasks: [
        quiz('is-a or has-a?', 'A Car and its Engine: inheritance or composition?', undefined, ['Composition: a Car has an Engine', 'Inheritance: a Car is an Engine', 'Both', 'Neither'], 0, 'A car is not a kind of engine.',
          { teach: { text: 'Prefer composition; use small interfaces; pass dependencies in.', code: 'class Car { Engine engine; Wheels wheels; };' } }),
        quiz('Which is "is a"?', 'Which pair is a good fit for inheritance?', undefined, ['Square is a Shape', 'Player has a Sword', 'House has a Door', 'Book has Pages'], 0, 'Only one is a true "kind of".'),
        quiz('Interface', 'What is an interface in C++?', undefined, ['A base class with only pure virtual functions', 'A header file', 'A struct with data only', 'A namespace'], 0, 'It says what, not how.'),
        quiz('Why inject?', 'Why give Game a Logger through its constructor instead of creating one inside?', undefined, ['Tests and other programs can pass in a different Logger', 'It is faster', 'It saves memory', 'C++ requires it'], 0, 'The Game no longer decides how logging works.'),
        quiz('Swapping parts', 'A Robot has a Battery member. You want a bigger battery. What changes?', undefined, ['Only the Battery part', 'The whole Robot class hierarchy', 'Every robot subclass', 'Nothing can change'], 0, 'Composition swaps parts easily.'),
        spot('Wrong relationship', 'Tap the line that uses inheritance where composition fits.', 'class Engine { public: void start(); };\nclass Car : public Engine { };', 2, 'A Car isn’t a kind of Engine. Give Car an Engine member.'),
        spot('Missing destructor', 'Deleting a ConsoleLogger through a Logger* is undefined. Tap the line to change.', 'struct Logger {\n    virtual void log(const string &msg) = 0;\n};', 1, 'An interface needs a virtual destructor: virtual ~Logger() = default;'),
        lines('Has an engine', 'Write a Car that has an Engine and starts it.', ['class Car {', '    Engine engine;', 'public:', '    void start() { engine.start(); }', '};'], ['class Car : public Engine {'], 'The Car asks its Engine to start.'),
        lines('A fake for tests', 'Write a Logger that remembers messages instead of printing them.', ['struct MemoryLogger : Logger {', '    vector<string> lines;', '    void log(const string &msg) override { lines.push_back(msg); }', '};'], ['    void log(string msg) { cout << msg; }'], 'Tests can then check what was logged.'),
        tokens('Inject it', 'Write Game’s constructor that receives a Logger by reference.', ['explicit', 'Game(Logger &l)', ': logger(l)', '{}'], ['Game(Logger l)', 'logger = new Logger'], 'Store the reference in the initialiser list.'),
      ],
    },
    // ───────────────────────── static and const ─────────────────────────
    {
      title: 'static members and const correctness', key: 11,
      lesson: [
        slide('A static member belongs to the class, not to any one object. Every object shares it, for example to count how many exist.', undefined, 'class Enemy {\npublic:\n    inline static int alive = 0;\n    Enemy() { alive++; }\n    ~Enemy() { alive--; }\n};\nEnemy a, b;\ncout << Enemy::alive;   // 2'),
        slide('Static member functions have no this: they can only use static members. Call them on the class.', undefined, 'static Enemy spawnBoss();\nauto boss = Enemy::spawnBoss();'),
        slide('Const correctness: mark everything that doesn’t change const (methods, parameters, local values). mutable lets a const method update a cache.', undefined, 'class Path {\n    mutable double cached = -1;\npublic:\n    double length() const {\n        if (cached < 0) cached = compute();\n        return cached;\n    }\n};'),
      ],
      tasks: [
        quiz('Shared', 'What does this print?', 'class Enemy {\npublic:\n    inline static int alive = 0;\n    Enemy() { alive++; }\n    ~Enemy() { alive--; }\n};\n/* … in main: */\nEnemy a;\n{\n    Enemy b;\n}\ncout << Enemy::alive << "\\n";', ['1', '2', '0', 'An error'], 0,
          'b was destroyed at the end of its block.', { teach: { text: 'static members are shared by the whole class; const marks what never changes.', code: 'inline static int count = 0;' } }),
        quiz('No this', 'What can’t a static member function use?', undefined, ['Normal (non-static) members, since there is no this', 'Static members', 'Parameters', 'Local variables'], 0, 'It isn’t called on any object.'),
        quiz('Calling', 'How do you call a static function make on class Tile?', undefined, ['Tile::make()', 'Tile.make()', 'make::Tile()', 'this->make()'], 0, 'On the class itself.'),
        quiz('mutable', 'What does mutable allow?', undefined, ['A const method to change that one member', 'Any method to be const', 'Copying', 'Deleting'], 0, 'Useful for caches that don’t change the visible value.'),
        quiz('Why const?', 'Why mark a parameter const string &name?', undefined, ['The function promises not to change it, and no copy is made', 'It is faster to type', 'It makes name static', 'It is required'], 0, 'Both safe and quick.'),
        spot('Using this in static', 'Tap the line the compiler rejects.', 'class Tile {\n    int size = 1;\npublic:\n    static int twice() { return size * 2; }\n};', 4, 'A static function has no object, so it can’t read size.'),
        spot('Not const', 'This getter can’t be called on a const Tile. Tap the line.', 'class Tile {\n    int size = 1;\npublic:\n    int getSize() { return size; }\n};', 4, 'Getters should be const: int getSize() const.'),
        lines('Count instances', 'Count how many Players exist.', ['class Player {', 'public:', '    inline static int count = 0;', '    Player() { count++; }', '    ~Player() { count--; }', '};'], ['    int count = 0;'], 'Without static, each player would have its own count.'),
        lines('Cached length', 'Cache an expensive result inside a const method.', ['mutable double cached = -1;', 'double length() const {', '    if (cached < 0) cached = compute();', '    return cached;', '}'], ['double length() {'], 'mutable lets the const method fill the cache.'),
        tokens('Ask the class', 'Print how many Enemies are alive.', ['cout', '<<', 'Enemy::alive', '<< "\\n";'], ['Enemy.alive', 'this->alive'], 'ClassName::member.'),
      ],
    },
    // ───────────────────────── Function objects ─────────────────────────
    {
      title: 'Function objects and std::function', key: 12,
      lesson: [
        slide('A function object is an object you can call like a function, because it has an operator(). Unlike a plain function, it can remember settings.', undefined, 'struct AddN {\n    int n;\n    int operator()(int x) const { return x + n; }\n};\nAddN add5{5};\ncout << add5(2);   // 7'),
        slide('std::function can hold anything callable with the right signature: a function, a lambda or a function object.', undefined, '#include <functional>\nstd::function<int(int)> f = [](int x) { return x * 2; };\ncout << f(3);   // 6\nf = AddN{10};\ncout << f(3);   // 13'),
        slide('That makes callbacks easy: store std::function values and call them later, for example when a button is clicked.', undefined, 'vector<std::function<void()>> onClick;\nonClick.push_back([] { cout << "beep\\n"; });\nfor (auto &f : onClick) f();'),
      ],
      tasks: [
        quiz('Call it', 'What does this print?', 'struct AddN {\n    int n;\n    int operator()(int x) const { return x + n; }\n};\n/* … in main: */\nAddN add5{5};\ncout << add5(2) << "\\n";', ['7', '5', '2', 'An error'], 0, 'add5(2) calls operator() with x = 2.',
          { teach: { text: 'Anything with operator() can be called; std::function can hold any of them.', code: 'std::function<int(int)> f = [](int x) { return x + 1; };' } }),
        quiz('Holding a lambda', 'What does this print?', 'std::function<int(int)> f = [](int x) { return x * 2; };\ncout << f(3) << "\\n";', ['6', '3', '5', '9'], 0, 'The lambda doubles.'),
        quiz('Swapped', 'What does this print?', 'std::function<int(int)> f = [](int x) { return x * 2; };\nf = [](int x) { return x - 1; };\ncout << f(10) << "\\n";', ['9', '20', '10', '19'], 0, 'f now holds the second lambda.'),
        quiz('Signature', 'What does std::function<bool(const string &)> hold?', undefined, ['Something callable that takes a const string & and returns bool', 'A bool and a string', 'A string-returning function', 'Only lambdas'], 0, 'Return type, then the parameters in brackets.'),
        quiz('Empty', 'What happens when you call an empty std::function?', undefined, ['It throws std::bad_function_call', 'It returns 0', 'Nothing', 'It calls main'], 0, 'Check if (f) before calling.'),
        spot('Wrong signature', 'Tap the line that won’t compile.', 'std::function<int(int)> f;\nf = [](string s) { return s.size(); };', 2, 'f needs something taking an int, not a string.'),
        spot('Calling nothing', 'This throws at run time. Tap the line.', 'std::function<void()> onWin;\nonWin();', 2, 'onWin is empty. Give it something first, or check if (onWin).'),
        lines('Callbacks', 'Store two callbacks and run them all.', ['vector<std::function<void()>> onClick;', 'onClick.push_back([] { cout << "beep\\n"; });', 'onClick.push_back([] { cout << "flash\\n"; });', 'for (auto &f : onClick) f();'], ['for (auto &f : onClick) f;'], 'Call each one with ().'),
        lines('A multiplier object', 'Write a function object that multiplies by a factor it remembers.', ['struct Times {', '    int k;', '    int operator()(int x) const { return x * k; }', '};'], ['    int operator(int x) { return x * k; }'], 'operator() is written with empty brackets first.'),
        tokens('A callback type', 'Declare onScore: something callable that takes an int and returns nothing.', ['std::function<', 'void(int)', '>', 'onScore;'], ['int(void)', 'function()'], 'Return type, then the parameter types.'),
      ],
    },
    // ───────────────────────── Testing ─────────────────────────
    {
      title: 'Testing your code', key: 13,
      lesson: [
        slide('A test runs a piece of code with known inputs and checks the answer. If you test small functions one at a time, bugs have nowhere to hide.', undefined, '#include <cassert>\nint add(int a, int b) { return a + b; }\nint main() {\n    assert(add(2, 3) == 5);\n    assert(add(-1, 1) == 0);\n}'),
        slide('Test the edges: empty inputs, zero, negative numbers, the biggest value, one item, many items.', { kind: 'list', name: 'good test cases for average(v)', items: ['an empty vector', 'one number', 'several numbers', 'negative numbers'] }),
        slide('assert is switched off when NDEBUG is defined (release builds), so never put real work inside an assert. Real projects use a test framework like GoogleTest or Catch2.', undefined, 'TEST_CASE("average of one number") {\n    REQUIRE(average({4.0}) == 4.0);\n}'),
      ],
      tasks: [
        quiz('What a test does', 'What does a test do?', undefined, ['Runs code with known inputs and checks the result', 'Makes the code faster', 'Deletes bugs', 'Writes the code'], 0, 'It turns "I think it works" into "it works".',
          { teach: { text: 'Write small checks for each function, especially the edge cases.', code: 'assert(average({}) == 0);' } }),
        quiz('assert fails', 'What happens when assert(x > 0) fails?', undefined, ['The program stops and says which check failed', 'x is set to 1', 'Nothing', 'It returns 0'], 0, 'You see exactly what went wrong.'),
        quiz('Edge case', 'Which is an edge case for a function that averages a vector?', undefined, ['An empty vector', 'A vector of 5 numbers', 'A vector of positive numbers', 'Any vector'], 0, 'Dividing by size 0 is the classic bug.'),
        quiz('Release builds', 'Why must you never write assert(save(file));?', undefined, ['With NDEBUG defined, the whole assert vanishes, so the save never happens', 'save can’t be called', 'It is too slow', 'It always fails'], 0, 'Asserts must only check, never do work.'),
        quiz('Small pieces', 'Why test small functions rather than only the whole program?', undefined, ['When a test fails, you know exactly which piece is wrong', 'It is required', 'Big programs can’t be tested', 'It runs faster'], 0, 'A failing small test points at the bug.'),
        spot('Work inside assert', 'In the release build, the file is never opened. Tap the line.', 'File f;\nassert(f.open("save.dat"));\nf.write(data);', 2, 'In release builds the assert (and the open inside it) disappears. Open first, then assert on the result.'),
        spot('Missed edge', 'This passes every test but crashes on an empty list. Tap the line.', 'double average(const vector<double> &v) {\n    double t = 0;\n    for (double x : v) t += x;\n    return t / v.size();\n}', 4, 'An empty vector divides by zero. Handle v.empty() first, and add a test for it.'),
        lines('Tests for clamp', 'Check clamp(x, lo, hi) on the important cases.', ['assert(clamp(5, 0, 10) == 5);', 'assert(clamp(-3, 0, 10) == 0);', 'assert(clamp(42, 0, 10) == 10);', 'assert(clamp(10, 0, 10) == 10);'], ['assert(clamp(5, 0, 10));'],
          'Inside, below, above, and exactly on the edge.'),
        lines('A safe save', 'Do the work first, then check the result.', ['bool ok = f.open("save.dat");', 'assert(ok);', 'f.write(data);'], ['assert(f.open("save.dat"));'], 'Keep side effects outside the assert.'),
        tokens('A check', 'Assert that add(2, 2) equals 4.', ['assert(', 'add(2, 2)', '==', '4', ');'], ['=', 'assert add'], 'Compare with ==.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a game entity system', key: 14,
      lesson: [
        slide('Project: the heart of a small game. Every thing in the world is an Entity with a name and health; Players and Enemies behave differently each turn. The world owns them all through unique_ptr.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['an abstract Entity', 'Player and Enemy', 'a World that owns entities', 'printing with operator<<', 'removing the defeated', 'an exception for bad input'] }),
        slide('Ownership is clear: the World owns every entity, and they are freed automatically when they leave the world.'),
      ],
      tasks: [
        quiz('Who owns them?', 'How should the World hold its entities?', undefined, ['vector<unique_ptr<Entity>>', 'vector<Entity>', 'vector<Entity *> with new and no delete', 'One variable per entity'], 0, 'Polymorphism without slicing, and automatic clean-up.',
          { teach: 'Abstract base, derived types, one owner, clear output, and errors you can catch.' }),
        lines('Step 1: Entity', 'Write the abstract base class.', ['class Entity {', 'public:', '    explicit Entity(string name, int hp) : name(std::move(name)), hp(hp) {}', '    virtual ~Entity() = default;', '    virtual void update() = 0;', '    bool alive() const { return hp > 0; }', '    string name;', '    int hp;', '};'],
          ['    void update();'], 'update is pure virtual; the destructor is virtual.'),
        lines('Step 2: Enemy', 'An Enemy loses 3 health every turn.', ['class Enemy : public Entity {', 'public:', '    using Entity::Entity;', '    void update() override { hp -= 3; }', '};'], ['    void update() { hp - 3; }'], 'using Entity::Entity reuses the base constructor.'),
        quiz('Turns', 'An Enemy starts with 7 health. How many updates until alive() is false?', undefined, ['3', '2', '7', '1'], 0, '7 → 4 → 1 → -2.'),
        lines('Step 3: the world', 'Write World::tick: update everyone, then remove the defeated.', ['void tick() {', '    for (auto &e : entities) e->update();', '    entities.erase(remove_if(entities.begin(), entities.end(),', '        [](const unique_ptr<Entity> &e) { return !e->alive(); }), entities.end());', '}'],
          ['    for (auto e : entities) e->update();'], 'unique_ptr can’t be copied, so loop by reference.'),
        lines('Step 4: printing', 'Print an entity as "name (hp)".', ['ostream &operator<<(ostream &os, const Entity &e) {', '    return os << e.name << " (" << e.hp << ")";', '}'], ['    cout << e.name;'], 'Write to os and return it.'),
        spot('Copying a unique_ptr', 'Tap the line that won’t compile.', 'for (auto e : world.entities) {\n    cout << *e << "\\n";\n}', 1, 'auto e copies each unique_ptr, which isn’t allowed. Use const auto &e.'),
        lines('Step 5: spawning safely', 'Refuse to spawn an entity with health 0 or less.', ['void spawn(unique_ptr<Entity> e) {', '    if (e->hp <= 0) throw std::invalid_argument("health must be positive");', '    entities.push_back(std::move(e));', '}'], ['    entities.push_back(e);'],
          'Throw for bad input; move the pointer into the vector.'),
        quiz('Freed when?', 'When is an Enemy’s memory freed after tick removes it?', undefined, ['Straight away: erasing its unique_ptr deletes it', 'When the program ends', 'Never', 'On the next tick'], 0, 'unique_ptr deletes its object when it is destroyed.'),
        lines('The game loop', 'Run three turns and print who is left.', ['World world;', 'world.spawn(make_unique<Enemy>("Slime", 7));', 'world.spawn(make_unique<Enemy>("Bat", 4));', 'for (int turn = 0; turn < 3; turn++) world.tick();', 'for (const auto &e : world.entities) cout << *e << "\\n";'],
          ['world.spawn(Enemy("Slime", 7));'], 'The Bat is removed after turn 2 and the Slime after turn 3, so no one is left.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 5, 8, 2, 9, 10, 3, 11, 4, 12, 6, 13, 14, 7],
};
