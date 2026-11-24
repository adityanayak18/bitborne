/**
 * C, C++ and Java Intermediate, Advanced and Master.
 *
 * Like the beginner tracks, these use the formats graded on the device (predict-the-output
 * quizzes, block coding, spot-the-bug) until Bitborne's compile server runs real code.
 * Each boss is a gauntlet: one hit per correct answer.
 */
import { defineRoadmap } from './types.ts';

// ═══════════════════════════════ C ═══════════════════════════════

export const cIntermediate = defineRoadmap(
  'c', 'intermediate', 'C: Arrays, Strings and Functions',
  'Work with arrays and text the C way, and split programs into functions.',
  [
    {
      title: 'Arrays',
      tasks: [
        {
          title: 'Zero-filled',
          teach: { text: 'An array is a row of values of one type. If you give fewer starting values than its size, the rest are set to 0.', code: 'int a[5] = {1, 2, 3};  // {1, 2, 3, 0, 0}' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'int a[5] = {1, 2, 3};\nprintf("%d\\n", a[4]);',
            options: ['3', '0', 'Random garbage', 'A compile error'], answer: 1,
            explain: 'Elements without a starting value are filled with 0 when the array is partly initialised.',
          },
        },
        {
          title: 'Sum an array',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Add up the n numbers in arr.',
            tiles: ['int sum = 0;', 'for (int i = 0; i < n; i++) {', '    sum += arr[i];', '}', 'for (int i = 0; i <= n; i++) {', '    sum = arr[i];'],
            solution: ['int sum = 0;', 'for (int i = 0; i < n; i++) {', '    sum += arr[i];', '}'],
            explain: 'Indexes run from 0 to n - 1, so the test is i < n. += adds to the running total.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This reads past the end of the array. Tap the broken line.',
            code: 'int scores[3] = {7, 8, 9};\nfor (int i = 0; i <= 3; i++) {\n    printf("%d\\n", scores[i]);\n}',
            bugLine: 2, explain: 'scores has indexes 0, 1, 2. i <= 3 also reads scores[3], which does not exist. C will not stop you.',
          },
        },
      ],
    },
    {
      title: 'Strings',
      tasks: [
        {
          title: 'The hidden zero',
          teach: { text: 'A C string is an array of char ending in a zero byte, written \'\\0\'. "cat" takes 4 bytes. strlen counts the characters before the zero.' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'char s[] = "cat";\nprintf("%zu\\n", sizeof(s));',
            options: ['3', '4', '1', '8'], answer: 1,
            explain: 'Three letters plus the terminating \\0. strlen(s) would give 3.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This writes past the end of an array. Tap the broken line.',
            code: 'char name[5];\nstrcpy(name, "Bitborne");\nprintf("%s\\n", name);',
            bugLine: 2, explain: '"Bitborne" needs 9 bytes (8 letters + \\0) but name holds 5. Use a bigger array or a bounded copy.',
          },
        },
        {
          title: 'Comparing text',
          content: {
            type: 'quiz', prompt: 'For two char arrays a and b, what does a == b compare?',
            options: ['Their addresses in memory', 'Their contents', 'Their lengths', 'Their first letters'], answer: 0,
            explain: 'Array names turn into pointers, so == checks whether they are the same memory. Use strcmp(a, b) == 0 for the text.',
          },
        },
      ],
    },
    {
      title: 'Functions',
      tasks: [
        {
          title: 'Copies, not originals',
          teach: { text: 'C passes arguments by value: the function gets a copy. Changing the copy does not change the caller’s variable.' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'void bump(int x) { x++; }\n\nint main(void) {\n    int n = 1;\n    bump(n);\n    printf("%d\\n", n);\n}',
            options: ['1', '2', '0', 'A compile error'], answer: 0,
            explain: 'bump changes its own copy of n. To change the caller’s variable you pass a pointer (next track).',
          },
        },
        {
          title: 'Declare, then define',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Declare square before main, use it, and define it after.',
            tiles: ['int square(int x);', 'int main(void) {', '    printf("%d\\n", square(4));', '    return 0;', '}', 'int square(int x) {', '    return x * x;', '}', 'void square(x) {'],
            solution: ['int square(int x);', 'int main(void) {', '    printf("%d\\n", square(4));', '    return 0;', '}', 'int square(int x) {', '    return x * x;', '}'],
            explain: 'The prototype on the first line tells the compiler square exists, so main can call it before its definition.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'average(3, 4) returns 3.0 instead of 3.5. Tap the broken line.',
            code: 'double average(int a, int b) {\n    return (a + b) / 2;\n}',
            bugLine: 2, explain: 'int / int throws the decimals away before the result becomes a double. Divide by 2.0 instead.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Buffer Basilisk',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the basilisk down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does strlen("bug") return?', options: ['3', '4', '2', '0'], answer: 0, explain: 'strlen counts the characters before the \\0.' },
              { type: 'spot', prompt: 'Tap the line that goes out of bounds.', code: 'int hp[4] = {9, 9, 9, 9};\nfor (int i = 1; i <= 4; i++) {\n    hp[i] -= 1;\n}', bugLine: 2, explain: 'Indexes are 0 to 3. Start at 0 and stop before 4.' },
              { type: 'blocks', mode: 'token', prompt: 'Check that two strings a and b hold the same text.', tiles: ['strcmp(a, b)', '== 0', 'a == b', '== 1'], solution: ['strcmp(a, b)', '== 0'], explain: 'strcmp returns 0 when the strings are equal.' },
              { type: 'quiz', prompt: 'What does this print?', code: 'int a[3] = {5};\nprintf("%d %d\\n", a[0], a[2]);', options: ['5 0', '5 5', '0 0', '5 garbage'], answer: 0, explain: 'Missing elements of a partly initialised array are 0.' },
              { type: 'quiz', prompt: 'What does 7 / 2 give in C (both ints)?', options: ['3', '3.5', '4', '3.0'], answer: 0, explain: 'Integer division drops the remainder.' },
            ],
          },
        },
      ],
    },
  ],
);

