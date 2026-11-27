import type { Growth } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

// ─────────────────────── Java Intermediate ───────────────────────

export const javaIntermediateGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('An ArrayList is a list that grows. add puts an item on the end, get(i) reads one, size() counts them.', {
          kind: 'trace', code: 'List<String> bag = new ArrayList<>();\nbag.add("map");\nbag.add("rope");\nSystem.out.println(bag.size() + " " + bag.get(1));',
          steps: [{ line: 1, vars: [['bag', '[]']] }, { line: 2, vars: [['bag', '[map]']] }, { line: 3, vars: [['bag', '[map, rope]']] }, { line: 4, out: '2 rope' }],
        }),
        slide('Lists only hold objects, so numbers go in as Integer, not int. Java converts for you (autoboxing).', { kind: 'boxes', boxes: [['List<int>', 'not allowed'], ['List<Integer>', 'fine']] }),
        slide('List.of(1, 2, 3) makes a list that can never change. Use new ArrayList<>(List.of(...)) when you need to add to it.'),
      ],
      more: [
        quiz('Print a list', 'What does this print?', 'List<Integer> n = new ArrayList<>(List.of(4, 5));\nn.add(6);\nSystem.out.println(n);', ['[4, 5, 6]', '4 5 6', '{4, 5, 6}', '3'], 0, 'Lists print with square brackets.'),
        quiz('remove(int)', 'What does this print?', 'List<Integer> n = new ArrayList<>(List.of(10, 20, 30));\nn.remove(1);\nSystem.out.println(n);', ['[10, 30]', '[20, 30]', '[10, 20]', '[10, 20, 30]'], 0, 'remove(1) removes the item at position 1, which is 20.'),
        quiz('Not there', 'list.indexOf(x) when x is not in the list returns…', undefined, ['0', '-1', 'null', 'an exception'], 1, '-1 means not found.'),
        quiz('Fixed list', 'List.of(1, 2).add(3) does what?', undefined, ['Adds 3', 'Throws UnsupportedOperationException', 'Returns false', 'Nothing'], 1, 'List.of lists cannot change.'),
        tokens('Change an item', 'Set position 0 of names to "Ada".', ['names', '.set(', '0, "Ada"', ');'], ['.put(', '[0] ='], 'set(index, value).'),
        spot('One too far', 'Tap the line that throws.', 'List<String> a = new ArrayList<>(List.of("x", "y"));\nfor (int i = 0; i <= a.size(); i++) {\n    System.out.println(a.get(i));\n}', 2, 'Use i < a.size(); position 2 does not exist.'),
        lines('Total', 'Add up a list of numbers.', ['int total = 0;', 'for (int n : nums) {', '    total += n;', '}'], ['    total = n;'], '+= keeps adding.'),
      ],
    },
    {
      lesson: [
        slide('Strings are objects. Compare their text with equals, never ==, which only asks "is it the very same object?".', { kind: 'boxes', boxes: [['a == b', 'same object?'], ['a.equals(b)', 'same text?']] }),
        slide('Strings never change. Methods like toUpperCase return a NEW string, so keep the result.', undefined, 'String s = "hi";\ns.toUpperCase();      // result thrown away\ns = s.toUpperCase();  // now s is "HI"'),
        slide('Building text in a loop? Use a StringBuilder: it changes in place instead of making a new string each time.'),
      ],
      more: [
        quiz('charAt', 'What does this print?', 'String s = "Java";\nSystem.out.println(s.charAt(2));', ['J', 'a', 'v', '2'], 2, 'Positions start at 0: J a v a.'),
        quiz('substring', 'What does this print?', 'String s = "rocket";\nSystem.out.println(s.substring(1, 4));', ['roc', 'ock', 'ocke', 'cke'], 1, 'From 1 up to, not including, 4.'),
        quiz('indexOf', 'What does this print?', 'System.out.println("banana".indexOf("na"));', ['1', '2', '4', '-1'], 1, 'The first "na" starts at position 2.'),
        quiz('Unchanged', 'What does this print?', 'String s = "bit";\ns.toUpperCase();\nSystem.out.println(s);', ['BIT', 'bit', 'Bit', 'an error'], 1, 'The upper-case copy was thrown away.'),
        tokens('Length', 'Get how many characters s has.', ['s', '.length()'], ['.length', '.size()'], 'For strings length is a method.'),
        spot('Lost result', 'The name never gets trimmed. Tap the line.', 'String name = "  Ada  ";\nname.trim();\nSystem.out.println(name);', 2, 'Write name = name.trim();.'),
        lines('Split', 'Print each word on its own line.', ['String[] words = "sea and sky".split(" ");', 'for (String w : words) {', '    System.out.println(w);', '}'], ['for (String w : "sea and sky") {'], 'split gives an array of words.'),
      ],
    },
    {
      lesson: [
        slide('A HashMap stores key → value pairs. put adds or replaces, get reads, containsKey checks.', {
          kind: 'trace', code: 'Map<String, Integer> gold = new HashMap<>();\ngold.put("Ada", 5);\ngold.put("Ada", 9);\nSystem.out.println(gold.get("Ada"));',
          steps: [{ line: 1, vars: [['gold', '{}']] }, { line: 2, vars: [['gold', '{Ada=5}']] }, { line: 3, vars: [['gold', '{Ada=9}']], note: 'Same key: the value is replaced.' }, { line: 4, out: '9' }],
        }),
        slide('get on a missing key returns null. getOrDefault(key, 0) gives a safe fallback instead.', { kind: 'boxes', boxes: [['get("Zed")', 'null'], ['getOrDefault("Zed", 0)', '0']] }),
        slide('HashMap has no order. TreeMap keeps its keys sorted; LinkedHashMap keeps the order you added them.'),
      ],
      more: [
        quiz('Missing key', 'What does this print?', 'Map<String, Integer> m = new HashMap<>();\nSystem.out.println(m.get("x"));', ['0', 'null', 'x', 'an error'], 1, 'Missing keys give null.'),
        quiz('Size', 'What does this print?', 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1);\nm.put("b", 2);\nm.put("a", 3);\nSystem.out.println(m.size());', ['1', '2', '3', '6'], 1, '"a" was replaced, not added again.'),
        quiz('Sorted keys', 'Which map keeps its keys in sorted order?', undefined, ['HashMap', 'TreeMap', 'LinkedHashMap', 'none'], 1, 'TreeMap sorts by key.'),
        tokens('Check a key', 'Test whether "Ada" is a key in scores.', ['if', '(scores.containsKey("Ada"))'], ['(scores.has("Ada"))', '(scores["Ada"])'], 'containsKey.'),
        spot('Null to int', 'Tap the line that throws a NullPointerException.', 'Map<String, Integer> m = new HashMap<>();\nint n = m.get("missing");\nSystem.out.println(n);', 2, 'get returns null, which cannot become an int. Use getOrDefault.'),
        lines('Every pair', 'Print each name and score.', ['for (Map.Entry<String, Integer> e : scores.entrySet()) {', '    System.out.println(e.getKey() + ": " + e.getValue());', '}'], ['for (String e : scores) {'], 'entrySet gives key–value pairs.'),
        quiz('merge', 'counts.merge(w, 1, Integer::sum) does what?', undefined, ['Deletes w', 'Adds 1 to w’s count, or sets it to 1 if new', 'Sets every count to 1', 'Sorts the map'], 1, 'A neat way to count.'),
      ],
    },
  ],
  added: [
    {
      title: 'Sets and queues',
      lesson: [
        slide('A HashSet holds each value at most once. Adding a value that is already there does nothing.', { kind: 'boxes', boxes: [['add "a", "b", "a"', '{a, b}'], ['contains("a")', 'true'], ['size()', '2']] }),
        slide('An ArrayDeque can be a queue (offer to the back, poll from the front) or a stack (push and pop on top).', { kind: 'list', name: 'queue', items: ['first', 'second', 'third'], highlight: 0 }),
        slide('add on a set returns false when the value was already there, which is a handy duplicate check.'),
      ],
      tasks: [
        quiz('Unique', 'What does this print?', 'Set<Integer> s = new HashSet<>(List.of(3, 1, 3, 2));\nSystem.out.println(s.size());', ['4', '3', '2', '1'], 1, 'The second 3 is ignored.'),
        quiz('add result', 'What does this print?', 'Set<String> s = new HashSet<>();\ns.add("x");\nSystem.out.println(s.add("x"));', ['true', 'false', 'x', 'null'], 1, 'Already there, so false.'),
        quiz('Sorted set', 'Which set keeps its values sorted?', undefined, ['HashSet', 'TreeSet', 'ArrayList', 'HashMap'], 1, 'TreeSet.'),
        quiz('Queue order', 'offer 1, 2, 3 into a queue, then poll(). What comes out?', undefined, ['1', '2', '3', 'null'], 0, 'First in, first out.'),
        quiz('Stack order', 'push 1, 2, 3 onto an ArrayDeque, then pop(). What comes out?', undefined, ['1', '2', '3', 'null'], 2, 'Last in, first out.'),
        tokens('Make a set', 'Create an empty set of strings.', ['Set<String>', 'seen', '=', 'new HashSet<>();'], ['new Set<>();', 'new HashSet[]'], 'Set is an interface; HashSet is the class.'),
        spot('No index', 'Tap the line that will not compile.', 'Set<String> s = new HashSet<>();\ns.add("a");\nSystem.out.println(s.get(0));', 3, 'Sets have no positions. Loop over them instead.'),
        lines('Find a repeat', 'Print the first word seen twice.', ['Set<String> seen = new HashSet<>();', 'for (String w : words) {', '    if (!seen.add(w)) { System.out.println(w); break; }', '}'], ['    if (seen.add(w)) { System.out.println(w); break; }'], 'add returns false for a repeat.'),
        tokens('Read the front', 'Look at the front of queue q without removing it.', ['q', '.peek()'], ['.top()', '.front'], 'peek looks, poll removes.'),
        quiz('Empty poll', 'poll() on an empty ArrayDeque returns…', undefined, ['0', 'null', 'an exception', '-1'], 1, 'poll is the gentle one; remove() would throw.'),
      ],
    },
    {
      title: 'Sorting with comparators',
      lesson: [
        slide('Collections.sort(list) sorts in natural order: numbers small to big, text A to Z.', undefined, 'List<Integer> n = new ArrayList<>(List.of(3, 1, 2));\nCollections.sort(n);  // [1, 2, 3]'),
        slide('A Comparator decides the order of your own things. Comparator.comparing picks what to compare.', { kind: 'boxes', boxes: [['comparing(Hero::getHp)', 'by hp, low first'], ['.reversed()', 'high first'], ['.thenComparing(Hero::getName)', 'tie-break']] }),
        slide('list.sort(comparator) sorts a list in place with that comparator.'),
      ],
      tasks: [
        quiz('Natural', 'What does this print?', 'List<String> w = new ArrayList<>(List.of("pear", "apple", "fig"));\nCollections.sort(w);\nSystem.out.println(w);', ['[pear, apple, fig]', '[apple, fig, pear]', '[fig, pear, apple]', '[fig, apple, pear]'], 1, 'Alphabetical.'),
        quiz('Reversed', 'What does this print?', 'List<Integer> n = new ArrayList<>(List.of(2, 9, 4));\nn.sort(Comparator.reverseOrder());\nSystem.out.println(n);', ['[2, 4, 9]', '[9, 4, 2]', '[2, 9, 4]', '[4, 9, 2]'], 1, 'Big first.'),
        quiz('By length', 'What does this print?', 'List<String> w = new ArrayList<>(List.of("ccc", "a", "bb"));\nw.sort(Comparator.comparing(String::length));\nSystem.out.println(w);', ['[a, bb, ccc]', '[ccc, bb, a]', '[a, ccc, bb]', '[bb, a, ccc]'], 0, 'Short to long.'),
        quiz('compare', 'A comparator’s compare(a, b) returns a negative number when…', undefined, ['a should come first', 'b should come first', 'they are equal', 'always'], 0, 'Negative means a goes first.'),
        quiz('Capitals', 'Sorting ["b", "B", "a"] in natural order gives…', undefined, ['[a, b, B]', '[B, a, b]', '[a, B, b]', '[b, B, a]'], 1, 'Capital letters come before lower-case ones.'),
        tokens('By score', 'Sort players by score, highest first.', ['players.sort(', 'Comparator.comparing(Player::getScore)', '.reversed()', ');'], ['.backwards()', 'Collections.reverse('], 'reversed flips the order.'),
        spot('Lost sort', 'This prints the list unsorted. Tap the line.', 'List<Integer> n = List.of(3, 1, 2);\nn.stream().sorted();\nSystem.out.println(n);', 2, 'sorted() makes a new stream; the list itself never changes.'),
        lines('Tie-break', 'Sort by age, then by name.', ['people.sort(Comparator.comparing(Person::getAge)', '    .thenComparing(Person::getName));'], ['    .andThen(Person::getName));'], 'thenComparing breaks ties.'),
        tokens('Natural sort', 'Sort list n in natural order.', ['Collections', '.sort(n);'], ['.order(n);', 'n.sorted();'], 'Collections.sort.'),
        quiz('Stable', 'Java’s list sort keeps equal items in their original order. This is called…', undefined, ['fast', 'stable', 'natural', 'reversed'], 1, 'A stable sort.'),
      ],
    },
    {
      title: 'Enums and switch',
      lesson: [
        slide('An enum is a fixed set of named values, like the four directions. No typos possible.', undefined, 'enum Dir { NORTH, EAST, SOUTH, WEST }\nDir d = Dir.EAST;'),
        slide('A switch picks a branch by value. The arrow form (->) has no fall-through and can return a value.', { kind: 'branch', test: 'd == Dir.EAST', yes: '"right"', no: 'check the next case', result: true }),
        slide('Every enum has values() (all of them) and ordinal() (its position, from 0).'),
      ],
      tasks: [
        quiz('ordinal', 'What does this print?', 'enum Dir { NORTH, EAST, SOUTH, WEST }\nSystem.out.println(Dir.SOUTH.ordinal());', ['1', '2', '3', 'SOUTH'], 1, 'NORTH is 0, EAST 1, SOUTH 2.'),
        quiz('Print', 'What does System.out.println(Dir.WEST) print?', undefined, ['3', 'WEST', 'Dir.WEST', 'west'], 1, 'Enums print their name.'),
        quiz('Compare', 'Can you compare enums with ==?', undefined, ['Yes, each value exists only once', 'No, always use equals', 'Only in a switch', 'Never'], 0, 'Each enum value is a single object.'),
        quiz('Arrow switch', 'What does this print?', 'int day = 6;\nString kind = switch (day) {\n    case 6, 7 -> "weekend";\n    default -> "school";\n};\nSystem.out.println(kind);', ['school', 'weekend', '6', 'nothing'], 1, '6 matches case 6, 7.'),
        quiz('Fall-through', 'In an old-style switch (case 1:), forgetting break makes…', undefined, ['an error', 'the next case run too', 'nothing happen', 'the switch restart'], 1, 'It falls through. Arrow cases never do.'),
        tokens('Declare', 'Declare an enum of three sizes.', ['enum', 'Size', '{ SMALL, MEDIUM, LARGE }'], ['class Size =', '[SMALL, MEDIUM]'], 'enum Name { … }.'),
        spot('Missing break', 'Tap the line where execution falls through by mistake.', 'switch (n) {\n    case 1:\n        System.out.println("one");\n    case 2:\n        System.out.println("two");\n        break;\n}', 3, 'After "one" there is no break, so "two" prints too.'),
        lines('Arrow switch', 'Turn a Dir into an arrow.', ['String arrow = switch (d) {', '    case NORTH -> "↑";', '    case SOUTH -> "↓";', '    default -> "↔";', '};'], ['    case NORTH: "↑"'], 'Arrow cases give a value.'),
        tokens('All values', 'Loop over every Dir.', ['for', '(Dir d : Dir.values())'], ['(Dir d : Dir)', '(Dir.all())'], 'values() gives them all.'),
        quiz('valueOf', 'Dir.valueOf("EAST") returns…', undefined, ['"EAST"', 'Dir.EAST', '1', 'null'], 1, 'Text to enum value.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Null Phantom hides in variables that point at nothing. Touch one and your program throws a NullPointerException.'),
      slide('Guard against null: check it first, call equals on the value you KNOW exists, or use getOrDefault.', { kind: 'boxes', boxes: [['name.equals("Ada")', 'throws if name is null'], ['"Ada".equals(name)', 'safe'], ['Objects.equals(a, b)', 'safe for both']] }),
      slide('Five strikes. Look for anything that might be null.'),
    ],
    warmups: [
      quiz('Warm-up: default', 'A String field that was never set holds…', undefined, ['""', 'null', '"null"', '0'], 1, 'Object fields start as null.'),
      quiz('Warm-up: method on null', 'Calling s.length() when s is null…', undefined, ['returns 0', 'throws NullPointerException', 'returns -1', 'returns null'], 1, 'There is no object to ask.'),
      quiz('Warm-up: safe equals', 'Which line never throws when input is null?', undefined, ['input.equals("yes")', '"yes".equals(input)', 'input.length() == 3', 'input.trim()'], 1, 'The literal is never null.'),
      spot('Warm-up: unboxing', 'Tap the line that can throw.', 'Map<String, Integer> hp = new HashMap<>();\nint left = hp.get("boss");', 2, 'A missing key gives null, which cannot become an int.'),
      tokens('Warm-up: guard', 'Only continue if name is not null.', ['if', '(name != null)'], ['(name.isNull())', '(name != "")'], 'Compare with null using !=.'),
      lines('Warm-up: default', 'Read a count safely.', ['int n = counts.getOrDefault(word, 0);', 'System.out.println(n);'], ['int n = counts.get(word);'], 'getOrDefault never gives null.'),
      quiz('Warm-up: print null', 'What does System.out.println("hp: " + null) print?', undefined, ['an error', 'hp: null', 'hp: ', 'hp: 0'], 1, 'Joining with + turns null into "null".'),
      quiz('Warm-up: Objects.equals', 'Objects.equals(null, null) is…', undefined, ['true', 'false', 'an exception', 'null'], 0, 'Two nulls count as equal.'),
      quiz('Warm-up: empty list', 'Better to return from a method that finds nothing:', undefined, ['null', 'an empty list', '-1', 'an exception always'], 1, 'Callers can loop over an empty list safely.'),
    ],
  },
};

