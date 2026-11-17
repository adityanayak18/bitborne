/**
 * C, C++ and Java starter tracks.
 *
 * These languages need a compiler, which can't run in the browser. Until a code-runner
 * service is connected, their tasks use the formats that are graded on the device:
 * predict-the-output quizzes, block coding and spot-the-bug. The boss is a gauntlet.
 */
import { defineRoadmap } from './types.ts';

// ─────────────────────── C ───────────────────────

export const cBeginner = defineRoadmap(
  'c', 'beginner', 'C Foundations',
  'The language underneath almost everything: types, printf, conditions and loops.',
  [
    {
      title: 'Hello, C',
      tasks: [
        {
          title: 'The shape of a program',
          teach: { text: 'Every C program starts running at main(). printf prints text; \\n ends the line. Statements end with a semicolon.', code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello\\n");\n    return 0;\n}' },
          content: {
            type: 'quiz', prompt: 'Where does a C program start running?',
            options: ['At the first line of the file', 'At #include', 'At the main function', 'At printf'], answer: 2,
            explain: 'The system calls main() to start the program. #include lines only pull in declarations.',
          },
        },
        {
          title: 'Build hello world',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Put the program in order.',
            tiles: ['#include <stdio.h>', 'int main(void) {', '    printf("Hello, World!\\n");', '    return 0;', '}', '    print("Hello, World!")'],
            solution: ['#include <stdio.h>', 'int main(void) {', '    printf("Hello, World!\\n");', '    return 0;', '}'],
            explain: 'The include comes first so the compiler knows printf. The body of main sits between the curly brackets.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This will not compile. Tap the broken line.',
            code: '#include <stdio.h>\n\nint main(void) {\n    printf("Level 1\\n")\n    return 0;\n}',
            bugLine: 4, explain: 'The printf statement is missing its semicolon.',
          },
        },
      ],
    },
    {
      title: 'Types and printf',
      tasks: [
        {
          title: 'Every variable has a type',
          teach: { text: 'In C you must say what kind of value a variable holds. int is a whole number, double has decimals, char is one character. printf uses placeholders: %d for int, %f for double, %c for char.', code: 'int lives = 3;\nprintf("Lives: %d\\n", lives);' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'int a = 7;\nint b = 2;\nprintf("%d\\n", a / b);',
            options: ['3.5', '3', '4', '3.500000'], answer: 1,
            explain: 'Dividing two ints gives an int: the decimal part is thrown away. Use a double to keep it.',
          },
        },
        {
          title: 'Build a printf',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Print the value of the int variable score, followed by a new line.',
            tiles: ['printf(', '"%d\\n"', ',', 'score', ');', '"%s\\n"', '"score"'],
            solution: ['printf(', '"%d\\n"', ',', 'score', ');'],
            explain: '%d is the placeholder for an int. The variable goes after the comma, without quotes.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The price prints as garbage. Tap the broken line.',
            code: 'double price = 4.50;\nint qty = 3;\nprintf("Price: %d\\n", price);\nprintf("Qty: %d\\n", qty);',
            bugLine: 3, explain: '%d expects an int, but price is a double. It needs %f (or %.2f for two decimal places).',
          },
        },
      ],
    },
    {
      title: 'Conditions and loops',
      tasks: [
        {
          title: 'Counting loops',
          teach: { text: 'A for loop has a start, a test and a step. The body runs while the test is true.', code: 'for (int i = 0; i < 3; i++) {\n    printf("%d\\n", i);\n}' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'int total = 0;\nfor (int i = 1; i <= 4; i++) {\n    total += i;\n}\nprintf("%d\\n", total);',
            options: ['4', '6', '10', '15'], answer: 2,
            explain: 'i takes 1, 2, 3 and 4. 1 + 2 + 3 + 4 is 10.',
          },
        },
        {
          title: 'Build a check',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print "even" when n is even, otherwise "odd".',
            tiles: ['if (n % 2 == 0) {', '    printf("even\\n");', '} else {', '    printf("odd\\n");', '}', 'if (n % 2 = 0) {'],
            solution: ['if (n % 2 == 0) {', '    printf("even\\n");', '} else {', '    printf("odd\\n");', '}'],
            explain: '% gives the remainder, and == compares. A single = would assign, which is a classic C bug.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This reads past the end of the array. Tap the broken line.',
            code: 'int scores[3] = {70, 85, 92};\nfor (int i = 0; i <= 3; i++) {\n    printf("%d\\n", scores[i]);\n}',
            bugLine: 2, explain: 'Three items sit at positions 0 to 2. With <= the loop also reads scores[3], which is memory that does not belong to the array. C will not stop you.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Segfault Serpent',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the serpent down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does this print?', code: 'int x = 5;\nx = x * 2 + 1;\nprintf("%d\\n", x);', options: ['11', '15', '10', '6'], answer: 0, explain: 'Multiplication happens first: 5 × 2 is 10, plus 1 is 11.' },
              { type: 'spot', prompt: 'Tap the line that stops this compiling.', code: 'int main(void) {\n    int lives = 3\n    printf("%d\\n", lives);\n    return 0;\n}', bugLine: 2, explain: 'The declaration is missing its semicolon.' },
              { type: 'blocks', mode: 'token', prompt: 'Declare a whole-number variable called age holding 12.', tiles: ['int', 'age', '=', '12', ';', 'double', '"12"'], solution: ['int', 'age', '=', '12', ';'], explain: 'Type first, then the name, then the value.' },
              { type: 'quiz', prompt: 'How many times does this loop run?', code: 'for (int i = 10; i > 0; i -= 3) { }', options: ['3', '4', '10', 'Forever'], answer: 1, explain: 'i takes 10, 7, 4 and 1. At -2 the test fails.' },
              { type: 'spot', prompt: 'This always prints "Winner". Tap the line that causes it.', code: 'int score = 2;\nif (score = 10) {\n    printf("Winner\\n");\n}', bugLine: 2, explain: 'score = 10 assigns 10, and any non-zero value counts as true. It should be ==.' },
            ],
          },
        },
      ],
    },
  ],
  300,
);