export const cAdvanced = defineRoadmap(
  'c', 'advanced', 'C: Pointers and Memory',
  'Addresses, pointers, the heap and structs: how C really works.',
  [
    {
      title: 'Pointers',
      tasks: [
        {
          title: 'Address and value',
          teach: { text: '&x gives the address of x. A pointer stores an address. *p reads or writes the value at that address.', code: 'int x = 5;\nint *p = &x;\n*p = 9;   // x is now 9' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'int x = 5;\nint *p = &x;\n*p = 9;\nprintf("%d\\n", x);',
            options: ['5', '9', 'An address', 'A compile error'], answer: 1,
            explain: 'p points at x, so writing through *p changes x itself.',
          },
        },
        {
          title: 'Swap',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Write swap so it really swaps the caller’s two ints.',
            tiles: ['void swap(int *a, int *b) {', '    int t = *a;', '    *a = *b;', '    *b = t;', '}', 'void swap(int a, int b) {', '    a = b;'],
            solution: ['void swap(int *a, int *b) {', '    int t = *a;', '    *a = *b;', '    *b = t;', '}'],
            explain: 'Taking pointers lets the function reach the caller’s variables. Call it as swap(&x, &y).',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This can crash. Tap the line that writes through a pointer that points nowhere.',
            code: 'int *p;\n*p = 10;\nprintf("%d\\n", *p);',
            bugLine: 2, explain: 'p was never given an address. Point it at a variable, or at memory from malloc, before using *p.',
          },
        },
      ],
    },
    {
      title: 'The heap',
      tasks: [
        {
          title: 'malloc and free',
          teach: { text: 'malloc asks for memory that lives until you free it. Check for NULL (out of memory), and free it exactly once when you are done.', code: 'int *nums = malloc(10 * sizeof(int));\nif (nums == NULL) return 1;\n/* ... */\nfree(nums);' },
          content: {
            type: 'quiz', prompt: 'What must you call when you are finished with memory from malloc?',
            options: ['free', 'delete', 'release', 'Nothing, it cleans itself up'], answer: 0,
            explain: 'C has no garbage collector. Forgetting free is a memory leak.',
          },
        },
        {
          title: 'Allocate an array',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Allocate n ints on the heap, check it worked, use it, then release it.',
            tiles: ['int *nums = malloc(n * sizeof(int));', 'if (nums == NULL) return 1;', 'nums[0] = 42;', 'free(nums);', 'int *nums = malloc(n);', 'delete nums;'],
            solution: ['int *nums = malloc(n * sizeof(int));', 'if (nums == NULL) return 1;', 'nums[0] = 42;', 'free(nums);'],
            explain: 'malloc counts bytes, so multiply by sizeof(int). delete is C++, not C.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This uses memory after giving it back. Tap the broken line.',
            code: 'char *msg = malloc(6);\nstrcpy(msg, "hello");\nfree(msg);\nprintf("%s\\n", msg);',
            bugLine: 4, explain: 'After free, msg points at memory you no longer own. Print first, then free.',
          },
        },
      ],
    },
    {
      title: 'Structs',
      tasks: [
        {
          title: 'The arrow',
          teach: { text: 'A struct groups fields. With a struct variable use a dot; with a pointer to a struct use an arrow.', code: 'struct Hero h = {"Ada", 100};\nh.hp -= 10;\nstruct Hero *p = &h;\np->hp -= 10;' },
          content: {
            type: 'quiz', prompt: 'If p is a pointer to a struct, what is p->hp the same as?',
            options: ['(*p).hp', 'p.hp', '&p.hp', '*p.hp'], answer: 0,
            explain: 'The arrow follows the pointer, then picks the field. *p.hp would parse as *(p.hp).',
          },
        },
        {
          title: 'Define a struct',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Define struct Hero with a name and hp, then make one.',
            tiles: ['struct Hero {', '    char name[20];', '    int hp;', '};', 'struct Hero h = {"Ada", 100};', 'struct Hero {}', '    int hp'],
            solution: ['struct Hero {', '    char name[20];', '    int hp;', '};', 'struct Hero h = {"Ada", 100};'],
            explain: 'A struct definition ends with a semicolon after the closing brace, which is easy to forget.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This does not compile. Tap the broken line.',
            code: 'struct Point { int x; int y; };\nstruct Point *p = malloc(sizeof(struct Point));\np.x = 3;\nfree(p);',
            bugLine: 3, explain: 'p is a pointer, so its fields are reached with p->x.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Dangling Wraith',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the wraith down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does this print?', code: 'int a = 1, b = 2;\nint *p = &a;\np = &b;\n*p = 7;\nprintf("%d %d\\n", a, b);', options: ['1 7', '7 2', '7 7', '1 2'], answer: 0, explain: 'p was moved to b before the write, so only b changes.' },
              { type: 'spot', prompt: 'Tap the memory leak.', code: 'char *buf = malloc(64);\nbuf = malloc(128);\nfree(buf);', bugLine: 2, explain: 'The first 64 bytes are lost when buf is pointed elsewhere without free.' },
              { type: 'blocks', mode: 'token', prompt: 'Allocate one struct Node.', tiles: ['struct Node *n =', 'malloc(sizeof(struct Node))', ';', 'malloc(struct Node)', 'new Node'], solution: ['struct Node *n =', 'malloc(sizeof(struct Node))', ';'], explain: 'malloc takes a size in bytes.' },
              { type: 'quiz', prompt: 'What is NULL used for?', options: ['A pointer that points to nothing', 'The number zero in maths', 'An empty string', 'The end of an array'], answer: 0, explain: 'Check pointers against NULL before using them.' },
              { type: 'quiz', prompt: 'Which reaches field hp through pointer p?', options: ['p->hp', 'p.hp', '*p->hp', '&p->hp'], answer: 0, explain: 'The arrow follows the pointer.' },
            ],
          },
        },
      ],
    },
  ],
);