// ─────────────────────── Java Advanced ───────────────────────

export const javaAdvancedGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Encapsulation: keep fields private and let methods guard them, so nobody can break the rules from outside.', undefined, 'public class Account {\n    private int balance;\n    public void deposit(int n) {\n        if (n > 0) balance += n;\n    }\n    public int getBalance() { return balance; }\n}'),
        slide('Outside code can read the balance through getBalance, but only change it through deposit, which refuses bad amounts.', { kind: 'branch', test: 'n > 0', yes: 'balance grows', no: 'ignored', result: false }),
        slide('A class with no setters at all, and final fields, is immutable: once made, it never changes.'),
      ],
      more: [
        quiz('private', 'Who can use a private field?', undefined, ['Any class', 'Only code inside the same class', 'Only subclasses', 'Only main'], 1, 'private means this class only.'),
        quiz('Guarded', 'What does this print?', 'Account a = new Account();\na.deposit(50);\na.deposit(-20);\nSystem.out.println(a.getBalance());', ['30', '50', '70', '-20'], 1, 'The negative deposit is ignored.'),
        quiz('protected', 'protected members can be used by…', undefined, ['everyone', 'the class, its package and its subclasses', 'only the class', 'nobody'], 1, 'Between public and private.'),
        tokens('Getter', 'Write a getter for a private int hp.', ['public', 'int', 'getHp()', '{ return hp; }'], ['private', 'void'], 'public int getHp.'),
        spot('Leaky list', 'This lets outsiders change the private list. Tap the line.', 'private final List<String> items = new ArrayList<>();\npublic List<String> getItems() {\n    return items;\n}', 3, 'Return List.copyOf(items) or an unmodifiable view.'),
        lines('Safe setter', 'Only allow ages from 0 to 150.', ['public void setAge(int age) {', '    if (age < 0 || age > 150) throw new IllegalArgumentException("age");', '    this.age = age;', '}'], ['    age = this.age;'], 'Check, then store.'),
        quiz('this', 'In this.age = age;, this.age is…', undefined, ['the parameter', 'the object’s field', 'a new variable', 'a method'], 1, 'this points to the current object.'),
      ],
    },
    {
      lesson: [
        slide('An interface is a promise: "anything that implements me has these methods".', undefined, 'interface Shape {\n    double area();\n}\nclass Square implements Shape {\n    double side;\n    public double area() { return side * side; }\n}'),
        slide('Polymorphism: a Shape variable can hold any shape, and calling area() runs that shape’s own version.', { kind: 'boxes', boxes: [['Shape s = new Square()', 's.area() → Square’s'], ['Shape s = new Circle()', 's.area() → Circle’s']] }),
        slide('A class can implement many interfaces. Interfaces can also give default methods with a body.'),
      ],
      more: [
        quiz('Create', 'Can you write new Shape() when Shape is an interface?', undefined, ['Yes', 'No', 'Only with default methods', 'Only once'], 1, 'Interfaces have no constructor; create a class that implements it.'),
        quiz('Many', 'How many interfaces can one class implement?', undefined, ['1', '2', 'As many as it likes', 'None'], 2, 'implements A, B, C is fine.'),
        quiz('Runs', 'What does this print?', 'interface Pet { String sound(); }\nclass Cat implements Pet { public String sound() { return "Meow"; } }\nPet p = new Cat();\nSystem.out.println(p.sound());', ['Pet', 'Meow', 'sound', 'an error'], 1, 'The Cat’s version runs.'),
        tokens('Implement', 'Make Dog implement Pet.', ['class', 'Dog', 'implements', 'Pet', '{ … }'], ['extends', 'inherits'], 'Classes implement interfaces.'),
        spot('Missing method', 'Tap the line that will not compile.', 'interface Pet { String sound(); }\nclass Fish implements Pet {\n}', 2, 'Fish promised sound() but does not have it.'),
        lines('Default method', 'Give Pet a greet method with a body.', ['interface Pet {', '    String sound();', '    default String greet() { return "I say " + sound(); }', '}'], ['    String greet() { return "I say " + sound(); }'], 'default lets an interface method have a body.'),
        quiz('@Override', 'What does @Override do?', undefined, ['Makes it faster', 'Asks the compiler to check you really override a method', 'Hides the method', 'Makes it static'], 1, 'Catches typos in method names.'),
      ],
    },
    {
      lesson: [
        slide('An exception stops normal flow. try runs risky code; catch handles a problem; finally ALWAYS runs.', {
          kind: 'trace', code: 'try {\n    int x = 10 / 0;\n    System.out.println("never");\n} catch (ArithmeticException e) {\n    System.out.println("oops");\n} finally {\n    System.out.println("done");\n}',
          steps: [{ line: 2, note: 'Dividing by zero throws.' }, { line: 5, out: 'oops' }, { line: 7, out: 'done' }],
        }),
        slide('Checked exceptions (like IOException) must be caught or declared with throws. Unchecked ones (RuntimeException) need not be.', { kind: 'boxes', boxes: [['IOException', 'checked'], ['NullPointerException', 'unchecked'], ['IllegalArgumentException', 'unchecked']] }),
        slide('try-with-resources closes files and connections for you: try (var in = new FileReader(f)) { … }.'),
      ],
      more: [
        quiz('finally', 'Does finally run when no exception happens?', undefined, ['No', 'Yes', 'Only with catch', 'Only in main'], 1, 'finally always runs.'),
        quiz('Skipped', 'What does this print?', 'try {\n    System.out.print("A");\n    throw new RuntimeException();\n} catch (RuntimeException e) {\n    System.out.print("B");\n}\nSystem.out.print("C");', ['AC', 'ABC', 'BC', 'A'], 1, 'A, then the catch prints B, then the program goes on to C.'),
        quiz('Checked', 'Which must be caught or declared with throws?', undefined, ['NullPointerException', 'IOException', 'ArithmeticException', 'IllegalStateException'], 1, 'IOException is checked.'),
        tokens('Declare', 'Say that load may throw IOException.', ['void', 'load()', 'throws', 'IOException', '{ … }'], ['throw', 'catches'], 'throws (with an s) in the signature.'),
        spot('Order', 'Tap the catch that grabs everything too early.', 'try { read(); }\ncatch (Exception e) { log(e); }\ncatch (IOException e) { retry(); }', 2, 'Exception catches everything first; put IOException before it. This does not even compile.'),
        lines('Auto close', 'Read a line and close the reader automatically.', ['try (BufferedReader r = new BufferedReader(new FileReader("map.txt"))) {', '    System.out.println(r.readLine());', '}'], ['try BufferedReader r = new BufferedReader(new FileReader("map.txt")) {'], 'Resources go in brackets after try.'),
        quiz('Own exception', 'To make your own unchecked exception, extend…', undefined, ['Exception', 'RuntimeException', 'Error', 'Throwable only'], 1, 'RuntimeException is unchecked.'),
      ],
    },
  ],
  added: [
    {
      title: 'Inheritance and abstract classes',
      lesson: [
        slide('extends makes a class a child of another. It gets the parent’s fields and methods and can override them.', undefined, 'class Animal {\n    String sound() { return "..."; }\n}\nclass Dog extends Animal {\n    @Override String sound() { return "Woof"; }\n}'),
        slide('An abstract class is half-finished: it can have fields and code, but also abstract methods that children must write. You cannot create one directly.', { kind: 'boxes', boxes: [['interface', 'only a promise (plus defaults)'], ['abstract class', 'shared code + promises'], ['class', 'complete']] }),
        slide('super(...) calls the parent’s constructor; super.method() calls the parent’s version of a method.'),
      ],
      tasks: [
        quiz('One parent', 'How many classes can a Java class extend?', undefined, ['1', '2', 'Any number', '0'], 0, 'One parent class (but many interfaces).'),
        quiz('Override', 'What does this print?', 'Animal a = new Dog();\nSystem.out.println(a.sound());', ['...', 'Woof', 'Animal', 'an error'], 1, 'The Dog’s version runs.'),
        quiz('abstract', 'new Shape() where Shape is abstract…', undefined, ['works', 'does not compile', 'returns null', 'makes an empty shape'], 1, 'Abstract classes cannot be created directly.'),
        quiz('super', 'What does this print?', 'class A { String hi() { return "A"; } }\nclass B extends A { String hi() { return super.hi() + "B"; } }\nSystem.out.println(new B().hi());', ['A', 'B', 'AB', 'BA'], 2, 'super.hi() gives "A", then "B" is added.'),
        quiz('Object', 'Every Java class secretly extends…', undefined, ['Main', 'Object', 'Class', 'nothing'], 1, 'Object is at the top.'),
        tokens('Abstract method', 'Declare an abstract area method.', ['abstract', 'double', 'area();'], ['{ }', 'virtual'], 'No body, just a semicolon.'),
        spot('final class', 'Tap the line that will not compile.', 'final class Gem { }\nclass Ruby extends Gem { }', 2, 'A final class cannot be extended.'),
        lines('Call parent', 'Pass the name up to Animal’s constructor.', ['class Dog extends Animal {', '    Dog(String name) {', '        super(name);', '    }', '}'], ['        Animal(name);'], 'super(...) must be the first line.'),
        tokens('instanceof', 'Check whether pet is a Dog and name it d.', ['if', '(pet instanceof Dog d)'], ['(pet is Dog)', '(pet.type == Dog)'], 'Pattern matching instanceof.'),
        quiz('Abstract vs interface', 'Which can hold instance fields like int hp?', undefined, ['interface', 'abstract class', 'both', 'neither'], 1, 'Interfaces cannot have instance fields.'),
      ],
    },
    {
      title: 'Static and final',
      lesson: [
        slide('static belongs to the CLASS, not to each object. A static field is shared by every object.', {
          kind: 'trace', code: 'class Hero {\n    static int count = 0;\n    Hero() { count++; }\n}\nnew Hero(); new Hero();\nSystem.out.println(Hero.count);',
          steps: [{ line: 2, vars: [['Hero.count', '0']] }, { line: 5, vars: [['Hero.count', '2']], note: 'Each new Hero adds 1 to the same count.' }, { line: 6, out: '2' }],
        }),
        slide('final means "cannot be reassigned". A final variable keeps the same value; a final method cannot be overridden.', { kind: 'boxes', boxes: [['final int MAX = 5;', 'MAX = 6 fails'], ['final List<Integer> l', 'l.add(1) still works']] }),
        slide('Constants are usually static final with CAPITAL names: static final int MAX_HP = 100;'),
      ],
      tasks: [
        quiz('Shared', 'Ten Hero objects each run count++ on a static count starting at 0. count is…', undefined, ['1', '10', '0', 'different for each hero'], 1, 'One shared count.'),
        quiz('No this', 'Can a static method use this?', undefined, ['Yes', 'No', 'Only in main', 'Only for fields'], 1, 'There is no current object in a static method.'),
        quiz('Final list', 'What does this print?', 'final List<Integer> l = new ArrayList<>();\nl.add(7);\nSystem.out.println(l);', ['[]', '[7]', 'an error', 'null'], 1, 'final stops reassigning l, not changing its contents.'),
        quiz('Call static', 'How do you call a static method area of class Geo?', undefined, ['new Geo().area()', 'Geo.area()', 'area.Geo()', 'Geo->area()'], 1, 'Through the class name.'),
        tokens('Constant', 'Declare a constant MAX_HP of 100.', ['static', 'final', 'int', 'MAX_HP', '=', '100;'], ['const', 'var'], 'static final.'),
        spot('Reassign', 'Tap the line that will not compile.', 'final int lives = 3;\nlives = lives - 1;', 2, 'final variables cannot be reassigned.'),
        spot('Static needs object', 'Tap the line that will not compile.', 'class Game {\n    int score;\n    static void show() {\n        System.out.println(score);\n    }\n}', 4, 'score belongs to each object; a static method has none.'),
        lines('Counter', 'Count how many Coins are made.', ['class Coin {', '    static int made = 0;', '    Coin() { made++; }', '}'], ['    int made = 0;'], 'static makes it shared.'),
        quiz('Math', 'Math.max(3, 8) works without new Math() because max is…', undefined, ['final', 'static', 'private', 'abstract'], 1, 'Static methods belong to the class.'),
        quiz('final method', 'A final method cannot be…', undefined, ['called', 'overridden', 'static', 'public'], 1, 'Children cannot replace it.'),
      ],
    },
    {
      title: 'Records, equals and hashCode',
      lesson: [
        slide('A record is a short way to write a class that just holds data. Java writes the constructor, getters, equals, hashCode and toString.', undefined, 'record Point(int x, int y) { }\nPoint p = new Point(2, 3);\nSystem.out.println(p.x());  // 2'),
        slide('equals decides if two objects mean the same thing. hashCode must match for equal objects, or HashSet and HashMap get confused.', { kind: 'boxes', boxes: [['a.equals(b)', 'then a.hashCode() == b.hashCode()'], ['records', 'do both for you']] }),
        slide('Records are immutable: their fields are final and there are no setters.'),
      ],
      tasks: [
        quiz('Accessor', 'For record Point(int x, int y), how do you read x?', undefined, ['p.getX()', 'p.x()', 'p.x', 'p.get("x")'], 1, 'Record accessors use the field name.'),
        quiz('Print', 'What does this print?', 'record Point(int x, int y) { }\nSystem.out.println(new Point(1, 2));', ['Point@1b6d3586', 'Point[x=1, y=2]', '(1, 2)', '{x=1, y=2}'], 1, 'Records write a readable toString.'),
        quiz('Equal', 'What does this print?', 'record Point(int x, int y) { }\nSystem.out.println(new Point(1, 2).equals(new Point(1, 2)));', ['true', 'false', 'an error', '1'], 0, 'Records compare their fields.'),
        quiz('Plain class', 'For a plain class without equals, new Box(1).equals(new Box(1)) is…', undefined, ['true', 'false', 'an error', 'null'], 1, 'Without equals, Java only checks if it is the same object.'),
        quiz('Contract', 'If a.equals(b) is true, then a.hashCode() must be…', undefined, ['different from b’s', 'equal to b.hashCode()', '0', 'negative'], 1, 'Equal objects need equal hash codes.'),
        tokens('Declare', 'Declare a record Hero with a name and hp.', ['record', 'Hero(String name, int hp)', '{ }'], ['class Hero(String name)', 'struct'], 'record Name(fields) { }.'),
        spot('No setter', 'Tap the line that will not compile.', 'record Point(int x, int y) { }\nPoint p = new Point(1, 2);\np.x = 5;', 3, 'Record fields are final.'),
        lines('Check in a record', 'Refuse negative hp when a Hero is made.', ['record Hero(String name, int hp) {', '    Hero {', '        if (hp < 0) throw new IllegalArgumentException("hp");', '    }', '}'], ['    void Hero() {'], 'A compact constructor checks the values.'),
        spot('Half done', 'This class breaks HashSet. Tap the line that needs a partner.', 'class Gem {\n    String name;\n    @Override public boolean equals(Object o) { return o instanceof Gem g && g.name.equals(name); }\n}', 3, 'Overriding equals without hashCode breaks the contract.'),
        quiz('Set of records', 'Adding new Point(1, 2) twice to a HashSet gives a size of…', undefined, ['0', '1', '2', 'an error'], 1, 'Equal records count once.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Abstract Ogre is built from abstract classes and interfaces. To beat it you need to know who must write which method.'),
      slide('Abstract methods must be written by the first non-abstract child. Interfaces promise methods. Overrides run through parent-typed variables.', { kind: 'boxes', boxes: [['abstract class', 'cannot be created'], ['interface', 'a promise'], ['@Override', 'checked by the compiler']] }),
      slide('Five strikes. Read each class carefully.'),
    ],
    warmups: [
      quiz('Warm-up: must write', 'class Cat extends Pet, where Pet has abstract String sound(). Cat must…', undefined, ['do nothing', 'write sound()', 'be abstract always', 'implement Pet'], 1, 'Or else Cat itself must be abstract.'),
      quiz('Warm-up: abstract child', 'An abstract class that implements an interface…', undefined, ['must write every method', 'may leave some for its children', 'cannot implement interfaces', 'must be final'], 1, 'Abstract classes can leave work for later.'),
      quiz('Warm-up: type', 'Pet p = new Cat(); Which methods can you call on p?', undefined, ['All of Cat’s', 'Only those Pet declares', 'None', 'Only static ones'], 1, 'The variable’s type decides what you can call.'),
      spot('Warm-up: create', 'Tap the line that will not compile.', 'abstract class Enemy { abstract int damage(); }\nEnemy e = new Enemy();', 2, 'Abstract classes cannot be created.'),
      tokens('Warm-up: abstract class', 'Declare an abstract class Enemy.', ['abstract', 'class', 'Enemy', '{ … }'], ['interface class', 'virtual'], 'abstract class.'),
      lines('Warm-up: finish it', 'Make Slime a complete Enemy.', ['class Slime extends Enemy {', '    @Override int damage() { return 2; }', '}'], ['class Slime implements Enemy {'], 'Classes extend abstract classes.'),
      quiz('Warm-up: constructor', 'Can an abstract class have a constructor?', undefined, ['No', 'Yes, children call it with super(...)', 'Only private', 'Only static'], 1, 'It sets up the shared fields.'),
      quiz('Warm-up: list', 'List<Enemy> foes can hold…', undefined, ['only Enemy objects made with new Enemy()', 'any object of a class that extends Enemy', 'nothing', 'only Slimes'], 1, 'Children fit where the parent is expected.'),
      quiz('Warm-up: signature', 'Overriding int damage() with long damage() in a child…', undefined, ['works', 'does not compile', 'overloads it', 'hides it'], 1, 'The return type must match (or be a subtype).'),
    ],
  },
};

