/**
 * Byte's offline coding knowledge: common concepts and classic beginner problems, each with a
 * plain-words explanation and a short example in Python, JavaScript or Java (C and C++ learners
 * get the Java version, which reads almost the same). Used when no AI server is configured.
 */
import type { Language } from '@/game/engine';

type Code = { py: string; js: string; java: string };
/** basic: a broad topic (loops, lists…) only shown when nothing more specific matched. */
interface Concept { name: string; match: RegExp; idea: string; code?: Code; basic?: true }

const CONCEPTS: Concept[] = [
  {
    name: 'Palindrome', match: /palindrom/,
    idea: 'A palindrome reads the same forwards and backwards, like “level” or “racecar”. The logic: reverse the text and compare it with the original. If they match, it’s a palindrome. (Or walk two pointers inwards from both ends, checking each pair of letters.)',
    code: {
      py: 'word = "racecar"\nif word == word[::-1]:\n    print("Palindrome!")\nelse:\n    print("Not a palindrome")',
      js: 'const word = "racecar";\nconst reversed = word.split("").reverse().join("");\nconsole.log(word === reversed ? "Palindrome!" : "Not a palindrome");',
      java: 'String word = "racecar";\nString reversed = new StringBuilder(word).reverse().toString();\nSystem.out.println(word.equals(reversed) ? "Palindrome!" : "Not a palindrome");',
    },
  },
  {
    name: 'Fibonacci series', match: /fibonacci|fibonnaci|fibonaci|fibbonacci/,
    idea: 'Each number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, 13… The logic: keep the last two numbers (a and b). Each step, print a, then move forward: the new a is b, and the new b is a + b.',
    code: {
      py: 'a, b = 0, 1\nfor _ in range(10):\n    print(a)\n    a, b = b, a + b',
      js: 'let a = 0, b = 1;\nfor (let i = 0; i < 10; i++) {\n  console.log(a);\n  [a, b] = [b, a + b];\n}',
      java: 'int a = 0, b = 1;\nfor (int i = 0; i < 10; i++) {\n    System.out.println(a);\n    int next = a + b;\n    a = b;\n    b = next;\n}',
    },
  },
  {
    name: 'Factorial', match: /factorial/,
    idea: 'The factorial of n (written n!) multiplies every whole number from 1 up to n: 5! = 5 × 4 × 3 × 2 × 1 = 120. The logic: start a result at 1 and multiply it by each number in a loop.',
    code: {
      py: 'n = 5\nresult = 1\nfor i in range(1, n + 1):\n    result *= i\nprint(result)  # 120',
      js: 'const n = 5;\nlet result = 1;\nfor (let i = 1; i <= n; i++) result *= i;\nconsole.log(result); // 120',
      java: 'int n = 5;\nlong result = 1;\nfor (int i = 1; i <= n; i++) result *= i;\nSystem.out.println(result); // 120',
    },
  },
  {
    name: 'Prime numbers', match: /\bprime/,
    idea: 'A prime has exactly two divisors: 1 and itself (2, 3, 5, 7, 11…). The logic: try dividing n by every number from 2 up to its square root. If any divides evenly (remainder 0), it’s not prime.',
    code: {
      py: 'n = 29\nis_prime = n > 1\nfor d in range(2, int(n ** 0.5) + 1):\n    if n % d == 0:\n        is_prime = False\n        break\nprint(is_prime)',
      js: 'const n = 29;\nlet isPrime = n > 1;\nfor (let d = 2; d * d <= n; d++) {\n  if (n % d === 0) { isPrime = false; break; }\n}\nconsole.log(isPrime);',
      java: 'int n = 29;\nboolean isPrime = n > 1;\nfor (int d = 2; d * d <= n; d++) {\n    if (n % d == 0) { isPrime = false; break; }\n}\nSystem.out.println(isPrime);',
    },
  },
  {
    name: 'Even or odd', match: /\b(even|odd)\b/,
    idea: 'A number is even if dividing by 2 leaves no remainder. The % operator gives the remainder, so n % 2 == 0 means even.',
    code: {
      py: 'n = 7\nprint("even" if n % 2 == 0 else "odd")',
      js: 'const n = 7;\nconsole.log(n % 2 === 0 ? "even" : "odd");',
      java: 'int n = 7;\nSystem.out.println(n % 2 == 0 ? "even" : "odd");',
    },
  },
  {
    name: 'Reversing a list', match: /revers(e|ing)\b.{0,20}\b(lists?|arrays?)\b|\b(lists?|arrays?)\b.{0,20}\brevers/,
    idea: 'Read the items from the last one to the first. Most languages have a built-in that does it for you, or you can make a reversed copy and keep the original.',
    code: {
      py: 'loot = ["coin", "gem", "map"]\nprint(loot[::-1])   # a reversed copy\nloot.reverse()      # or reverse it in place\nprint(loot)         # [\'map\', \'gem\', \'coin\']',
      js: 'const loot = ["coin", "gem", "map"];\nconsole.log([...loot].reverse()); // a reversed copy\nloot.reverse();                    // or reverse it in place\nconsole.log(loot);',
      java: 'List<String> loot = new ArrayList<>(List.of("coin", "gem", "map"));\nCollections.reverse(loot);\nSystem.out.println(loot); // [map, gem, coin]',
    },
  },
  {
    name: 'Reversing a string', match: /revers(e|ing) (a |the )?(string|word|text)/,
    idea: 'Walk through the text from the last character to the first and build a new string, or use the language’s built-in reverse.',
    code: {
      py: 'text = "hello"\nprint(text[::-1])  # olleh',
      js: 'const text = "hello";\nconsole.log(text.split("").reverse().join(""));',
      java: 'String text = "hello";\nSystem.out.println(new StringBuilder(text).reverse());',
    },
  },
  {
    name: 'Sum of digits', match: /sum of (the )?digits|digit sum/,
    idea: 'Take the last digit with n % 10, add it to a total, then chop it off with whole-number division n // 10. Repeat until n is 0.',
    code: {
      py: 'n = 1234\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n //= 10\nprint(total)  # 10',
      js: 'let n = 1234, total = 0;\nwhile (n > 0) {\n  total += n % 10;\n  n = Math.floor(n / 10);\n}\nconsole.log(total); // 10',
      java: 'int n = 1234, total = 0;\nwhile (n > 0) {\n    total += n % 10;\n    n /= 10;\n}\nSystem.out.println(total); // 10',
    },
  },
  {
    name: 'FizzBuzz', match: /fizz ?buzz/,
    idea: 'Count from 1 to 100. Multiples of both 3 and 5 say “FizzBuzz”, multiples of 3 say “Fizz”, multiples of 5 say “Buzz”, the rest print the number. Check the “both” case first, or it never gets a turn.',
    code: {
      py: 'for i in range(1, 101):\n    if i % 15 == 0: print("FizzBuzz")\n    elif i % 3 == 0: print("Fizz")\n    elif i % 5 == 0: print("Buzz")\n    else: print(i)',
      js: 'for (let i = 1; i <= 100; i++) {\n  if (i % 15 === 0) console.log("FizzBuzz");\n  else if (i % 3 === 0) console.log("Fizz");\n  else if (i % 5 === 0) console.log("Buzz");\n  else console.log(i);\n}',
      java: 'for (int i = 1; i <= 100; i++) {\n    if (i % 15 == 0) System.out.println("FizzBuzz");\n    else if (i % 3 == 0) System.out.println("Fizz");\n    else if (i % 5 == 0) System.out.println("Buzz");\n    else System.out.println(i);\n}',
    },
  },
  {
    name: 'Biggest number in a list', match: /\b(max|maximum|largest|biggest|smallest|minimum)\b/,
    idea: 'Start by assuming the first item is the biggest. Walk through the rest; whenever you find a bigger one, remember it instead.',
    code: {
      py: 'nums = [4, 9, 2, 7]\nbiggest = nums[0]\nfor n in nums:\n    if n > biggest:\n        biggest = n\nprint(biggest)  # 9',
      js: 'const nums = [4, 9, 2, 7];\nlet biggest = nums[0];\nfor (const n of nums) if (n > biggest) biggest = n;\nconsole.log(biggest); // 9',
      java: 'int[] nums = {4, 9, 2, 7};\nint biggest = nums[0];\nfor (int n : nums) if (n > biggest) biggest = n;\nSystem.out.println(biggest); // 9',
    },
  },
  {
    name: 'Swapping two variables', match: /\bswap/,
    idea: 'To swap a and b you need somewhere to park one value: copy a into temp, put b into a, then temp into b. Python and JavaScript can also swap in one line.',
    code: {
      py: 'a, b = 1, 2\na, b = b, a\nprint(a, b)  # 2 1',
      js: 'let a = 1, b = 2;\n[a, b] = [b, a];\nconsole.log(a, b); // 2 1',
      java: 'int a = 1, b = 2;\nint temp = a;\na = b;\nb = temp;',
    },
  },
  {
    name: 'Bubble sort', match: /bubble sort|\bsort(ing)?\b/,
    idea: 'Sorting puts items in order. Bubble sort is the simplest to picture: walk the list comparing neighbours and swap any pair that’s in the wrong order. Repeat; the biggest values “bubble” to the end.',
    code: {
      py: 'nums = [5, 2, 9, 1]\nfor i in range(len(nums)):\n    for j in range(len(nums) - 1 - i):\n        if nums[j] > nums[j + 1]:\n            nums[j], nums[j + 1] = nums[j + 1], nums[j]\nprint(nums)',
      js: 'const nums = [5, 2, 9, 1];\nfor (let i = 0; i < nums.length; i++)\n  for (let j = 0; j < nums.length - 1 - i; j++)\n    if (nums[j] > nums[j + 1]) [nums[j], nums[j + 1]] = [nums[j + 1], nums[j]];\nconsole.log(nums);',
      java: 'int[] nums = {5, 2, 9, 1};\nfor (int i = 0; i < nums.length; i++)\n    for (int j = 0; j < nums.length - 1 - i; j++)\n        if (nums[j] > nums[j + 1]) { int t = nums[j]; nums[j] = nums[j + 1]; nums[j + 1] = t; }',
    },
  },
  {
    name: 'Binary search', match: /binary search/,
    idea: 'In a sorted list, look at the middle item. If it’s your target, done. If the target is smaller, throw away the right half; if bigger, the left half. Repeat. Each step halves the search, so it’s very fast.',
    code: {
      py: 'nums = [1, 3, 5, 7, 9, 11]\ntarget = 7\nlo, hi = 0, len(nums) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if nums[mid] == target: print("found at", mid); break\n    if nums[mid] < target: lo = mid + 1\n    else: hi = mid - 1',
      js: 'const nums = [1, 3, 5, 7, 9, 11], target = 7;\nlet lo = 0, hi = nums.length - 1;\nwhile (lo <= hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (nums[mid] === target) { console.log("found at", mid); break; }\n  if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n}',
      java: 'int[] nums = {1, 3, 5, 7, 9, 11};\nint target = 7, lo = 0, hi = nums.length - 1;\nwhile (lo <= hi) {\n    int mid = (lo + hi) / 2;\n    if (nums[mid] == target) { System.out.println("found at " + mid); break; }\n    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n}',
    },
  },
  {
    name: 'Recursion', match: /recurs/,
    idea: 'A recursive function calls itself on a smaller version of the problem, and has a base case where it stops. Factorial: n! = n × (n−1)!, and 1! is just 1.',
    code: {
      py: 'def fact(n):\n    if n <= 1:\n        return 1          # base case\n    return n * fact(n - 1)\nprint(fact(5))',
      js: 'function fact(n) {\n  if (n <= 1) return 1;   // base case\n  return n * fact(n - 1);\n}\nconsole.log(fact(5));',
      java: 'static int fact(int n) {\n    if (n <= 1) return 1;   // base case\n    return n * fact(n - 1);\n}',
    },
  },
  {
    name: 'Loops', match: /\b(loops?|for loop|while loop|iterat)/, basic: true,
    idea: 'A loop repeats code. Use a for loop when you know how many times (or want each item of a list), and a while loop to keep going until a condition becomes false.',
    code: {
      py: 'for i in range(3):\n    print("Ahoy", i)\n\ncount = 3\nwhile count > 0:\n    print(count)\n    count -= 1',
      js: 'for (let i = 0; i < 3; i++) console.log("Ahoy", i);\n\nlet count = 3;\nwhile (count > 0) { console.log(count); count--; }',
      java: 'for (int i = 0; i < 3; i++) System.out.println("Ahoy " + i);\n\nint count = 3;\nwhile (count > 0) { System.out.println(count); count--; }',
    },
  },
  {
    name: 'Variables', match: /\bvariables?\b/, basic: true,
    idea: 'A variable is a labelled box that holds a value. You can read it, and put a new value in it later.',
    code: { py: 'gold = 10\ngold = gold + 5\nprint(gold)  # 15', js: 'let gold = 10;\ngold = gold + 5;\nconsole.log(gold); // 15', java: 'int gold = 10;\ngold = gold + 5;\nSystem.out.println(gold); // 15' },
  },
  {
    name: 'Functions', match: /\b(functions?|methods?|def\b)/, basic: true,
    idea: 'A function is a named, reusable recipe. You give it inputs (parameters), it does its steps, and it can hand back a result with return.',
    code: { py: 'def greet(name):\n    return "Ahoy, " + name\n\nprint(greet("Sam"))', js: 'function greet(name) {\n  return "Ahoy, " + name;\n}\nconsole.log(greet("Sam"));', java: 'static String greet(String name) {\n    return "Ahoy, " + name;\n}' },
  },
  {
    name: 'If / else', match: /\b(if ?\/? ?else|if statements?|conditions?|conditionals?)\b/, basic: true,
    idea: 'if runs code only when a condition is true; else runs when it’s false; elif / else if checks more conditions in order.',
    code: { py: 'age = 12\nif age >= 13:\n    print("teen")\nelse:\n    print("kid")', js: 'const age = 12;\nif (age >= 13) console.log("teen");\nelse console.log("kid");', java: 'int age = 12;\nif (age >= 13) System.out.println("teen");\nelse System.out.println("kid");' },
  },
  {
    name: 'Lists and arrays', match: /\b(lists?|arrays?)\b/, basic: true,
    idea: 'A list (array) keeps many values in order. Positions start at 0, so the first item is [0].',
    code: { py: 'loot = ["coin", "gem", "map"]\nprint(loot[0])     # coin\nloot.append("key")\nprint(len(loot))   # 4', js: 'const loot = ["coin", "gem", "map"];\nconsole.log(loot[0]);   // coin\nloot.push("key");\nconsole.log(loot.length); // 4', java: 'String[] loot = {"coin", "gem", "map"};\nSystem.out.println(loot[0]);     // coin\nSystem.out.println(loot.length); // 3' },
  },
  {
    name: 'Dictionaries and objects', match: /\b(dict(ionar(y|ies))?|objects?|hash ?maps?|key.?value)\b/, basic: true,
    idea: 'A dictionary (object, map) stores values by name instead of by position: look things up with a key.',
    code: { py: 'pirate = {"name": "Patch", "gold": 50}\nprint(pirate["gold"])', js: 'const pirate = { name: "Patch", gold: 50 };\nconsole.log(pirate.gold);', java: 'Map<String, Integer> gold = new HashMap<>();\ngold.put("Patch", 50);\nSystem.out.println(gold.get("Patch"));' },
  },
  {
    name: 'Classes', match: /\b(class(es)?|oop|object.oriented)\b/, basic: true,
    idea: 'A class is a blueprint; objects are things built from it. The class lists the data each object holds and the things it can do (methods).',
    code: { py: 'class Ship:\n    def __init__(self, name):\n        self.name = name\n    def sail(self):\n        print(self.name, "sets sail!")\n\nShip("Pearl").sail()', js: 'class Ship {\n  constructor(name) { this.name = name; }\n  sail() { console.log(this.name, "sets sail!"); }\n}\nnew Ship("Pearl").sail();', java: 'class Ship {\n    String name;\n    Ship(String name) { this.name = name; }\n    void sail() { System.out.println(name + " sets sail!"); }\n}' },
  },
];

const codeKey = (lang: Language | null): keyof Code => (lang === 'js' || lang === 'html' || lang === 'css' ? 'js' : lang === 'java' || lang === 'c' || lang === 'cpp' ? 'java' : 'py');
const label: Record<keyof Code, string> = { py: 'Python', js: 'JavaScript', java: 'Java' };

/** Explanations for every concept the message asks about (up to three), or null if none match. */
export function explainConcepts(text: string, lang: Language | null): string | null {
  const all = CONCEPTS.filter(c => c.match.test(text));
  const specific = all.filter(c => !c.basic);
  const hits = (specific.length ? specific : all).slice(0, 3);
  if (!hits.length) return null;
  const k = codeKey(lang);
  const note = lang === 'c' || lang === 'cpp' ? ' (C and C++ look very similar)' : '';
  return hits.map(c => `${c.name}\n${c.idea}${c.code ? `\n\nIn ${label[k]}${note}:\n\`\`\`\n${c.code[k]}\n\`\`\`` : ''}`).join('\n\n');
}
