import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** Java Intermediate, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const javaIntermediateDeep: Deepening = {
  title: 'Java Intermediate in 14 Days',
  summary: 'Java’s toolbox: lists, strings, maps, sets and queues, sorting and enums, then safe looping and removing, wrapper types, formatting text, recursion, files and nested collections, ending with a quiz leaderboard.',
  extra: {
    1: {
      slides: [slide('List.of makes a list you can’t change. new ArrayList<>(List.of(...)) gives you one you can.', undefined, 'List<String> fixed = List.of("a", "b");\nList<String> mine = new ArrayList<>(List.of("a", "b"));\nmine.add("c");   // fine')],
      tasks: [
        quiz('contains', 'What does this print?', 'List<String> pets = new ArrayList<>(List.of("cat", "dog"));\nSystem.out.println(pets.contains("dog"));', ['true', 'false', '1', 'dog'], 0, 'contains checks if the item is there.'),
        quiz('indexOf', 'What does this print?', 'List<String> pets = List.of("cat", "dog", "owl");\nSystem.out.println(pets.indexOf("owl"));', ['2', '3', '1', '-1'], 0, 'Counting starts at 0.'),
        lines('Add at the front', 'Put "first" at the start of list.', ['list.add(0, "first");'], ['list.add("first", 0);'], 'Index first, then the item.'),
      ],
    },
    2: {
      slides: [slide('trim removes spaces at both ends. replace swaps every match. Both return NEW strings, because strings never change.', undefined, 'String s = "  hi there  ";\nString t = s.trim().replace(" ", "_");   // "hi_there"')],
      tasks: [
        quiz('trim', 'What does this print?', 'String s = "  sword  ";\nSystem.out.println("[" + s.trim() + "]");', ['[sword]', '[  sword  ]', '[sword  ]', 'sword'], 0, 'Only the outer spaces go.'),
        quiz('replace', 'What does this print?', 'System.out.println("banana".replace("a", "o"));', ['bonono', 'bonana', 'banana', 'bnn'], 0, 'Every a is replaced.'),
        quiz('Ignore case', 'What does this print?', 'System.out.println("Yes".equalsIgnoreCase("YES"));', ['true', 'false', 'Yes', 'An error'], 0, 'Capitals don’t matter here.'),
      ],
    },
    3: {
      slides: [slide('keySet gives the keys, values gives the values, and entrySet gives key-value pairs together.', undefined, 'for (Map.Entry<String, Integer> e : scores.entrySet()) {\n    System.out.println(e.getKey() + ": " + e.getValue());\n}')],
      tasks: [
        quiz('put twice', 'What does this print?', 'Map<String, Integer> m = new HashMap<>();\nm.put("ada", 3);\nm.put("ada", 9);\nSystem.out.println(m.get("ada") + " " + m.size());', ['9 1', '3 2', '12 1', '9 2'], 0, 'A key appears once; the newest value wins.'),
        quiz('remove', 'After m.remove("ada"), what is m.get("ada")?', undefined, ['null', '0', '9', 'An exception'], 0, 'Missing keys give null.'),
        lines('Sum the values', 'Add up every value in scores.', ['int total = 0;', 'for (int v : scores.values()) {', '    total += v;', '}'], ['for (int v : scores) {'], 'Loop over values().'),
      ],
    },
    4: {
      slides: [slide('A Deque can be used as a stack (push/pop at the front) or a queue (offer at the back, poll at the front). ArrayDeque is the usual choice.', undefined, 'Deque<String> undo = new ArrayDeque<>();\nundo.push("type a");\nundo.push("type b");\nSystem.out.println(undo.pop());   // type b')],
      tasks: [
        quiz('Stack', 'What does this print?', 'Deque<Integer> s = new ArrayDeque<>();\ns.push(1);\ns.push(2);\ns.push(3);\nSystem.out.println(s.pop() + " " + s.pop());', ['3 2', '1 2', '3 1', '2 3'], 0, 'Last in, first out.'),
        quiz('Set size', 'What does this print?', 'Set<String> s = new HashSet<>(List.of("a", "b", "a", "c", "b"));\nSystem.out.println(s.size());', ['3', '5', '2', '4'], 0, 'Duplicates are dropped.'),
        lines('A queue', 'Serve customers in the order they arrived.', ['Queue<String> line = new ArrayDeque<>();', 'line.offer("Ana");', 'line.offer("Ben");', 'System.out.println(line.poll());   // Ana'], ['System.out.println(line.pop());   // Ben'], 'A queue is first in, first out.'),
      ],
    },
    5: {
      slides: [slide('Comparator.comparing builds a comparator from a getter. thenComparing breaks ties, reversed flips the order.', undefined, 'players.sort(Comparator.comparing(Player::score).reversed()\n    .thenComparing(Player::name));')],
      tasks: [
        quiz('Reversed', 'What does this print?', 'List<Integer> n = new ArrayList<>(List.of(3, 1, 2));\nn.sort(Comparator.reverseOrder());\nSystem.out.println(n);', ['[3, 2, 1]', '[1, 2, 3]', '[3, 1, 2]', '[2, 1, 3]'], 0, 'Biggest first.'),
        quiz('By length', 'What does this print?', 'List<String> w = new ArrayList<>(List.of("ccc", "a", "bb"));\nw.sort(Comparator.comparing(String::length));\nSystem.out.println(w);', ['[a, bb, ccc]', '[ccc, bb, a]', '[a, ccc, bb]', '[bb, a, ccc]'], 0, 'Shortest first.'),
        tokens('Biggest first', 'Sort scores from high to low.', ['scores.sort(', 'Comparator.reverseOrder()', ');'], ['Comparator.naturalOrder()', 'scores.reverse('], 'reverseOrder flips the natural order.'),
      ],
    },
    6: {
      slides: [slide('Enums can hold fields and methods, like small classes with a fixed set of objects.', undefined, 'enum Coin {\n    BRONZE(1), SILVER(5), GOLD(10);\n    final int value;\n    Coin(int value) { this.value = value; }\n}\nSystem.out.println(Coin.GOLD.value);   // 10')],
      tasks: [
        quiz('Enum field', 'With the Coin enum above, what is Coin.SILVER.value?', undefined, ['5', '1', '10', 'SILVER'], 0, 'Each constant passes its value to the constructor.'),
        quiz('How many?', 'What does Coin.values().length give?', undefined, ['3', '2', '10', '16'], 0, 'BRONZE, SILVER, GOLD.'),
        lines('Total value', 'Add up the value of every kind of coin.', ['int total = 0;', 'for (Coin c : Coin.values()) {', '    total += c.value;', '}'], ['for (Coin c : Coin) {'], 'values() gives every constant.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Removing safely ─────────────────────────
    {
      title: 'Changing a collection while looping', key: 8,
      lesson: [
        slide('Removing items from a list inside a for-each loop crashes with ConcurrentModificationException: the loop gets confused when the list changes under it.', undefined,
          'for (String s : names) {\n    if (s.isEmpty()) names.remove(s);   // crash!\n}'),
        slide('The easy fix is removeIf: give it a test, and it removes every item that passes.', undefined, 'names.removeIf(s -> s.isEmpty());\nscores.removeIf(x -> x < 0);'),
        slide('An Iterator lets you walk a collection and remove safely as you go.', undefined, 'Iterator<String> it = names.iterator();\nwhile (it.hasNext()) {\n    if (it.next().isEmpty()) it.remove();\n}'),
      ],
      tasks: [
        quiz('Crash', 'What happens when you remove from a list inside its own for-each loop?', undefined, ['A ConcurrentModificationException', 'The item is skipped safely', 'Nothing', 'The list is copied'], 0, 'The loop notices the list changed.',
          { teach: { text: 'Use removeIf or an Iterator to remove while looping.', code: 'list.removeIf(x -> x < 0);' } }),
        quiz('removeIf', 'What does this print?', 'List<Integer> n = new ArrayList<>(List.of(4, -1, 7, -3));\nn.removeIf(x -> x < 0);\nSystem.out.println(n);', ['[4, 7]', '[-1, -3]', '[4, -1, 7, -3]', '[]'], 0, 'Everything below 0 goes.'),
        quiz('Short words', 'What does this print?', 'List<String> w = new ArrayList<>(List.of("a", "tree", "at", "house"));\nw.removeIf(s -> s.length() < 3);\nSystem.out.println(w);', ['[tree, house]', '[a, at]', '[house]', '[a, tree, at, house]'], 0, 'Words shorter than 3 letters are removed.'),
        quiz('Iterator steps', 'Which method moves an Iterator on and gives the next item?', undefined, ['next()', 'hasNext()', 'remove()', 'get()'], 0, 'hasNext only asks if there is one.'),
        quiz('Fixed list', 'What happens with List.of(1, 2).removeIf(x -> x > 1)?', undefined, ['UnsupportedOperationException: List.of can’t change', 'It removes 2', 'Nothing', 'A compile error'], 0, 'Copy into an ArrayList first.'),
        spot('Remove in loop', 'This crashes. Tap the line.', 'for (String item : bag) {\n    if (item.equals("rock")) bag.remove(item);\n}', 2, 'Use bag.removeIf(item -> item.equals("rock")); instead.'),
        spot('Skipped one', 'This loop misses one of two zeros in a row. Tap the line.', 'for (int i = 0; i < nums.size(); i++) {\n    if (nums.get(i) == 0) nums.remove(i);\n}', 2, 'After removing, the next item slides into index i but i++ skips it. Use removeIf.'),
        lines('Iterator', 'Remove every empty name with an Iterator.', ['Iterator<String> it = names.iterator();', 'while (it.hasNext()) {', '    if (it.next().isEmpty()) {', '        it.remove();', '    }', '}'], ['        names.remove(it.next());'], 'Remove through the iterator, not the list.'),
        lines('Clean up', 'Remove every score above 100 in one line.', ['scores.removeIf(s -> s > 100);'], ['scores.remove(s -> s > 100);'], 'removeIf takes the test.'),
        tokens('Remove the done', 'Remove every finished task.', ['tasks.removeIf(', 't ->', 't.isDone()', ');'], ['tasks.remove(', 't.isDone() ->'], 'Parameter, arrow, test.'),
      ],
    },
    // ───────────────────────── Wrappers ─────────────────────────
    {
      title: 'Wrapper types: Integer, Double and friends', key: 9,
      lesson: [
        slide('Collections can only hold objects, so each primitive has a wrapper class: int → Integer, double → Double, boolean → Boolean, char → Character. Java converts between them automatically (autoboxing).', undefined,
          'List<Integer> n = new ArrayList<>();\nn.add(5);         // int 5 is boxed into an Integer\nint x = n.get(0); // and unboxed again'),
        slide('Wrappers have helpers for turning text into numbers and checking characters.', undefined, 'int a = Integer.parseInt("42");\ndouble d = Double.parseDouble("2.5");\nCharacter.isDigit(\'7\')      // true\nCharacter.isLetter(\'?\')     // false'),
        slide('Watch out: compare wrapper objects with equals, not ==. And a null Integer crashes when it is unboxed.', undefined, 'Integer a = 1000, b = 1000;\na == b         // false! two different objects\na.equals(b)    // true'),
      ],
      tasks: [
        quiz('Parse', 'What does this print?', 'int a = Integer.parseInt("40");\nSystem.out.println(a + 2);', ['42', '402', '40', 'An error'], 0, 'parseInt turns text into a real number.',
          { teach: { text: 'Wrappers let numbers live in collections; compare them with equals.', code: 'Integer.parseInt("42")\na.equals(b)' } }),
        quiz('Text plus number', 'What does this print?', 'String s = "40";\nSystem.out.println(s + 2);', ['402', '42', '40', 'An error'], 0, 'A String + anything joins text.'),
        quiz('isDigit', 'What does this print?', 'System.out.println(Character.isDigit(\'x\'));', ['false', 'true', 'x', '0'], 0, 'x is a letter.'),
        quiz('Big numbers', 'Integer a = 1000, b = 1000; What is a.equals(b)?', undefined, ['true', 'false', '1000', 'An error'], 0, 'equals compares values.'),
        quiz('Max value', 'What is Integer.MAX_VALUE + 1?', undefined, ['Integer.MIN_VALUE: it wraps around to a big negative number', 'An exception', '2147483648', '0'], 0, 'ints overflow silently. Use long for huge numbers.'),
        spot('Comparing boxes', 'This says the scores differ even when both are 500. Tap the line.', 'Integer mine = scores.get("me");\nInteger yours = scores.get("you");\nif (mine == yours) System.out.println("Tie!");', 3, 'Use mine.equals(yours): == compares objects, not values.'),
        spot('Null unboxed', 'This crashes for a new player. Tap the line.', 'Map<String, Integer> lives = new HashMap<>();\nint mine = lives.get("newbie");', 2, 'get gives null for a missing key, and null can’t become an int. Use getOrDefault("newbie", 3).'),
        lines('Count digits', 'Count the digits in text.', ['int digits = 0;', 'for (char c : text.toCharArray()) {', '    if (Character.isDigit(c)) digits++;', '}'], ['    if (c.isDigit()) digits++;'], 'char is a primitive: use the Character helper.'),
        lines('Read a price', 'Turn "3.50" into a number and double it.', ['double price = Double.parseDouble("3.50");', 'System.out.println(price * 2);'], ['double price = "3.50" * 2;'], 'Parse first, then do maths.'),
        tokens('Text to int', 'Turn the text age into an int.', ['int n', '=', 'Integer.parseInt(', 'age', ');'], ['Integer.toInt(', '(int) age'], 'parseInt reads text.'),
      ],
    },
    // ───────────────────────── Formatting ─────────────────────────
    {
      title: 'Formatting text and StringBuilder', key: 10,
      lesson: [
        slide('String.format (and System.out.printf) fills placeholders: %s for text, %d for whole numbers, %.2f for a decimal with 2 places.', undefined,
          'String line = String.format("%s scored %d points (%.1f%%)", "Ada", 42, 87.456);\n// Ada scored 42 points (87.5%)'),
        slide('Widths line up columns: %-8s pads text to 8 on the left, %5d pads a number to 5 on the right.', undefined, 'System.out.printf("%-8s|%5d%n", "Ada", 42);\nSystem.out.printf("%-8s|%5d%n", "Bartholomew", 7);'),
        slide('Building a long string with + in a loop makes many throw-away strings. StringBuilder appends into one buffer.', undefined, 'StringBuilder sb = new StringBuilder();\nfor (int i = 1; i <= 3; i++) sb.append(i).append(",");\nSystem.out.println(sb);   // 1,2,3,'),
      ],
      tasks: [
        quiz('Placeholders', 'What does this print?', 'System.out.println(String.format("%s has %d coins", "Mo", 12));', ['Mo has 12 coins', '%s has %d coins', 'Mo has coins 12', 'An error'], 0, 'Each placeholder is filled in order.',
          { teach: { text: '%s text, %d whole number, %.2f decimals, %n new line.', code: 'String.format("%.2f", 3.14159)   // "3.14"' } }),
        quiz('Two places', 'What does this print?', 'System.out.println(String.format("%.2f", 3.14159));', ['3.14', '3.14159', '3.1', '3'], 0, '.2 means two digits after the point.'),
        quiz('Rounded', 'What does this print?', 'System.out.println(String.format("%.0f", 2.7));', ['3', '2', '2.7', '2.0'], 0, 'It rounds to the nearest whole number.'),
        quiz('StringBuilder', 'What does this print?', 'StringBuilder sb = new StringBuilder("cat");\nsb.append("s").reverse();\nSystem.out.println(sb);', ['stac', 'cats', 'tac', 'sact'], 0, '"cats" reversed.'),
        quiz('Wrong type', 'What happens with String.format("%d", 2.5)?', undefined, ['An exception: %d needs a whole number', 'It prints 2', 'It prints 2.5', 'It prints 3'], 0, 'Use %f or %.1f for decimals.'),
        spot('Wrong placeholder', 'This throws an exception. Tap the line.', 'String name = "Ada";\nint hp = 9;\nSystem.out.printf("%d has %d hp%n", name, hp);', 3, 'name is text, so the first placeholder must be %s.'),
        spot('Slow join', 'This is very slow for 100,000 items. Tap the line.', 'String all = "";\nfor (String w : words) {\n    all = all + w + " ";\n}', 3, 'Each + makes a new string. Use a StringBuilder.'),
        lines('A score table', 'Print each name left-aligned in 10 spaces, then the score.', ['for (Player p : players) {', '    System.out.printf("%-10s%5d%n", p.name(), p.score());', '}'], ['    System.out.printf("%10d%5s%n", p.name(), p.score());'], '%-10s for text, %5d for the number.'),
        lines('Build it fast', 'Join numbers 1 to 5 with dashes using a StringBuilder.', ['StringBuilder sb = new StringBuilder();', 'for (int i = 1; i <= 5; i++) {', '    if (i > 1) sb.append("-");', '    sb.append(i);', '}', 'System.out.println(sb);   // 1-2-3-4-5'],
          ['    sb = sb + i;'], 'append adds to the same buffer.'),
        tokens('A price', 'Format price with two decimals.', ['String.format(', '"%.2f"', ',', 'price', ')'], ['"%d"', '"%2f"'], 'A dot before the 2.'),
      ],
    },
    // ───────────────────────── Recursion ─────────────────────────
    {
      title: 'Recursion: methods that call themselves', key: 11,
      lesson: [
        slide('A recursive method solves a problem by calling itself on a smaller piece. It needs a base case where it stops.', undefined,
          'static int factorial(int n) {\n    if (n <= 1) return 1;          // base case\n    return n * factorial(n - 1);    // smaller problem\n}'),
        slide('Each call waits for the one below it, like stacked plates. factorial(3) = 3 × factorial(2) = 3 × 2 × factorial(1) = 3 × 2 × 1.', { kind: 'list', name: 'factorial(3)', items: ['factorial(3) waits for factorial(2)', 'factorial(2) waits for factorial(1)', 'factorial(1) returns 1', 'then 2 × 1 = 2, then 3 × 2 = 6'] }),
        slide('No base case means it never stops: Java throws StackOverflowError. Recursion is great for trees, folders and puzzles.', undefined, 'static int countDown(int n) {\n    if (n == 0) return 0;\n    System.out.println(n);\n    return countDown(n - 1);\n}'),
      ],
      tasks: [
        quiz('Factorial', 'What does factorial(4) return?', undefined, ['24', '10', '4', '16'], 0, '4 × 3 × 2 × 1.', { teach: { text: 'A base case that stops, and a call on a smaller problem.', code: 'if (n <= 1) return 1;\nreturn n * factorial(n - 1);' } }),
        quiz('Sum to n', 'What does sum(4) return?', 'static int sum(int n) {\n    if (n == 0) return 0;\n    return n + sum(n - 1);\n}', ['10', '4', '24', '0'], 0, '4 + 3 + 2 + 1 + 0.'),
        quiz('No base case', 'What happens if a recursive method has no base case?', undefined, ['StackOverflowError: it calls itself forever', 'It returns 0', 'It runs once', 'A compile error'], 0, 'Every recursion needs a way to stop.'),
        quiz('Print order', 'What does this print?', 'static void show(int n) {\n    if (n == 0) return;\n    show(n - 1);\n    System.out.print(n);\n}\n// … in main:\nshow(3);', ['123', '321', '3', '0123'], 0, 'It goes all the way down first, then prints on the way back up.'),
        quiz('Power', 'What does pow(2, 3) return?', 'static int pow(int b, int e) {\n    if (e == 0) return 1;\n    return b * pow(b, e - 1);\n}', ['8', '6', '9', '1'], 0, '2 × 2 × 2.'),
        spot('Never smaller', 'This overflows the stack. Tap the line.', 'static int sum(int n) {\n    if (n == 0) return 0;\n    return n + sum(n);\n}', 3, 'It calls sum(n) again, not sum(n - 1), so it never reaches 0.'),
        spot('Missing stop', 'This overflows for every input. Tap the line to change.', 'static int fact(int n) {\n    return n * fact(n - 1);\n}', 2, 'There is no base case. Add if (n <= 1) return 1; first.'),
        lines('Count letters', 'Count the letters in a word, recursively.', ['static int count(String s) {', '    if (s.isEmpty()) return 0;', '    return 1 + count(s.substring(1));', '}'], ['    return 1 + count(s);'], 'Each call drops the first letter.'),
        lines('Reverse', 'Reverse a word, recursively.', ['static String reverse(String s) {', '    if (s.length() <= 1) return s;', '    return reverse(s.substring(1)) + s.charAt(0);', '}'], ['    return s.charAt(0) + reverse(s.substring(1));'], 'Reverse the rest, then put the first letter last.'),
        tokens('Base case', 'Write the base case for factorial.', ['if (', 'n <= 1', ')', 'return 1;'], ['return 0;', 'n == 100'], 'factorial(1) and factorial(0) are both 1.'),
      ],
    },
    // ───────────────────────── Files ─────────────────────────
    {
      title: 'Reading and writing files', key: 12,
      lesson: [
        slide('java.nio.file.Files reads and writes whole files in one line. Paths say where the file is.', undefined,
          'import java.nio.file.*;\nPath p = Path.of("scores.txt");\nFiles.writeString(p, "Ada 42\\nBen 17\\n");\nList<String> rows = Files.readAllLines(p);'),
        slide('Files can fail to open (missing, no permission), so these methods throw IOException. Catch it, or declare throws IOException.', undefined, 'try {\n    List<String> rows = Files.readAllLines(Path.of("scores.txt"));\n} catch (IOException e) {\n    System.out.println("Couldn’t read the file: " + e.getMessage());\n}'),
        slide('Each line often holds several values. split cuts it into pieces.', undefined, 'for (String row : rows) {\n    String[] parts = row.split(" ");\n    String name = parts[0];\n    int score = Integer.parseInt(parts[1]);\n}'),
      ],
      tasks: [
        quiz('Read all', 'What does Files.readAllLines(p) give you?', undefined, ['A List<String>, one string per line', 'One long String', 'An int', 'A Path'], 0, 'One item per line.',
          { teach: { text: 'Files.readAllLines and Files.writeString, inside try/catch for IOException.', code: 'List<String> rows = Files.readAllLines(Path.of("a.txt"));' } }),
        quiz('Missing file', 'What happens if scores.txt doesn’t exist when you read it?', undefined, ['An IOException (NoSuchFileException) is thrown', 'An empty list', 'It creates the file', 'null'], 0, 'That’s why reading goes in try/catch.'),
        quiz('Split', 'What does this print?', 'String[] parts = "Ada,42,blue".split(",");\nSystem.out.println(parts[1]);', ['42', 'Ada', 'blue', 'Ada,42,blue'], 0, 'Index 1 is the second piece.'),
        quiz('Overwrite', 'What does Files.writeString(p, "hi") do to a file that already has text?', undefined, ['Replaces it all with "hi"', 'Adds "hi" at the end', 'Fails', 'Asks first'], 0, 'Use StandardOpenOption.APPEND to add to the end.'),
        quiz('Checked', 'Why must file code handle IOException?', undefined, ['It is a checked exception: the compiler insists', 'It never happens', 'It makes files faster', 'For style only'], 0, 'Catch it or declare throws IOException.'),
        spot('Not handled', 'Tap the line the compiler rejects (main has no throws).', 'public static void main(String[] args) {\n    List<String> rows = Files.readAllLines(Path.of("a.txt"));\n    System.out.println(rows.size());\n}', 2, 'readAllLines throws IOException. Wrap it in try/catch.'),
        spot('Text not number', 'The total joins text instead of adding. Tap the line.', 'int total = 0;\nfor (String row : rows) {\n    String score = row.split(" ")[1];\n    System.out.println(total + score);\n}', 3, 'Parse it first: int score = Integer.parseInt(row.split(" ")[1]); then add it to total.'),
        lines('Save scores', 'Write two lines to scores.txt safely.', ['try {', '    Files.writeString(Path.of("scores.txt"), "Ada 42\\nBen 17\\n");', '} catch (IOException e) {', '    System.out.println("Couldn’t save: " + e.getMessage());', '}'], ['Files.writeString("scores.txt", "Ada 42");'], 'writeString takes a Path.'),
        lines('Load and total', 'Read scores.txt and add up the scores.', ['int total = 0;', 'for (String row : Files.readAllLines(Path.of("scores.txt"))) {', '    total += Integer.parseInt(row.split(" ")[1]);', '}', 'System.out.println(total);'], ['    total += row.split(" ")[1];'], 'Split, pick the number, parse it.'),
        tokens('A path', 'Make a Path to save.txt.', ['Path p', '=', 'Path.of(', '"save.txt"', ');'], ['new File(', 'Path("save.txt")'], 'Path.of builds a path.'),
      ],
    },
    // ───────────────────────── Nested collections ─────────────────────────
    {
      title: 'Collections inside collections', key: 13,
      lesson: [
        slide('A map can hold lists: one list per key. Great for grouping, like every pupil in each class.', undefined,
          'Map<String, List<String>> classes = new HashMap<>();\nclasses.computeIfAbsent("4B", k -> new ArrayList<>()).add("Ada");\nclasses.computeIfAbsent("4B", k -> new ArrayList<>()).add("Ben");\n// {4B=[Ada, Ben]}'),
        slide('computeIfAbsent gets the list for a key, creating an empty one first if there isn’t one yet.', { kind: 'boxes', boxes: [['key missing', 'make new ArrayList, store it, return it'], ['key there', 'return the existing list']] }),
        slide('A list of lists makes a grid that can grow.', undefined, 'List<List<Integer>> grid = new ArrayList<>();\nfor (int r = 0; r < 3; r++) grid.add(new ArrayList<>(List.of(0, 0, 0)));\ngrid.get(1).set(2, 9);'),
      ],
      tasks: [
        quiz('Grouped', 'What does this print?', 'Map<String, List<String>> m = new TreeMap<>();\nm.computeIfAbsent("fruit", k -> new ArrayList<>()).add("apple");\nm.computeIfAbsent("veg", k -> new ArrayList<>()).add("leek");\nm.computeIfAbsent("fruit", k -> new ArrayList<>()).add("plum");\nSystem.out.println(m);',
          ['{fruit=[apple, plum], veg=[leek]}', '{fruit=[plum], veg=[leek]}', '{apple=fruit, leek=veg, plum=fruit}', '{fruit=apple, veg=leek}'], 0, 'Both fruits share one list.',
          { teach: { text: 'Map of lists for grouping; computeIfAbsent creates the list when needed.', code: 'map.computeIfAbsent(key, k -> new ArrayList<>()).add(item);' } }),
        quiz('Grid cell', 'With the grid above after grid.get(1).set(2, 9), what is grid.get(1)?', undefined, ['[0, 0, 9]', '[0, 9, 0]', '[9, 0, 0]', '[0, 0, 0]'], 0, 'Row 1, position 2.'),
        quiz('Size', 'What does m.get("fruit").size() give for the map above?', undefined, ['2', '1', '3', '0'], 0, 'apple and plum.'),
        quiz('Why computeIfAbsent?', 'What problem does computeIfAbsent solve?', undefined, ['You don’t have to check whether the list exists before adding', 'It sorts the map', 'It removes duplicates', 'It makes the map faster'], 0, 'No more null checks.'),
        quiz('Shared rows', 'grid.add(row); grid.add(row); with the SAME list row. You change grid.get(0).set(0, 5). What is grid.get(1).get(0)?', undefined, ['5: both rows are the same list', '0', 'null', 'An error'], 0, 'Create a new list for every row.'),
        spot('Null list', 'This crashes the first time a class is seen. Tap the line.', 'Map<String, List<String>> classes = new HashMap<>();\nclasses.get("4B").add("Ada");', 2, 'There is no list for 4B yet. Use computeIfAbsent.'),
        spot('One row three times', 'Changing one row changes them all. Tap the line.', 'List<Integer> row = new ArrayList<>(List.of(0, 0, 0));\nfor (int r = 0; r < 3; r++) grid.add(row);', 2, 'Add a new ArrayList each time, not the same row.'),
        lines('Group by first letter', 'Group words by their first letter.', ['Map<Character, List<String>> byLetter = new TreeMap<>();', 'for (String w : words) {', '    byLetter.computeIfAbsent(w.charAt(0), k -> new ArrayList<>()).add(w);', '}'], ['    byLetter.get(w.charAt(0)).add(w);'], 'Create the list when needed.'),
        lines('Print groups', 'Print each class and its pupils.', ['for (Map.Entry<String, List<String>> e : classes.entrySet()) {', '    System.out.println(e.getKey() + ": " + String.join(", ", e.getValue()));', '}'], ['    System.out.println(e.getKey() + ": " + e.getValue().join(", "));'], 'String.join joins a list.'),
        tokens('A grouping map', 'Declare a map from a String to a list of Strings.', ['Map<', 'String,', 'List<String>', '>', 'groups'], ['Map<List<String>>', 'Map[String]'], 'Key type, then value type.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a quiz leaderboard', key: 14,
      lesson: [
        slide('Project: a leaderboard for a class quiz. Results are stored in a file, one per line like "Ada,4B,42". You will load them, total each player, rank them and print a neat table.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['a Result record', 'load lines from a file', 'total each player with a map', 'rank them with a comparator', 'group by class', 'print a formatted table'] }),
        slide('It uses records, maps, sorting, formatting and files: the whole two weeks in one program.'),
      ],
      tasks: [
        quiz('One line', 'How do you get the score from "Ada,4B,42"?', undefined, ['Integer.parseInt(line.split(",")[2])', 'line[2]', 'line.split(",")[2] + 0', 'Integer.parseInt(line)'], 0, 'Split, take piece 2, parse it.',
          { teach: 'Records hold rows; maps total them; comparators rank; printf prints.' }),
        lines('Step 1: a record', 'Declare a Result record.', ['record Result(String name, String group, int score) {}'], ['record Result(name, group, score) {}'], 'Each field needs a type.'),
        lines('Step 2: load', 'Turn each line into a Result.', ['List<Result> results = new ArrayList<>();', 'for (String line : Files.readAllLines(Path.of("results.txt"))) {', '    String[] p = line.split(",");', '    results.add(new Result(p[0], p[1], Integer.parseInt(p[2])));', '}'],
          ['    results.add(new Result(p[0], p[1], p[2]));'], 'The score must be parsed.'),
        lines('Step 3: totals', 'Add up each player’s scores.', ['Map<String, Integer> totals = new HashMap<>();', 'for (Result r : results) {', '    totals.merge(r.name(), r.score(), Integer::sum);', '}'], ['    totals.put(r.name(), r.score());'], 'merge adds to what is there; put would overwrite.'),
        quiz('merge', 'Ada has rows with 10 and 15. What is totals.get("Ada")?', undefined, ['25', '15', '10', '1015'], 0, 'merge sums them.'),
        lines('Step 4: rank', 'Sort the players from highest total to lowest.', ['List<Map.Entry<String, Integer>> ranked = new ArrayList<>(totals.entrySet());', 'ranked.sort(Map.Entry.<String, Integer>comparingByValue().reversed());'], ['ranked.sort(Map.Entry.comparingByKey());'], 'By value, biggest first.'),
        lines('Step 5: print', 'Print the table with a place number.', ['int place = 1;', 'for (Map.Entry<String, Integer> e : ranked) {', '    System.out.printf("%2d. %-10s %4d%n", place++, e.getKey(), e.getValue());', '}'], ['    System.out.printf("%d. %d %s%n", place++, e.getKey(), e.getValue());'], 'Text with %s, numbers with %d.'),
        spot('Overwritten', 'Every player’s total is just their last score. Tap the line.', 'for (Result r : results) {\n    totals.put(r.name(), r.score());\n}', 2, 'put replaces the old value. Use merge with Integer::sum.'),
        lines('Step 6: by class', 'Group player names by class.', ['Map<String, Set<String>> byGroup = new TreeMap<>();', 'for (Result r : results) {', '    byGroup.computeIfAbsent(r.group(), k -> new TreeSet<>()).add(r.name());', '}'], ['    byGroup.get(r.group()).add(r.name());'],
          'A TreeSet keeps each class’s names unique and sorted.', { kind: 'challenge' }),
        tokens('Add it up', 'Add score to name’s total in the map.', ['totals.merge(', 'name,', 'score,', 'Integer::sum', ');'], ['totals.put(', 'Integer::add'], 'merge combines with the old value.'),
      ],
    },
  ],
  order: [1, 2, 8, 3, 9, 4, 10, 5, 11, 6, 12, 13, 14, 7],
};
