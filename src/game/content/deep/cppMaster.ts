import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** C++ Master, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cppMasterDeep: Deepening = {
  title: 'C++ Master in 14 Days',
  summary: 'Modern C++ at full power: templates and concepts, move semantics, lambdas, ranges, compile-time code, string_view and span, custom iterators, threads, futures and performance, ending with a thread-safe job queue.',
  extra: {
    1: {
      slides: [slide('A class template works like a function template: write the class once, and the compiler makes a version for each type you use.', undefined, 'template <typename T>\nstruct Box {\n    T value;\n    T get() const { return value; }\n};\nBox<int> a{5};\nBox<string> b{"hi"};')],
      tasks: [
        quiz('Class template', 'What does this print?', 'template <typename T>\nstruct Box {\n    T value;\n    T twice() const { return value + value; }\n};\n/* … in main: */\nBox<string> b{"ab"};\ncout << b.twice() << "\\n";', ['abab', 'ab', '2', 'An error'], 0, 'For strings, + joins them.'),
        quiz('Two types', 'How many versions of Box does the compiler make for Box<int>, Box<int> and Box<double>?', undefined, ['2', '3', '1', '0'], 0, 'One per different type.'),
        tokens('Make a Box', 'Create a Box holding the double 2.5.', ['Box<double>', 'b', '{2.5}', ';'], ['Box b<double>', 'Box(double)'], 'The type goes in the angle brackets.'),
      ],
    },
    2: {
      slides: [slide('Mark move constructors noexcept. vector only moves elements when it grows if the move can’t throw; otherwise it copies them to stay safe.', undefined, 'class Texture {\npublic:\n    Texture(Texture &&other) noexcept;\n    Texture &operator=(Texture &&other) noexcept;\n};')],
      tasks: [
        quiz('Why noexcept?', 'Why should a move constructor be noexcept?', undefined, ['So containers like vector move instead of copy when they grow', 'It makes moves happen twice', 'It is required to compile', 'It stops all exceptions in the program'], 0, 'vector copies if a move might throw.'),
        quiz('std::move does…', 'What does std::move(x) itself do?', undefined, ['It only casts x so it CAN be moved from; the move happens in the constructor or assignment', 'It copies x', 'It deletes x', 'It moves x to another thread'], 0, 'It is just a cast to an rvalue.'),
        spot('Moved twice', 'The second push adds an empty string. Tap the line.', 'string name = "Ada";\nv.push_back(std::move(name));\nv.push_back(std::move(name));', 3, 'name was already moved from. Don’t use a value after moving it.'),
      ],
    },
    3: {
      slides: [slide('std::transform applies a function to every element and writes the results somewhere. accumulate (in <numeric>) folds them into one value.', undefined, 'vector<int> v{1, 2, 3};\nvector<int> sq(v.size());\ntransform(v.begin(), v.end(), sq.begin(), [](int x) { return x * x; });\nint sum = accumulate(sq.begin(), sq.end(), 0);   // 14')],
      tasks: [
        quiz('Fold', 'What does this print?', 'vector<int> v{1, 2, 3, 4};\ncout << accumulate(v.begin(), v.end(), 10) << "\\n";', ['20', '10', '24', '4'], 0, 'It starts at 10 and adds 1, 2, 3 and 4.'),
        quiz('Squares', 'After the transform above, what is sq?', undefined, ['{1, 4, 9}', '{1, 2, 3}', '{2, 4, 6}', '{14}'], 0, 'Each element is squared.'),
        lines('Double them', 'Double every number in v, in place.', ['transform(v.begin(), v.end(), v.begin(),', '    [](int x) { return x * 2; });'], ['    [](int x) { x * 2; });'], 'The lambda must return the new value.'),
      ],
    },
    4: {
      slides: [slide('A constexpr variable must be known while compiling. A const one can be set at run time, but never changed after.', undefined, 'constexpr int tiles = 8 * 8;    // compile time\nconst int seed = readSeed();    // run time, but fixed after')],
      tasks: [
        quiz('Which is compile time?', 'Which can be used as an array size?', undefined, ['constexpr int n = 4 * 4;', 'int n = readInt();', 'const int n = readInt();', 'int *n = new int(16);'], 0, 'Only the constexpr value is known while compiling.'),
        quiz('constexpr function', 'A constexpr function is called with a value from cin. What happens?', undefined, ['It simply runs at run time', 'A compile error', 'It crashes', 'It returns 0'], 0, 'constexpr functions CAN run at compile time, but don’t have to.'),
        tokens('Square at compile time', 'Write a constexpr square function.', ['constexpr', 'int', 'square(int x)', '{ return x * x; }'], ['consteval_int', 'static'], 'constexpr goes before the return type.'),
      ],
    },
    5: {
      slides: [slide('std::visit runs a function on whatever a variant currently holds. A generic lambda (auto parameter) handles every type at once.', undefined, 'variant<int, string> v = "hi"s;\nvisit([](const auto &x) { cout << x << "\\n"; }, v);   // hi')],
      tasks: [
        quiz('Visit', 'What does this print?', 'variant<int, string> v = 42;\nvisit([](const auto &x) { cout << x << "\\n"; }, v);', ['42', 'hi', '0', 'An error'], 0, 'v holds the int 42.'),
        quiz('Wrong get', 'What does get<string>(v) do when v holds an int?', undefined, ['Throws std::bad_variant_access', 'Returns ""', 'Returns "42"', 'Nothing'], 0, 'Check with holds_alternative first, or use visit.'),
        lines('Maybe a number', 'Return the parsed number, or nothing if s is empty.', ['optional<int> parse(const string &s) {', '    if (s.empty()) return nullopt;', '    return stoi(s);', '}'], ['    if (s.empty()) return 0;'], 'nullopt means "no value".'),
      ],
    },
    6: {
      slides: [slide('std::jthread (C++20) joins automatically when it is destroyed, so you can’t forget to join.', undefined, '{\n    std::jthread t([] { work(); });\n}   // joined here automatically')],
      tasks: [
        quiz('jthread', 'What does a jthread do when it goes out of scope?', undefined, ['Joins: waits for the thread to finish', 'Crashes the program', 'Kills the thread instantly', 'Nothing'], 0, 'RAII for threads.'),
        quiz('Lock order', 'Two threads lock mutexes a and b in opposite orders. What can happen?', undefined, ['Deadlock: each waits forever for the other', 'They run faster', 'A compile error', 'The locks swap'], 0, 'Always lock in the same order, or use std::scoped_lock(a, b).'),
        lines('Lock two safely', 'Lock a and b together, deadlock-free.', ['{', '    std::scoped_lock lock(a, b);', '    transfer(from, to, amount);', '}'], ['    a.lock(); b.lock();'], 'scoped_lock locks both safely and unlocks at the }.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Concepts ─────────────────────────
    {
      title: 'Concepts: templates with rules', key: 8,
      lesson: [
        slide('A concept (C++20) names a rule a type must follow. Templates that use it give a clear error when the rule is broken, instead of pages of confusing messages.', undefined,
          '#include <concepts>\ntemplate <std::integral T>\nT half(T x) { return x / 2; }\n\nhalf(10);     // fine\nhalf(2.5);    // error: double is not integral'),
        slide('Write your own concept with requires: list the things the type must be able to do.', undefined,
          'template <typename T>\nconcept Drawable = requires(T t) {\n    t.draw();\n};\n\nvoid render(const Drawable auto &thing) { thing.draw(); }'),
        slide('Standard concepts you will use often:', { kind: 'list', name: '<concepts>', items: ['std::integral (int, long, char…)', 'std::floating_point', 'std::same_as<T, U>', 'std::convertible_to<From, To>', 'std::totally_ordered (can use < and ==)'] }),
      ],
      tasks: [
        quiz('What a concept is', 'What is a concept?', undefined, ['A named rule that a template’s type must satisfy', 'A kind of class', 'A comment for templates', 'A thread'], 0, 'It is checked while compiling.',
          { teach: { text: 'Concepts put rules on templates, and the errors read like the rule.', code: 'template <std::integral T> T half(T x);' } }),
        quiz('Which compiles?', 'With template <std::integral T> T half(T x), which call compiles?', undefined, ['half(7)', 'half(7.5)', 'half("7")', 'half(nullptr)'], 0, 'Only int is integral.'),
        quiz('The result', 'What does half(7) return with the template above?', undefined, ['3', '3.5', '4', '7'], 0, 'Integer division drops the .5.'),
        quiz('requires', 'In concept Drawable = requires(T t) { t.draw(); };, what must a type have?', undefined, ['A draw() function it can call', 'A variable named draw', 'A parent called Drawable', 'Nothing'], 0, 'requires lists what must compile.'),
        quiz('Why concepts?', 'What is the biggest everyday win from concepts?', undefined, ['Short, clear error messages that name the broken rule', 'Faster programs', 'Smaller files', 'No more templates'], 0, 'The compiler says "double is not integral".'),
        spot('Broken rule', 'Tap the line the compiler rejects.', 'template <std::floating_point T>\nT avg(T a, T b) { return (a + b) / 2; }\nauto r = avg(3, 4);', 3, '3 and 4 are ints, not floating-point. Use avg(3.0, 4.0).'),
        spot('Missing function', 'render(tree) fails the Drawable rule. Tap the line to fix.', 'struct Tree {\n    void paint() const;\n};\nrender(Tree{});', 2, 'Drawable needs draw(), but Tree has paint(). Rename it, or add draw().'),
        lines('Your own concept', 'Write a concept Named: the type has a name() function.', ['template <typename T>', 'concept Named = requires(T t) {', '    t.name();', '};'], ['concept Named = t.name();'], 'Put the requirement inside requires { }.'),
        lines('Use it', 'Write greet that accepts any Named thing.', ['void greet(const Named auto &x) {', '    cout << "Hello, " << x.name() << "\\n";', '}'], ['void greet(auto Named &x) {'], 'Concept name, then auto.'),
        tokens('Only numbers', 'Make a template head that only accepts integer types.', ['template', '<std::integral', 'T>'], ['<typename integral', 'std::int'], 'Put the concept where typename would go.'),
      ],
    },
    // ───────────────────────── Ranges ─────────────────────────
    {
      title: 'Ranges and views', key: 9,
      lesson: [
        slide('Ranges (C++20) let you pass a whole container instead of begin() and end().', undefined, '#include <ranges>\n#include <algorithm>\nstd::ranges::sort(scores);      // instead of sort(scores.begin(), scores.end())'),
        slide('Views are lazy pipelines: they transform and filter on the fly, without making new vectors. Join them with |.', undefined,
          'using namespace std::views;\nfor (int x : nums | filter([](int n) { return n % 2 == 0; })\n                 | transform([](int n) { return n * n; }))\n    cout << x << " ";'),
        slide('Handy views: take(n) keeps the first n, drop(n) skips n, reverse goes backwards, iota(a, b) counts from a up to b-1.', undefined, 'for (int i : std::views::iota(1, 4)) cout << i;   // 123'),
      ],
      tasks: [
        quiz('Pipeline', 'What does this print?', 'vector<int> nums{1, 2, 3, 4, 5, 6};\nfor (int x : nums | std::views::filter([](int n) { return n % 2 == 0; })\n                 | std::views::transform([](int n) { return n * n; }))\n    cout << x << " ";', ['4 16 36 ', '1 9 25 ', '2 4 6 ', '1 4 9 16 25 36 '], 0,
          'Keep the evens (2, 4, 6), then square them.', { teach: { text: 'Views are lazy steps joined with |. Nothing is copied.', code: 'nums | views::filter(isEven) | views::take(3)' } }),
        quiz('iota', 'What does this print?', 'for (int i : std::views::iota(1, 4)) cout << i;\ncout << "\\n";', ['123', '1234', '0123', '14'], 0, 'iota(a, b) stops before b.'),
        quiz('take', 'What does this print?', 'vector<int> v{9, 8, 7, 6};\nfor (int x : v | std::views::take(2)) cout << x << " ";\ncout << "\\n";', ['9 8 ', '7 6 ', '9 ', '9 8 7 6 '], 0, 'The first two.'),
        quiz('Lazy', 'What does "views are lazy" mean?', undefined, ['Each value is worked out only when the loop asks for it', 'They are slow', 'They run in the background', 'They need a thread'], 0, 'No new vector is made.'),
        quiz('Original', 'After looping over v | views::transform(doubleIt), what is in v?', undefined, ['The same values as before', 'The doubled values', 'Nothing', 'A copy'], 0, 'A view reads; it doesn’t change the container.'),
        spot('Not a range call', 'Tap the line that won’t compile.', 'vector<int> v{3, 1, 2};\nstd::ranges::sort(v.begin());', 2, 'ranges::sort takes the whole range: std::ranges::sort(v).'),
        spot('Wrong step', 'This should print 1 to 5, but prints 1 to 4. Tap the line.', 'for (int i : std::views::iota(1, 5))\n    cout << i << " ";', 1, 'iota(1, 5) stops before 5. Use iota(1, 6).'),
        lines('Reversed', 'Print the scores from last to first.', ['for (int s : scores | std::views::reverse) {', '    cout << s << "\\n";', '}'], ['for (int s : std::views::reverse) {'], 'Pipe the container into the view.'),
        lines('Top three', 'Sort the scores high to low, then print the first three.', ['std::ranges::sort(scores, std::greater{});', 'for (int s : scores | std::views::take(3)) {', '    cout << s << "\\n";', '}'], ['std::ranges::sort(scores.begin());'], 'std::greater{} sorts biggest first.'),
        tokens('Skip two', 'Loop over all but the first two items.', ['for (auto &x :', 'items', '| std::views::drop(2)', ')'], ['| std::views::take(2)', '.drop(2)'], 'drop skips from the front.'),
      ],
    },
    // ───────────────────────── string_view and span ─────────────────────────
    {
      title: 'string_view and span: looking without copying', key: 10,
      lesson: [
        slide('string_view is a cheap window onto characters that live somewhere else. Passing one never copies the text.', undefined, '#include <string_view>\nbool startsWithA(std::string_view s) { return !s.empty() && s[0] == \'A\'; }\nstartsWithA("Ada");        // no string is built\nstartsWithA(someString);   // no copy'),
        slide('span is the same idea for arrays and vectors: a pointer plus a length.', undefined, '#include <span>\nint total(std::span<const int> xs) {\n    int t = 0;\n    for (int x : xs) t += x;\n    return t;\n}\nint arr[]{1, 2, 3};\ntotal(arr);    // works with arrays\ntotal(vec);    // and vectors'),
        slide('The danger: a view doesn’t own anything. If the text or array it looks at is destroyed, the view dangles.', undefined, 'std::string_view bad() {\n    std::string s = "temp";\n    return s;   // s dies here: the view now points at nothing\n}'),
      ],
      tasks: [
        quiz('What it is', 'What is a string_view?', undefined, ['A cheap view of characters owned by someone else', 'A copy of a string', 'A string that owns its text', 'A UI widget'], 0, 'Pointer plus length.',
          { teach: { text: 'string_view and span look at data without copying or owning it.', code: 'void print(std::string_view s);' } }),
        quiz('substr', 'What does this print?', 'std::string_view s = "dragon";\ncout << s.substr(0, 4) << "\\n";', ['drag', 'dragon', 'rago', 'on'], 0, 'Four characters from index 0, without copying.'),
        quiz('span total', 'What does total return for an array {4, 5, 6} with the function above?', undefined, ['15', '6', '3', '456'], 0, '4 + 5 + 6.'),
        quiz('Dangling', 'What is wrong with returning a string_view to a local string?', undefined, ['The string is destroyed, so the view points at freed memory', 'Nothing', 'It copies twice', 'It won’t compile'], 0, 'Views must not outlive what they view.'),
        quiz('Good parameter', 'Why is std::string_view a good type for a read-only text parameter?', undefined, ['It accepts string literals and strings without making copies', 'It can change the caller’s text', 'It is always faster to print', 'It owns the text'], 0, 'One parameter type, no copies.'),
        spot('Dangles', 'Tap the line where the view starts pointing at freed memory.', 'std::string_view name() {\n    std::string s = "Bitborne";\n    return s;\n}', 3, 's is destroyed as the function returns. Return a std::string instead.'),
        spot('Temporary', 'This view dangles straight away. Tap the line.', 'std::string_view v = std::string("hi") + "!";\ncout << v << "\\n";', 1, 'The joined string is a temporary that dies at the end of the line.'),
        lines('Count letters', 'Count how many times c appears in s, without copying s.', ['int count(std::string_view s, char c) {', '    int n = 0;', '    for (char ch : s) if (ch == c) n++;', '    return n;', '}'], ['int count(std::string s, char c) {'], 'Passing string by value would copy it.'),
        lines('Largest', 'Return the biggest number in a span (assume it isn’t empty).', ['int largest(std::span<const int> xs) {', '    int best = xs[0];', '    for (int x : xs) if (x > best) best = x;', '    return best;', '}'], ['int largest(std::vector<int> xs) {'], 'span works with arrays and vectors alike.'),
        tokens('A read-only window', 'Declare a parameter that views ints without copying or changing them.', ['std::span<', 'const int', '>', 'xs'], ['std::vector<int>', 'int *'], 'const means read-only.'),
      ],
    },
    // ───────────────────────── Iterators ─────────────────────────
    {
      title: 'Writing your own iterators', key: 11,
      lesson: [
        slide('A range-for loop works on anything with begin() and end(). The things they return are iterators: you can compare them (!=), step them (++) and read them (*).', undefined,
          '// for (int x : thing)  is short for:\nfor (auto it = thing.begin(); it != thing.end(); ++it) {\n    int x = *it;\n}'),
        slide('A simple iterator is a small struct with three operators.', undefined,
          'struct CountIt {\n    int n;\n    int operator*() const { return n; }\n    CountIt &operator++() { ++n; return *this; }\n    bool operator!=(const CountIt &o) const { return n != o.n; }\n};'),
        slide('Give your type begin() and end(), and it works in range-for loops and many algorithms.', undefined,
          'struct Range {\n    int from, to;\n    CountIt begin() const { return {from}; }\n    CountIt end() const { return {to}; }\n};\nfor (int i : Range{1, 4}) cout << i;   // 123'),
      ],
      tasks: [
        quiz('Range-for needs', 'What must a type have to work in a range-for loop?', undefined, ['begin() and end() returning iterators', 'A size() function', 'operator[]', 'A destructor'], 0, 'The loop calls them for you.',
          { teach: { text: 'An iterator needs *, ++ and !=; a range needs begin() and end().', code: 'for (auto it = r.begin(); it != r.end(); ++it) use(*it);' } }),
        quiz('Your range', 'What does this print with the Range above?', 'for (int i : Range{3, 6}) cout << i << " ";\ncout << "\\n";', ['3 4 5 ', '3 4 5 6 ', '4 5 6 ', '3 6 '], 0, 'end is one past the last value.'),
        quiz('End is', 'What does end() point to?', undefined, ['One past the last element', 'The last element', 'The first element', 'nullptr'], 0, 'That is why the loop uses !=.'),
        quiz('Invalidated', 'You push_back into a vector while looping over it with iterators. What can happen?', undefined, ['The vector may move its memory, so the iterators break', 'Nothing', 'The loop gets faster', 'The new item is skipped safely'], 0, 'Don’t change a vector’s size while iterating it.'),
        quiz('Prefix ++', 'Why does operator++ return *this by reference?', undefined, ['So ++it gives back the same, already-moved iterator', 'It is faster to type', 'To make a copy', 'It is required for *'], 0, 'Prefix ++ changes and returns itself.'),
        spot('Never ends', 'This loop never stops. Tap the line.', 'struct CountIt {\n    int n;\n    int operator*() const { return n; }\n    CountIt &operator++() { return *this; }\n    bool operator!=(const CountIt &o) const { return n != o.n; }\n};', 4, 'operator++ never changes n. It needs ++n.'),
        spot('Growing while looping', 'This can crash. Tap the line.', 'for (auto it = v.begin(); it != v.end(); ++it) {\n    if (*it == 0) v.push_back(1);\n}', 2, 'push_back may move the vector’s memory and break it. Collect changes and apply them after the loop.'),
        lines('Step by two', 'Write an iterator that jumps by 2 each step.', ['struct EvenIt {', '    int n;', '    int operator*() const { return n; }', '    EvenIt &operator++() { n += 2; return *this; }', '    bool operator!=(const EvenIt &o) const { return n < o.n; }', '};'],
          ['    EvenIt &operator++() { n++; return *this; }'], 'Using < in != stops safely even if it jumps past the end.'),
        lines('A countdown range', 'Make Countdown{3} loop 3, 2, 1 using a DownIt (like CountIt, but -- inside ++).', ['struct Countdown {', '    int from;', '    DownIt begin() const { return {from}; }', '    DownIt end() const { return {0}; }', '};'], ['    DownIt end() const { return {from}; }'],
          'The loop stops when the counter reaches 0.'),
        tokens('Read the value', 'Read the value an iterator points at.', ['int x', '=', '*it', ';'], ['it*', '&it'], '* reads through an iterator.'),
      ],
    },
    // ───────────────────────── Futures ─────────────────────────
    {
      title: 'Futures, async and waiting', key: 12,
      lesson: [
        slide('std::async runs a function (often on another thread) and hands you a future: a box the answer will appear in. future.get() waits for it.', undefined,
          '#include <future>\nauto f = std::async(std::launch::async, [] { return slowSum(); });\ndoOtherThings();\nint total = f.get();   // waits here if it isn’t done yet'),
        slide('A condition_variable lets a thread sleep until another thread says "something changed". Always wait with a check, because wake-ups can be spurious.', undefined,
          'std::mutex m;\nstd::condition_variable cv;\nbool ready = false;\n\n// waiting thread\nstd::unique_lock lock(m);\ncv.wait(lock, [] { return ready; });\n\n// other thread\n{ std::lock_guard g(m); ready = true; }\ncv.notify_one();'),
        slide('Choosing a tool:', { kind: 'boxes', boxes: [['async + future', 'one job, one answer'], ['atomic', 'one shared counter or flag'], ['mutex', 'protect shared data'], ['condition_variable', 'wait until something happens']] }),
      ],
      tasks: [
        quiz('get()', 'What does future.get() do if the answer isn’t ready yet?', undefined, ['Waits until it is ready, then returns it', 'Returns 0', 'Throws straight away', 'Returns an empty future'], 0, 'It blocks the calling thread.',
          { teach: { text: 'async gives a future; get() waits for the answer. condition_variable waits for a signal.', code: 'auto f = std::async(std::launch::async, work);\nint r = f.get();' } }),
        quiz('Answer', 'What does this print?', 'auto f = std::async(std::launch::async, [] { return 6 * 7; });\ncout << f.get() << "\\n";', ['42', '0', '67', 'Nothing'], 0, 'get() returns the lambda’s result.'),
        quiz('Twice', 'What happens if you call get() twice on the same std::future?', undefined, ['The second call is an error: a future gives its answer once', 'It returns the answer again', 'It returns 0', 'It starts the job again'], 0, 'Use std::shared_future to read it many times.'),
        quiz('Spurious', 'Why give cv.wait a check like [] { return ready; }?', undefined, ['A thread can wake up with nothing changed; the check sends it back to sleep', 'To make it faster', 'It is decoration', 'To unlock the mutex'], 0, 'It also handles a notify that came before the wait.'),
        quiz('Exceptions', 'The async job throws an exception. When do you see it?', undefined, ['When you call get(): it is thrown again there', 'Never', 'Instantly, in main', 'At program exit'], 0, 'The future carries the exception back.'),
        spot('Wait without a check', 'This can hang forever if notify_one ran first. Tap the line.', 'std::unique_lock lock(m);\ncv.wait(lock);\nuse(data);', 2, 'Wait with a condition: cv.wait(lock, [] { return ready; });'),
        spot('Not async after all', 'The two jobs run one after another instead of together. Tap the line.', 'std::async(std::launch::async, jobA);\nauto b = std::async(std::launch::async, jobB);', 1,
          'The future returned on line 1 is thrown away, and its destructor waits for jobA to finish. Keep it in a variable.'),
        lines('Two halves', 'Add up two halves at the same time.', ['auto left = std::async(std::launch::async, [&] { return sum(a, 0, mid); });', 'int right = sum(a, mid, n);', 'int total = left.get() + right;'], ['int total = left + right;'],
          'Do one half here while the other runs; get() joins them.'),
        lines('Signal ready', 'Set ready and wake the waiting thread.', ['{', '    std::lock_guard g(m);', '    ready = true;', '}', 'cv.notify_one();'], ['ready = true; // no lock'], 'Change the flag under the lock, then notify.'),
        tokens('Start a job', 'Start work on another thread and keep its future.', ['auto f =', 'std::async(', 'std::launch::async,', 'work);'], ['std::thread(', 'f.get(work);'], 'std::launch::async asks for a new thread.'),
      ],
    },
    // ───────────────────────── Performance ─────────────────────────
    {
      title: 'Performance: measure, then fix', key: 13,
      lesson: [
        slide('Rule one: measure first. Guessing where a program is slow is usually wrong. std::chrono times a piece of code; a profiler shows where all the time goes.', undefined,
          '#include <chrono>\nauto start = std::chrono::steady_clock::now();\nrunLevel();\nauto ms = std::chrono::duration_cast<std::chrono::milliseconds>(\n    std::chrono::steady_clock::now() - start).count();\ncout << ms << " ms\\n";'),
        slide('Common wins:', { kind: 'list', name: 'easy speed-ups', items: ['reserve() before many push_backs', 'pass big objects by const reference', 'move instead of copy', 'keep data in a vector (close together in memory)', 'pick a better algorithm: O(n log n) beats O(n²)'] }),
        slide('Memory close together is fast: the CPU loads nearby data in one go (the cache). A vector of structs beats a list of pointers scattered around memory.', { kind: 'boxes', boxes: [['vector<Enemy>', 'side by side: fast to loop'], ['list<Enemy*>', 'scattered: slow to loop']] }),
      ],
      tasks: [
        quiz('First step', 'A game feels slow. What should you do first?', undefined, ['Measure to find where the time actually goes', 'Rewrite it in assembly', 'Add threads everywhere', 'Remove all comments'], 0, 'Then fix the slowest part.',
          { teach: { text: 'Measure, fix the biggest cost, measure again.', code: 'auto t0 = std::chrono::steady_clock::now();' } }),
        quiz('reserve', 'What does v.reserve(1000) do before 1000 push_backs?', undefined, ['Makes room once, so the vector doesn’t reallocate again and again', 'Adds 1000 zeros', 'Limits the size to 1000', 'Sorts the vector'], 0, 'size() is still 0 after reserve.'),
        quiz('Size after reserve', 'What does this print?', 'vector<int> v;\nv.reserve(50);\nv.push_back(7);\ncout << v.size() << "\\n";', ['1', '50', '51', '0'], 0, 'reserve changes capacity, not size.'),
        quiz('Algorithm', 'For 100,000 items, which usually matters most?', undefined, ['Choosing an O(n log n) algorithm instead of O(n²)', 'Shorter variable names', 'Using ++i instead of i++ on ints', 'Fewer comments'], 0, 'Big-O differences dwarf small tweaks.'),
        quiz('Cache', 'Why is looping over a vector usually faster than over a linked list?', undefined, ['Its items sit side by side, so the CPU cache loads them together', 'Vectors are always shorter', 'Lists can’t be looped', 'Vectors use threads'], 0, 'Scattered memory means many slow trips.'),
        spot('Copy every call', 'This is slow because of a copy on every call. Tap the line.', 'int countEnemies(vector<Enemy> all) {\n    return (int)all.size();\n}', 1, 'Pass by const reference: const vector<Enemy> &all.'),
        spot('Growing again and again', 'Tap the line to add before the loop to stop repeated reallocations.', 'vector<int> v;\nfor (int i = 0; i < 1000000; i++) v.push_back(i);', 1, 'Add v.reserve(1000000); right after creating v.'),
        lines('Time it', 'Print how many milliseconds update() takes.', ['auto t0 = std::chrono::steady_clock::now();', 'update();', 'auto t1 = std::chrono::steady_clock::now();', 'cout << std::chrono::duration_cast<std::chrono::milliseconds>(t1 - t0).count() << " ms\\n";'],
          ['cout << t1 - t0 << " ms\\n";'], 'Convert the duration to milliseconds, then .count().'),
        lines('Fast lookup', 'Check many names quickly by putting them in a hash set first.', ['unordered_set<string> banned(list.begin(), list.end());', 'for (const auto &name : players) {', '    if (banned.count(name)) kick(name);', '}'], ['    if (find(list.begin(), list.end(), name) != list.end()) kick(name);'],
          'A hash set lookup is fast; searching the list each time is slow.'),
        tokens('Room first', 'Make room for 500 items up front.', ['v.reserve(', '500', ');'], ['v.resize(', 'v.size(500'], 'reserve keeps size() at 0.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a thread-safe job queue', key: 14,
      lesson: [
        slide('Project: real game engines spread work (loading, physics, pathfinding) over several worker threads. You will build the heart of that: a queue of jobs, protected by a mutex, with worker threads that sleep until there is work.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['a JobQueue with a mutex and condition_variable', 'push: add a job and wake a worker', 'pop: wait until there is a job (or it is stopping)', 'workers that loop and run jobs', 'stopping cleanly', 'counting finished jobs with atomic'] }),
        slide('A job is just a std::function<void()>: any piece of work you can call.'),
      ],
      tasks: [
        quiz('What a job is', 'What type holds a job in this queue?', undefined, ['std::function<void()>', 'int', 'std::thread', 'std::string'], 0, 'Anything callable with no arguments.',
          { teach: 'One mutex guards the queue; a condition_variable wakes workers; a stop flag ends them.' }),
        lines('Step 1: the queue', 'Declare the parts of JobQueue.', ['class JobQueue {', '    std::mutex m;', '    std::condition_variable cv;', '    std::queue<std::function<void()>> jobs;', '    bool stopping = false;', 'public:', '    void push(std::function<void()> job);', '    bool pop(std::function<void()> &job);', '    void stop();', '};'],
          ['    std::queue<std::function<void()>> jobs; // no mutex'], 'Everything shared is guarded by m.'),
        lines('Step 2: push', 'Add a job and wake one worker.', ['void JobQueue::push(std::function<void()> job) {', '    {', '        std::lock_guard g(m);', '        jobs.push(std::move(job));', '    }', '    cv.notify_one();', '}'], ['    jobs.push(job); cv.notify_all(); // no lock'],
          'Change the queue under the lock, then notify.'),
        lines('Step 3: pop', 'Wait for a job; return false once stopping and empty.', ['bool JobQueue::pop(std::function<void()> &job) {', '    std::unique_lock lock(m);', '    cv.wait(lock, [this] { return stopping || !jobs.empty(); });', '    if (jobs.empty()) return false;', '    job = std::move(jobs.front());', '    jobs.pop();', '    return true;', '}'],
          ['    cv.wait(lock);'], 'The check handles spurious wake-ups and stopping.'),
        quiz('Why unique_lock?', 'Why does pop use unique_lock instead of lock_guard?', undefined, ['cv.wait must unlock and re-lock the mutex while it sleeps', 'It is faster', 'lock_guard can’t lock', 'No reason'], 0, 'Only unique_lock can be unlocked by wait.'),
        lines('Step 4: workers', 'Start 4 workers that run jobs until pop says stop.', ['std::vector<std::jthread> workers;', 'for (int i = 0; i < 4; i++) {', '    workers.emplace_back([&q] {', '        std::function<void()> job;', '        while (q.pop(job)) job();', '    });', '}'], ['        while (true) q.pop(job)();'],
          'pop returns false when it is time to finish.'),
        lines('Step 5: stop', 'Tell every worker to finish.', ['void JobQueue::stop() {', '    {', '        std::lock_guard g(m);', '        stopping = true;', '    }', '    cv.notify_all();', '}'], ['    cv.notify_one();'], 'Wake ALL workers, so each sees stopping.'),
        spot('Lost wake-up', 'Workers sometimes sleep forever. Tap the line.', 'void JobQueue::push(std::function<void()> job) {\n    jobs.push(std::move(job));\n    cv.notify_one();\n}', 2, 'The queue is changed without the lock. Lock m around jobs.push.'),
        quiz('Run it', 'You push 10 jobs that each do done++ on a std::atomic<int> done, then stop and let the jthreads join. What is done?', undefined, ['10', 'Anything up to 10', '4', '0'], 0,
          'Workers finish the queue before pop returns false, and atomic counts safely.'),
        lines('The whole thing', 'Push 10 jobs, stop, and print the count once the workers are done.', ['std::atomic<int> done = 0;', 'for (int i = 0; i < 10; i++) q.push([&done] { done++; });', 'q.stop();', 'workers.clear();   // jthreads join here', 'cout << done << " jobs done\\n";'],
          ['cout << done << " jobs done\\n";   // before stopping'], 'Clearing the jthreads waits for every worker to finish.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 3, 9, 10, 4, 11, 5, 6, 12, 13, 14, 7],
};
