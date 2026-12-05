import type { Example } from '../types.ts';

/** C++ examples: complete programs. */
export const CPP: Record<string, Example> = {
  program: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {               // the program starts here\n    cout << "Step 1: wake up" << endl;\n    cout << "Step 2: brush teeth" << endl;\n    cout << "Step 3: write code!" << endl;\n    return 0;\n}',
    output: 'Step 1: wake up\nStep 2: brush teeth\nStep 3: write code!',
  },
  output: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, world!" << endl;   // endl starts a new line\n    cout << 42 << endl;\n    cout << "Coins: " << 15 << endl;\n    cout << "Level " << "up!" << "\\n";  // \\n works too\n    return 0;\n}',
    output: 'Hello, world!\n42\nCoins: 15\nLevel up!',
  },
  comments: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // This line is a comment: C++ skips it\n    cout << "Comments are for humans" << endl; // so is this part\n    /* A comment\n       over several lines */\n    return 0;\n}',
    output: 'Comments are for humans',
  },
  variables: {
    code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    int score = 0;\n    string name = "Sam";\n    cout << name << " has " << score << " points" << endl;\n\n    score = score + 10;\n    score += 5;\n    cout << name << " now has " << score << " points" << endl;\n    return 0;\n}',
    output: 'Sam has 0 points\nSam now has 15 points',
  },
  types: {
    code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    int age = 12;           // whole number\n    double height = 1.45;   // decimal\n    char grade = \'A\';       // one character\n    bool isPlayer = true;   // true or false\n    string name = "Sam";    // text\n\n    cout << age << " " << height << " " << grade << " " << isPlayer << " " << name << endl;\n    cout << stoi("5") + 5 << endl;   // text to number\n    cout << 7 / 2 << endl;           // int / int gives an int\n    cout << 7 / 2.0 << endl;         // a decimal gives 3.5\n    return 0;\n}',
    output: '12 1.45 A 1 Sam\n10\n3\n3.5',
    note: 'cout shows true as 1. Add cout << boolalpha; to see the word true.',
  },
  input: {
    code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    int age;\n    cout << "What is your name? ";\n    cin >> name;\n    cout << "How old are you? ";\n    cin >> age;\n    cout << "Hi " << name << "!" << endl;\n    cout << "Next year you will be " << age + 1 << endl;\n    return 0;\n}',
    stdin: 'Sam\n11',
    output: 'What is your name? How old are you? Hi Sam!\nNext year you will be 12',
    note: 'The answers typed here were Sam and 11.',
  },
  maths: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << 7 + 3 << " " << 7 - 3 << " " << 7 * 3 << endl;\n    cout << 7 / 2 << endl;      // whole-number division\n    cout << 7.0 / 2 << endl;    // decimal division\n    cout << 7 % 3 << endl;      // remainder\n    cout << 2 + 3 * 4 << " " << (2 + 3) * 4 << endl;\n\n    int n = 10;\n    cout << n << " is even? " << (n % 2 == 0 ? "yes" : "no") << endl;\n    return 0;\n}',
    output: '10 4 21\n3\n3.5\n1\n14 20\n10 is even? yes',
  },
  strings: {
    code: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string word = "Hello";\n    cout << word.length() << endl;\n    cout << word[0] << " " << word.back() << endl;\n    cout << word.substr(1, 3) << endl;     // 3 characters from position 1\n\n    string reversed = word;\n    reverse(reversed.begin(), reversed.end());\n    cout << reversed << endl;\n\n    cout << word + ", " + "Sam" << endl;    // join with +\n    cout << (word == "Hello") << endl;      // compare with ==\n    return 0;\n}',
    output: '5\nH o\nell\nolleH\nHello, Sam\n1',
  },
  booleans: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << boolalpha;            // print true/false as words\n    int coins = 50;\n    cout << (coins > 30) << endl;\n    cout << (coins == 40) << endl;\n    cout << (coins != 40) << endl;\n\n    bool hasTicket = true, tallEnough = false;\n    cout << (hasTicket && tallEnough) << endl;\n    cout << (hasTicket || tallEnough) << endl;\n    cout << !hasTicket << endl;\n    return 0;\n}',
    output: 'true\nfalse\ntrue\nfalse\ntrue\nfalse',
  },
  ifelse: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int marks = 72;\n    if (marks >= 90) {\n        cout << "Grade A" << endl;\n    } else if (marks >= 70) {\n        cout << "Grade B" << endl;\n    } else if (marks >= 50) {\n        cout << "Grade C" << endl;\n    } else {\n        cout << "Keep practising!" << endl;\n    }\n\n    int health = 0;\n    if (health <= 0) cout << "Game over" << endl;\n    return 0;\n}',
    output: 'Grade B\nGame over',
  },
  switch: {
    code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nstring menu(int choice) {\n    switch (choice) {\n        case 1:  return "Start game";\n        case 2:  return "Settings";\n        case 3:  return "Quit";\n        default: return "Not an option";\n    }\n}\n\nint main() {\n    for (int c : {1, 3, 9}) {\n        cout << c << " -> " << menu(c) << endl;\n    }\n    return 0;\n}',
    output: '1 -> Start game\n3 -> Quit\n9 -> Not an option',
  },
  forloop: {
    code: '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nint main() {\n    for (int i = 0; i < 5; i++) {\n        cout << "Push-up " << i + 1 << endl;\n    }\n\n    vector<string> fruits = {"apple", "mango", "kiwi"};\n    for (const string &fruit : fruits) {     // range-based for\n        cout << "I like " << fruit << endl;\n    }\n\n    for (int n = 2; n < 11; n += 4) cout << n << endl;\n    return 0;\n}',
    output: 'Push-up 1\nPush-up 2\nPush-up 3\nPush-up 4\nPush-up 5\nI like apple\nI like mango\nI like kiwi\n2\n6\n10',
  },
  whileloop: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int fuel = 3;\n    while (fuel > 0) {\n        cout << "Flying... fuel left: " << fuel << endl;\n        fuel--;\n    }\n    cout << "Out of fuel, landing!" << endl;\n\n    int n = 1;\n    while (n < 100) n *= 2;\n    cout << "First power of 2 over 100: " << n << endl;\n    return 0;\n}',
    output: 'Flying... fuel left: 3\nFlying... fuel left: 2\nFlying... fuel left: 1\nOut of fuel, landing!\nFirst power of 2 over 100: 128',
  },
  breakcontinue: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int n = 1; n < 10; n++) {\n        if (n % 2 == 0) continue;   // skip even numbers\n        if (n > 7) break;           // stop completely\n        cout << n << endl;\n    }\n    cout << "Done" << endl;\n    return 0;\n}',
    output: '1\n3\n5\n7\nDone',
  },
  nested: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int row = 1; row <= 3; row++) {\n        for (int col = 0; col < row; col++) cout << "*";\n        cout << endl;\n    }\n\n    for (int a = 1; a <= 2; a++) {\n        for (int b = 1; b <= 3; b++) {\n            cout << a << " x " << b << " = " << a * b << endl;\n        }\n    }\n    return 0;\n}',
    output: '*\n**\n***\n1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6',
  },
  lists: {
    code: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> scores = {40, 75, 90};   // a vector can grow\n    cout << scores[0] << endl;\n    cout << scores.size() << endl;\n\n    scores.push_back(60);                // add to the end\n    scores[1] = 80;\n    int total = 0;\n    for (int s : scores) total += s;\n    cout << "Total: " << total << " Highest: " << *max_element(scores.begin(), scores.end()) << endl;\n    return 0;\n}',
    output: '40\n3\nTotal: 270 Highest: 90',
  },
  maps: {
    code: '#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    map<string, int> prices = {{"apple", 3}, {"bread", 5}};\n    cout << prices["apple"] << endl;\n\n    prices["milk"] = 4;       // add a new pair\n    prices["apple"] = 2;      // same key: replace\n    for (const auto &item : prices) {\n        cout << item.first << " costs " << item.second << endl;\n    }\n    cout << prices.count("cake") << endl;   // 0: not there\n    return 0;\n}',
    output: '3\napple costs 2\nbread costs 5\nmilk costs 4\n0',
  },
  functions: {
    code: '#include <iostream>\nusing namespace std;\n\nvoid greet() {             // void: gives nothing back\n    cout << "Welcome, adventurer!" << endl;\n    cout << "Your quest begins." << endl;\n}\n\nint main() {\n    greet();\n    greet();\n    return 0;\n}',
    output: 'Welcome, adventurer!\nYour quest begins.\nWelcome, adventurer!\nYour quest begins.',
  },
  params: {
    code: '#include <iostream>\nusing namespace std;\n\nint area(int width, int height) {\n    return width * height;\n}\n\nbool isEven(int n) {\n    return n % 2 == 0;\n}\n\nint main() {\n    int room = area(4, 3);\n    cout << "Room area: " << room << endl;\n    cout << "Two rooms: " << area(4, 3) + area(2, 5) << endl;\n    cout << boolalpha << isEven(10) << " " << isEven(7) << endl;\n    return 0;\n}',
    output: 'Room area: 12\nTwo rooms: 22\ntrue false',
  },
  scope: {
    code: '#include <iostream>\nusing namespace std;\n\nint level = 1;                // global\n\nvoid play() {\n    int bonus = 50;           // local: only inside play()\n    cout << "Level " << level << " bonus " << bonus << endl;\n}\n\nint main() {\n    play();\n    level++;\n    play();\n    // cout << bonus; would not compile: bonus is local to play()\n    return 0;\n}',
    output: 'Level 1 bonus 50\nLevel 2 bonus 50',
  },
  recursion: {
    code: '#include <iostream>\nusing namespace std;\n\nlong long factorial(int n) {\n    if (n <= 1) return 1;            // base case\n    return n * factorial(n - 1);     // smaller problem\n}\n\nvoid countdown(int n) {\n    if (n == 0) {\n        cout << "Lift off!" << endl;\n        return;\n    }\n    cout << n << endl;\n    countdown(n - 1);\n}\n\nint main() {\n    cout << factorial(5) << endl;\n    countdown(3);\n    return 0;\n}',
    output: '120\n3\n2\n1\nLift off!',
  },
  classes: {
    code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Dog {\npublic:\n    string name;\n    int age;\n\n    Dog(string n, int a) : name(n), age(a) {}   // the constructor\n\n    string bark() { return name + " says woof!"; }\n    void birthday() { age++; }\n};\n\nint main() {\n    Dog rex("Rex", 3);\n    Dog buddy("Buddy", 5);\n    cout << rex.bark() << endl;\n    cout << buddy.bark() << endl;\n    rex.birthday();\n    cout << rex.name << " is now " << rex.age << endl;\n    return 0;\n}',
    output: 'Rex says woof!\nBuddy says woof!\nRex is now 4',
  },
  inheritance: {
    code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Animal {\npublic:\n    string name;\n    Animal(string n) : name(n) {}\n    virtual ~Animal() {}\n    virtual string speak() { return "..."; }   // virtual: children may override\n    string introduce() { return "I am " + name + " and I say " + speak(); }\n};\n\nclass Dog : public Animal {\npublic:\n    Dog(string n) : Animal(n) {}\n    string speak() override { return "Woof"; }\n};\n\nclass Cat : public Animal {\npublic:\n    Cat(string n) : Animal(n) {}\n    string speak() override { return "Meow"; }\n};\n\nint main() {\n    Dog rex("Rex");\n    Cat tom("Tom");\n    Animal *pets[] = {&rex, &tom};\n    for (Animal *pet : pets) cout << pet->introduce() << endl;\n    return 0;\n}',
    output: 'I am Rex and I say Woof\nI am Tom and I say Meow',
  },
  errors: {
    code: '#include <iostream>\n#include <stdexcept>\n#include <string>\nusing namespace std;\n\nint divide(int a, int b) {\n    if (b == 0) throw runtime_error("You can\'t divide by zero!");\n    return a / b;\n}\n\nint main() {\n    try {\n        cout << divide(10, 2) << endl;\n        cout << divide(10, 0) << endl;      // throws: the rest is skipped\n    } catch (const runtime_error &e) {\n        cout << e.what() << endl;\n    }\n\n    try {\n        cout << stoi("abc") << endl;\n    } catch (const invalid_argument &e) {\n        cout << "\\"abc\\" is not a number" << endl;\n    }\n    return 0;\n}',
    output: '5\nYou can\'t divide by zero!\n"abc" is not a number',
  },
  searching: {
    code: '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint linearSearch(const vector<int> &items, int target) {\n    for (int i = 0; i < (int)items.size(); i++) {\n        if (items[i] == target) return i;\n    }\n    return -1;\n}\n\nint binarySearch(const vector<int> &items, int target) {  // items must be sorted\n    int low = 0, high = (int)items.size() - 1;\n    while (low <= high) {\n        int mid = (low + high) / 2;\n        if (items[mid] == target) return mid;\n        if (items[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}\n\nint main() {\n    vector<int> nums = {3, 8, 12, 19, 25, 31};\n    cout << linearSearch(nums, 19) << endl;\n    cout << binarySearch(nums, 25) << endl;\n    cout << binarySearch(nums, 7) << endl;\n    return 0;\n}',
    output: '3\n4\n-1',
  },
  sorting: {
    code: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvoid bubbleSort(vector<int> &a) {\n    for (size_t i = 0; i + 1 < a.size(); i++) {\n        for (size_t j = 0; j + 1 < a.size() - i; j++) {\n            if (a[j] > a[j + 1]) swap(a[j], a[j + 1]);\n        }\n    }\n}\n\nint main() {\n    vector<int> nums = {5, 2, 9, 1, 7};\n    bubbleSort(nums);\n    for (int n : nums) cout << n << " ";\n    cout << endl;\n\n    vector<int> more = {10, 9, 100};\n    sort(more.begin(), more.end());        // the built-in sort\n    for (int n : more) cout << n << " ";\n    cout << endl;\n    return 0;\n}',
    output: '1 2 5 7 9 \n9 10 100 ',
  },
  bigo: {
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int n : {10, 100}) {\n        int linear = 0, quadratic = 0;\n        for (int i = 0; i < n; i++) linear++;                 // O(n)\n        for (int i = 0; i < n; i++)\n            for (int j = 0; j < n; j++) quadratic++;          // O(n^2)\n        cout << n << " items -> 1, " << linear << ", " << quadratic << endl;\n    }\n    return 0;\n}',
    output: '10 items -> 1, 10, 100\n100 items -> 1, 100, 10000',
  },
  pointers: {
    code: '#include <iostream>\nusing namespace std;\n\nvoid swapByPointer(int *a, int *b) { int t = *a; *a = *b; *b = t; }\nvoid swapByReference(int &a, int &b) { int t = a; a = b; b = t; }  // a reference is a nickname\n\nint main() {\n    int x = 5;\n    int *p = &x;              // p holds the address of x\n    cout << "x = " << x << ", *p = " << *p << endl;\n    *p = 20;                  // changes x itself\n    cout << "x = " << x << endl;\n\n    int a = 1, b = 2;\n    swapByPointer(&a, &b);\n    cout << "a = " << a << ", b = " << b << endl;\n    swapByReference(a, b);\n    cout << "a = " << a << ", b = " << b << endl;\n    return 0;\n}',
    output: 'x = 5, *p = 5\nx = 20\na = 2, b = 1\na = 1, b = 2',
  },
  dynamic: {
    code: '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    int *squares = new int[n];          // borrow memory for 5 ints\n    for (int i = 0; i < n; i++) squares[i] = (i + 1) * (i + 1);\n    for (int i = 0; i < n; i++) cout << squares[i] << " ";\n    cout << endl;\n    delete[] squares;                   // give it back\n\n    vector<int> cubes;                  // the modern way: frees itself\n    for (int i = 1; i <= 3; i++) cubes.push_back(i * i * i);\n    for (int c : cubes) cout << c << " ";\n    cout << endl;\n    return 0;\n}',
    output: '1 4 9 16 25 \n1 8 27 ',
  },
};