export const cMaster = defineRoadmap(
  'c', 'master', 'C Mastery: Bits and Data Structures',
  'Bitwise tricks, linked lists, function pointers and qsort.',
  [
    {
      title: 'Bits',
      tasks: [
        {
          title: 'AND',
          teach: { text: '& compares bits: a result bit is 1 only where both inputs have 1. | sets bits, ^ flips them, << and >> shift them.', code: '6 & 3   // 110 & 011 = 010 = 2\n1 << 4  // 16' },
          content: {
            type: 'quiz', prompt: 'What is 6 & 3?',
            options: ['2', '7', '5', '9'], answer: 0,
            explain: '6 is 110 and 3 is 011 in binary. Only the middle bit is set in both: 010, which is 2.',
          },
        },
        {
          title: 'Shift',
          content: {
            type: 'quiz', prompt: 'What is 1 << 4?',
            options: ['4', '8', '16', '5'], answer: 2,
            explain: 'Shifting left by 4 multiplies by 2 four times: 1 → 16.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This check is always wrong because of operator precedence. Tap the broken line.',
            code: 'int flags = READ | WRITE;\nif (flags & READ == READ) {\n    puts("can read");\n}',
            bugLine: 2, explain: '== binds tighter than &, so it runs flags & (READ == READ). Write (flags & READ) == READ.',
          },
        },
      ],
    },
    {
      title: 'Linked lists',
      tasks: [
        {
          title: 'Push to the front',
          teach: { text: 'A linked list is a chain of nodes, each pointing to the next. Adding to the front is constant time: point the new node at the old head, then make it the head.', code: 'struct Node { int value; struct Node *next; };' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Push value v onto the front of the list starting at head.',
            tiles: ['struct Node *n = malloc(sizeof *n);', 'n->value = v;', 'n->next = head;', 'head = n;', 'head->next = n;', 'n.value = v;'],
            solution: ['struct Node *n = malloc(sizeof *n);', 'n->value = v;', 'n->next = head;', 'head = n;'],
            explain: 'Link the new node to the old head before moving head, or you lose the rest of the list.',
          },
        },
        {
          title: 'Walking the chain',
          content: {
            type: 'quiz', prompt: 'How long does it take to reach the last node of a singly linked list with n nodes (no tail pointer)?',
            options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 1,
            explain: 'You must follow next pointers one by one from the head.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'Freeing the list reads memory that was already freed. Tap the line that does it.',
            code: 'while (cur != NULL) {\n    free(cur);\n    cur = cur->next;\n}',
            bugLine: 3, explain: 'Save the next pointer first: struct Node *next = cur->next; free(cur); cur = next;',
          },
        },
      ],
    },
    {
      title: 'Functions as values',
      tasks: [
        {
          title: 'Function pointers',
          teach: { text: 'A function pointer stores which function to call. qsort uses one to compare items.', code: 'int add(int a, int b) { return a + b; }\nint (*op)(int, int) = add;\nop(2, 3);  // 5' },
          content: {
            type: 'quiz', prompt: 'With int (*op)(int, int) = add; what does op(2, 3) return?',
            options: ['5', '6', 'An address', 'A compile error'], answer: 0,
            explain: 'Calling through the pointer calls add.',
          },
        },
        {
          title: 'qsort',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Write a comparator for ints and sort the array nums of length n.',
            tiles: ['int cmp(const void *a, const void *b) {', '    return *(const int *)a - *(const int *)b;', '}', 'qsort(nums, n, sizeof(int), cmp);', 'qsort(nums, n, cmp);', '    return a < b;'],
            solution: ['int cmp(const void *a, const void *b) {', '    return *(const int *)a - *(const int *)b;', '}', 'qsort(nums, n, sizeof(int), cmp);'],
            explain: 'qsort passes void pointers, so cast them back to int pointers. It also needs the size of one element.',
          },
        },
        {
          title: 'static memory',
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'void tick(void) {\n    static int n = 0;\n    n++;\n    printf("%d ", n);\n}\n/* main calls tick() three times */',
            options: ['1 1 1', '1 2 3', '0 1 2', '3 3 3'], answer: 1,
            explain: 'A static local is created once and keeps its value between calls.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Bit Hydra',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Six heads, six strikes. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What is 5 | 2?', options: ['7', '0', '3', '10'], answer: 0, explain: '101 | 010 = 111, which is 7.' },
              { type: 'quiz', prompt: 'What is 12 >> 2?', options: ['3', '48', '6', '14'], answer: 0, explain: 'Shifting right by 2 divides by 4.' },
              { type: 'quiz', prompt: 'How do you test whether bit 3 of x is set?', options: ['(x & (1 << 3)) != 0', 'x == 3', 'x & 3', 'x >> 3 == 0'], answer: 0, explain: 'Build a mask with only bit 3 set and AND it with x.' },
              { type: 'spot', prompt: 'Tap the line that loses the rest of the list.', code: 'struct Node *n = malloc(sizeof *n);\nn->value = 4;\nhead = n;\nn->next = head;', bugLine: 3, explain: 'Link n->next to the old head before moving head.' },
              { type: 'blocks', mode: 'token', prompt: 'Declare op as a pointer to a function taking two ints and returning an int.', tiles: ['int', '(*op)', '(int, int)', ';', '*op', '()'], solution: ['int', '(*op)', '(int, int)', ';'], explain: 'The parentheses around *op make it a pointer to a function.' },
              { type: 'quiz', prompt: 'Which is O(1) for a singly linked list?', options: ['Adding at the front', 'Finding the last node', 'Finding a value', 'Counting the nodes'], answer: 0, explain: 'Only the head is directly reachable.' },
            ],
          },
        },
      ],
    },
  ],
  900,
);

// ═══════════════════════════════ C++ ═══════════════════════════════