// ─────────────────────── C++ ───────────────────────

export const cppBeginner = defineRoadmap(
  'cpp', 'beginner', 'C++ Foundations',
  'C with superpowers: streams, strings, vectors and references.',
  [
    {
      title: 'Hello, C++',
      tasks: [
        {
          title: 'Streams',
          teach: { text: 'C++ prints by sending values to std::cout with <<. You can chain several in a row.', code: '#include <iostream>\n\nint main() {\n    std::cout << "Score: " << 10 << "\\n";\n}' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'std::cout << "A" << 1 + 2 << "B\\n";',
            options: ['A1 + 2B', 'A3B', 'A12B', 'An error'], answer: 1,
            explain: '1 + 2 is worked out first, then everything is sent to the output in order.',
          },
        },
        {
          title: 'Build hello world',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Put the program in order.',
            tiles: ['#include <iostream>', 'int main() {', '    std::cout << "Hello, World!\\n";', '}', '    std::cout >> "Hello, World!\\n";', '#include <stdio>'],
            solution: ['#include <iostream>', 'int main() {', '    std::cout << "Hello, World!\\n";', '}'],
            explain: '<< points towards cout: data flows into the output stream. >> is for reading with std::cin.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This will not compile. Tap the broken line.',
            code: '#include <iostream>\n\nint main() {\n    cout << "Ready\\n";\n}',
            bugLine: 4, explain: 'cout lives in the std namespace. Write std::cout (or add a using declaration).',
          },
        },
      ],
    },
    {
      title: 'Strings and vectors',
      tasks: [
        {
          title: 'Growable lists',
          teach: { text: 'std::vector is a list that can grow. push_back adds to the end and size() counts the items. std::string is text you can join with +.', code: 'std::vector<int> v = {1, 2};\nv.push_back(3);\nv.size();  // 3' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'std::vector<int> v = {4, 8};\nv.push_back(15);\nstd::cout << v[v.size() - 1] << "\\n";',
            options: ['4', '8', '15', '3'], answer: 2,
            explain: 'After push_back there are three items. size() - 1 is position 2, the last one.',
          },
        },
        {
          title: 'Build a loop',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print every name in the vector names, one per line.',
            tiles: ['for (const std::string& name : names) {', '    std::cout << name << "\\n";', '}', 'for (name in names) {', '    std::cout << names << "\\n";'],
            solution: ['for (const std::string& name : names) {', '    std::cout << name << "\\n";', '}'],
            explain: 'A range-based for loop visits each item in turn. const & means "look, do not copy or change".',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This crashes or prints garbage. Tap the broken line.',
            code: 'std::vector<int> scores;\nscores[0] = 70;\nscores.push_back(85);\nstd::cout << scores.size() << "\\n";',
            bugLine: 2, explain: 'The vector is empty, so position 0 does not exist yet. Use push_back(70) to add the first item.',
          },
        },
      ],
    },
    {
      title: 'Functions and references',
      tasks: [
        {
          title: 'Copies and references',
          teach: { text: 'By default a function gets a COPY of each argument. Add & to the parameter to work on the caller’s original variable.', code: 'void heal(int& hp) { hp += 10; }' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'void boost(int n) { n = n + 5; }\n\nint main() {\n    int power = 10;\n    boost(power);\n    std::cout << power << "\\n";\n}',
            options: ['15', '10', '5', 'An error'], answer: 1,
            explain: 'boost received a copy, so the original power is untouched. With int& n it would print 15.',
          },
        },
        {
          title: 'Build a function',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Write a function that doubles the caller’s variable.',
            tiles: ['void twice(int& n) {', '    n = n * 2;', '}', 'void twice(int n) {', '    return n * 2;'],
            solution: ['void twice(int& n) {', '    n = n * 2;', '}'],
            explain: 'The & makes n another name for the caller’s variable. A void function returns nothing.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This function should return the larger value. Tap the broken line.',
            code: 'int bigger(int a, int b) {\n    if (a > b) {\n        return a;\n    }\n}',
            bugLine: 5, explain: 'When b is larger (or equal) the function reaches the end without returning anything, which is undefined behaviour. It needs "return b;" before the closing bracket.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Dangling Dragon',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the dragon down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does this print?', code: 'std::string a = "bit";\nstd::string b = a + "borne";\nstd::cout << b.size() << "\\n";', options: ['3', '5', '8', 'bitborne'], answer: 2, explain: '"bit" has 3 characters and "borne" has 5. Joined, that is 8.' },
              { type: 'spot', prompt: 'Tap the line that stops this compiling.', code: 'int main() {\n    std::vector<int> v = {1, 2, 3};\n    std::cout << v.size() << "\\n"\n}', bugLine: 3, explain: 'The statement is missing its semicolon.' },
              { type: 'blocks', mode: 'token', prompt: 'Add the number 7 to the end of the vector v.', tiles: ['v', '.push_back(', '7', ');', '.add(', '.append('], solution: ['v', '.push_back(', '7', ');'], explain: 'Vectors grow with push_back.' },
              { type: 'quiz', prompt: 'Which parameter lets a function change the caller’s variable?', options: ['int n', 'int& n', 'const int n', 'const int& n'], answer: 1, explain: 'A plain reference (int&) is another name for the original. const forbids changing it.' },
              { type: 'spot', prompt: 'This loop runs one step too far. Tap the line.', code: 'std::vector<int> v = {5, 6, 7};\nfor (size_t i = 0; i <= v.size(); i++) {\n    std::cout << v[i] << "\\n";\n}', bugLine: 2, explain: 'Valid positions are 0 to size() - 1, so the test must be i < v.size().' },
            ],
          },
        },
      ],
    },
  ],
  300,
);

