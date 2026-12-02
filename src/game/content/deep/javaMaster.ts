import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** Java Master, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const javaMasterDeep: Deepening = {
  title: 'Java Master in 14 Days',
  summary: 'Modern Java at full power: generics, streams, concurrency, Optional, collectors and executors, then functional interfaces, sealed types and pattern matching, custom collections, design patterns, memory and performance, reflection and annotations, ending with a parallel log analyser.',
  extra: {
    1: {
      slides: [slide('PECS: Producer Extends, Consumer Super. Read from a List<? extends Number>; write into a List<? super Integer>.', undefined, 'static double sum(List<? extends Number> xs) {\n    double t = 0;\n    for (Number n : xs) t += n.doubleValue();\n    return t;\n}')],
      tasks: [
        quiz('Extends', 'Which lists can be passed to sum(List<? extends Number>)?', undefined, ['List<Integer> and List<Double>', 'Only List<Number>', 'List<String>', 'None'], 0, 'Any list of a Number type.'),
        quiz('Super', 'You want a method that ADDS Integers to a list. Which parameter type fits?', undefined, ['List<? super Integer>', 'List<? extends Integer>', 'List<?>', 'List<String>'], 0, 'Consumer Super.'),
        lines('Bounded max', 'Write a generic max for any Comparable type.', ['static <T extends Comparable<T>> T max(T a, T b) {', '    return a.compareTo(b) >= 0 ? a : b;', '}'], ['static T max(T a, T b) {'], 'Declare <T ...> before the return type.'),
      ],
    },
    2: {
      slides: [slide('flatMap turns a stream of lists into one flat stream.', undefined, 'List<List<String>> teams = List.of(List.of("Ada", "Ben"), List.of("Cy"));\nList<String> all = teams.stream().flatMap(List::stream).toList();   // [Ada, Ben, Cy]')],
      tasks: [
        quiz('flatMap', 'What does this print?', 'List<List<Integer>> n = List.of(List.of(1, 2), List.of(3));\nSystem.out.println(n.stream().flatMap(List::stream).map(x -> x * 10).toList());', ['[10, 20, 30]', '[[10, 20], [30]]', '[1, 2, 3]', '[30]'], 0, 'Flatten, then multiply.'),
        quiz('sorted and limit', 'What does this print?', 'System.out.println(Stream.of(5, 1, 4, 2).sorted().limit(2).toList());', ['[1, 2]', '[5, 1]', '[4, 5]', '[1, 2, 4, 5]'], 0, 'Sort, then keep two.'),
        tokens('Distinct', 'Keep each word only once.', ['words.stream()', '.distinct()', '.toList()'], ['.unique()', '.set()'], 'distinct removes repeats.'),
      ],
    },
    3: {
      slides: [slide('ConcurrentHashMap is a map many threads can safely change at once. merge updates a value atomically.', undefined, 'Map<String, Integer> hits = new ConcurrentHashMap<>();\nhits.merge("home", 1, Integer::sum);   // safe from any thread')],
      tasks: [
        quiz('Safe map', 'Many threads count words in one map. Which map type?', undefined, ['ConcurrentHashMap', 'HashMap', 'TreeMap', 'LinkedHashMap'], 0, 'HashMap can lose updates or break.'),
        quiz('volatile', 'What does volatile on a boolean running flag ensure?', undefined, ['Other threads see the newest value', 'Atomic counting', 'Locking', 'Nothing'], 0, 'Visibility, not atomic ++.'),
        spot('Not atomic', 'Two threads lose some increments. Tap the line.', 'Map<String, Integer> hits = new ConcurrentHashMap<>();\n// in each thread:\nhits.put(page, hits.get(page) + 1);', 3, 'get then put is two steps. Use hits.merge(page, 1, Integer::sum).'),
      ],
    },
    4: {
      slides: [slide('Optional is meant for return values. Don’t use it for fields or parameters, and never return null from a method that returns Optional.', undefined, 'Optional<User> find(String id) {\n    return Optional.ofNullable(users.get(id));\n}')],
      tasks: [
        quiz('ofNullable', 'What does Optional.ofNullable(null).isPresent() return?', undefined, ['false', 'true', 'null', 'It throws'], 0, 'ofNullable allows null and makes an empty Optional.'),
        quiz('Chain', 'What does this print?', 'Optional<String> name = Optional.of("ada");\nSystem.out.println(name.map(String::toUpperCase).orElse("nobody"));', ['ADA', 'ada', 'nobody', 'Optional[ADA]'], 0, 'map changes the value inside.'),
        lines('Or else get', 'Use a slow default only when the value is missing.', ['String name = findName(id).orElseGet(() -> loadDefault());'], ['String name = findName(id).get();'], 'orElseGet runs the lambda only when empty.'),
      ],
    },
    5: {
      slides: [slide('Collectors.toMap needs a merge function when two items share a key, or it throws IllegalStateException.', undefined, 'Map<Character, Integer> lens = words.stream().collect(Collectors.toMap(\n    w -> w.charAt(0), String::length, Integer::sum));')],
      tasks: [
        quiz('Average', 'What does this print?', 'System.out.println(Stream.of(2, 4, 9).collect(Collectors.averagingInt(x -> x)));', ['5.0', '5', '15', '4.0'], 0, '(2 + 4 + 9) / 3.'),
        quiz('Grouped count', 'What does this print?', 'System.out.println(Stream.of("ant", "bee", "ape").collect(Collectors.groupingBy(s -> s.charAt(0), TreeMap::new, Collectors.counting())));', ['{a=2, b=1}', '{a=1, b=1}', '{ant=1, bee=1, ape=1}', '{2, 1}'], 0, 'Two words start with a.'),
        lines('Lengths by word', 'Map each word to its length.', ['Map<String, Integer> lens = words.stream()', '    .collect(Collectors.toMap(w -> w, String::length));'], ['    .collect(Collectors.toMap(String::length));'], 'toMap needs a key function and a value function.'),
      ],
    },
    6: {
      slides: [slide('CompletableFuture chains steps that run later: thenApply transforms, thenCombine joins two, exceptionally recovers from errors.', undefined, 'CompletableFuture.supplyAsync(() -> fetchScore())\n    .thenApply(s -> s * 2)\n    .exceptionally(e -> 0)\n    .thenAccept(System.out::println);')],
      tasks: [
        quiz('Chain', 'What does this print?', 'int r = CompletableFuture.supplyAsync(() -> 5).thenApply(x -> x + 1).join();\nSystem.out.println(r);', ['6', '5', '51', 'Nothing'], 0, 'join waits for the result.'),
        quiz('Recover', 'What does exceptionally(e -> 0) do?', undefined, ['Uses 0 instead if an earlier step failed', 'Always returns 0', 'Throws 0', 'Ignores the result'], 0, 'A fallback for errors.'),
        lines('Combine', 'Add two async results.', ['var a = CompletableFuture.supplyAsync(() -> 2);', 'var b = CompletableFuture.supplyAsync(() -> 3);', 'int sum = a.thenCombine(b, Integer::sum).join();'], ['int sum = a.join + b.join;'], 'thenCombine joins two futures.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Functional interfaces ─────────────────────────
    {
      title: 'Functional interfaces and method references', key: 8,
      lesson: [
        slide('java.util.function has ready-made shapes for lambdas, so you rarely need to write your own interface.', { kind: 'list', name: 'the big four', items: ['Function<T, R>: takes T, returns R (apply)', 'Predicate<T>: takes T, returns boolean (test)', 'Consumer<T>: takes T, returns nothing (accept)', 'Supplier<T>: takes nothing, returns T (get)'] }),
        slide('A method reference is a short lambda that just calls one method.', undefined, 'Function<String, Integer> len = String::length;   // s -> s.length()\nConsumer<String> say = System.out::println;      // s -> System.out.println(s)\nSupplier<List<String>> make = ArrayList::new;      // () -> new ArrayList<>()'),
        slide('Functions can be joined: andThen runs one after another; Predicates combine with and, or and negate.', undefined, 'Function<Integer, Integer> plus1 = x -> x + 1;\nFunction<Integer, Integer> twice = x -> x * 2;\nplus1.andThen(twice).apply(3);   // (3 + 1) * 2 = 8'),
      ],
      tasks: [
        quiz('Which shape?', 'Which interface fits "takes a Player, returns true or false"?', undefined, ['Predicate<Player>', 'Function<Player, Player>', 'Supplier<Player>', 'Consumer<Player>'], 0, 'Predicates answer yes or no.',
          { teach: { text: 'Function, Predicate, Consumer, Supplier; method references shorten lambdas.', code: 'Predicate<String> empty = String::isEmpty;' } }),
        quiz('andThen', 'What does this print?', 'Function<Integer, Integer> plus1 = x -> x + 1;\nFunction<Integer, Integer> twice = x -> x * 2;\nSystem.out.println(twice.andThen(plus1).apply(3));', ['7', '8', '6', '4'], 0, 'twice first (6), then plus1 (7).'),
        quiz('compose', 'What does this print?', 'Function<Integer, Integer> plus1 = x -> x + 1;\nFunction<Integer, Integer> twice = x -> x * 2;\nSystem.out.println(twice.compose(plus1).apply(3));', ['8', '7', '6', '5'], 0, 'compose runs plus1 first: (3 + 1) × 2.'),
        quiz('negate', 'What does this print?', 'Predicate<String> empty = String::isEmpty;\nSystem.out.println(empty.negate().test(""));', ['false', 'true', 'An error', '""'], 0, '"" is empty, and negate flips it.'),
        quiz('Supplier', 'Which method gets a value from a Supplier?', undefined, ['get()', 'apply()', 'accept()', 'test()'], 0, 'Suppliers take nothing and give something.'),
        spot('Wrong shape', 'Tap the line the compiler rejects.', 'Consumer<String> show = s -> s.length();\nint n = show.accept("hi");', 2, 'A Consumer returns nothing. Use Function<String, Integer> and apply.'),
        spot('Not a method reference', 'Tap the line that won’t compile.', 'List<String> names = List.of("a", "b");\nnames.forEach(System.out.println);', 2, 'A method reference uses ::, so write System.out::println.'),
        lines('Combine checks', 'Keep words that are long AND start with a capital.', ['Predicate<String> isLong = s -> s.length() > 5;', 'Predicate<String> capital = s -> Character.isUpperCase(s.charAt(0));', 'List<String> picked = words.stream().filter(isLong.and(capital)).toList();'],
          ['List<String> picked = words.stream().filter(isLong && capital).toList();'], 'Predicates join with and(), not &&.'),
        lines('References', 'Turn names into their lengths with method references.', ['List<Integer> lens = names.stream()', '    .map(String::length)', '    .toList();'], ['    .map(String.length())'], 'Class::method, no brackets.'),
        tokens('A supplier', 'Write a Supplier that makes a new ArrayList of Strings.', ['Supplier<List<String>>', 'make', '=', 'ArrayList::new;'], ['new ArrayList::', 'Supplier<ArrayList>()'], 'Constructor references use ::new.'),
      ],
    },
    // ───────────────────────── Sealed and pattern matching ─────────────────────────
    {
      title: 'Sealed types and pattern matching', key: 9,
      lesson: [
        slide('A sealed interface lists exactly which classes may implement it. The compiler then knows every possible case.', undefined,
          'sealed interface Shape permits Circle, Square {}\nrecord Circle(double r) implements Shape {}\nrecord Square(double side) implements Shape {}'),
        slide('Pattern matching for instanceof checks the type and names the variable in one step.', undefined, 'if (shape instanceof Circle c) {\n    System.out.println(c.r());\n}'),
        slide('A switch can match on types and even take records apart. With a sealed type, no default is needed: the compiler checks you covered every case.', undefined,
          'double area(Shape s) {\n    return switch (s) {\n        case Circle c -> Math.PI * c.r() * c.r();\n        case Square(double side) -> side * side;\n    };\n}'),
      ],
      tasks: [
        quiz('sealed', 'What does sealed … permits Circle, Square mean?', undefined, ['Only Circle and Square may implement Shape', 'Shape can’t be used', 'Circle can’t have fields', 'Shape is final'], 0, 'The list of cases is closed.',
          { teach: { text: 'Sealed types + switch patterns = the compiler checks every case.', code: 'case Circle c -> …\ncase Square(double side) -> …' } }),
        quiz('Area', 'With area above, what does area(new Square(3)) return?', undefined, ['9.0', '6.0', '3.0', '12.0'], 0, 'side × side.'),
        quiz('No default', 'Why does the switch over a sealed Shape need no default?', undefined, ['The compiler knows Circle and Square are the only cases', 'Defaults are banned', 'It returns 0 otherwise', 'It is a bug'], 0, 'Add a new shape and the compiler points at every switch to update.'),
        quiz('Pattern', 'What does this print?', 'Object o = "dragon";\nif (o instanceof String s && s.length() > 3) System.out.println(s.toUpperCase());\nelse System.out.println("no");', ['DRAGON', 'no', 'dragon', 'An error'], 0, 'It is a String longer than 3.'),
        quiz('New shape', 'You add Triangle to the permits list. What happens to the area switch?', undefined, ['It stops compiling until you add a Triangle case', 'Nothing', 'Triangles return 0', 'It crashes at run time'], 0, 'That is the safety net.'),
        spot('Not permitted', 'Tap the line the compiler rejects.', 'sealed interface Shape permits Circle, Square {}\nrecord Circle(double r) implements Shape {}\nrecord Square(double side) implements Shape {}\nrecord Star(int points) implements Shape {}', 4, 'Star isn’t in the permits list.'),
        spot('Missing case', 'This switch doesn’t compile. Tap the line to fix.', 'sealed interface Pet permits Cat, Dog {}\n…\nString sound(Pet p) {\n    return switch (p) {\n        case Cat c -> "meow";\n    };\n}', 5, 'Dog isn’t covered. Add case Dog d -> "woof";'),
        lines('Describe', 'Return a description for each Shape.', ['String describe(Shape s) {', '    return switch (s) {', '        case Circle c -> "circle of radius " + c.r();', '        case Square sq -> "square of side " + sq.side();', '    };', '}'], ['        default -> "shape";'], 'One case per permitted type.'),
        lines('Commands', 'Model game commands as a sealed set of records.', ['sealed interface Command permits Move, Attack, Quit {}', 'record Move(int dx, int dy) implements Command {}', 'record Attack(String target) implements Command {}', 'record Quit() implements Command {}'], ['interface Command permits Move, Attack, Quit {}'],
          'permits needs sealed.'),
        tokens('Check and name', 'Check if o is a String and call it s.', ['if (', 'o instanceof', 'String s', ')'], ['(String) o', 'o is String'], 'Type, then the new name.'),
      ],
    },
    // ───────────────────────── Iterable ─────────────────────────
    {
      title: 'Iterable and your own collections', key: 10,
      lesson: [
        slide('Implement Iterable<T> and your class works in for-each loops. iterator() returns an Iterator with hasNext() and next().', undefined,
          'class Countdown implements Iterable<Integer> {\n    private final int from;\n    Countdown(int from) { this.from = from; }\n    public Iterator<Integer> iterator() {\n        return new Iterator<>() {\n            int n = from;\n            public boolean hasNext() { return n > 0; }\n            public Integer next() { return n--; }\n        };\n    }\n}'),
        slide('Wrap a collection to add rules: an Inventory can hold a list but refuse more than 20 items.', undefined, 'class Inventory implements Iterable<Item> {\n    private final List<Item> items = new ArrayList<>();\n    void add(Item i) {\n        if (items.size() == 20) throw new IllegalStateException("bag full");\n        items.add(i);\n    }\n    public Iterator<Item> iterator() { return items.iterator(); }\n}'),
        slide('next() past the end should throw NoSuchElementException. Callers check hasNext() first, which for-each does for you.'),
      ],
      tasks: [
        quiz('For-each needs', 'What must a class implement to be used in a for-each loop?', undefined, ['Iterable<T>', 'Comparable<T>', 'Runnable', 'Collection only'], 0, 'for-each calls iterator().',
          { teach: { text: 'Iterable gives iterator(); an Iterator has hasNext() and next().', code: 'for (int n : new Countdown(3)) …' } }),
        quiz('Countdown', 'What does this print with Countdown above?', 'for (int n : new Countdown(3)) System.out.print(n);', ['321', '123', '3210', '0123'], 0, 'next returns n, then lowers it.'),
        quiz('hasNext', 'When does the Countdown iterator stop?', undefined, ['When n reaches 0', 'After 3 items always', 'Never', 'When next throws'], 0, 'hasNext returns n > 0.'),
        quiz('Past the end', 'What should next() do when there are no more items?', undefined, ['Throw NoSuchElementException', 'Return null', 'Return 0', 'Start again'], 0, 'That is the Iterator contract.'),
        quiz('Why wrap?', 'Why wrap a List inside an Inventory class instead of using a List directly?', undefined, ['The class can enforce rules, like a maximum size', 'Lists can’t hold items', 'It is faster', 'No reason'], 0, 'Encapsulation for collections.'),
        spot('Never stops', 'This for-each loop runs forever. Tap the line.', 'public Iterator<Integer> iterator() {\n    return new Iterator<>() {\n        int n = from;\n        public boolean hasNext() { return n > 0; }\n        public Integer next() { return n; }\n    };\n}', 5, 'next never changes n. Return n-- instead.'),
        spot('Escaping list', 'Callers can bypass the 20-item limit. Tap the line.', 'class Inventory implements Iterable<Item> {\n    private final List<Item> items = new ArrayList<>();\n    public List<Item> items() { return items; }\n}', 3, 'Returning the real list lets anyone add. Return List.copyOf(items) or only expose iterator().'),
        lines('Even numbers', 'Make an Iterable of even numbers below a limit.', ['class Evens implements Iterable<Integer> {', '    private final int limit;', '    Evens(int limit) { this.limit = limit; }', '    public Iterator<Integer> iterator() {', '        return new Iterator<>() {', '            int n = 0;', '            public boolean hasNext() { return n < limit; }', '            public Integer next() { int v = n; n += 2; return v; }', '        };', '    }', '}'],
          ['            public Integer next() { n += 2; return n; }'], 'Return the current value, then step.'),
        lines('Full bag', 'Refuse a 21st item.', ['void add(Item i) {', '    if (items.size() >= 20) throw new IllegalStateException("bag full");', '    items.add(i);', '}'], ['    if (items.size() > 20) throw new IllegalStateException("bag full");'], 'With > 20 it would let the 21st in.'),
        tokens('Loopable', 'Declare that Deck can be looped over as Cards.', ['class Deck', 'implements', 'Iterable<Card>'], ['extends Iterator', 'Iterable(Card)'], 'Iterable is a generic interface.'),
      ],
    },
    // ───────────────────────── Patterns ─────────────────────────
    {
      title: 'Design patterns: builder, strategy, observer', key: 11,
      lesson: [
        slide('Builder: when an object has many optional settings, build it step by step with named methods instead of a giant constructor.', undefined,
          'Pizza p = new Pizza.Builder("large")\n    .cheese()\n    .topping("mushroom")\n    .build();'),
        slide('Strategy: put a swappable behaviour behind an interface. With lambdas, a strategy is often just a Function.', undefined,
          'interface Pricing { long price(long base); }\nPricing normal = base -> base;\nPricing sale = base -> base * 80 / 100;\ncheckout.setPricing(sale);'),
        slide('Observer: an object keeps a list of listeners and tells them when something happens. Buttons, game events and chats all work this way.', undefined,
          'List<Consumer<Integer>> onScore = new ArrayList<>();\nonScore.add(s -> System.out.println("Score: " + s));\nonScore.add(s -> { if (s > 100) unlockBadge(); });\nonScore.forEach(l -> l.accept(120));'),
      ],
      tasks: [
        quiz('Builder', 'When is a builder most useful?', undefined, ['An object with many optional settings', 'A class with one field', 'A static utility', 'A record with two fields'], 0, 'It replaces long, confusing constructors.',
          { teach: { text: 'Builder for many options; Strategy to swap behaviour; Observer to announce events.', code: 'listeners.forEach(l -> l.accept(event));' } }),
        quiz('Sale price', 'With the sale strategy above, what is sale.price(500)?', undefined, ['400', '500', '80', '420'], 0, '80% of 500.'),
        quiz('Observer', 'What does the observer pattern let you do?', undefined, ['Notify many listeners when something happens, without knowing who they are', 'Copy objects', 'Build objects step by step', 'Sort a list'], 0, 'The score keeper doesn’t know about badges.'),
        quiz('Listeners', 'With the onScore listeners above, what happens after accept(120)?', undefined, ['"Score: 120" prints and the badge unlocks', 'Only the print', 'Only the badge', 'Nothing'], 0, 'Every listener runs.'),
        quiz('Strategy swap', 'What changes when you call checkout.setPricing(sale)?', undefined, ['How prices are worked out, without changing Checkout’s code', 'The items in the basket', 'Checkout’s class', 'Nothing'], 0, 'Swap behaviour, not code.'),
        spot('No build', 'p is a Builder, not a Pizza. Tap the line.', 'Pizza p = new Pizza.Builder("large")\n    .cheese()\n    .topping("olive");', 3, 'The chain must end with .build() to make the Pizza.'),
        spot('Forgotten listener', 'Nobody hears about new scores. Tap the line.', 'void setScore(int s) {\n    score = s;\n}', 2, 'After changing the score, tell the listeners: onScore.forEach(l -> l.accept(s));'),
        lines('A builder method', 'Write a builder method that adds a topping and returns the builder.', ['Builder topping(String t) {', '    toppings.add(t);', '    return this;', '}'], ['void topping(String t) { toppings.add(t); }'], 'Returning this allows chaining.'),
        lines('Difficulty strategy', 'Pick a damage strategy by difficulty.', ['Function<Integer, Integer> damage = switch (difficulty) {', '    case EASY -> d -> d / 2;', '    case NORMAL -> d -> d;', '    case HARD -> d -> d * 2;', '};'], ['    case HARD -> d * 2;'], 'Each case gives a function.'),
        tokens('Listen', 'Add a listener that prints each new score.', ['onScore.add(', 's ->', 'System.out.println(s)', ');'], ['onScore.accept(', 's =>'], 'Lambdas use ->.'),
      ],
    },
    // ───────────────────────── Performance ─────────────────────────
    {
      title: 'Memory, garbage collection and speed', key: 12,
      lesson: [
        slide('Java frees memory for you: the garbage collector removes objects that nothing points at any more. You can still "leak" by keeping references you don’t need, like a list that only grows.', undefined,
          'static List<Frame> history = new ArrayList<>();\nvoid onFrame(Frame f) { history.add(f); }   // grows forever'),
        slide('Common wins, after measuring:', { kind: 'list', name: 'speed-ups', items: ['StringBuilder instead of + in loops', 'int instead of Integer in hot loops (no boxing)', 'the right collection: HashSet for lookups', 'initial capacity for big lists and maps', 'avoid creating objects in tight loops'] }),
        slide('Measure with System.nanoTime() for quick checks; use a profiler or JMH for real benchmarks, because the JVM warms up and optimises as it runs.', undefined,
          'long t0 = System.nanoTime();\nrunLevel();\nlong ms = (System.nanoTime() - t0) / 1_000_000;\nSystem.out.println(ms + " ms");'),
      ],
      tasks: [
        quiz('Collected', 'When can the garbage collector free an object?', undefined, ['When nothing references it any more', 'Straight after it is created', 'Only when you call delete', 'Never'], 0, 'Java has no delete.',
          { teach: { text: 'Drop references you don’t need; measure before optimising.', code: 'long t0 = System.nanoTime();' } }),
        quiz('Leak', 'How can a Java program still run out of memory?', undefined, ['By holding references to objects it no longer needs', 'It can’t', 'By using too many methods', 'By using final'], 0, 'Like an ever-growing static list.'),
        quiz('Boxing', 'Why is a List<Integer> slower than an int[] for millions of numbers?', undefined, ['Each Integer is a separate object, boxed and unboxed', 'Lists can’t hold numbers', 'int[] uses threads', 'It isn’t'], 0, 'Primitives sit side by side.'),
        quiz('Lookup', 'You check 10,000 names against a banned list of 10,000. What is best?', undefined, ['Put the banned names in a HashSet', 'Loop through the list each time', 'Sort both every time', 'Use a LinkedList'], 0, 'HashSet lookups are fast.'),
        quiz('Warm-up', 'Why are timings of the first few runs often slower?', undefined, ['The JVM is still compiling and optimising hot code', 'The CPU is cold', 'Java runs slowly on Mondays', 'Garbage is collected first'], 0, 'Benchmark tools warm up first.'),
        spot('Ever-growing', 'Memory use climbs forever in a long game. Tap the line.', 'static List<Frame> history = new ArrayList<>();\nvoid onFrame(Frame f) {\n    history.add(f);\n}', 3, 'Every frame is kept forever. Keep only the last few (remove the oldest) or none.'),
        spot('Boxing in a loop', 'This hot loop is slow. Tap the line.', 'Long total = 0L;\nfor (int i = 0; i < 1_000_000; i++) {\n    total += i;\n}', 1, 'Long is boxed: each += makes a new object. Use long.'),
        lines('Time it', 'Print how long sortAll() takes in milliseconds.', ['long t0 = System.nanoTime();', 'sortAll();', 'long ms = (System.nanoTime() - t0) / 1_000_000;', 'System.out.println(ms + " ms");'], ['long ms = System.nanoTime() / 1000;'], 'Subtract the start time, then convert.'),
        lines('Keep the last 100', 'Keep only the most recent 100 frames.', ['Deque<Frame> recent = new ArrayDeque<>();', 'void onFrame(Frame f) {', '    recent.addLast(f);', '    if (recent.size() > 100) recent.removeFirst();', '}'], ['    recent.addFirst(f);'], 'Add new ones at the end, drop old ones from the front.'),
        tokens('Big list', 'Make an ArrayList with room for 10,000 items.', ['List<Integer> xs', '=', 'new ArrayList<>(', '10_000', ');'], ['new ArrayList<>().size(', 'List.of(10_000'], 'The constructor takes an initial capacity.'),
      ],
    },
    // ───────────────────────── Reflection and annotations ─────────────────────────
    {
      title: 'Annotations and reflection', key: 13,
      lesson: [
        slide('Annotations are labels on code. Some guide the compiler (@Override, @Deprecated); others are read by tools and frameworks (@Test).', undefined,
          '@Override\npublic String toString() { return "Hero"; }\n\n@Deprecated\nvoid oldSave() { … }'),
        slide('You can make your own annotation, and read it at run time with reflection.', undefined,
          '@Retention(RetentionPolicy.RUNTIME)\n@interface Command { String value(); }\n\nclass Shell {\n    @Command("hello") void hello() { System.out.println("hi"); }\n}'),
        slide('Reflection lets a program look at its own classes: list methods, read annotations, call methods by name. Frameworks like JUnit and Spring are built on it. It is powerful but slow and easy to misuse, so use it sparingly.', undefined,
          'for (Method m : Shell.class.getDeclaredMethods()) {\n    Command c = m.getAnnotation(Command.class);\n    if (c != null) System.out.println("command: " + c.value());\n}'),
      ],
      tasks: [
        quiz('@Override', 'What does @Override do?', undefined, ['Makes the compiler check the method really overrides one', 'Makes it run faster', 'Hides the method', 'Nothing at all'], 0, 'Typos become compile errors.',
          { teach: { text: 'Annotations label code; reflection reads classes and annotations at run time.', code: 'm.getAnnotation(Command.class)' } }),
        quiz('Retention', 'Why does @Command need @Retention(RetentionPolicy.RUNTIME)?', undefined, ['So the annotation is still there when the program runs', 'To make it public', 'To make it faster', 'It doesn’t'], 0, 'By default, annotations aren’t visible to reflection.'),
        quiz('Read value', 'With the Shell above, what does the reflection loop print?', undefined, ['command: hello', 'hello', 'hi', 'Nothing'], 0, 'It reads value() from the annotation.'),
        quiz('Who uses it?', 'Which tool finds your @Test methods using reflection?', undefined, ['JUnit', 'javac only', 'The garbage collector', 'Nobody'], 0, 'That is how it runs them without a list.'),
        quiz('Downside', 'What is a downside of reflection?', undefined, ['It is slower and skips compile-time checks', 'It can’t read methods', 'It deletes classes', 'None'], 0, 'Mistakes show up only at run time.'),
        spot('Not overriding', 'This toString is never used by println. Tap the line.', 'class Hero {\n    public String tostring() { return "Hero"; }\n}', 2, 'tostring is a typo for toString. @Override would have caught it.'),
        spot('Invisible', 'getAnnotation always returns null. Tap the line to change.', '@interface Command {\n    String value();\n}', 1, 'Add @Retention(RetentionPolicy.RUNTIME) above it so reflection can see it.'),
        lines('Find commands', 'Print every method name marked with @Command.', ['for (Method m : Shell.class.getDeclaredMethods()) {', '    if (m.isAnnotationPresent(Command.class)) {', '        System.out.println(m.getName());', '    }', '}'], ['for (Method m : Shell.getMethods()) {'], 'Start from Shell.class.'),
        lines('Your annotation', 'Declare a runtime annotation @Cheat with a number of lives.', ['@Retention(RetentionPolicy.RUNTIME)', '@interface Cheat {', '    int lives();', '}'], ['class @Cheat {'], 'Annotations are declared with @interface.'),
        tokens('Mark it', 'Mark toString as overriding.', ['@Override', 'public String', 'toString()'], ['@Overrides', '#Override'], 'Annotations start with @.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a parallel log analyser', key: 14,
      lesson: [
        slide('Project: a game server writes thousands of log lines like "2026-12-01T10:15:02 ERROR login timeout". You will read several log files in parallel, parse each line into a record, and report the busiest hours and most common errors.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['a sealed LogEntry type', 'parse a line with pattern matching', 'read files in parallel with an executor', 'count with collectors', 'the top 3 errors', 'a tidy report'] }),
        slide('Streams, records, sealed types, executors and collectors: everything from Java Master in one program.'),
      ],
      tasks: [
        quiz('Why parallel?', 'Why read each log file in its own task?', undefined, ['Files can be read and parsed at the same time, so it finishes sooner', 'It uses less memory', 'Logs must be read in order', 'It is required'], 0, 'Independent work suits a thread pool.',
          { teach: 'Sealed records for data, executors for parallel work, collectors for the counts.' }),
        lines('Step 1: the types', 'Model log entries as a sealed set of records.', ['sealed interface LogEntry permits Info, Error {}', 'record Info(LocalDateTime at, String text) implements LogEntry {}', 'record Error(LocalDateTime at, String text) implements LogEntry {}'], ['interface LogEntry {}'], 'sealed lists the kinds.'),
        lines('Step 2: parse a line', 'Split a line into time, level and message.', ['static LogEntry parse(String line) {', '    String[] p = line.split(" ", 3);', '    LocalDateTime at = LocalDateTime.parse(p[0]);', '    return p[1].equals("ERROR") ? new Error(at, p[2]) : new Info(at, p[2]);', '}'], ['    String[] p = line.split(" ");'],
          'A limit of 3 keeps the whole message together.'),
        quiz('split limit', 'What is p[2] for "T ERROR login timeout".split(" ", 3)?', undefined, ['"login timeout"', '"login"', '"timeout"', '"ERROR"'], 0, 'The limit stops after 3 pieces.'),
        lines('Step 3: in parallel', 'Parse every file on a pool of 4 threads.', ['ExecutorService pool = Executors.newFixedThreadPool(4);', 'List<Future<List<LogEntry>>> jobs = new ArrayList<>();', 'for (Path f : files) jobs.add(pool.submit(() -> Files.readAllLines(f).stream().map(Main::parse).toList()));', 'List<LogEntry> all = new ArrayList<>();', 'for (var j : jobs) all.addAll(j.get());', 'pool.shutdown();'],
          ['for (var j : jobs) all.addAll(j);'], 'get() waits for each result.'),
        lines('Step 4: top errors', 'Find the 3 most common error messages.', ['Map<String, Long> counts = all.stream()', '    .filter(e -> e instanceof Error)', '    .map(e -> ((Error) e).text())', '    .collect(Collectors.groupingBy(t -> t, Collectors.counting()));', 'List<Map.Entry<String, Long>> top = counts.entrySet().stream()', '    .sorted(Map.Entry.<String, Long>comparingByValue().reversed())', '    .limit(3).toList();'],
          ['    .collect(Collectors.toList());'], 'groupingBy + counting builds the tally.'),
        lines('Step 5: busiest hour', 'Count entries per hour of the day.', ['Map<Integer, Long> perHour = all.stream().collect(Collectors.groupingBy(', '    e -> switch (e) {', '        case Info i -> i.at().getHour();', '        case Error er -> er.at().getHour();', '    }, TreeMap::new, Collectors.counting()));'],
          ['        default -> 0;'], 'The sealed switch covers both kinds.'),
        spot('Pool never ends', 'The program never exits after the report. Tap the line to add after.', 'ExecutorService pool = Executors.newFixedThreadPool(4);\nfor (Path f : files) jobs.add(pool.submit(() -> parseFile(f)));\nfor (var j : jobs) all.addAll(j.get());', 3, 'The pool’s threads keep the program alive. Call pool.shutdown(); after collecting the results.'),
        quiz('Thread safety', 'Each task returns its own list, and main joins them with addAll after get(). Why is that safe?', undefined, ['Only the main thread touches the shared list', 'ArrayList is thread-safe', 'Futures lock it', 'It isn’t safe'], 0, 'Tasks don’t share anything while running.'),
        lines('Step 6: report', 'Print the top errors neatly.', ['System.out.println("Top errors:");', 'for (var e : top) {', '    System.out.printf("%5d  %s%n", e.getValue(), e.getKey());', '}'], ['    System.out.printf("%s  %d%n", e.getValue(), e.getKey());'],
          'Count with %d, text with %s.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 2, 8, 3, 9, 4, 10, 5, 11, 6, 12, 13, 14, 7],
};