export const cppIntermediate = defineRoadmap(
  'cpp', 'intermediate', 'C++: Vectors, Strings and References',
  'The standard library’s everyday tools, and passing things by reference.',
  [
    {
      title: 'Vectors',
      tasks: [
        {
          title: 'A growable array',
          teach: { text: 'std::vector is an array that grows. push_back adds to the end, size() counts the items, and a range-for visits each one.', code: 'std::vector<int> v{1, 2, 3};\nv.push_back(4);\nfor (int x : v) std::cout << x;' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'std::vector<int> v{1, 2, 3};\nv.push_back(4);\nstd::cout << v.size();',
            options: ['3', '4', '5', '0'], answer: 1,
            explain: 'Three items to start, plus one pushed onto the end.',
          },
        },
        {
          title: 'Range-for',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print every number in the vector v, one per line.',
            tiles: ['for (int x : v) {', '    std::cout << x << "\\n";', '}', 'for (x in v) {', '    print(x);'],
            solution: ['for (int x : v) {', '    std::cout << x << "\\n";', '}'],
            explain: 'for (type name : container) visits each element in order.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This reads past the end of the vector. Tap the broken line.',
            code: 'std::vector<int> v = {1, 2, 3};\nfor (size_t i = 0; i <= v.size(); i++) {\n    std::cout << v[i];\n}',
            bugLine: 2, explain: 'Valid indexes are 0 to size() - 1. Use i < v.size(), or a range-for.',
          },
        },
      ],
    },
    {
      title: 'Strings and references',
      tasks: [
        {
          title: 'std::string',
          teach: { text: 'std::string manages its own memory. += appends, size() counts characters, and == compares the text.' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'std::string s = "bit";\ns += "borne";\nstd::cout << s.size();',
            options: ['3', '5', '8', '9'], answer: 2,
            explain: '"bitborne" has 8 characters. Unlike C strings, size() does not count a terminator.',
          },
        },
        {
          title: 'References',
          teach: { text: 'A reference (int&) is another name for an existing variable. A function taking a reference can change the caller’s variable. const & lets it read big objects without copying.' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'void bump(int& x) { x++; }\n\nint main() {\n    int n = 1;\n    bump(n);\n    std::cout << n;\n}',
            options: ['1', '2', '0', 'A compile error'], answer: 1,
            explain: 'x is a reference to n, so x++ changes n.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'The bonus never sticks: this prints 5 instead of 15. Tap the line to fix.',
            code: 'void addBonus(int score) {\n    score += 10;\n}\nint main() {\n    int s = 5;\n    addBonus(s);\n    std::cout << s;\n}',
            bugLine: 1, explain: 'score is a copy. Take it by reference: void addBonus(int& score).',
          },
        },
      ],
    },
    {
      title: 'Maps and algorithms',
      tasks: [
        {
          title: 'Sorted maps',
          teach: { text: 'std::map stores key → value pairs, kept sorted by key. counts[w]++ creates the entry at 0 the first time.' },
          content: {
            type: 'quiz', prompt: 'Iterating over this map, which key comes first?', code: 'std::map<std::string, int> m{{"pear", 1}, {"apple", 2}};',
            options: ['pear', 'apple', 'It is random', 'A compile error'], answer: 1,
            explain: 'std::map keeps keys sorted, and "apple" comes before "pear". std::unordered_map makes no promise about order.',
          },
        },
        {
          title: 'Count words',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Count how many times each word in words appears.',
            tiles: ['std::map<std::string, int> counts;', 'for (const auto& w : words) {', '    counts[w]++;', '}', '    counts.push(w);', 'std::vector<int> counts;'],
            solution: ['std::map<std::string, int> counts;', 'for (const auto& w : words) {', '    counts[w]++;', '}'],
            explain: 'const auto& avoids copying each string while reading it.',
          },
        },
        {
          title: 'std::sort',
          content: {
            type: 'quiz', prompt: 'After std::sort(v.begin(), v.end()); what is v if it was {3, 1, 2}?',
            options: ['{1, 2, 3}', '{3, 2, 1}', '{3, 1, 2}', '{2, 1, 3}'], answer: 0,
            explain: 'By default std::sort orders from smallest to largest using <.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Copy Mimic',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the mimic down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does v.back() return for std::vector<int> v{4, 5, 6}?', options: ['6', '4', '3', '5'], answer: 0, explain: 'back() is the last element.' },
              { type: 'spot', prompt: 'Tap the line that makes a needless copy of a big vector.', code: 'int total(std::vector<int> v) {\n    int t = 0;\n    for (int x : v) t += x;\n    return t;\n}', bugLine: 1, explain: 'Take it as const std::vector<int>& to read without copying.' },
              { type: 'blocks', mode: 'token', prompt: 'Add "gem" to the end of the vector loot.', tiles: ['loot.push_back(', '"gem"', ');', 'loot.add(', 'loot +='], solution: ['loot.push_back(', '"gem"', ');'], explain: 'push_back appends.' },
              { type: 'quiz', prompt: 'What does std::string("ab") + "cd" give?', options: ['"abcd"', '"ab cd"', 'A compile error', '"cdab"'], answer: 0, explain: '+ joins strings.' },
              { type: 'quiz', prompt: 'Which container keeps its keys sorted?', options: ['std::map', 'std::unordered_map', 'std::vector', 'std::queue'], answer: 0, explain: 'std::map is ordered by key.' },
            ],
          },
        },
      ],
    },
  ],
);

export const cppAdvanced = defineRoadmap(
  'cpp', 'advanced', 'C++: Classes, RAII and Smart Pointers',
  'Design classes, use inheritance safely, and never leak memory again.',
  [
    {
      title: 'Classes',
      tasks: [
        {
          title: 'Private by default',
          teach: { text: 'Members of a class are private unless you write public:. A constructor’s initializer list sets members before the body runs.', code: 'class Hero {\npublic:\n    Hero(std::string n) : name(n) {}\n    std::string name;\n};' },
          content: {
            type: 'quiz', prompt: 'What is the default access level of members in a class?',
            options: ['private', 'public', 'protected', 'friend'], answer: 0,
            explain: 'class defaults to private, struct defaults to public. That is the only difference between them.',
          },
        },
        {
          title: 'Build a class',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Build a Hero class with a public constructor that stores the name.',
            tiles: ['class Hero {', 'public:', '    Hero(std::string n) : name(n) {}', '    std::string name;', '};', 'class Hero()', '    Hero(n) = name;'],
            solution: ['class Hero {', 'public:', '    Hero(std::string n) : name(n) {}', '    std::string name;', '};'],
            explain: 'The initializer list : name(n) builds name directly. The class ends with }; .',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This does not compile. Tap the line the compiler rejects.',
            code: 'class Counter {\n    int count = 0;\n};\nCounter c;\nc.count++;',
            bugLine: 5, explain: 'count is private, because class members are private by default. Add public: or a method to increase it.',
          },
        },
      ],
    },
    {
      title: 'Inheritance',
      tasks: [
        {
          title: 'virtual',
          teach: { text: 'Mark a method virtual so a derived class can override it, and calls through a base pointer or reference reach the derived version.' },
          content: {
            type: 'quiz', prompt: 'Base has a NON-virtual speak(). With Base* b = new Derived; which speak() does b->speak() call?',
            options: ['Base::speak', 'Derived::speak', 'Both', 'Neither'], answer: 0,
            explain: 'Without virtual the call is decided by the pointer’s type, Base.',
          },
        },
        {
          title: 'Abstract shape',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Make an abstract Shape and a Square that overrides area().',
            tiles: ['struct Shape {', '    virtual double area() const = 0;', '    virtual ~Shape() = default;', '};', 'struct Square : Shape {', '    double s;', '    double area() const override { return s * s; }', '};', '    double area() { return 0; }', 'struct Square extends Shape {'],
            solution: ['struct Shape {', '    virtual double area() const = 0;', '    virtual ~Shape() = default;', '};', 'struct Square : Shape {', '    double s;', '    double area() const override { return s * s; }', '};'],
            explain: '= 0 makes area pure virtual. override asks the compiler to check the signature really matches.',
          },
        },
        {
          title: 'Virtual destructors',
          content: {
            type: 'quiz', prompt: 'Why does a base class with virtual methods need a virtual destructor?',
            options: ['So deleting through a base pointer runs the derived destructor', 'To make the class faster', 'To stop it being copied', 'Every class needs one'], answer: 0,
            explain: 'Otherwise delete base_ptr only runs ~Base, and the derived part is never cleaned up.',
          },
        },
      ],
    },
    {
      title: 'RAII and smart pointers',
      tasks: [
        {
          title: 'unique_ptr',
          teach: { text: 'RAII: an object owns a resource and releases it in its destructor. std::unique_ptr owns heap memory and frees it automatically. Make one with std::make_unique.' },
          content: {
            type: 'quiz', prompt: 'Can a std::unique_ptr be copied?',
            options: ['No, it can only be moved', 'Yes, freely', 'Yes, but only once', 'Only into a raw pointer'], answer: 0,
            explain: 'There is exactly one owner. std::move hands ownership to another unique_ptr.',
          },
        },
        {
          title: 'make_unique',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Create a Hero named "Ada" owned by a unique_ptr.',
            tiles: ['auto p =', 'std::make_unique<Hero>(', '"Ada"', ');', 'new Hero(', 'malloc('],
            solution: ['auto p =', 'std::make_unique<Hero>(', '"Ada"', ');'],
            explain: 'make_unique allocates and wraps in one step, with no raw new to forget about.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This leaks memory. Tap the line to change (let a smart pointer own the hero).',
            code: 'void battle() {\n    Hero* h = new Hero("Ada");\n    h->attack();\n}',
            bugLine: 2, explain: 'Nothing deletes h. auto h = std::make_unique<Hero>("Ada"); frees it when battle() ends.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Leaky Lich',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the lich down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'Which smart pointer allows several owners?', options: ['std::shared_ptr', 'std::unique_ptr', 'std::auto_ptr', 'std::weak_ptr'], answer: 0, explain: 'shared_ptr counts its owners and frees when the last one goes.' },
              { type: 'spot', prompt: 'Tap the line that will not compile.', code: 'auto a = std::make_unique<int>(5);\nauto b = a;\nstd::cout << *b;', bugLine: 2, explain: 'unique_ptr cannot be copied. Use auto b = std::move(a);' },
              { type: 'quiz', prompt: 'What does override do?', options: ['Makes the compiler check that a virtual function is really being overridden', 'Makes a function virtual in the base', 'Hides the base class', 'Speeds up the call'], answer: 0, explain: 'A typo in the signature becomes a compile error instead of a silent new function.' },
              { type: 'blocks', mode: 'token', prompt: 'Make the base class destructor virtual.', tiles: ['virtual', '~Shape()', '= default;', 'delete', '~Shape;'], solution: ['virtual', '~Shape()', '= default;'], explain: 'virtual ~Shape() = default; is the usual form.' },
              { type: 'quiz', prompt: 'When is a stack object’s destructor called?', options: ['When it goes out of scope', 'Never', 'When the program ends only', 'When you call free'], answer: 0, explain: 'That guarantee is what makes RAII work.' },
            ],
          },
        },
      ],
    },
  ],
);