// ─────────────────────── Java ───────────────────────

export const javaBeginner = defineRoadmap(
  'java', 'beginner', 'Java Foundations',
  'Classes, types, methods and loops in the language behind Android and big business.',
  [
    {
      title: 'Hello, Java',
      tasks: [
        {
          title: 'Everything lives in a class',
          teach: { text: 'Java code always sits inside a class. The program starts at the main method, and System.out.println prints a line.', code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello");\n    }\n}' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'System.out.println("Score: " + 4 + 2);',
            options: ['Score: 6', 'Score: 42', 'Score: 4 + 2', 'An error'], answer: 1,
            explain: 'Java works left to right. "Score: " + 4 is the text "Score: 4", and adding 2 to text joins it on: "Score: 42".',
          },
        },
        {
          title: 'Build hello world',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Put the program in order.',
            tiles: ['public class Main {', '    public static void main(String[] args) {', '        System.out.println("Hello, World!");', '    }', '}', '        print("Hello, World!");'],
            solution: ['public class Main {', '    public static void main(String[] args) {', '        System.out.println("Hello, World!");', '    }', '}'],
            explain: 'The class wraps the main method, and the main method wraps the statement.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This will not compile. Tap the broken line.',
            code: 'public class Main {\n    public static void main(String[] args) {\n        system.out.println("Ready");\n    }\n}',
            bugLine: 3, explain: 'Java is case-sensitive. The class is System, with a capital S.',
          },
        },
      ],
    },
    {
      title: 'Types and variables',
      tasks: [
        {
          title: 'Say the type',
          teach: { text: 'Every Java variable has a type: int for whole numbers, double for decimals, boolean for true/false, String for text.', code: 'int lives = 3;\ndouble speed = 1.5;\nString name = "Ada";' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'int a = 9;\nint b = 2;\nSystem.out.println(a / b);',
            options: ['4.5', '4', '5', '4.0'], answer: 1,
            explain: 'Dividing two ints gives an int: the decimal part is dropped. Make one of them a double to keep it.',
          },
        },
        {
          title: 'Build a variable',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Declare a text variable called hero holding "Ada".',
            tiles: ['String', 'hero', '=', '"Ada"', ';', 'string', 'text'],
            solution: ['String', 'hero', '=', '"Ada"', ';'],
            explain: 'String has a capital S because it is a class, unlike int and double.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This compares two names but often gives the wrong answer. Tap the broken line.',
            code: 'String a = input.nextLine();\nString b = "admin";\nif (a == b) {\n    System.out.println("Welcome");\n}',
            bugLine: 3, explain: '== on Strings asks "are these the same object?", not "is the text the same?". Use a.equals(b).',
          },
        },
      ],
    },
    {
      title: 'Methods and loops',
      tasks: [
        {
          title: 'Methods',
          teach: { text: 'A method is a named block of code. Its signature says what it returns and what it takes.', code: 'static int square(int n) {\n    return n * n;\n}' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'static int twice(int n) {\n    return n * 2;\n}\n\n// in main:\nSystem.out.println(twice(twice(3)));',
            options: ['6', '9', '12', '3'], answer: 2,
            explain: 'The inner call gives 6, and twice(6) gives 12.',
          },
        },
        {
          title: 'Build a loop',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Add up every number in the int array nums.',
            tiles: ['int total = 0;', 'for (int n : nums) {', '    total += n;', '}', 'for (n in nums) {', '    total = n;'],
            solution: ['int total = 0;', 'for (int n : nums) {', '    total += n;', '}'],
            explain: 'The for-each loop hands you one item at a time. += adds it to the running total.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This throws ArrayIndexOutOfBoundsException. Tap the broken line.',
            code: 'int[] scores = {70, 85, 92};\nfor (int i = 0; i <= scores.length; i++) {\n    System.out.println(scores[i]);\n}',
            bugLine: 2, explain: 'Positions run from 0 to length - 1. With <= the loop asks for scores[3], which does not exist.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Null Pointer Kraken',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the kraken down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does this print?', code: 'String s = "java";\nSystem.out.println(s.length() + s.toUpperCase());', options: ['4JAVA', 'JAVA4', '8', 'An error'], answer: 0, explain: 'length() is 4. Adding it to text joins them: "4" then "JAVA".' },
              { type: 'spot', prompt: 'Tap the line that stops this compiling.', code: 'int lives = 3;\nString name = "Ada";\nlives = "four";\nSystem.out.println(name);', bugLine: 3, explain: 'lives is an int, so it cannot hold text.' },
              { type: 'blocks', mode: 'token', prompt: 'Print the value of the variable score.', tiles: ['System.out.println(', 'score', ')', ';', '"score"', 'System.print('], solution: ['System.out.println(', 'score', ')', ';'], explain: 'No quotes around score, so its value is printed rather than the word.' },
              { type: 'quiz', prompt: 'A String variable holds null. What happens when you call .length() on it?', options: ['It returns 0', 'It returns -1', 'A NullPointerException is thrown', 'It returns null'], answer: 2, explain: 'null means "no object", so there is nothing to call the method on.' },
              { type: 'spot', prompt: 'This method should return the larger number. Tap the broken line.', code: 'static int bigger(int a, int b) {\n    if (a > b) {\n        return b;\n    }\n    return b;\n}', bugLine: 3, explain: 'When a is larger it should return a.' },
            ],
          },
        },
      ],
    },
  ],
  300,
);
