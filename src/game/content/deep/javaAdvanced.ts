import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** Java Advanced, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const javaAdvancedDeep: Deepening = {
  title: 'Java Advanced in 14 Days',
  summary: 'Object-oriented Java: encapsulation, interfaces, exceptions, inheritance, static and final, records, then Comparable, nested classes and lambdas, composition, immutability, unit tests and packages, ending with a bank-account system.',
  extra: {
    1: {
      slides: [slide('Encapsulation means the object guards its own data. Outside code asks through methods, and the methods refuse bad values.', undefined, 'public void setHp(int hp) {\n    if (hp < 0) throw new IllegalArgumentException("hp can’t be negative");\n    this.hp = hp;\n}')],
      tasks: [
        quiz('Who can see?', 'Which code can read a private field?', undefined, ['Only code inside the same class', 'Any class in the package', 'Subclasses', 'Everyone'], 0, 'private is the tightest level.'),
        quiz('Why guard?', 'Why use a setter instead of a public field?', undefined, ['The setter can check and refuse bad values', 'It is faster', 'Fields can’t be changed', 'It saves memory'], 0, 'The object stays valid.'),
        spot('Open door', 'Anyone can set a negative balance. Tap the line.', 'public class Wallet {\n    public int coins;\n}', 2, 'Make coins private and add methods that check.'),
      ],
    },
    2: {
      slides: [slide('A class can implement many interfaces. Each one is a promise of what it can do.', undefined, 'class Duck implements Swimmer, Flyer {\n    public void swim() { … }\n    public void fly() { … }\n}')],
      tasks: [
        quiz('How many?', 'How many interfaces can one class implement?', undefined, ['As many as it likes', 'Only one', 'Two', 'None'], 0, 'But it can only extend one class.'),
        quiz('As a type', 'Swimmer s = new Duck(); Which methods can you call on s?', undefined, ['Only Swimmer’s methods, like swim()', 'swim() and fly()', 'None', 'Only fly()'], 0, 'The variable’s type decides what is visible.'),
        lines('Two promises', 'Declare Robot that can both walk and talk.', ['class Robot implements Walker, Talker {', '    public void walk() { System.out.println("clank"); }', '    public void talk() { System.out.println("beep"); }', '}'], ['class Robot extends Walker, Talker {'], 'implements for interfaces, separated by commas.'),
      ],
    },
    3: {
      slides: [slide('try-with-resources closes things like files and scanners for you, even if an exception happens.', undefined, 'try (Scanner in = new Scanner(Path.of("a.txt"))) {\n    System.out.println(in.nextLine());\n}   // in is closed here')],
      tasks: [
        quiz('Closed when?', 'When is the Scanner in a try-with-resources closed?', undefined, ['At the end of the try block, even after an exception', 'Never', 'When main ends', 'Only if there is no exception'], 0, 'Automatic and safe.'),
        quiz('throw vs throws', 'What is the difference between throw and throws?', undefined, ['throw raises an exception; throws in a method header warns callers it might', 'They are the same', 'throws raises one', 'throw is for checked only'], 0, 'One acts, one declares.'),
        quiz('Message', 'What does this print?', 'try {\n    throw new IllegalStateException("no fuel");\n} catch (IllegalStateException e) {\n    System.out.println(e.getMessage());\n}', ['no fuel', 'IllegalStateException', 'null', 'Nothing'], 0, 'getMessage returns the text given to it.'),
      ],
    },
    4: {
      slides: [slide('Calling an overridden method through a parent-type variable still runs the child’s version. This is polymorphism.', undefined, 'Animal a = new Cat();\na.speak();   // Cat’s speak runs')],
      tasks: [
        quiz('Which runs?', 'What does this print?', 'class Animal { String speak() { return "..."; } }\nclass Cat extends Animal { String speak() { return "Meow"; } }\n// … in main:\nAnimal a = new Cat();\nSystem.out.println(a.speak());', ['Meow', '...', 'An error', 'Animal'], 0, 'The object is a Cat.'),
        quiz('super first', 'Where must super(...) go in a constructor?', undefined, ['As the very first statement', 'Last', 'Anywhere', 'In a separate method'], 0, 'The parent is built first.'),
        spot('Can’t create', 'Tap the line the compiler rejects.', 'abstract class Shape {\n    abstract double area();\n}\nShape s = new Shape();', 4, 'Abstract classes can’t be created. Make a subclass like Circle.'),
      ],
    },
    5: {
      slides: [slide('A static nested helper or a private constructor can make a utility class that is never created: just static methods, like Math.', undefined, 'final class Dice {\n    private Dice() {}\n    static int roll() { return (int) (Math.random() * 6) + 1; }\n}')],
      tasks: [
        quiz('Utility', 'Why give a utility class a private constructor?', undefined, ['So nobody creates useless objects of it', 'To make it faster', 'So it can’t have methods', 'It is required'], 0, 'Callers use Dice.roll() directly.'),
        quiz('final variable', 'What does final int MAX = 5; prevent?', undefined, ['Changing MAX after it is set', 'Reading MAX', 'Using MAX in methods', 'Nothing'], 0, 'Constants are often static final, in CAPITALS.'),
        tokens('A constant', 'Declare a shared constant LIVES equal to 3.', ['static', 'final', 'int', 'LIVES = 3;'], ['const', 'var LIVES'], 'Java uses static final for constants.'),
      ],
    },
    6: {
      slides: [slide('A record can check its values in a compact constructor, so a bad record can never exist.', undefined, 'record Point(int x, int y) {\n    Point {\n        if (x < 0 || y < 0) throw new IllegalArgumentException("off the map");\n    }\n}')],
      tasks: [
        quiz('toString', 'What does this print?', 'record Point(int x, int y) {}\n// … in main:\nSystem.out.println(new Point(2, 5));', ['Point[x=2, y=5]', '(2, 5)', 'Point@1b6d', '2 5'], 0, 'Records write a readable toString for you.'),
        quiz('Equal records', 'new Point(1, 2).equals(new Point(1, 2)) is…', undefined, ['true', 'false', 'An error', 'Only with ==' ], 0, 'Records compare their fields.'),
        lines('Checked record', 'Make a Money record that refuses negative amounts.', ['record Money(int cents) {', '    Money {', '        if (cents < 0) throw new IllegalArgumentException("negative");', '    }', '}'], ['    Money(int cents) { this.cents = cents; return; }'], 'A compact constructor has no brackets after the name.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Comparable ─────────────────────────
    {
      title: 'Comparable: objects that know their order', key: 8,
      lesson: [
        slide('Implement Comparable<T> and write compareTo, and your objects can be sorted with Collections.sort or put in a TreeSet. Return negative if this comes first, positive if it comes after, 0 if equal.', undefined,
          'record Card(int rank) implements Comparable<Card> {\n    public int compareTo(Card other) {\n        return Integer.compare(rank, other.rank);\n    }\n}'),
        slide('This is the "natural order". A Comparator is a separate, extra order you can pass in when you need a different one.', { kind: 'boxes', boxes: [['Comparable', 'one natural order, inside the class'], ['Comparator', 'any number of orders, outside the class']] }),
        slide('Use Integer.compare, not subtraction: a - b can overflow with big numbers and give the wrong sign.', undefined, 'return Integer.compare(a, b);   // safe\nreturn a - b;                   // can overflow'),
      ],
      tasks: [
        quiz('Sign', 'What should a.compareTo(b) return when a should come before b?', undefined, ['A negative number', 'A positive number', '0', 'true'], 0, 'Negative means "I go first".',
          { teach: { text: 'compareTo: negative first, positive after, 0 equal. Use Integer.compare.', code: 'return Integer.compare(score, other.score);' } }),
        quiz('Sorted cards', 'What does this print?', 'List<Card> h = new ArrayList<>(List.of(new Card(9), new Card(2), new Card(5)));\nCollections.sort(h);\nSystem.out.println(h);', ['[Card[rank=2], Card[rank=5], Card[rank=9]]', '[Card[rank=9], Card[rank=5], Card[rank=2]]', '[Card[rank=9], Card[rank=2], Card[rank=5]]', 'An error'], 0, 'Natural order: lowest rank first.'),
        quiz('compare', 'What does Integer.compare(7, 3) return?', undefined, ['A positive number', 'A negative number', '0', '4 exactly, always'], 0, '7 comes after 3.'),
        quiz('Strings', 'What sign does "apple".compareTo("banana") have?', undefined, ['Negative', 'Positive', 'Zero', 'It throws'], 0, 'a comes before b.'),
        quiz('Without Comparable', 'You put objects that aren’t Comparable into a TreeSet with no Comparator. What happens?', undefined, ['A ClassCastException when adding', 'They are kept in insertion order', 'Nothing', 'A compile error always'], 0, 'TreeSet must know how to order them.'),
        spot('Backwards', 'This sorts the highest level first, but should sort lowest first. Tap the line.', 'record Hero(int level) implements Comparable<Hero> {\n    public int compareTo(Hero o) {\n        return Integer.compare(o.level, level);\n    }\n}', 3, 'The arguments are swapped. Use Integer.compare(level, o.level).'),
        spot('Overflow', 'This sorts wrongly for huge numbers. Tap the line.', 'public int compareTo(Score o) {\n    return points - o.points;\n}', 2, 'Subtraction can overflow. Use Integer.compare(points, o.points).'),
        lines('By name', 'Make Pupil sort by name.', ['record Pupil(String name) implements Comparable<Pupil> {', '    public int compareTo(Pupil o) {', '        return name.compareTo(o.name);', '    }', '}'], ['        return name == o.name;'], 'Strings already have compareTo.'),
        lines('Two rules', 'Sort by score, and by name when scores tie.', ['public int compareTo(Player o) {', '    int byScore = Integer.compare(score, o.score);', '    if (byScore != 0) return byScore;', '    return name.compareTo(o.name);', '}'], ['    return byScore + name.compareTo(o.name);'], 'Only check the name when the scores are equal.'),
        tokens('Promise an order', 'Make Ticket comparable with other Tickets.', ['class Ticket', 'implements', 'Comparable<Ticket>'], ['extends Comparable', 'Comparator<Ticket>'], 'Comparable is an interface.'),
      ],
    },
    // ───────────────────────── Nested and lambdas ─────────────────────────
    {
      title: 'Inner classes, anonymous classes and lambdas', key: 9,
      lesson: [
        slide('A class can live inside another. A static nested class is just tidily grouped; an inner (non-static) class belongs to an object of the outer class and can use its fields.', undefined,
          'class Game {\n    private int level = 3;\n    static class Settings { boolean sound = true; }\n    class Hud { String show() { return "Level " + level; } }\n}'),
        slide('An anonymous class makes a one-off implementation right where you need it.', undefined, 'Runnable hello = new Runnable() {\n    public void run() { System.out.println("hi"); }\n};'),
        slide('If the interface has only ONE abstract method (a functional interface), a lambda does the same job in one line.', undefined, 'Runnable hello = () -> System.out.println("hi");\nComparator<String> byLen = (a, b) -> Integer.compare(a.length(), b.length());'),
      ],
      tasks: [
        quiz('Functional', 'When can you use a lambda instead of an anonymous class?', undefined, ['When the interface has exactly one abstract method', 'Always', 'Only for Runnable', 'Never in Java'], 0, 'Like Runnable, Comparator, or your own.',
          { teach: { text: 'One-method interfaces can be written as lambdas.', code: 'Runnable r = () -> System.out.println("go");' } }),
        quiz('Run it', 'What does this print?', 'Runnable r = () -> System.out.println("go!");\nr.run();\nr.run();', ['go! twice', 'go! once', 'Nothing', 'An error'], 0, 'Each run() runs the lambda.'),
        quiz('Inner class', 'What can an inner (non-static) class use that a static nested class can’t?', undefined, ['The fields of its outer object', 'static methods', 'Its own fields', 'Imports'], 0, 'It is tied to an outer object.'),
        quiz('Your own', 'What does this print?', 'interface Op { int apply(int a, int b); }\n// … in main:\nOp times = (a, b) -> a * b;\nSystem.out.println(times.apply(4, 5));', ['20', '9', '45', 'An error'], 0, 'The lambda is apply.'),
        quiz('Captured', 'A lambda uses a local variable count. What rule applies?', undefined, ['count must be effectively final: never changed after it is set', 'count must be static', 'count must be public', 'No rules'], 0, 'Lambdas capture values, not changing variables.'),
        spot('Changing captured', 'Tap the line the compiler rejects.', 'int clicks = 0;\nRunnable r = () -> System.out.println(clicks);\nclicks++;', 3, 'clicks is used in a lambda, so it can’t change afterwards. Use an AtomicInteger or a field.'),
        spot('Two methods', 'Tap the line that stops this lambda from compiling.', 'interface Shape {\n    double area();\n    double perimeter();\n}\nShape s = () -> 4.0;', 5, 'Shape has two abstract methods, so no lambda can stand for it.'),
        lines('Sort by length', 'Sort words by length with a lambda.', ['words.sort((a, b) -> Integer.compare(a.length(), b.length()));'], ['words.sort((a, b) -> a.length() > b.length());'], 'A comparator returns an int.'),
        lines('A button action', 'Give a button an action as an anonymous class.', ['button.setOnClick(new ClickHandler() {', '    public void onClick() {', '        System.out.println("Clicked!");', '    }', '});'], ['button.setOnClick(new ClickHandler());'], 'The body goes in braces after new ClickHandler().'),
        tokens('As a lambda', 'Write a Runnable that prints "tick".', ['Runnable r', '=', '() ->', 'System.out.println("tick");'], ['new Runnable ->', '=>'], 'Java lambdas use ->.'),
      ],
    },
    // ───────────────────────── Composition ─────────────────────────
    {
      title: 'Composition and good design', key: 10,
      lesson: [
        slide('"is a" → inheritance (a Dog is an Animal). "has a" → composition (a Car has an Engine). Most of the time, has-a is the better choice.', { kind: 'boxes', boxes: [['is a', 'class Dog extends Animal'], ['has a', 'class Car { private Engine engine; }']] }),
        slide('Composition lets you swap parts. Give an object its parts through the constructor, typed as interfaces.', undefined,
          'class Car {\n    private final Engine engine;\n    Car(Engine engine) { this.engine = engine; }\n    void start() { engine.start(); }\n}\nnew Car(new ElectricEngine());\nnew Car(new PetrolEngine());'),
        slide('Good classes have ONE job. A class that loads files, does maths AND draws the screen should be split up.', { kind: 'list', name: 'signs a class does too much', items: ['a very long file', 'a name with "And" or "Manager"', 'changes for many different reasons', 'hard to test'] }),
      ],
      tasks: [
        quiz('is-a or has-a', 'A Library and its Books?', undefined, ['Composition: a Library has Books', 'Inheritance: a Library is a Book', 'Neither', 'Both'], 0, 'A library is not a kind of book.',
          { teach: { text: 'Prefer has-a; pass parts in as interfaces; one job per class.', code: 'Car(Engine engine) { this.engine = engine; }' } }),
        quiz('Good inheritance', 'Which pair fits inheritance?', undefined, ['SavingsAccount is an Account', 'Player has a Sword', 'House has Rooms', 'Phone has a Battery'], 0, 'Only that one is a "kind of".'),
        quiz('Swapping', 'Car takes an Engine interface in its constructor. How do you make an electric car?', undefined, ['new Car(new ElectricEngine())', 'Write a new ElectricCar class copying Car', 'Change Car’s code', 'It can’t be done'], 0, 'Just pass a different part.'),
        quiz('One job', 'A class ReportPrinterAndEmailerAndSaver probably…', undefined, ['Does too much and should be split', 'Is perfect', 'Needs more methods', 'Should be static'], 0, 'One clear job per class.'),
        quiz('Testing', 'Why does passing parts into the constructor make testing easier?', undefined, ['Tests can pass in fake parts', 'Tests run faster', 'It removes bugs', 'It avoids constructors'], 0, 'A FakeEngine can record what happened.'),
        spot('Wrong relationship', 'Tap the line that uses inheritance where composition fits.', 'class Battery { int charge; }\nclass Phone extends Battery { }', 2, 'A phone isn’t a kind of battery. Give Phone a Battery field.'),
        spot('Hard-wired', 'This Car can only ever have a petrol engine. Tap the line.', 'class Car {\n    private final Engine engine = new PetrolEngine();\n}', 2, 'Take the Engine through the constructor instead.'),
        lines('Has a weapon', 'Give Hero a Weapon it uses to attack.', ['class Hero {', '    private final Weapon weapon;', '    Hero(Weapon weapon) { this.weapon = weapon; }', '    int attack() { return weapon.damage(); }', '}'], ['class Hero extends Weapon {'], 'The hero asks its weapon.'),
        lines('A fake part', 'Write a fake Engine for tests that remembers it was started.', ['class FakeEngine implements Engine {', '    boolean started = false;', '    public void start() { started = true; }', '}'], ['class FakeEngine extends Car {'], 'The test can then check started.'),
        tokens('Hold a part', 'Declare a private, unchangeable Engine field.', ['private', 'final', 'Engine', 'engine;'], ['public', 'extends Engine'], 'Keep parts private and final.'),
      ],
    },
    // ───────────────────────── Immutability ─────────────────────────
    {
      title: 'Immutable objects and defensive copies', key: 11,
      lesson: [
        slide('An immutable object never changes after it is made. String, Integer and records (with immutable fields) are immutable. They are simple and safe to share.', undefined,
          'final class Colour {\n    private final int r, g, b;\n    Colour(int r, int g, int b) { this.r = r; this.g = g; this.b = b; }\n    Colour darker() { return new Colour(r / 2, g / 2, b / 2); }   // a NEW colour\n}'),
        slide('Careful with lists: a final field holding a list can still have its CONTENTS changed by whoever has the same list. Copy it when it comes in and when it goes out.', undefined,
          'Team(List<String> members) {\n    this.members = List.copyOf(members);   // our own unchangeable copy\n}\nList<String> members() { return members; }   // safe: it can’t be changed'),
        slide('Recipe for an immutable class:', { kind: 'list', name: 'immutable checklist', items: ['all fields private final', 'no setters', 'class is final (or a record)', 'copy lists and arrays in and out', '"change" methods return a new object'] }),
      ],
      tasks: [
        quiz('Immutable', 'Which of these is immutable?', undefined, ['String', 'ArrayList', 'StringBuilder', 'int[]'], 0, 'String methods always return new strings.',
          { teach: { text: 'final fields, no setters, copy collections, return new objects.', code: 'this.items = List.copyOf(items);' } }),
        quiz('Unchanged', 'What does this print?', 'String s = "hi";\ns.toUpperCase();\nSystem.out.println(s);', ['hi', 'HI', 'Hi', 'An error'], 0, 'The result was thrown away; s didn’t change.'),
        quiz('final list', 'private final List<String> names; What does final stop?', undefined, ['Pointing names at a different list, but not adding to the list', 'All changes to the list', 'Reading the list', 'Nothing'], 0, 'final is about the variable, not the object.'),
        quiz('copyOf', 'You build a Team from a list, then add to the original list. With List.copyOf in the constructor, does the Team change?', undefined, ['No: it has its own copy', 'Yes', 'It crashes', 'Only sometimes'], 0, 'That is a defensive copy.'),
        quiz('Change method', 'In an immutable Colour, what should darker() do?', undefined, ['Return a new Colour', 'Change r, g and b', 'Return void', 'Throw an exception'], 0, 'The original stays the same.'),
        spot('Leaky getter', 'Callers can add players to the team from outside. Tap the line.', 'final class Team {\n    private final List<String> players = new ArrayList<>();\n    List<String> players() { return players; }\n}', 3, 'It hands out the real list. Return List.copyOf(players).'),
        spot('Setter', 'This class is meant to be immutable. Tap the line that breaks that.', 'final class Point {\n    private final int x;\n    private int y;\n    void setY(int y) { this.y = y; }\n}', 4, 'Immutable classes have no setters, and every field should be final.'),
        lines('Moved point', 'Write moveBy that returns a new Point instead of changing this one.', ['Point moveBy(int dx, int dy) {', '    return new Point(x + dx, y + dy);', '}'], ['    x += dx; y += dy;'], 'Return a fresh object.'),
        lines('Safe team', 'Copy the list when it comes in.', ['final class Team {', '    private final List<String> members;', '    Team(List<String> members) {', '        this.members = List.copyOf(members);', '    }', '}'], ['        this.members = members;'], 'Now no-one else holds our list.'),
        tokens('Locked copy', 'Store an unchangeable copy of items.', ['this.items', '=', 'List.copyOf(', 'items', ');'], ['new List(', 'items.clone'], 'List.copyOf makes a fixed copy.'),
      ],
    },
    // ───────────────────────── Testing ─────────────────────────
    {
      title: 'Unit testing with JUnit', key: 12,
      lesson: [
        slide('A unit test checks one small piece of code. JUnit runs every method marked @Test and reports which pass.', undefined,
          'import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.*;\n\nclass WalletTest {\n    @Test\n    void addsCoins() {\n        Wallet w = new Wallet();\n        w.add(5);\n        assertEquals(5, w.coins());\n    }\n}'),
        slide('Arrange, Act, Assert: set things up, do the one action, check the result.', { kind: 'list', name: 'every test', items: ['Arrange: make the objects', 'Act: call the method', 'Assert: check what happened'] }),
        slide('Test the rules too: assertThrows checks that bad input is refused.', undefined, '@Test\nvoid refusesNegative() {\n    Wallet w = new Wallet();\n    assertThrows(IllegalArgumentException.class, () -> w.add(-1));\n}'),
      ],
      tasks: [
        quiz('@Test', 'What does @Test tell JUnit?', undefined, ['This method is a test to run', 'Skip this method', 'This is main', 'Make it faster'], 0, 'JUnit finds and runs these.',
          { teach: { text: 'Arrange, act, assert. One idea per test.', code: 'assertEquals(expected, actual);' } }),
        quiz('Order', 'In assertEquals(5, w.coins()), which is the expected value?', undefined, ['5, the first argument', 'w.coins()', 'Both', 'Neither'], 0, 'Expected first, actual second.'),
        quiz('Refused', 'Which assertion checks that a method throws?', undefined, ['assertThrows', 'assertEquals', 'assertTrue', 'assertNull'], 0, 'Give it the exception class and a lambda.'),
        quiz('Good test name', 'Which is the clearest test name?', undefined, ['refusesNegativeDeposit', 'test1', 'walletStuff', 'myTest'], 0, 'Say what behaviour is checked.'),
        quiz('Failing test', 'A test that used to pass now fails after your change. What does that tell you?', undefined, ['Your change broke something the test protects', 'The test is useless', 'JUnit is broken', 'Nothing'], 0, 'Tests catch mistakes early.'),
        spot('Swapped', 'When this fails, the message says "expected 7 but was 10". Tap the line.', 'Wallet w = new Wallet();\nw.add(10);\nassertEquals(w.coins(), 10);', 3, 'Expected comes first: assertEquals(10, w.coins()). The swap makes failure messages confusing.'),
        spot('Tests nothing', 'This test passes even when add is broken. Tap the line that should be an assert.', 'Wallet w = new Wallet();\nw.add(5);\nSystem.out.println(w.coins());', 3, 'Printing checks nothing. Use assertEquals(5, w.coins()); so the test fails when it is wrong.'),
        lines('Spend test', 'Test that spending 3 of 10 coins leaves 7.', ['@Test', 'void spendLowersCoins() {', '    Wallet w = new Wallet();', '    w.add(10);', '    w.spend(3);', '    assertEquals(7, w.coins());', '}'], ['    assertEquals(w.spend(3), 7);'], 'Arrange, act, assert.'),
        lines('Too much', 'Test that spending more than you have throws.', ['@Test', 'void cannotOverspend() {', '    Wallet w = new Wallet();', '    w.add(2);', '    assertThrows(IllegalStateException.class, () -> w.spend(5));', '}'], ['    assertThrows(w.spend(5));'], 'assertThrows takes the class and a lambda.'),
        tokens('Check it', 'Assert that total() is 12.', ['assertEquals(', '12,', 'cart.total()', ');'], ['assert(', 'assertSame('], 'Expected first.'),
      ],
    },
    // ───────────────────────── Packages ─────────────────────────
    {
      title: 'Packages and organising a project', key: 13,
      lesson: [
        slide('A package is a folder of related classes. The first line of each file says which package it is in, and the folder path matches.', undefined,
          '// file: src/game/world/Tile.java\npackage game.world;\n\npublic class Tile { … }'),
        slide('Use classes from another package with import.', undefined, 'package game;\n\nimport game.world.Tile;\nimport java.util.*;   // everything in java.util'),
        slide('Four access levels, from most open to most closed:', { kind: 'list', name: 'access', items: ['public: everyone', 'protected: same package and subclasses', '(nothing written): same package only', 'private: same class only'] }),
      ],
      tasks: [
        quiz('Folder', 'A file starts with package game.items; Where should it live?', undefined, ['In a folder game/items', 'Anywhere', 'In the root folder', 'In game.items.java'], 0, 'Dots become folders.',
          { teach: { text: 'Packages group classes; folders match package names; import to use them.', code: 'package game.items;\nimport game.world.Tile;' } }),
        quiz('Default access', 'A method has no public, private or protected. Who can call it?', undefined, ['Classes in the same package', 'Everyone', 'Only the class', 'No-one'], 0, 'Called package-private.'),
        quiz('Import', 'Which line lets you use ArrayList without its full name?', undefined, ['import java.util.ArrayList;', 'package java.util;', 'include ArrayList;', 'using java.util;'], 0, 'import names the class.'),
        quiz('Most closed', 'Which access level is the most closed?', undefined, ['private', 'protected', 'package-private', 'public'], 0, 'Only the class itself.'),
        quiz('Why packages?', 'Why split a big game into packages like game.world and game.ui?', undefined, ['Related classes stay together and are easy to find', 'It makes Java faster', 'It is required for one file', 'To avoid writing classes'], 0, 'Like folders on your computer.'),
        spot('Hidden', 'game.ui.Menu can’t call this from another package. Tap the line.', 'package game.world;\n\npublic class Map {\n    void reveal() { … }\n}', 4, 'reveal has no access word, so it is package-private. Make it public.'),
        spot('Missing import', 'Tap the line the compiler rejects (nothing is imported).', 'package game;\n\nclass Bag {\n    List<String> items = new ArrayList<>();\n}', 4, 'List and ArrayList need import java.util.*; (or each name) at the top.'),
        lines('Start a file', 'Start Sword.java in the game.items package, using Tile from game.world.', ['package game.items;', 'import game.world.Tile;', 'public class Sword {', '}'], ['import game.items;'], 'package first, then imports, then the class.'),
        lines('Right access', 'Make name readable by everyone but changeable only inside the class.', ['public class Pet {', '    private String name;', '    public String getName() { return name; }', '}'], ['    public String name;'], 'Private field, public getter.'),
        tokens('Package line', 'Write the package line for game.ui.', ['package', 'game.ui', ';'], ['import', 'game/ui'], 'Dots, not slashes.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a bank-account system', key: 14,
      lesson: [
        slide('Project: a tiny bank for a game town. Accounts hold money safely, savings accounts earn interest, every change is recorded, and mistakes like overspending are refused with clear exceptions.'),
        slide('Build it in steps:', { kind: 'list', name: 'the plan', items: ['an abstract Account', 'deposit and withdraw with checks', 'a SavingsAccount with interest', 'an immutable Transaction record', 'a Bank that finds accounts', 'tests for the rules'] }),
        slide('Money is stored in whole cents (long), so 0.1 + 0.2 rounding errors can’t creep in.'),
      ],
      tasks: [
        quiz('Cents', 'Why store money as a long number of cents rather than a double?', undefined, ['doubles can’t store some decimals exactly, so money drifts', 'longs are prettier', 'doubles are too small', 'No reason'], 0, '0.1 + 0.2 is not exactly 0.3 in a double.',
          { teach: 'Encapsulated accounts, a subclass, records for history, exceptions for rules, tests to prove it.' }),
        lines('Step 1: Account', 'Write the base class with a guarded balance.', ['public abstract class Account {', '    private final String owner;', '    protected long cents;', '    private final List<Transaction> history = new ArrayList<>();', '    protected Account(String owner) { this.owner = owner; }', '    public long balance() { return cents; }', '}'],
          ['    public long cents;'], 'The balance is only changed by the class and its children.'),
        lines('Step 2: deposit', 'Refuse zero or negative deposits.', ['public void deposit(long amount) {', '    if (amount <= 0) throw new IllegalArgumentException("deposit must be positive");', '    cents += amount;', '    history.add(new Transaction("deposit", amount));', '}'], ['    cents = amount;'], 'Add to the balance and record it.'),
        lines('Step 3: withdraw', 'Refuse to take out more than there is.', ['public void withdraw(long amount) {', '    if (amount > cents) throw new IllegalStateException("not enough money");', '    cents -= amount;', '    history.add(new Transaction("withdraw", amount));', '}'], ['    if (amount < cents) throw new IllegalStateException("not enough money");'], 'Too much is amount > cents.'),
        quiz('After', 'An account gets deposit(500), withdraw(200), then withdraw(400). What happens on the last one?', undefined, ['IllegalStateException: only 300 is left', 'The balance becomes -100', 'The balance becomes 0', 'Nothing'], 0, '500 - 200 = 300, less than 400.'),
        lines('Step 4: savings', 'A SavingsAccount adds interest in whole cents.', ['public class SavingsAccount extends Account {', '    private final int ratePercent;', '    public SavingsAccount(String owner, int ratePercent) {', '        super(owner);', '        this.ratePercent = ratePercent;', '    }', '    public void addInterest() { deposit(cents * ratePercent / 100); }', '}'],
          ['        this.ratePercent = ratePercent; super(owner);'], 'super must come first.'),
        quiz('Interest', 'A SavingsAccount at 5% holds 2000 cents. What is the balance after addInterest()?', undefined, ['2100', '2005', '2000', '2500'], 0, '5% of 2000 is 100.'),
        lines('Step 5: history', 'Record every change as an immutable record.', ['public record Transaction(String kind, long cents) {', '    public Transaction {', '        if (cents <= 0) throw new IllegalArgumentException("amount must be positive");', '    }', '}'], ['public class Transaction { public String kind; public long cents; }'], 'Records are immutable and compare by value.'),
        spot('Leaked history', 'Outside code can erase an account’s history. Tap the line.', 'public List<Transaction> history() {\n    return history;\n}', 2, 'Return List.copyOf(history) so callers can’t change the real one.'),
        lines('Step 6: test it', 'Test that overspending is refused and the balance stays the same.', ['@Test', 'void refusesOverspend() {', '    Account a = new SavingsAccount("Ada", 5);', '    a.deposit(100);', '    assertThrows(IllegalStateException.class, () -> a.withdraw(500));', '    assertEquals(100, a.balance());', '}'],
          ['    assertEquals(-400, a.balance());'], 'A refused withdrawal must not change the balance.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 2, 8, 9, 3, 10, 4, 11, 5, 6, 12, 13, 14, 7],
};
