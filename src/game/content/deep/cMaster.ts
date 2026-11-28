import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

const VM = 'enum Op { PUSH, ADD, MUL, PRINT, HALT };\nstruct Instr { enum Op op; int arg; };\n\nvoid run(const struct Instr *code) {\n    int stack[64], sp = 0;\n    for (int pc = 0; ; pc++) {\n        struct Instr in = code[pc];\n        switch (in.op) {\n        case PUSH: stack[sp++] = in.arg; break;\n        case ADD: sp--; stack[sp - 1] += stack[sp]; break;\n        case MUL: sp--; stack[sp - 1] *= stack[sp]; break;\n        case PRINT: printf("%d\\n", stack[sp - 1]); break;\n        case HALT: return;\n        }\n    }\n}';

/** C Master, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cMasterDeep: Deepening = {
  title: 'C Mastery in 14 Days',
  summary: 'Systems-level C: bits, exact-size types and unions, linked lists and trees, function pointers, the preprocessor, stacks, queues, graphs, hash tables, dynamic programming, undefined behaviour and speed, ending with a tiny virtual machine.',
  extra: {
    1: {
      slides: [slide('1u << n makes a mask with only bit n set, and x & (x - 1) clears the lowest set bit of x.', { kind: 'boxes', boxes: [['1u << 3', '1000 (8)'], ['12 & 11', '1100 & 1011 = 1000 (8)'], ['x ^= mask', 'flip those bits']] })],
      tasks: [
        quiz('Mask', 'What is 1 << 3?', undefined, ['8', '3', '4', '6'], 0, '1 moved three places left: 1000 in binary.'),
        quiz('Lowest bit', 'What is 12 & (12 - 1)? (12 is 1100 in binary.)', undefined, ['8', '12', '11', '4'], 0, '1100 & 1011 = 1000: the lowest 1 is cleared.'),
        lines('Toggle', 'Flip bit 2 of flags, then report it.', ['flags ^= 1u << 2;', 'if (flags & (1u << 2)) printf("on\\n");', 'else printf("off\\n");'], ['flags = 1u << 2;'], 'XOR flips one bit and leaves the rest alone.'),
      ],
    },
    2: {
      slides: [slide('Reverse a list in place with three pointers: remember next, point the current node backwards, then step forward.', undefined, 'struct Node *prev = NULL, *cur = head;\nwhile (cur) {\n    struct Node *next = cur->next;\n    cur->next = prev;\n    prev = cur;\n    cur = next;\n}\nhead = prev;')],
      tasks: [
        quiz('Reversed', 'Reversing 1 → 2 → 3 gives…', undefined, ['3 → 2 → 1', '1 → 2 → 3', '2 → 1 → 3', '3 → 1 → 2'], 0, 'Every arrow flips.'),
        quiz('The middle', 'A slow pointer moves 1 step and a fast one 2 steps. Where is slow when fast reaches the end?', undefined, ['In the middle', 'At the start', 'At the end', 'Nowhere'], 0, 'It has gone half as far.'),
        lines('Reverse in place', 'Reverse a singly linked list.', ['struct Node *prev = NULL, *cur = head;', 'while (cur) {', '    struct Node *next = cur->next;', '    cur->next = prev;', '    prev = cur;', '    cur = next;', '}', 'head = prev;'], ['    cur = cur->next;'],
          'Save next before changing cur->next.'),
      ],
    },
    3: {
      slides: [slide('An array of function pointers is a dispatch table: pick the operation by number instead of a long chain of ifs.', undefined, 'int add(int a, int b) { return a + b; }\nint mul(int a, int b) { return a * b; }\nint (*ops[2])(int, int) = {add, mul};\nops[1](3, 4);   // 12')],
      tasks: [
        quiz('Dispatch', 'What does this print?', 'int add(int a, int b) { return a + b; }\nint mul(int a, int b) { return a * b; }\nint (*ops[2])(int, int) = {add, mul};\n/* … in main: */\nprintf("%d\\n", ops[1](3, 4));', ['12', '7', '34', '1'], 0, 'ops[1] is mul.'),
        quiz('static counter', 'What does the third call to next() return?', 'int next(void) {\n    static int n = 0;\n    return ++n;\n}', ['3', '1', '0', '2'], 0, 'A static local keeps its value between calls.'),
        tokens('Pointer to a function', 'Declare f, a pointer to a function taking an int and returning an int, pointing at square.', ['int', '(*f)(int)', '=', 'square', ';'], ['int *f(int)', '&square()'], 'The brackets around *f make it a pointer.'),
      ],
    },
    4: {
      slides: [slide('A circular queue reuses its array: the next index after the last is (i + 1) % capacity.', undefined, 'tail = (tail + 1) % CAP;')],
      tasks: [
        quiz('Wrap around', 'In a circular queue with capacity 5, which index comes after 4?', undefined, ['0', '5', '4', '1'], 0, '(4 + 1) % 5 is 0.'),
        quiz('Brackets', 'Which data structure checks that brackets are balanced?', undefined, ['A stack', 'A queue', 'A hash table', 'A tree'], 0, 'The last bracket opened must be the first closed.'),
        spot('Popping nothing', 'This reads garbage when the stack is empty. Tap the line.', 'int pop(struct Stack *s) {\n    return s->items[--s->top];\n}', 2, 'Check for an empty stack first (s->top == 0).'),
      ],
    },
    5: {
      slides: [slide('A classic string hash starts at 5381 and, for each character, multiplies by 33 and adds it. Keep it unsigned so % never sees a negative.', undefined, 'unsigned long h = 5381;\nwhile (*s) h = h * 33 + (unsigned char)*s++;')],
      tasks: [
        quiz('Unsigned', 'Why keep a hash value unsigned?', undefined, ['So it never goes negative before % size', 'It is faster', 'C requires it', 'To save memory'], 0, 'A negative % gives a negative bucket.'),
        quiz('Time to grow', 'When should a hash table grow?', undefined, ['When the load factor (items ÷ buckets) gets too high', 'Never', 'After every insert', 'When it is empty'], 0, 'Long chains make lookups slow.'),
        lines('A string hash', 'Write the hash function.', ['unsigned long hash(const char *s) {', '    unsigned long h = 5381;', '    while (*s) h = h * 33 + (unsigned char)*s++;', '    return h;', '}'], ['    return h % 0;'], 'Multiply and add each character.'),
      ],
    },
    6: {
      slides: [slide('Signed overflow, shifting by too much and dividing by zero are undefined behaviour: the compiler may assume they never happen, and the results can be anything.')],
      tasks: [
        quiz('Shift too far', 'What is 1 << 40 for a 32-bit int?', undefined, ['Undefined behaviour', '0', '2 to the power 40', '1'], 0, 'Shifts must be smaller than the type’s width.'),
        quiz('Overflow', 'Which is undefined behaviour?', undefined, ['INT_MAX + 1 on an int', 'UINT_MAX + 1 on an unsigned int', '0 + 1', '2 * 3'], 0, 'Unsigned arithmetic wraps; signed overflow is undefined.'),
        spot('Divide by zero', 'Tap the line that is undefined when count is 0.', 'int avg(int total, int count) {\n    return total / count;\n}', 2, 'Check count before dividing.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Exact types and unions ─────────────────────────
    {
      title: 'Exact-size types and unions', key: 9,
      lesson: [
        slide('<stdint.h> gives types with an exact size. Use them where the size really matters, like files and network messages.', { kind: 'boxes', boxes: [['uint8_t', '0 to 255'], ['int16_t', '-32768 to 32767'], ['uint32_t', '0 to about 4 billion']] }),
        slide('A union stores different types in the SAME memory, so only one member is meaningful at a time. Its size is that of its biggest member.', undefined, 'union Value {\n    int i;\n    float f;\n};\nunion Value v;\nv.i = 42;   // now v.f means nothing'),
        slide('A tagged union pairs the union with an enum that says which member is in use. Bit fields pack small numbers into a few bits.', undefined, 'struct Flags {\n    unsigned visible : 1;\n    unsigned colour : 3;   // 0 to 7\n};'),
      ],
      tasks: [
        quiz('Exact size', 'Which type is exactly 8 bits and never negative?', undefined, ['uint8_t', 'char', 'int8_t', 'short'], 0, 'u for unsigned, 8 for the bits.',
          { teach: { text: 'stdint.h types have exact sizes; unions overlap members; tags say which member is live.', code: 'uint8_t level = 200;' } }),
        quiz('Wrap around', 'What does this print?', 'uint8_t x = 255;\nx++;\nprintf("%d\\n", x);', ['0', '256', '255', '-1'], 0, 'Unsigned values wrap around: 255 + 1 is 0 in 8 bits.'),
        quiz('Union size', 'union U { char c; int i; double d; }; is at least how big?', undefined, ['sizeof(double)', 'sizeof(char)', 'The sum of all three', '0'], 0, 'All members share one space big enough for the largest.'),
        quiz('Bit field', 'A bit field unsigned colour : 3; can hold which values?', undefined, ['0 to 7', '0 to 3', '0 to 8', '0 to 255'], 0, 'Three bits make 8 values.'),
        quiz('Tagged', 'Why pair a union with an enum "tag"?', undefined, ['So you know which member holds the real value', 'To make it bigger', 'To sort it', 'It is required'], 0, 'Reading the wrong member gives nonsense.'),
        spot('Wrong member', 'This prints nonsense. Tap the line.', 'union Value v;\nv.f = 1.5f;\nprintf("%d\\n", v.i);', 3, 'Only f holds a real value; reading i reinterprets its bits.'),
        spot('Too small', 'A score of 300 is stored wrongly. Tap the line.', 'uint8_t score = 300;', 1, 'uint8_t only reaches 255. Use uint16_t or bigger.'),
        lines('A tagged value', 'Build a value that is either an int or a float.', ['enum Kind { INT, FLOAT };', 'struct Value {', '    enum Kind kind;', '    union { int i; float f; } as;', '};'], ['    union { int i; float f; };'], 'The tag says which member to read.'),
        lines('Print it', 'Print a tagged Value correctly.', ['if (v.kind == INT) printf("%d\\n", v.as.i);', 'else printf("%f\\n", v.as.f);'], ['printf("%d\\n", v.as.f);'], 'Check the tag before reading.'),
        tokens('An exact type', 'Declare a 32-bit unsigned counter starting at 0.', ['uint32_t', 'counter', '=', '0', ';'], ['unsigned32', 'int32'], 'uint32_t from stdint.h.'),
      ],
    },
    // ───────────────────────── Trees ─────────────────────────
    {
      title: 'Binary search trees', key: 8,
      lesson: [
        slide('A binary search tree keeps smaller values to the left of each node and bigger ones to the right, so a search takes about log n steps when the tree is balanced.', undefined, 'struct Tree {\n    int value;\n    struct Tree *left, *right;\n};'),
        slide('Insert and search are naturally recursive: compare, then go left or right.', undefined,
          'struct Tree *insert(struct Tree *t, int v) {\n    if (t == NULL) {\n        t = calloc(1, sizeof *t);\n        t->value = v;\n    } else if (v < t->value) t->left = insert(t->left, v);\n    else t->right = insert(t->right, v);\n    return t;\n}'),
        slide('An in-order walk (left, node, right) visits the values in sorted order. Free a tree from the bottom up: children before parents.', { kind: 'list', name: 'insert 5, 3, 8, 1', items: ['5 is the root', '3 goes left of 5', '8 goes right of 5', '1 goes left of 3', 'in order: 1 3 5 8'] }),
      ],
      tasks: [
        quiz('Which way?', 'In a BST whose root is 5, where does 7 go?', undefined, ['To the right of 5', 'To the left of 5', 'At the root', 'Anywhere'], 0, 'Bigger values go right.',
          { teach: { text: 'Smaller left, bigger right; walk left-node-right for sorted order.', code: 'if (v < t->value) t->left = insert(t->left, v);' } }),
        quiz('In order', 'Insert 4, 2, 6, 1, 3 into an empty BST. What does an in-order walk print?', undefined, ['1 2 3 4 6', '4 2 6 1 3', '4 2 1 3 6', '6 4 3 2 1'], 0, 'In-order always gives sorted order.'),
        quiz('The root', 'Insert 4, 2, 6, 1, 3. What is the root?', undefined, ['4', '1', '2', '6'], 0, 'The first value inserted becomes the root.'),
        quiz('Worst case', 'What happens if you insert 1, 2, 3, 4, 5 in that order?', undefined, ['The tree becomes a long chain and searching takes about n steps', 'It balances itself', 'It crashes', 'It sorts backwards'], 0, 'Balanced trees (like red-black trees) fix this.'),
        quiz('Freeing', 'In which order must a tree’s nodes be freed?', undefined, ['Children before their parent', 'Parent before children', 'Any order', 'Only the root'], 0, 'Freeing the parent first loses the children.'),
        spot('Result thrown away', 'Smaller values never appear in the tree. Tap the line.', 'struct Tree *insert(struct Tree *t, int v) {\n    if (t == NULL) { t = calloc(1, sizeof *t); t->value = v; }\n    else if (v < t->value) insert(t->left, v);\n    else t->right = insert(t->right, v);\n    return t;\n}', 3,
          'The new subtree is thrown away. Write t->left = insert(t->left, v);'),
        spot('Freed too soon', 'Tap the line that uses memory after freeing it.', 'void free_tree(struct Tree *t) {\n    if (t == NULL) return;\n    free(t);\n    free_tree(t->left);\n    free_tree(t->right);\n}', 3, 'Free the children first, then t.'),
        lines('Search', 'Write contains: 1 if v is in the tree, else 0.', ['int contains(const struct Tree *t, int v) {', '    if (t == NULL) return 0;', '    if (v == t->value) return 1;', '    return v < t->value ? contains(t->left, v) : contains(t->right, v);', '}'],
          ['    return contains(t->left, v) && contains(t->right, v);'], 'Only one side can hold it.'),
        lines('In-order walk', 'Print the values in sorted order.', ['void walk(const struct Tree *t) {', '    if (t == NULL) return;', '    walk(t->left);', '    printf("%d ", t->value);', '    walk(t->right);', '}'], ['    printf("%d ", t->left);'], 'Left, node, right.'),
        tokens('Go left', 'Insert v into the left subtree, keeping the result.', ['t->left', '=', 'insert(', 't->left, v', ');'], ['insert(t->left)', 't->right'], 'Store what insert returns.'),
      ],
    },
    // ───────────────────────── Preprocessor ─────────────────────────
    {
      title: 'The preprocessor in depth', key: 10,
      lesson: [
        slide('Macros can take arguments, but they are only text replacement: wrap every argument and the whole result in brackets.', undefined, '#define SQUARE(x) ((x) * (x))\nSQUARE(2 + 1)   // ((2 + 1) * (2 + 1)) = 9'),
        slide('Without the brackets, x * x turns SQ(2 + 1) into 2 + 1 * 2 + 1, which is 5!', { kind: 'boxes', boxes: [['#define SQ(x) x * x', 'SQ(2 + 1) is 5'], ['#define SQ(x) ((x) * (x))', 'SQ(2 + 1) is 9']] }),
        slide('#if and #ifdef switch code on or off before compiling, for debug builds or different systems. __FILE__ and __LINE__ say where you are; assert stops the program when a condition is false.', undefined,
          '#ifdef DEBUG\n    printf("at %s:%d\\n", __FILE__, __LINE__);\n#endif\nassert(count >= 0);'),
      ],
      tasks: [
        quiz('Just text', 'With #define SQ(x) x * x, what is SQ(2 + 1)?', undefined, ['5', '9', '6', '3'], 0, '2 + 1 * 2 + 1: times first.',
          { teach: { text: 'Macros paste text. Bracket everything, and prefer inline functions when you can.', code: '#define MAX(a, b) ((a) > (b) ? (a) : (b))' } }),
        quiz('With brackets', 'With #define SQ(x) ((x) * (x)), what is SQ(2 + 1)?', undefined, ['9', '5', '6', '3'], 0, '(3) × (3).'),
        quiz('Twice', 'With #define SQ(x) ((x) * (x)), what is wrong with SQ(i++)?', undefined, ['i++ runs twice', 'Nothing', 'It is a syntax error', 'It returns 0'], 0, 'The argument text appears twice.'),
        quiz('assert', 'What does assert(n > 0) do when n is 0?', undefined, ['Stops the program with a message saying where', 'Sets n to 1', 'Nothing', 'Prints n'], 0, 'It catches impossible situations while testing.'),
        quiz('Debug only', 'When is code inside #ifdef DEBUG … #endif compiled?', undefined, ['When DEBUG has been defined (for example with -DDEBUG)', 'Always', 'Never', 'When the program crashes'], 0, 'It is chosen before compiling starts.'),
        spot('Missing brackets', '10 / DOUBLE(5) gives 4 instead of 1. Tap the line.', '#define DOUBLE(x) (x) * 2', 1, 'It expands to 10 / (5) * 2, which is 4. Wrap the whole result: ((x) * 2).'),
        spot('A stray semicolon', 'Tap the line that breaks every use of the macro.', '#define MAX 100;\nint scores[MAX];', 1, 'The ; becomes part of MAX, so scores[100;] won’t compile.'),
        lines('Debug logging', 'Make LOG print where it is in debug builds and vanish otherwise.', ['#ifdef DEBUG', '#define LOG(msg) printf("%s:%d %s\\n", __FILE__, __LINE__, msg)', '#else', '#define LOG(msg)', '#endif'], ['#define LOG(msg);'],
          'In normal builds LOG expands to nothing.'),
        quiz('Inline instead', 'Why prefer a static inline function to a macro like SQ(x)?', undefined, ['It evaluates its argument once and checks types', 'It is older', 'Macros are always faster', 'No reason'], 0, 'Real functions behave like functions.'),
        tokens('A safe MIN', 'Write a MIN macro with every bracket in place.', ['#define', 'MIN(a, b)', '((a) < (b) ? (a) : (b))'], ['a < b ? a : b', 'MIN a b'], 'Bracket each argument and the whole result.'),
      ],
    },
    // ───────────────────────── Graphs ─────────────────────────
    {
      title: 'Graphs in C', key: 11,
      lesson: [
        slide('A graph can be stored as an adjacency matrix: adj[i][j] is 1 when there is an edge from i to j. Quick to check, but it needs n × n space.', undefined, 'int adj[4][4] = {0};\nadj[0][1] = adj[1][0] = 1;   // an edge between 0 and 1'),
        slide('Breadth-first search uses a queue and a seen array. It visits nodes in order of distance, so it finds the fewest steps.', undefined,
          'int queue[N], head = 0, tail = 0, seen[N] = {0};\nqueue[tail++] = start; seen[start] = 1;\nwhile (head < tail) {\n    int u = queue[head++];\n    for (int v = 0; v < N; v++)\n        if (adj[u][v] && !seen[v]) { seen[v] = 1; queue[tail++] = v; }\n}'),
        slide('Depth-first search goes as deep as it can first, using recursion. It answers "can I reach it?" and finds cycles.'),
      ],
      tasks: [
        quiz('An edge', 'In an adjacency matrix, what does adj[2][3] == 1 mean?', undefined, ['There is an edge from 2 to 3', 'Node 2 has 3 edges', '2 + 3', 'Nothing'], 0, 'Row = from, column = to.',
          { teach: { text: 'Matrix for small dense graphs; BFS with a queue for fewest steps; DFS with recursion for reachability.', code: 'if (adj[u][v] && !seen[v]) …' } }),
        quiz('Both ways', 'For an undirected edge between 1 and 4, what must you set?', undefined, ['adj[1][4] and adj[4][1]', 'Only adj[1][4]', 'adj[5][5]', 'adj[1][1]'], 0, 'Undirected means both directions.'),
        quiz('Space', 'How many cells does an adjacency matrix for 1,000 nodes need?', undefined, ['1,000,000', '1,000', '2,000', '500'], 0, '1,000 × 1,000. Big sparse graphs use lists instead.'),
        quiz('Fewest steps', 'Which search finds the fewest steps between two nodes when all edges are equal?', undefined, ['Breadth-first search', 'Depth-first search', 'Binary search', 'Linear search'], 0, 'It explores ring by ring.'),
        quiz('BFS order', 'Edges: 0–1, 0–2, 1–3. BFS from 0, checking neighbours in number order. In what order are nodes visited?', undefined, ['0 1 2 3', '0 1 3 2', '0 2 1 3', '3 1 0 2'], 0, '0’s neighbours (1, 2) come before 3.'),
        spot('Marked too late', 'Some nodes end up in the queue twice. Tap the line where the node should also be marked.', 'if (adj[u][v] && !seen[v]) {\n    queue[tail++] = v;\n}', 2, 'Mark seen[v] = 1 at the moment you queue it.'),
        spot('Round and round', 'DFS never stops on a graph with a cycle. Tap the line.', 'void dfs(int u) {\n    for (int v = 0; v < N; v++)\n        if (adj[u][v]) dfs(v);\n}', 3, 'Without a seen check it goes round the cycle forever.'),
        lines('DFS', 'Write a depth-first search that marks everything reachable.', ['void dfs(int u) {', '    seen[u] = 1;', '    for (int v = 0; v < N; v++)', '        if (adj[u][v] && !seen[v]) dfs(v);', '}'], ['        if (adj[u][v]) dfs(v);'], 'Mark first, then visit unseen neighbours.'),
        lines('Distances', 'Record each node’s distance from the start during BFS.', ['int u = queue[head++];', 'for (int v = 0; v < N; v++)', '    if (adj[u][v] && !seen[v]) {', '        seen[v] = 1;', '        dist[v] = dist[u] + 1;', '        queue[tail++] = v;', '    }'], ['        dist[v] = dist[v] + 1;'],
          'One step further than the node it was found from.'),
        tokens('Add an edge', 'Add a two-way edge between a and b.', ['adj[a][b]', '=', 'adj[b][a]', '=', '1;'], ['adj[a][a]', 'adj[a + b]'], 'Chained assignment sets both.'),
      ],
    },
    // ───────────────────────── DP ─────────────────────────
    {
      title: 'Dynamic programming in C', key: 12,
      lesson: [
        slide('Dynamic programming solves a big problem from the answers to smaller ones, storing each answer in an array so nothing is worked out twice.'),
        slide('Bottom-up: fill a table from the smallest case upwards. Each entry only uses entries already filled in.', {
          kind: 'trace', code: 'long fib[50] = {0, 1};\nfor (int i = 2; i < 50; i++)\n    fib[i] = fib[i - 1] + fib[i - 2];', steps: [{ line: 1, note: 'fib[0] = 0, fib[1] = 1' }, { line: 3, note: 'fib[2] = 1, fib[3] = 2, fib[4] = 3, …' }],
        }),
        slide('Fewest coins: best[a] is 1 + the smallest best[a - coin] over every coin that fits, starting from best[0] = 0.', undefined,
          'best[0] = 0;\nfor (int a = 1; a <= target; a++) {\n    best[a] = INT_MAX;\n    for (int k = 0; k < ncoins; k++)\n        if (coins[k] <= a && best[a - coins[k]] != INT_MAX && best[a - coins[k]] + 1 < best[a])\n            best[a] = best[a - coins[k]] + 1;\n}'),
      ],
      tasks: [
        quiz('Why store?', 'Why does dynamic programming store answers in an array?', undefined, ['So no smaller problem is solved twice', 'To use more memory', 'C requires it', 'To sort them'], 0, 'That turns exponential time into a simple loop.',
          { teach: { text: 'Fill a table from small cases to big ones; each entry reuses earlier entries.', code: 'fib[i] = fib[i - 1] + fib[i - 2];' } }),
        quiz('Fibonacci table', 'With fib[0] = 0 and fib[1] = 1, what is fib[6]?', undefined, ['8', '5', '13', '6'], 0, '0, 1, 1, 2, 3, 5, 8.'),
        quiz('Coins', 'Coins 1, 3 and 4. What is best[6], the fewest coins for 6?', undefined, ['2', '3', '1', '4'], 0, '3 + 3.'),
        quiz('Grid paths', 'Moving only right or down across a 3 × 3 grid of cells, corner to corner, how many paths are there?', undefined, ['6', '9', '4', '3'], 0, 'Two rights and two downs in any order: 6 ways.'),
        quiz('long', 'Why store Fibonacci numbers in long rather than int?', undefined, ['They grow fast and overflow an int (fib(47) is over 2 billion)', 'long is faster', 'C requires it', 'To hold decimals'], 0, 'Pick a type big enough for the answers.'),
        spot('Wrong start', 'Every coin answer comes out wrong. Tap the line.', 'best[0] = 1;\nfor (int a = 1; a <= target; a++) { /* … */ }', 1, 'Making 0 takes 0 coins: best[0] = 0.'),
        spot('Reading ahead', 'This uses an entry that hasn’t been filled yet. Tap the line.', 'for (int i = 2; i < 50; i++)\n    fib[i] = fib[i + 1] + fib[i - 1];', 2, 'fib[i + 1] isn’t known yet. Use fib[i - 1] + fib[i - 2].'),
        lines('Stairs', 'Count the ways to climb n stairs taking 1 or 2 at a time.', ['long ways[51];', 'ways[0] = 1; ways[1] = 1;', 'for (int i = 2; i <= n; i++)', '    ways[i] = ways[i - 1] + ways[i - 2];'], ['    ways[i] = ways[i - 1] * 2;'],
          'The last step was either 1 or 2 stairs.'),
        lines('Grid paths', 'Count the paths in an R × C grid moving right or down.', ['for (int r = 0; r < R; r++)', '    for (int c = 0; c < C; c++)', '        paths[r][c] = (r == 0 || c == 0) ? 1 : paths[r - 1][c] + paths[r][c - 1];'],
          ['        paths[r][c] = paths[r + 1][c] + paths[r][c + 1];'], 'Each cell is reached from above or from the left.'),
        quiz('Best run', 'Kadane’s algorithm tracks the best sum ending at each position. For [-2, 3, -1, 4, -5], what is the biggest sum of neighbouring numbers?', undefined, ['6', '4', '3', '7'], 0, '3 + (-1) + 4.'),
      ],
    },
    // ───────────────────────── Fast C ─────────────────────────
    {
      title: 'Making C fast', key: 13,
      lesson: [
        slide('Measure before you optimise: time the program, or use a profiler (like perf or gprof) to find the part that is really slow.'),
        slide('Memory is fastest when walked in order. C stores 2D arrays row by row, so loop over rows outside and columns inside.', undefined, '// fast: row by row\nfor (int r = 0; r < R; r++)\n    for (int c = 0; c < C; c++)\n        sum += grid[r][c];'),
        slide('Let the compiler help with -O2, and don’t repeat work inside loops, like calling strlen every round. A better algorithm beats every small trick.', undefined, 'size_t n = strlen(s);   // once\nfor (size_t i = 0; i < n; i++) { /* … */ }'),
      ],
      tasks: [
        quiz('First step', 'A program is slow. What should you do first?', undefined, ['Measure where the time goes', 'Rewrite all of it', 'Add more loops', 'Use shorter variable names'], 0, 'Guesses about speed are usually wrong.',
          { teach: { text: 'Measure, fix the algorithm, walk memory in order, then let -O2 do the rest.', code: 'gcc -O2 app.c -o app' } }),
        quiz('Row by row', 'Which loop order is faster for summing int g[1000][1000]?', undefined, ['Rows outside, columns inside', 'Columns outside, rows inside', 'They are the same', 'Neither works'], 0, 'Neighbouring columns sit next to each other in memory.'),
        quiz('Optimise', 'Which gcc flag turns on the usual optimisations?', undefined, ['-O2', '-g', '-Wall', '-o'], 0, '-O0 is no optimisation; -O2 is the usual choice.'),
        quiz('Hidden cost', 'Why is for (i = 0; i < strlen(s); i++) slow for long strings?', undefined, ['strlen walks the whole string every round', 'strlen is broken', 'i is too small', 'It isn’t slow'], 0, 'n rounds × n letters = n × n work.'),
        quiz('Biggest win', 'Which change usually makes the biggest difference?', undefined, ['A better algorithm (n log n instead of n × n)', 'Shorter names', 'Fewer comments', 'A faster printf'], 0, 'For a million items that is the difference between seconds and hours.'),
        spot('Column first', 'This loop is slow on a big grid. Tap the line to swap.', 'for (int c = 0; c < C; c++)\n    for (int r = 0; r < R; r++)\n        sum += grid[r][c];', 1, 'Put rows on the outside: memory is laid out row by row.'),
        spot('Same work again', 'Tap the line that does the same expensive work every round.', 'for (size_t i = 0; i < strlen(text); i++) {\n    if (text[i] == \' \') spaces++;\n}', 1, 'Work out strlen(text) once, before the loop.'),
        lines('Time it', 'Time a piece of code with clock().', ['clock_t start = clock();', 'work();', 'double secs = (double)(clock() - start) / CLOCKS_PER_SEC;', 'printf("%.3f s\\n", secs);'], ['double secs = clock() - start;'],
          'Divide by CLOCKS_PER_SEC to get seconds.'),
        tokens('Optimised build', 'Build fast.c with optimisations into a program called fast.', ['gcc', '-O2', 'fast.c', '-o fast'], ['-O0', '-g3'], '-O2 for speed.'),
        quiz('The cache', 'Why does walking memory in order run faster?', undefined, ['The CPU loads neighbouring bytes into its cache together', 'Memory gets warmer', 'The compiler skips the loop', 'It doesn’t'], 0, 'The next value is usually already in the cache.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a tiny virtual machine', key: 14,
      lesson: [
        slide('Project: a tiny stack machine, the idea behind Java’s and Python’s virtual machines. A program is a list of instructions; the machine runs them one by one, using a stack for its numbers.'),
        slide('The machine knows five instructions.', { kind: 'boxes', boxes: [['PUSH n', 'put n on the stack'], ['ADD', 'pop two, push their sum'], ['MUL', 'pop two, push their product'], ['PRINT', 'print the top'], ['HALT', 'stop']] }),
        slide('The whole machine:', undefined, VM),
      ],
      tasks: [
        quiz('What it does', 'What does a virtual machine like this do?', undefined, ['Runs a list of simple instructions one by one', 'Draws graphics', 'Compiles C', 'Stores files'], 0, 'Your C program is the "computer" for the instructions.',
          { teach: 'An enum names the instructions; a switch inside a loop runs them.' }),
        lines('Step 1: the types', 'Declare the instructions and a tiny program.', ['enum Op { PUSH, ADD, MUL, PRINT, HALT };', 'struct Instr { enum Op op; int arg; };', 'struct Instr prog[] = {{PUSH, 2}, {PUSH, 3}, {ADD, 0}, {PRINT, 0}, {HALT, 0}};'],
          ['struct Instr prog[] = {PUSH 2, PUSH 3, ADD};'], 'Every instruction is a struct: an op and an argument.'),
        lines('Step 2: the maths', 'Write the PUSH, ADD and MUL cases.', ['case PUSH: stack[sp++] = in.arg; break;', 'case ADD: sp--; stack[sp - 1] += stack[sp]; break;', 'case MUL: sp--; stack[sp - 1] *= stack[sp]; break;'], ['case ADD: stack[sp] += stack[sp - 1]; break;'],
          'Pop the top, then combine it into the new top.'),
        quiz('Trace it', 'PUSH 2, PUSH 3, ADD. What is on top of the stack now?', undefined, ['5', '3', '2', '6'], 0, '2 and 3 are replaced by their sum.'),
        lines('Step 3: the loop', 'Write the machine’s main loop.', ['int stack[64], sp = 0;', 'for (int pc = 0; ; pc++) {', '    struct Instr in = code[pc];', '    switch (in.op) { /* the cases */ }', '}'], ['for (int pc = 0; pc < 64; pc--) {'],
          'pc (the program counter) moves through the instructions; HALT ends it.'),
        quiz('Which program?', 'Which program prints 20?', undefined, ['PUSH 2, PUSH 3, ADD, PUSH 4, MUL, PRINT, HALT', 'PUSH 2, PUSH 3, MUL, PUSH 4, ADD, PRINT, HALT', 'PUSH 4, PUSH 3, ADD, PRINT, HALT', 'PUSH 20, HALT'], 0,
          '(2 + 3) × 4 = 20. The second is 2 × 3 + 4 = 10; the last never prints.'),
        spot('Past the top', 'ADD gives wrong answers. Tap the line.', 'case PUSH: stack[sp++] = in.arg; break;\ncase ADD: stack[sp - 1] += stack[sp]; sp--; break;', 2, 'stack[sp] is above the top. Pop first: sp--; then stack[sp - 1] += stack[sp];'),
        quiz('Too many pushes', 'What happens if a program PUSHes 100 times into int stack[64]?', undefined, ['It writes past the array: undefined behaviour, unless the machine checks sp', 'The stack grows by itself', 'It prints an error by itself', 'Nothing'], 0,
          'Real machines check for stack overflow.'),
        lines('Step 4: a program', 'Write the program for (2 + 3) × 4, then run it.', ['struct Instr prog[] = {', '    {PUSH, 2}, {PUSH, 3}, {ADD, 0},', '    {PUSH, 4}, {MUL, 0},', '    {PRINT, 0}, {HALT, 0},', '};', 'run(prog);'], ['    {ADD, 2}, {ADD, 3},'],
          'Push the numbers before the operation that uses them.'),
        lines('The whole machine', 'Put run() together.', ['void run(const struct Instr *code) {', '    int stack[64], sp = 0;', '    for (int pc = 0; ; pc++) {', '        struct Instr in = code[pc];', '        switch (in.op) {', '        case PUSH: stack[sp++] = in.arg; break;', '        case ADD: sp--; stack[sp - 1] += stack[sp]; break;',
          '        case MUL: sp--; stack[sp - 1] *= stack[sp]; break;', '        case PRINT: printf("%d\\n", stack[sp - 1]); break;', '        case HALT: return;', '        }', '    }', '}'], ['        case HALT: break;'], 'HALT must leave the function, not just the switch.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 9, 2, 8, 3, 10, 4, 11, 5, 12, 6, 13, 14, 7],
};