export const cppMaster = defineRoadmap(
  'cpp', 'master', 'C++ Mastery: Templates, Move and the STL',
  'Generic code, move semantics, lambdas and the algorithms library.',
  [
    {
      title: 'Templates',
      tasks: [
        {
          title: 'Generic functions',
          teach: { text: 'A template writes one function for many types. The compiler works out T from the arguments.', code: 'template <typename T>\nT biggest(T a, T b) { return a > b ? a : b; }' },
          content: {
            type: 'quiz', prompt: 'With template <typename T> T biggest(T a, T b) { return a > b ? a : b; }, what does biggest(2.5, 1.0) return?',
            options: ['2.5', '1', 'A compile error', '3'], answer: 0,
            explain: 'T is deduced as double, and 2.5 is the larger.',
          },
        },
        {
          title: 'Write a template',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Write a template function twice that returns x + x.',
            tiles: ['template <typename T>', 'T twice(T x) {', '    return x + x;', '}', 'template T twice(x) {', '    return x * 2'],
            solution: ['template <typename T>', 'T twice(T x) {', '    return x + x;', '}'],
            explain: 'x + x works for numbers and for std::string too, which x * 2 would not.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This does not compile. Tap the broken line.',
            code: 'template <typename T>\nT add(T a, T b) { return a + b; }\nauto r = add(1, 2.5);',
            bugLine: 3, explain: '1 is an int and 2.5 a double, so T cannot be both. Write add(1.0, 2.5) or add<double>(1, 2.5).',
          },
        },
      ],
    },
    {
      title: 'Move semantics',
      tasks: [
        {
          title: 'Moved-from',
          teach: { text: 'Moving transfers an object’s insides instead of copying them. std::move says "you may take this". Afterwards the source is valid but unspecified, so do not rely on its value.' },
          content: {
            type: 'quiz', prompt: 'After std::vector<int> b = std::move(a); what is a?',
            options: ['Valid but unspecified (usually empty)', 'Deleted', 'Still the same as b', 'A copy of b'], answer: 0,
            explain: 'You may assign to it or let it go out of scope, but not rely on its contents.',
          },
        },
        {
          title: 'Move into a vector',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Add the string name to names without copying it.',
            tiles: ['names.push_back(', 'std::move(name)', ');', 'std::copy(name)', '&name'],
            solution: ['names.push_back(', 'std::move(name)', ');'],
            explain: 'The string’s buffer is handed over instead of duplicated.',
          },
        },
        {
          title: 'emplace_back',
          content: {
            type: 'quiz', prompt: 'How does emplace_back differ from push_back?',
            options: ['It builds the element in place from constructor arguments', 'It sorts the vector', 'Nothing at all', 'It is always slower'], answer: 0,
            explain: 'heroes.emplace_back("Ada", 10) constructs the Hero right inside the vector.',
          },
        },
      ],
    },
    {
      title: 'Lambdas and algorithms',
      tasks: [
        {
          title: 'count_if',
          teach: { text: 'A lambda is an unnamed function: [captures](params) { body }. STL algorithms take lambdas to decide what to count, find or sort by.', code: 'std::count_if(v.begin(), v.end(), [](int x) { return x > 2; });' },
          content: {
            type: 'quiz', prompt: 'For v = {1, 2, 3, 4}, what does this return?', code: 'std::count_if(v.begin(), v.end(), [](int x) { return x > 2; });',
            options: ['1', '2', '3', '4'], answer: 1,
            explain: 'Only 3 and 4 are greater than 2.',
          },
        },
        {
          title: 'Sort by XP',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Sort heroes from highest XP to lowest.',
            tiles: ['std::sort(heroes.begin(), heroes.end(),', '    [](const Hero& a, const Hero& b) {', '        return a.xp > b.xp;', '    });', 'std::sort(heroes);', '        return a.xp - b.xp;'],
            solution: ['std::sort(heroes.begin(), heroes.end(),', '    [](const Hero& a, const Hero& b) {', '        return a.xp > b.xp;', '    });'],
            explain: 'The comparator returns true when a should come before b. Returning a number like a.xp - b.xp is a C habit that breaks here.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This does not compile. Tap the broken line.',
            code: 'int bonus = 5;\nauto add = [](int x) { return x + bonus; };\nstd::cout << add(1);',
            bugLine: 2, explain: 'The lambda must capture bonus: [bonus](int x) or [&](int x).',
          },
        },
      ],
    },
    {
      title: 'Boss: the Template Titan',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Six strikes to topple the titan. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does [&] capture in a lambda?', options: ['Every used outside variable, by reference', 'Nothing', 'Everything by copy', 'Only this'], answer: 0, explain: '[=] would capture by copy.' },
              { type: 'quiz', prompt: 'Which algorithm finds the first element matching a condition?', options: ['std::find_if', 'std::sort', 'std::accumulate', 'std::copy'], answer: 0, explain: 'find_if returns an iterator to the first match.' },
              { type: 'spot', prompt: 'Tap the line that uses a moved-from object.', code: 'std::string a = "loot";\nstd::string b = std::move(a);\nstd::cout << a.size();', bugLine: 3, explain: 'a was moved from, so its contents are unspecified.' },
              { type: 'blocks', mode: 'token', prompt: 'Start a template with one type parameter T.', tiles: ['template', '<typename T>', 'template()', '<T>'], solution: ['template', '<typename T>'], explain: 'template <typename T> (or <class T>).' },
              { type: 'quiz', prompt: 'std::accumulate(v.begin(), v.end(), 0) on {1, 2, 3} gives?', options: ['6', '3', '0', '123'], answer: 0, explain: 'It adds every element to the starting value 0.' },
              { type: 'quiz', prompt: 'Which is cheapest for a big std::vector argument you only read?', options: ['const std::vector<int>&', 'std::vector<int>', 'std::vector<int>*', 'std::vector<int>&&'], answer: 0, explain: 'A const reference never copies and cannot modify.' },
            ],
          },
        },
      ],
    },
  ],
  900,
);

