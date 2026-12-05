import type { Example } from '../types.ts';

/** Java examples: complete programs (class Main). Checked by `npm test` when a JDK is installed. */
export const JAVA: Record<string, Example> = {
  program: {
    code: 'public class Main {\n    public static void main(String[] args) {   // the program starts here\n        System.out.println("Step 1: wake up");\n        System.out.println("Step 2: brush teeth");\n        System.out.println("Step 3: write code!");\n    }\n}',
    output: 'Step 1: wake up\nStep 2: brush teeth\nStep 3: write code!',
  },
  output: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n        System.out.println(42);\n        System.out.println("Coins: " + 15);\n        System.out.print("No new line, ");   // print stays on the same line\n        System.out.println("see?");\n    }\n}',
    output: 'Hello, world!\n42\nCoins: 15\nNo new line, see?',
  },
  comments: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        // This line is a comment: Java skips it\n        System.out.println("Comments are for humans"); // so is this part\n        /* A comment\n           over several lines */\n    }\n}',
    output: 'Comments are for humans',
  },
  variables: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int score = 0;          // type, name, value\n        String name = "Sam";\n        System.out.println(name + " has " + score + " points");\n\n        score = score + 10;\n        score += 5;\n        System.out.println(name + " now has " + score + " points");\n    }\n}',
    output: 'Sam has 0 points\nSam now has 15 points',
  },
  types: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int age = 12;             // whole number\n        double height = 1.45;     // decimal\n        String name = "Sam";      // text\n        boolean isPlayer = true;  // true or false\n        char grade = \'A\';         // one character\n\n        System.out.println(age + " " + height + " " + name + " " + isPlayer + " " + grade);\n        System.out.println(5 + 5);\n        System.out.println("5" + "5");\n        System.out.println(Integer.parseInt("5") + 5);  // text to number\n        System.out.println(7 / 2);        // int / int gives an int\n        System.out.println(7 / 2.0);      // use a decimal to get 3.5\n    }\n}',
    output: '12 1.45 Sam true A\n10\n55\n10\n3\n3.5',
  },
  input: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.print("What is your name? ");\n        String name = in.nextLine();\n        System.out.print("How old are you? ");\n        int age = in.nextInt();\n        System.out.println("Hi " + name + "!");\n        System.out.println("Next year you will be " + (age + 1));\n    }\n}',
    stdin: 'Sam\n11',
    output: 'What is your name? How old are you? Hi Sam!\nNext year you will be 12',
    note: 'The answers typed here were Sam and 11.',
  },
  maths: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println((7 + 3) + " " + (7 - 3) + " " + (7 * 3));\n        System.out.println(7 / 2);      // whole-number division\n        System.out.println(7.0 / 2);    // decimal division\n        System.out.println(7 % 3);      // remainder\n        System.out.println(Math.pow(2, 3));\n        System.out.println(2 + 3 * 4);\n        System.out.println((2 + 3) * 4);\n\n        int n = 10;\n        System.out.println(n + " is even? " + (n % 2 == 0));\n    }\n}',
    output: '10 4 21\n3\n3.5\n1\n8.0\n14\n20\n10 is even? true',
  },
  strings: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        String word = "Java";\n        System.out.println(word.length());\n        System.out.println(word.charAt(0));\n        System.out.println(word.substring(1, 3));   // positions 1 and 2\n        System.out.println(word.toUpperCase());\n        System.out.println(new StringBuilder(word).reverse());\n        System.out.println(word.equals("Java"));     // compare text with equals\n        System.out.println(String.format("%s has %d coins", "Sam", 20));\n    }\n}',
    output: '4\nJ\nav\nJAVA\navaJ\ntrue\nSam has 20 coins',
  },
  booleans: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int coins = 50;\n        System.out.println(coins > 30);\n        System.out.println(coins == 40);\n        System.out.println(coins != 40);\n\n        boolean hasTicket = true;\n        boolean tallEnough = false;\n        System.out.println(hasTicket && tallEnough);\n        System.out.println(hasTicket || tallEnough);\n        System.out.println(!hasTicket);\n    }\n}',
    output: 'true\nfalse\ntrue\nfalse\ntrue\nfalse',
  },
  ifelse: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int marks = 72;\n        if (marks >= 90) {\n            System.out.println("Grade A");\n        } else if (marks >= 70) {\n            System.out.println("Grade B");\n        } else if (marks >= 50) {\n            System.out.println("Grade C");\n        } else {\n            System.out.println("Keep practising!");\n        }\n\n        int health = 0;\n        if (health <= 0) System.out.println("Game over");\n    }\n}',
    output: 'Grade B\nGame over',
  },
  switch: {
    code: 'public class Main {\n    static String menu(int choice) {\n        switch (choice) {\n            case 1:  return "Start game";\n            case 2:  return "Settings";\n            case 3:  return "Quit";\n            default: return "Not an option";\n        }\n    }\n\n    public static void main(String[] args) {\n        int[] choices = {1, 3, 9};\n        for (int c : choices) {\n            System.out.println(c + " -> " + menu(c));\n        }\n    }\n}',
    output: '1 -> Start game\n3 -> Quit\n9 -> Not an option',
  },
  forloop: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        for (int i = 0; i < 5; i++) {\n            System.out.println("Push-up " + (i + 1));\n        }\n\n        String[] fruits = {"apple", "mango", "kiwi"};\n        for (String fruit : fruits) {          // the for-each loop\n            System.out.println("I like " + fruit);\n        }\n\n        for (int n = 2; n < 11; n += 4) {\n            System.out.println(n);\n        }\n    }\n}',
    output: 'Push-up 1\nPush-up 2\nPush-up 3\nPush-up 4\nPush-up 5\nI like apple\nI like mango\nI like kiwi\n2\n6\n10',
  },
  whileloop: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int fuel = 3;\n        while (fuel > 0) {\n            System.out.println("Flying... fuel left: " + fuel);\n            fuel--;\n        }\n        System.out.println("Out of fuel, landing!");\n\n        int n = 1;\n        while (n < 100) n *= 2;\n        System.out.println("First power of 2 over 100: " + n);\n    }\n}',
    output: 'Flying... fuel left: 3\nFlying... fuel left: 2\nFlying... fuel left: 1\nOut of fuel, landing!\nFirst power of 2 over 100: 128',
  },
  breakcontinue: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        for (int n = 1; n < 10; n++) {\n            if (n % 2 == 0) continue;   // skip even numbers\n            if (n > 7) break;           // stop completely\n            System.out.println(n);\n        }\n        System.out.println("Done");\n    }\n}',
    output: '1\n3\n5\n7\nDone',
  },
  nested: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        for (int row = 1; row <= 3; row++) {\n            for (int col = 0; col < row; col++) {\n                System.out.print("*");\n            }\n            System.out.println();\n        }\n\n        for (int a = 1; a <= 2; a++) {\n            for (int b = 1; b <= 3; b++) {\n                System.out.println(a + " x " + b + " = " + (a * b));\n            }\n        }\n    }\n}',
    output: '*\n**\n***\n1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6',
  },
  lists: {
    code: 'import java.util.ArrayList;\nimport java.util.Arrays;\n\npublic class Main {\n    public static void main(String[] args) {\n        int[] scores = {40, 75, 90};       // an array: fixed size\n        System.out.println(scores[0]);\n        System.out.println(scores.length);\n        scores[1] = 80;\n        System.out.println(Arrays.toString(scores));\n\n        ArrayList<Integer> list = new ArrayList<>();  // can grow\n        list.add(40);\n        list.add(90);\n        list.add(60);\n        int total = 0;\n        for (int s : list) total += s;\n        System.out.println(list + " total " + total);\n    }\n}',
    output: '40\n3\n[40, 80, 90]\n[40, 90, 60] total 190',
  },
  maps: {
    code: 'import java.util.HashMap;\nimport java.util.Map;\nimport java.util.TreeMap;\n\npublic class Main {\n    public static void main(String[] args) {\n        Map<String, Integer> prices = new TreeMap<>();  // keeps keys in order\n        prices.put("apple", 3);\n        prices.put("bread", 5);\n        System.out.println(prices.get("apple"));\n\n        prices.put("milk", 4);\n        prices.put("apple", 2);           // same key: replace\n        for (Map.Entry<String, Integer> e : prices.entrySet()) {\n            System.out.println(e.getKey() + " costs " + e.getValue());\n        }\n        System.out.println(prices.getOrDefault("cake", 0));\n        System.out.println(prices.containsKey("milk"));\n    }\n}',
    output: '3\napple costs 2\nbread costs 5\nmilk costs 4\n0\ntrue',
    note: 'HashMap is the usual choice; TreeMap is used here so the keys print in order.',
  },
  functions: {
    code: 'public class Main {\n    static void greet() {             // a method (Java’s word for function)\n        System.out.println("Welcome, adventurer!");\n        System.out.println("Your quest begins.");\n    }\n\n    public static void main(String[] args) {\n        greet();\n        greet();\n    }\n}',
    output: 'Welcome, adventurer!\nYour quest begins.\nWelcome, adventurer!\nYour quest begins.',
  },
  params: {
    code: 'public class Main {\n    static int area(int width, int height) {   // returns an int\n        return width * height;\n    }\n\n    static boolean isEven(int n) {\n        return n % 2 == 0;\n    }\n\n    public static void main(String[] args) {\n        int room = area(4, 3);\n        System.out.println("Room area: " + room);\n        System.out.println("Two rooms: " + (area(4, 3) + area(2, 5)));\n        System.out.println(isEven(10) + " " + isEven(7));\n    }\n}',
    output: 'Room area: 12\nTwo rooms: 22\ntrue false',
  },
  scope: {
    code: 'public class Main {\n    static int level = 1;              // a field: seen by every method\n\n    static void play() {\n        int bonus = 50;                // local: only inside play()\n        System.out.println("Level " + level + " bonus " + bonus);\n    }\n\n    public static void main(String[] args) {\n        play();\n        level++;\n        play();\n        // System.out.println(bonus); would not compile: bonus is local to play()\n    }\n}',
    output: 'Level 1 bonus 50\nLevel 2 bonus 50',
  },
  recursion: {
    code: 'public class Main {\n    static long factorial(int n) {\n        if (n <= 1) return 1;            // base case\n        return n * factorial(n - 1);     // smaller problem\n    }\n\n    static void countdown(int n) {\n        if (n == 0) {\n            System.out.println("Lift off!");\n            return;\n        }\n        System.out.println(n);\n        countdown(n - 1);\n    }\n\n    public static void main(String[] args) {\n        System.out.println(factorial(5));\n        countdown(3);\n    }\n}',
    output: '120\n3\n2\n1\nLift off!',
  },
  classes: {
    code: 'class Dog {\n    String name;\n    int age;\n\n    Dog(String name, int age) {    // the constructor\n        this.name = name;\n        this.age = age;\n    }\n\n    String bark() {\n        return name + " says woof!";\n    }\n\n    void birthday() {\n        age++;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Dog rex = new Dog("Rex", 3);\n        Dog buddy = new Dog("Buddy", 5);\n        System.out.println(rex.bark());\n        System.out.println(buddy.bark());\n        rex.birthday();\n        System.out.println(rex.name + " is now " + rex.age);\n    }\n}',
    output: 'Rex says woof!\nBuddy says woof!\nRex is now 4',
  },
  inheritance: {
    code: 'class Animal {\n    String name;\n    Animal(String name) { this.name = name; }\n    String speak() { return "..."; }\n    String introduce() { return "I am " + name + " and I say " + speak(); }\n}\n\nclass Dog extends Animal {\n    Dog(String name) { super(name); }      // call the parent constructor\n    @Override String speak() { return "Woof"; }\n}\n\nclass Cat extends Animal {\n    Cat(String name) { super(name); }\n    @Override String speak() { return "Meow"; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Animal[] pets = { new Dog("Rex"), new Cat("Tom") };\n        for (Animal pet : pets) System.out.println(pet.introduce());\n    }\n}',
    output: 'I am Rex and I say Woof\nI am Tom and I say Meow',
  },
  errors: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        String[] inputs = {"42", "abc"};\n        for (String t : inputs) {\n            try {\n                System.out.println(Integer.parseInt(t));\n            } catch (NumberFormatException e) {\n                System.out.println("\\"" + t + "\\" is not a number");\n            } finally {\n                System.out.println("This always runs");\n            }\n        }\n\n        try {\n            System.out.println(10 / 0);\n        } catch (ArithmeticException e) {\n            System.out.println("You can\'t divide by zero!");\n        }\n    }\n}',
    output: '42\nThis always runs\n"abc" is not a number\nThis always runs\nYou can\'t divide by zero!',
  },
  searching: {
    code: 'public class Main {\n    static int linearSearch(int[] items, int target) {\n        for (int i = 0; i < items.length; i++) {\n            if (items[i] == target) return i;\n        }\n        return -1;\n    }\n\n    static int binarySearch(int[] items, int target) {  // items must be sorted\n        int low = 0, high = items.length - 1;\n        while (low <= high) {\n            int mid = (low + high) / 2;\n            if (items[mid] == target) return mid;\n            if (items[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        int[] nums = {3, 8, 12, 19, 25, 31};\n        System.out.println(linearSearch(nums, 19));\n        System.out.println(binarySearch(nums, 25));\n        System.out.println(binarySearch(nums, 7));\n    }\n}',
    output: '3\n4\n-1',
  },
  sorting: {
    code: 'import java.util.Arrays;\n\npublic class Main {\n    static void bubbleSort(int[] a) {\n        for (int i = 0; i < a.length - 1; i++) {\n            for (int j = 0; j < a.length - 1 - i; j++) {\n                if (a[j] > a[j + 1]) {\n                    int tmp = a[j];      // swap using a spare box\n                    a[j] = a[j + 1];\n                    a[j + 1] = tmp;\n                }\n            }\n        }\n    }\n\n    public static void main(String[] args) {\n        int[] nums = {5, 2, 9, 1, 7};\n        bubbleSort(nums);\n        System.out.println(Arrays.toString(nums));\n\n        int[] more = {10, 9, 100};\n        Arrays.sort(more);              // the built-in sort\n        System.out.println(Arrays.toString(more));\n    }\n}',
    output: '[1, 2, 5, 7, 9]\n[9, 10, 100]',
  },
  bigo: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int[] sizes = {10, 100};\n        for (int n : sizes) {\n            int constant = 1;                       // O(1)\n            int linear = 0;                         // O(n)\n            for (int i = 0; i < n; i++) linear++;\n            int quadratic = 0;                      // O(n^2)\n            for (int i = 0; i < n; i++)\n                for (int j = 0; j < n; j++) quadratic++;\n            System.out.println(n + " items -> " + constant + ", " + linear + ", " + quadratic);\n        }\n    }\n}',
    output: '10 items -> 1, 10, 100\n100 items -> 1, 100, 10000',
  },
};