// ─────────────────────── Java Master ───────────────────────

export const javaMasterGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Generics let one class or method work with any type, safely. List<String> only holds strings, and the compiler checks it.', undefined, 'class Box<T> {\n    private T item;\n    void put(T item) { this.item = item; }\n    T get() { return item; }\n}'),
        slide('Wildcards: List<? extends Number> you can READ numbers from; List<? super Integer> you can ADD integers to.', { kind: 'boxes', boxes: [['? extends T', 'producer (read)'], ['? super T', 'consumer (write)']] }),
        slide('Generics only exist while compiling (type erasure), so you cannot write new T() or use List<int>.'),
      ],
      more: [
        quiz('Box', 'What does this print?', 'Box<String> b = new Box<>();\nb.put("gem");\nSystem.out.println(b.get().length());', ['3', 'gem', 'an error', 'null'], 0, 'get() returns a String, so length() works.'),
        quiz('Wrong type', 'Box<String> b; b.put(42); does what?', undefined, ['Stores 42', 'Does not compile', 'Stores "42"', 'Throws at run time'], 1, 'The compiler checks the type.'),
        quiz('Primitives', 'Which is allowed?', undefined, ['List<int>', 'List<Integer>', 'List<double>', 'List<char>'], 1, 'Generics need object types.'),
        tokens('Generic method', 'Declare a method that returns the first item of any list.', ['static', '<T>', 'T', 'first(List<T> list)'], ['T<static>', 'first<T>(List list)'], 'The <T> goes before the return type.'),
        spot('Add to extends', 'Tap the line that will not compile.', 'List<? extends Number> nums = new ArrayList<Integer>();\nNumber n = nums.isEmpty() ? 0 : nums.get(0);\nnums.add(5);', 3, 'You cannot add to a ? extends list: it might be a list of Doubles.'),
        lines('Bounded', 'Find the biggest of any comparable things.', ['static <T extends Comparable<T>> T max(T a, T b) {', '    return a.compareTo(b) >= 0 ? a : b;', '}'], ['static <T> T max(T a, T b) { return a > b ? a : b; }'], 'extends Comparable lets you call compareTo.'),
        quiz('Erasure', 'At run time, List<String> and List<Integer> are…', undefined, ['different classes', 'both just List', 'arrays', 'records'], 1, 'Type erasure removes the <...>.'),
      ],
    },
    {
      lesson: [
        slide('A stream is a pipeline over data: a source, some steps, and one final operation that produces a result.', {
          kind: 'trace', code: 'List<Integer> n = List.of(1, 2, 3, 4);\nint s = n.stream()\n    .filter(x -> x % 2 == 0)\n    .mapToInt(x -> x * 10)\n    .sum();\nSystem.out.println(s);',
          steps: [{ line: 1, vars: [['n', '[1, 2, 3, 4]']] }, { line: 3, note: 'Keep 2 and 4.' }, { line: 4, note: 'Make them 20 and 40.' }, { line: 5, vars: [['s', '60']] }, { line: 6, out: '60' }],
        }),
        slide('Streams are lazy: nothing happens until a terminal operation like collect, sum, count or forEach.', { kind: 'boxes', boxes: [['filter, map, sorted', 'steps (lazy)'], ['collect, sum, count', 'terminal (runs it)']] }),
        slide('A stream can be used only once. Make a new one from the list each time.'),
      ],
      more: [
        quiz('count', 'What does this print?', 'System.out.println(List.of(3, 8, 1, 9).stream().filter(x -> x > 2).count());', ['2', '3', '4', '1'], 1, '3, 8 and 9.'),
        quiz('map', 'What does this print?', 'System.out.println(Stream.of("a", "bb").map(String::length).toList());', ['[a, bb]', '[1, 2]', '3', '[2, 1]'], 1, 'Each word becomes its length.'),
        quiz('range', 'What does IntStream.range(0, 5).sum() give?', undefined, ['15', '10', '5', '4'], 1, '0 + 1 + 2 + 3 + 4.'),
        quiz('Lazy', 'What does this print?', 'Stream.of(1, 2, 3).peek(System.out::print).filter(x -> x > 1);', ['123', '23', 'nothing', '1'], 2, 'No terminal operation, so the pipeline never runs.'),
        tokens('Collect', 'Turn the stream into a list.', ['.collect(', 'Collectors.toList()', ')'], ['.toArrayList()', 'Collectors.list'], 'Collectors.toList(), or .toList() in Java 16+.'),
        spot('Used twice', 'Tap the line that throws IllegalStateException.', 'Stream<String> s = names.stream();\nlong n = s.count();\nList<String> l = s.toList();', 3, 'A stream can only be used once.'),
        lines('Names in capitals', 'Upper-case and sort the names.', ['List<String> out = names.stream()', '    .map(String::toUpperCase)', '    .sorted()', '    .toList();'], ['    .forEach(String::toUpperCase)'], 'map changes each item.'),
      ],
    },
    {
      lesson: [
        slide('Threads run code at the same time. When two threads change the same variable without care, updates get lost: a race condition.', { kind: 'boxes', boxes: [['count++', 'read, add, write (3 steps)'], ['two threads', 'can both read the old value']] }),
        slide('Fix it with an AtomicInteger, or by guarding the code with synchronized so only one thread runs it at a time.', undefined, 'AtomicInteger count = new AtomicInteger();\ncount.incrementAndGet();'),
        slide('join() waits for a thread to finish before you read its results.'),
      ],
      more: [
        quiz('Lost updates', 'Two threads each do count++ 1000 times on a plain int. The result is…', undefined, ['always 2000', 'often less than 2000', 'always 1000', 'always more'], 1, 'Races lose updates.'),
        quiz('synchronized', 'A synchronized method lets … thread(s) run it on one object at a time.', undefined, ['one', 'two', 'all', 'no'], 0, 'One at a time.'),
        quiz('start vs run', 'To start a new thread, call…', undefined, ['t.run()', 't.start()', 't.go()', 't.begin()'], 1, 'run() just runs it on the current thread.'),
        quiz('join', 'What does t.join() do?', undefined, ['Starts t', 'Waits for t to finish', 'Joins two threads into one', 'Stops t'], 1, 'Blocks until t is done.'),
        tokens('Atomic add', 'Add 1 to AtomicInteger hits safely.', ['hits', '.incrementAndGet();'], ['++;', '.add(1)'], 'incrementAndGet.'),
        spot('Unsafe', 'Tap the line that races between threads.', 'class Bank {\n    int total = 0;\n    void add(int n) { total += n; }\n}', 3, 'Mark add synchronized or use an AtomicInteger.'),
        lines('Wait for both', 'Start two threads and wait for both.', ['a.start();', 'b.start();', 'a.join();', 'b.join();'], ['a.run();'], 'start, then join.'),
      ],
    },
  ],
  added: [
    {
      title: 'Optional',
      lesson: [
        slide('Optional<T> is a box that holds a value or is empty. It says clearly "this might be missing" instead of returning null.', { kind: 'boxes', boxes: [['Optional.of("Ada")', 'holds Ada'], ['Optional.empty()', 'holds nothing']] }),
        slide('orElse gives a fallback; map changes the value only if there is one; ifPresent runs code only if there is one.', undefined, 'Optional<String> name = findName(id);\nSystem.out.println(name.map(String::toUpperCase).orElse("NOBODY"));'),
        slide('Optional.of(null) throws. Use Optional.ofNullable(x) when x might be null.'),
      ],
      tasks: [
        quiz('orElse', 'What does this print?', 'Optional<String> o = Optional.empty();\nSystem.out.println(o.orElse("none"));', ['null', 'none', 'Optional.empty', 'an error'], 1, 'The fallback is used.'),
        quiz('map', 'What does this print?', 'System.out.println(Optional.of("sea").map(String::length).orElse(0));', ['sea', '3', '0', 'Optional[3]'], 1, 'map turns "sea" into 3.'),
        quiz('of(null)', 'Optional.of(null) does what?', undefined, ['Makes an empty Optional', 'Throws NullPointerException', 'Holds null', 'Returns null'], 1, 'Use ofNullable for maybe-null values.'),
        quiz('isPresent', 'What does Optional.ofNullable(null).isPresent() give?', undefined, ['true', 'false', 'null', 'an error'], 1, 'It is empty.'),
        quiz('Print', 'What does System.out.println(Optional.of(5)) print?', undefined, ['5', 'Optional[5]', '[5]', 'Optional<5>'], 1, 'Optional shows its box.'),
        tokens('Fallback', 'Read the name or use "guest".', ['name', '.orElse("guest")'], ['.get("guest")', '?? "guest"'], 'orElse.'),
        spot('Unsafe get', 'Tap the line that may throw.', 'Optional<String> o = find("Zed");\nSystem.out.println(o.get());', 2, 'get() on an empty Optional throws. Use orElse or check first.'),
        lines('Only if there', 'Print the score only when it exists.', ['findScore("Ada")', '    .ifPresent(s -> System.out.println(s));'], ['    .orElse(s -> System.out.println(s));'], 'ifPresent runs only when there is a value.'),
        tokens('Maybe null', 'Wrap a value that might be null.', ['Optional', '.ofNullable(value)'], ['.of(value)', '.maybe(value)'], 'ofNullable.'),
        quiz('Stream find', 'stream.filter(...).findFirst() returns…', undefined, ['the item or null', 'an Optional', 'a list', 'a boolean'], 1, 'There might be no match.'),
      ],
    },
    {
      title: 'Collectors',
      lesson: [
        slide('Collectors turn a stream into something new: a list, a map, a joined string, or groups.', { kind: 'boxes', boxes: [['joining(", ")', '"a, b, c"'], ['groupingBy(f)', 'Map of lists'], ['counting()', 'how many']] }),
        slide('groupingBy sorts items into buckets by a key, like grouping words by their first letter.', undefined, 'Map<Integer, List<String>> byLen = words.stream()\n    .collect(Collectors.groupingBy(String::length));'),
        slide('partitioningBy splits into exactly two groups: true and false.'),
      ],
      tasks: [
        quiz('joining', 'What does this print?', 'System.out.println(Stream.of("a", "b", "c").collect(Collectors.joining("-")));', ['abc', 'a-b-c', '[a, b, c]', 'a-b-c-'], 1, 'Joined with dashes between.'),
        quiz('groupingBy', 'Grouping ["hi", "yo", "sea"] by length gives…', undefined, ['{2=[hi, yo], 3=[sea]}', '{hi=2, yo=2, sea=3}', '[2, 2, 3]', '{2=2, 3=1}'], 0, 'Lists of words for each length.'),
        quiz('counting', 'groupingBy(String::length, Collectors.counting()) on ["hi", "yo", "sea"] gives…', undefined, ['{2=[hi, yo], 3=[sea]}', '{2=2, 3=1}', '3', '{hi=1}'], 1, 'Counts instead of lists.'),
        quiz('partitioningBy', 'partitioningBy(x -> x > 2) on [1, 3, 5] gives…', undefined, ['{false=[1], true=[3, 5]}', '[3, 5]', '{1=false}', '2'], 0, 'Two groups: true and false.'),
        quiz('toMap clash', 'Collectors.toMap with two items that have the same key…', undefined, ['keeps the first', 'throws IllegalStateException', 'keeps the last', 'makes a list'], 1, 'Pass a merge function to decide.'),
        tokens('Join', 'Join names with ", ".', ['names.stream()', '.collect(', 'Collectors.joining(", ")', ')'], ['String.join(', 'Collectors.concat('], 'joining.'),
        spot('Missing collect', 'Tap the line that will not compile.', 'List<String> big = words.stream().filter(w -> w.length() > 4);\nSystem.out.println(big.size());', 1, 'filter gives a Stream, not a List. End the pipeline with .toList().'),
        lines('Count letters', 'Count words by first letter.', ['Map<Character, Long> c = words.stream()', '    .collect(Collectors.groupingBy(w -> w.charAt(0), Collectors.counting()));'], ['    .collect(Collectors.counting(w -> w.charAt(0)));'], 'groupingBy with a counting collector.'),
        tokens('Average', 'Average the ages of people.', ['people.stream()', '.mapToInt(Person::getAge)', '.average()'], ['.avg()', '.mean()'], 'average() returns an OptionalDouble.'),
        quiz('Set', 'Collectors.toSet() on [1, 1, 2] gives a set of size…', undefined, ['3', '2', '1', '0'], 1, 'Duplicates vanish.'),
      ],
    },
    {
      title: 'Executors and futures',
      lesson: [
        slide('Making threads by hand is fiddly. An ExecutorService keeps a pool of worker threads and hands them tasks.', undefined, 'ExecutorService pool = Executors.newFixedThreadPool(4);\nFuture<Integer> f = pool.submit(() -> 6 * 7);\nSystem.out.println(f.get());  // 42\npool.shutdown();'),
        slide('submit returns a Future: a promise of a result. get() waits until it is ready.', { kind: 'boxes', boxes: [['submit(task)', 'Future'], ['future.get()', 'waits, then the result'], ['shutdown()', 'no new tasks']] }),
        slide('CompletableFuture chains steps without blocking: supplyAsync(...).thenApply(...).join().'),
      ],
      tasks: [
        quiz('Pool size', 'Executors.newFixedThreadPool(4) runs at most … tasks at the same time.', undefined, ['1', '4', 'unlimited', '0'], 1, 'Four worker threads.'),
        quiz('get', 'future.get() when the task is still running…', undefined, ['returns null', 'waits until it is done', 'throws immediately', 'cancels it'], 1, 'get blocks.'),
        quiz('shutdown', 'Why call pool.shutdown()?', undefined, ['To speed it up', 'So the pool stops when its tasks finish and the program can exit', 'To cancel all running tasks instantly', 'It is never needed'], 1, 'Idle pool threads can keep the program alive.'),
        quiz('thenApply', 'What does this print?', 'int r = CompletableFuture.supplyAsync(() -> 5)\n    .thenApply(x -> x * 2)\n    .join();\nSystem.out.println(r);', ['5', '10', '7', '25'], 1, '5, then doubled.'),
        quiz('Callable', 'A task that returns a value is a…', undefined, ['Runnable', 'Callable', 'Thread', 'Executor'], 1, 'Runnable returns nothing.'),
        tokens('Submit', 'Submit a task that returns 1 to pool.', ['Future<Integer>', 'f', '=', 'pool.submit(() -> 1);'], ['pool.run(', 'new Future('], 'submit returns a Future.'),
        spot('Never stops', 'This program never exits. Tap the line that is missing a partner.', 'ExecutorService pool = Executors.newFixedThreadPool(2);\npool.submit(() -> System.out.println("hi"));', 1, 'The pool is never shut down. Call pool.shutdown().'),
        lines('Run and wait', 'Run a task and print its result.', ['Future<String> f = pool.submit(() -> "done");', 'System.out.println(f.get());', 'pool.shutdown();'], ['System.out.println(f);'], 'get() gives the result.'),
        tokens('Virtual threads', 'Make an executor with a cheap virtual thread per task (Java 21).', ['Executors', '.newVirtualThreadPerTaskExecutor()'], ['.newThreadPool()', '.virtual()'], 'Virtual threads are lightweight.'),
        quiz('Deadlock', 'Thread A holds lock 1 and waits for lock 2; thread B holds lock 2 and waits for lock 1. This is…', undefined, ['a race', 'a deadlock', 'a leak', 'fine'], 1, 'Both wait forever.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Thread Kraken has many arms, all reaching for the same variables at once.'),
      slide('Shared data needs protection: synchronized, AtomicInteger, or thread-safe collections like ConcurrentHashMap. Wait for results with join or get.', { kind: 'boxes', boxes: [['int counter', 'unsafe'], ['AtomicInteger', 'safe'], ['ConcurrentHashMap', 'safe map']] }),
      slide('Five strikes. Ask "can two threads touch this at once?".'),
    ],
    warmups: [
      quiz('Warm-up: HashMap', 'A plain HashMap shared by many writing threads is…', undefined, ['safe', 'unsafe', 'faster', 'read-only'], 1, 'Use ConcurrentHashMap.'),
      quiz('Warm-up: run', 'Calling t.run() instead of t.start()…', undefined, ['starts a new thread', 'runs the code on the current thread', 'throws', 'does nothing'], 1, 'No new thread is made.'),
      quiz('Warm-up: volatile', 'volatile on a field makes sure…', undefined, ['count++ is safe', 'every thread sees the latest value', 'it never changes', 'it is static'], 1, 'Visibility, not atomic updates.'),
      spot('Warm-up: race', 'Many threads call hit(). Tap the line that is not thread-safe.', 'class Score {\n    AtomicInteger good = new AtomicInteger();\n    int bad = 0;\n    void hit() {\n        good.incrementAndGet();\n        bad++;\n    }\n}', 6, 'bad++ on a shared plain int races; good is atomic.'),
      tokens('Warm-up: safe map', 'Make a map many threads can write to.', ['Map<String, Integer>', 'm', '=', 'new ConcurrentHashMap<>();'], ['new HashMap<>();', 'new SyncMap<>()'], 'ConcurrentHashMap.'),
      lines('Warm-up: lock', 'Let only one thread change total at a time.', ['synchronized void add(int n) {', '    total += n;', '}'], ['volatile void add(int n) {'], 'synchronized guards the method.'),
      quiz('Warm-up: atomic', 'AtomicInteger.incrementAndGet() returns…', undefined, ['the old value', 'the new value', 'void', 'true'], 1, 'getAndIncrement returns the old one.'),
      quiz('Warm-up: sleep', 'Thread.sleep(1000) pauses the current thread for…', undefined, ['1 second', '1000 seconds', '1 millisecond', 'forever'], 0, 'The number is in milliseconds.'),
      quiz('Warm-up: parallel', 'list.parallelStream() …', undefined, ['is always faster', 'may split work across threads', 'sorts the list', 'is single-threaded'], 1, 'Useful for big, independent work only.'),
    ],
  },
};