// ═══════════════════════════════ Java ═══════════════════════════════

export const javaIntermediate = defineRoadmap(
  'java', 'intermediate', 'Java: Collections and Strings',
  'ArrayList, HashMap, and handling text the right way.',
  [
    {
      title: 'Lists',
      tasks: [
        {
          title: 'ArrayList',
          teach: { text: 'An ArrayList grows as you add. add(x) appends, add(i, x) inserts at a position, get(i) reads, size() counts.', code: 'List<String> bag = new ArrayList<>();\nbag.add("map");\nbag.add(0, "rope");' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'List<String> l = new ArrayList<>();\nl.add("a");\nl.add("b");\nl.add(0, "z");\nSystem.out.println(l);',
            options: ['[a, b, z]', '[z, a, b]', '[z, b]', '[a, z, b]'], answer: 1,
            explain: 'add(0, "z") inserts at the front and shifts the others along.',
          },
        },
        {
          title: 'For-each',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print every name in the list names.',
            tiles: ['for (String name : names) {', '    System.out.println(name);', '}', 'for (name in names) {', '    print(name);'],
            solution: ['for (String name : names) {', '    System.out.println(name);', '}'],
            explain: 'The enhanced for loop reads: for each String name in names.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This does not compile. Tap the broken line.',
            code: 'List<int> scores = new ArrayList<>();\nscores.add(10);\nSystem.out.println(scores);',
            bugLine: 1, explain: 'Generics need objects, not primitives: List<Integer>. Java boxes 10 into an Integer for you.',
          },
        },
      ],
    },
    {
      title: 'Strings',
      tasks: [
        {
          title: '== vs equals',
          teach: { text: 'For objects, == checks whether two references are the same object. .equals() compares the contents. Always compare Strings with equals.' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'String a = new String("hi");\nString b = new String("hi");\nSystem.out.println(a == b);',
            options: ['true', 'false', 'An exception', 'hi'], answer: 1,
            explain: 'They are two different objects with the same text. a.equals(b) would be true.',
          },
        },
        {
          title: 'StringBuilder',
          content: {
            type: 'quiz', prompt: 'When should you use a StringBuilder?',
            options: ['When building a string piece by piece in a loop', 'When parsing a number', 'When comparing two strings', 'Whenever you print'], answer: 0,
            explain: 'Strings are immutable, so += in a loop makes a new string every time. StringBuilder appends in place.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'Typing "cat" never prints Match. Tap the broken line.',
            code: 'String a = "cat";\nString b = scanner.nextLine();\nif (a == b) {\n    System.out.println("Match");\n}',
            bugLine: 3, explain: 'Use a.equals(b). The typed text is a new String object, so == is false.',
          },
        },
      ],
    },
    {
      title: 'Maps',
      tasks: [
        {
          title: 'getOrDefault',
          teach: { text: 'A HashMap stores key → value pairs. get returns null for a missing key; getOrDefault returns a fallback instead.', code: 'Map<String, Integer> xp = new HashMap<>();\nxp.put("Ada", 120);\nxp.getOrDefault("Lin", 0);  // 0' },
          content: {
            type: 'quiz', prompt: 'map has no key "x". What does map.getOrDefault("x", 0) return?',
            options: ['null', '0', 'An exception', '"x"'], answer: 1,
            explain: 'The second argument is returned when the key is missing.',
          },
        },
        {
          title: 'Word count',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Count how often each word in words appears.',
            tiles: ['Map<String, Integer> counts = new HashMap<>();', 'for (String w : words) {', '    counts.put(w, counts.getOrDefault(w, 0) + 1);', '}', '    counts.add(w);', 'Map<String, int> counts = new HashMap<>();'],
            solution: ['Map<String, Integer> counts = new HashMap<>();', 'for (String w : words) {', '    counts.put(w, counts.getOrDefault(w, 0) + 1);', '}'],
            explain: 'counts.merge(w, 1, Integer::sum) is a shorter way to do the same.',
          },
        },
        {
          title: 'Order',
          content: {
            type: 'quiz', prompt: 'Does iterating a HashMap give keys in insertion order?',
            options: ['No, the order is not guaranteed', 'Yes, insertion order', 'Yes, sorted order', 'Yes, reverse order'], answer: 0,
            explain: 'Use LinkedHashMap for insertion order or TreeMap for sorted order.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Null Phantom',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to banish the phantom. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does "Bit".length() return?', options: ['3', '4', '2', 'An error'], answer: 0, explain: 'length() counts characters.' },
              { type: 'spot', prompt: 'Tap the line that can throw a NullPointerException.', code: 'Map<String, Integer> xp = new HashMap<>();\nint ada = xp.get("Ada");\nSystem.out.println(ada);', bugLine: 2, explain: 'get returns null for a missing key, and unboxing null into an int throws. Use getOrDefault.' },
              { type: 'blocks', mode: 'token', prompt: 'Check whether the strings a and b have the same text.', tiles: ['a.equals(b)', 'a == b', 'a.is(b)', 'equals(a, b)'], solution: ['a.equals(b)'], explain: 'equals compares contents.' },
              { type: 'quiz', prompt: 'Which keeps keys sorted?', options: ['TreeMap', 'HashMap', 'LinkedHashMap', 'ArrayList'], answer: 0, explain: 'TreeMap is ordered by key.' },
              { type: 'quiz', prompt: 'list has 3 items. What does list.get(3) do?', options: ['Throws IndexOutOfBoundsException', 'Returns null', 'Returns the last item', 'Returns 0'], answer: 0, explain: 'Indexes are 0 to 2.' },
            ],
          },
        },
      ],
    },
  ],
);

export const javaAdvanced = defineRoadmap(
  'java', 'advanced', 'Java: Objects, Interfaces and Exceptions',
  'Encapsulation, polymorphism with interfaces, and handling errors properly.',
  [
    {
      title: 'Encapsulation',
      tasks: [
        {
          title: 'private',
          teach: { text: 'Mark fields private and expose methods instead. Other classes then cannot put an object into a broken state.' },
          content: {
            type: 'quiz', prompt: 'Another class tries to read hero.hp, where hp is private. What happens?',
            options: ['A compile error', 'It works', 'It returns null', 'It throws at run time'], answer: 0,
            explain: 'private members are only visible inside their own class. Add a getter like getHp().',
          },
        },
        {
          title: 'A getter',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Give Hero a private hp field and a public getter for it.',
            tiles: ['public class Hero {', '    private int hp = 100;', '    public int getHp() {', '        return hp;', '    }', '}', '    public hp() {', '    int getHp;'],
            solution: ['public class Hero {', '    private int hp = 100;', '    public int getHp() {', '        return hp;', '    }', '}'],
            explain: 'The field is hidden; the method decides what the outside world may see.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'new Hero("Ada").getName() returns null. Tap the broken line.',
            code: 'public class Hero {\n    private String name;\n    public Hero(String name) {\n        name = name;\n    }\n}',
            bugLine: 4, explain: 'name = name assigns the parameter to itself. Use this.name = name.',
          },
        },
      ],
    },
    {
      title: 'Interfaces',
      tasks: [
        {
          title: 'A contract',
          teach: { text: 'An interface lists methods a class promises to provide. Code can then work with any class that implements it.', code: 'interface Shape { double area(); }\nclass Circle implements Shape { ... }' },
          content: {
            type: 'quiz', prompt: 'class Circle implements Shape, where Shape declares double area(). What must Circle do?',
            options: ['Provide an area() method', 'Extend Shape', 'Be abstract', 'Nothing'], answer: 0,
            explain: 'Implementing an interface means fulfilling its contract (unless the class itself is abstract).',
          },
        },
        {
          title: 'Implement it',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Declare a Greeter interface and a Pirate that implements it.',
            tiles: ['interface Greeter {', '    String greet(String name);', '}', 'class Pirate implements Greeter {', '    public String greet(String name) { return "Ahoy, " + name; }', '}', 'class Pirate extends Greeter {', '    String greet;'],
            solution: ['interface Greeter {', '    String greet(String name);', '}', 'class Pirate implements Greeter {', '    public String greet(String name) { return "Ahoy, " + name; }', '}'],
            explain: 'Classes implement interfaces and extend classes. Interface methods are public, so the implementation must be too.',
          },
        },
        {
          title: 'Polymorphism',
          content: {
            type: 'quiz', prompt: 'Shape s = new Circle(2); Which area() runs for s.area()?',
            options: ['Circle’s', 'Shape’s', 'Neither, it is an error', 'Both'], answer: 0,
            explain: 'Java picks the method from the real object at run time.',
          },
        },
      ],
    },
    {
      title: 'Exceptions',
      tasks: [
        {
          title: 'Checked exceptions',
          teach: { text: 'Checked exceptions (like IOException) must be caught or declared with throws. Unchecked ones (like NullPointerException) need not be.' },
          content: {
            type: 'quiz', prompt: 'A method can throw IOException. What must the calling code do?',
            options: ['Catch it or declare it with throws', 'Ignore it', 'Restart the program', 'Only log it'], answer: 0,
            explain: 'The compiler enforces handling of checked exceptions.',
          },
        },
        {
          title: 'try / catch',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Parse text as a number, printing "Not a number" if it fails.',
            tiles: ['try {', '    int n = Integer.parseInt(text);', '    System.out.println(n);', '} catch (NumberFormatException e) {', '    System.out.println("Not a number");', '}', '} catch {', '    except:'],
            solution: ['try {', '    int n = Integer.parseInt(text);', '    System.out.println(n);', '} catch (NumberFormatException e) {', '    System.out.println("Not a number");', '}'],
            explain: 'Catch the specific exception you expect, not every Exception.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'Errors vanish without a trace. Tap the line that hides them.',
            code: 'try {\n    saveGame();\n} catch (Exception e) {\n}',
            bugLine: 3, explain: 'An empty catch swallows every failure. Log it, tell the user, or let it propagate.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Abstract Ogre',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Five strikes to bring the ogre down. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'How many classes can a Java class extend?', options: ['One', 'Any number', 'Two', 'None'], answer: 0, explain: 'Single inheritance for classes; a class can implement many interfaces.' },
              { type: 'spot', prompt: 'Tap the line that will not compile.', code: 'interface Flyer { void fly(); }\nclass Bird implements Flyer {\n    void fly() { }\n}', bugLine: 3, explain: 'Interface methods are public, so fly() must be declared public.' },
              { type: 'blocks', mode: 'token', prompt: 'Throw an exception for a negative amount.', tiles: ['throw', 'new IllegalArgumentException("negative")', ';', 'raise', 'Exception("negative")'], solution: ['throw', 'new IllegalArgumentException("negative")', ';'], explain: 'Java throws exception objects made with new.' },
              { type: 'quiz', prompt: 'What does finally do?', options: ['Runs whether or not an exception was thrown', 'Runs only on success', 'Runs only on failure', 'Ends the program'], answer: 0, explain: 'Good for closing files and connections.' },
              { type: 'quiz', prompt: 'Which keyword refers to the current object?', options: ['this', 'self', 'me', 'super'], answer: 0, explain: 'this.name is the field; super reaches the parent class.' },
            ],
          },
        },
      ],
    },
  ],
);

export const javaMaster = defineRoadmap(
  'java', 'master', 'Java Mastery: Generics, Streams and Threads',
  'Type-safe generic code, functional streams and safe concurrency.',
  [
    {
      title: 'Generics',
      tasks: [
        {
          title: 'Wildcards',
          teach: { text: 'Generics let one class or method work with many types safely. ? extends T accepts T or any subtype, for reading.', code: 'double sum(List<? extends Number> xs) { ... }' },
          content: {
            type: 'quiz', prompt: 'What can be passed as a List<? extends Number>?',
            options: ['A list of Number or of any subtype, like Integer', 'Only a List<Number>', 'Only a List<Integer>', 'A list of anything'], answer: 0,
            explain: 'List<Integer> and List<Double> are both accepted for reading Numbers.',
          },
        },
        {
          title: 'A generic method',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Write a generic method that returns the first item of any list.',
            tiles: ['static <T> T first(List<T> items) {', '    return items.get(0);', '}', 'static T first(List items) {', '    return items[0];'],
            solution: ['static <T> T first(List<T> items) {', '    return items.get(0);', '}'],
            explain: '<T> before the return type declares the type parameter for this method.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This compiles but throws ClassCastException. Tap the line that lets the wrong type in.',
            code: 'List names = new ArrayList();\nnames.add(42);\nString n = (String) names.get(0);',
            bugLine: 1, explain: 'A raw List accepts anything. List<String> would have made names.add(42) a compile error.',
          },
        },
      ],
    },
    {
      title: 'Streams',
      tasks: [
        {
          title: 'filter and map',
          teach: { text: 'Streams process collections in a pipeline: filter keeps some, map transforms, and a terminal step like toList() or sum() produces the result.', code: 'names.stream()\n     .filter(n -> n.length() > 3)\n     .map(String::toUpperCase)\n     .toList();' },
          content: {
            type: 'quiz', prompt: 'What does this produce?', code: 'List.of(1, 2, 3, 4).stream()\n    .filter(n -> n % 2 == 0)\n    .map(n -> n * 10)\n    .toList();',
            options: ['[20, 40]', '[10, 30]', '[2, 4]', '[10, 20, 30, 40]'], answer: 0,
            explain: 'filter keeps 2 and 4, then map multiplies them by 10.',
          },
        },
        {
          title: 'Build a pipeline',
          content: {
            type: 'blocks', mode: 'token', prompt: 'Turn names into a list of the names in capitals.',
            tiles: ['names.stream()', '.map(String::toUpperCase)', '.toList()', '.forEach(String::toUpperCase)', '.collect()'],
            solution: ['names.stream()', '.map(String::toUpperCase)', '.toList()'],
            explain: 'map transforms each element; toList collects the results.',
          },
        },
        {
          title: 'Number streams',
          content: {
            type: 'quiz', prompt: 'What does IntStream.rangeClosed(1, 4).sum() return?',
            options: ['4', '10', '24', '5'], answer: 1,
            explain: 'rangeClosed includes both ends: 1 + 2 + 3 + 4 = 10.',
          },
        },
      ],
    },
    {
      title: 'Concurrency',
      tasks: [
        {
          title: 'Race conditions',
          teach: { text: 'count++ is really read, add, write. Two threads doing it at once can overwrite each other. Use synchronized, a lock, or an AtomicInteger.' },
          content: {
            type: 'quiz', prompt: 'Two threads each run count++ 1000 times on a plain shared int. What can happen?',
            options: ['Updates get lost, so the total can be below 2000', 'It is always exactly 2000', 'It always throws an exception', 'It always deadlocks'], answer: 0,
            explain: 'This is a race condition: the result depends on timing.',
          },
        },
        {
          title: 'AtomicInteger',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Count safely from many threads with an AtomicInteger.',
            tiles: ['AtomicInteger count = new AtomicInteger();', 'count.incrementAndGet();', 'System.out.println(count.get());', 'int count = 0;', 'count.increment();'],
            solution: ['AtomicInteger count = new AtomicInteger();', 'count.incrementAndGet();', 'System.out.println(count.get());'],
            explain: 'incrementAndGet does the read-add-write as one indivisible step.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'Many threads call add(), and the total comes out too low. Tap the line to fix.',
            code: 'class Counter {\n    private int n = 0;\n    public void add() { n++; }\n    public int get() { return n; }\n}',
            bugLine: 3, explain: 'Make it public synchronized void add(), so only one thread updates n at a time.',
          },
        },
      ],
    },
    {
      title: 'Boss: the Thread Kraken',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'gauntlet', prompt: 'Six tentacles, six strikes. Every correct answer is a hit.',
            steps: [
              { type: 'quiz', prompt: 'What does Stream.of(3, 1, 2).sorted().findFirst().get() return?', options: ['1', '3', '2', 'An exception'], answer: 0, explain: 'sorted puts 1 first.' },
              { type: 'quiz', prompt: 'Which collects stream elements into a Map?', options: ['Collectors.toMap(...)', 'toList()', 'forEach(...)', 'Collectors.joining()'], answer: 0, explain: 'toMap takes functions for the key and the value.' },
              { type: 'spot', prompt: 'Tap the line that is not thread-safe.', code: 'Map<String, Integer> hits = new HashMap<>();\nthreads.forEach(t -> t.start());\nhits.put("home", hits.get("home") + 1);', bugLine: 3, explain: 'HashMap is not thread-safe. Use ConcurrentHashMap and merge().' },
              { type: 'blocks', mode: 'token', prompt: 'Declare a generic class Box holding a T.', tiles: ['class Box<T>', '{', 'T value;', '}', 'class Box(T)', 'Object<T> value;'], solution: ['class Box<T>', '{', 'T value;', '}'], explain: 'The type parameter goes after the class name.' },
              { type: 'quiz', prompt: 'Which pool runs tasks on a fixed number of threads?', options: ['Executors.newFixedThreadPool(n)', 'new Thread(n)', 'Runtime.exec(n)', 'Thread.sleep(n)'], answer: 0, explain: 'Submit tasks to it and shut it down when done.' },
              { type: 'quiz', prompt: 'What does the synchronized keyword guarantee?', options: ['Only one thread at a time runs the code for that lock', 'The code runs faster', 'The code runs on a new thread', 'Exceptions are ignored'], answer: 0, explain: 'It gives mutual exclusion (and memory visibility).' },
            ],
          },
        },
      ],
    },
  ],
  900,
);
