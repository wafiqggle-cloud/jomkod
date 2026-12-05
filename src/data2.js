// Modules 6-10
MODULES.push(
{
  id: 6, title: `Functions & methods`,
  blurb: `Split programs into functions: parameters, return values, prototypes, scope, and passing by value or by reference.`,
  refs: [`SC025 4.5`, `CSC128 Ch 5`, `SECJ1013 Ch 4`, `WIX1002 L06`],
  lessons: [
    { title: `Writing & calling functions`, mins: 12, body: [
      ['p', `A <b>function</b> (called a <b>method</b> in Java) is a named block of code that does one job. Write it once, then call it wherever you need it. Programs built from small functions are easier to test, reuse and debug; this is modular programming.`],
      ['ul', [
        `<b>Return type</b>: the type of value it sends back, or <code>void</code> for nothing.`,
        `<b>Parameters</b> (formal parameters): variables in the definition that receive values.`,
        `<b>Arguments</b> (actual parameters): the values you pass when you call it.`,
        `<b>return</b>: sends the result back to the caller.`,
      ]],
      ['code', {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

const double PI = 3.14159;

// Function prototypes (declarations)
double circleArea(double radius);
void printLine();

int main() {
    double r;
    cout << "Enter radius: ";
    cin >> r;

    printLine();
    cout << fixed << setprecision(2);
    cout << "Area = " << circleArea(r) << endl;    // function call
    printLine();
    return 0;
}

// Function definitions
double circleArea(double radius) {    // radius: formal parameter
    return PI * radius * radius;
}

void printLine() {                    // void: returns nothing
    cout << "--------------------" << endl;
}`,
java: `import java.util.Scanner;

public class Main {
    static final double PI = 3.14159;

    static double circleArea(double radius) {    // radius: formal parameter
        return PI * radius * radius;
    }

    static void printLine() {                    // void: returns nothing
        System.out.println("--------------------");
    }

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter radius: ");
        double r = input.nextDouble();

        printLine();
        System.out.printf("Area = %.2f%n", circleArea(r));    // method call
        printLine();
    }
}`,
py: `PI = 3.14159

def circle_area(radius):           # radius: parameter
    return PI * radius * radius

def print_line():                  # returns nothing (None)
    print("-" * 20)

r = float(input("Enter radius: "))
print_line()
print(f"Area = {circle_area(r):.2f}")     # function call
print_line()`
      }, {run: `Enter radius: [[7]]\n--------------------\nArea = 153.94\n--------------------`}],
      ['rem', `In C++ a function must be declared before it is called: either define it above <code>main</code>, or put a prototype above <code>main</code> as shown. Java needs no prototypes. In Python, the <code>def</code> must run before the line that calls the function.`],
      ['tip', `A common question gives a program and asks you to label the prototype, definition, call, formal parameters and actual parameters. Practise on the example above.`],
      ['check', {q: `In circleArea(r) inside main, r is…`, o: [`A formal parameter`, `An actual parameter (argument)`, `A return value`, `A global variable`], a: 1, why: `The value passed in the call is the actual parameter. radius in the definition is the formal parameter.`}],
    ]},
    { title: `Parameters, scope & passing by reference`, mins: 12, body: [
      ['p', `With <b>pass by value</b>, the function gets a copy, so changing it doesn't affect the caller's variable. With <b>pass by reference</b> (the <code>&amp;</code> in C++), the function works on the caller's own variable.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

void swapByValue(int a, int b) {      // gets copies
    int temp = a;
    a = b;
    b = temp;
}

void swapByRef(int &a, int &b) {      // & = the caller's variables
    int temp = a;
    a = b;
    b = temp;
}

int main() {
    int x = 5, y = 9;
    swapByValue(x, y);
    cout << "After swapByValue: x = " << x << ", y = " << y << endl;
    swapByRef(x, y);
    cout << "After swapByRef:   x = " << x << ", y = " << y << endl;
    return 0;
}`,
java: `public class Main {
    static void tryChange(int n) {          // primitives are passed by value
        n = 100;
    }

    static void changeArray(int[] arr) {    // gets a reference to the same array
        arr[0] = 100;
    }

    public static void main(String[] args) {
        int n = 5;
        int[] arr = {5, 9};
        tryChange(n);
        System.out.println("After tryChange: n = " + n);
        changeArray(arr);
        System.out.println("After changeArray: arr[0] = " + arr[0]);
    }
}`,
py: `def try_change(n):            # rebinding n doesn't affect the caller
    n = 100

def change_list(items):       # the list object itself is shared
    items[0] = 100

def swap(a, b):               # return two values as a tuple
    return b, a

n = 5
items = [5, 9]
try_change(n)
print("After try_change: n =", n)
change_list(items)
print("After change_list: items[0] =", items[0])
x, y = swap(5, 9)
print(f"After swap: x = {x}, y = {y}")`
      }, {run: {
        cpp: `After swapByValue: x = 5, y = 9\nAfter swapByRef:   x = 9, y = 5`,
        java: `After tryChange: n = 5\nAfter changeArray: arr[0] = 100`,
        py: `After try_change: n = 5\nAfter change_list: items[0] = 100\nAfter swap: x = 9, y = 5`}}],
      ['h', `Scope`],
      ['ul', [
        `A <b>local</b> variable is declared inside a function or block and exists only there.`,
        `A <b>global</b> variable is declared outside every function and can be seen everywhere. Use globals sparingly; they make bugs hard to trace.`,
        `Parameters are local to their own function.`,
      ]],
      ['tip', `If a C++ question asks for a function that "returns" two results, use reference parameters, for example <code>void calc(int a, int b, int &amp;sum, int &amp;diff)</code>.`],
      ['check', {q: `What is printed?`, qc: `void addOne(int n) { n++; }\n\nint main() {\n    int k = 3;\n    addOne(k);\n    cout << k;\n}`, o: [`3`, `4`, `0`, `An error`], a: 0, why: `n is a copy of k, so k is unchanged. With int &n it would print 4.`}],
    ]},
  ],
  quiz: [
    {q: `What is the return type of a function that returns nothing?`, o: [`int`, `null`, `void`, `empty`], a: 2, why: `void means no value is returned.`, m: 1},
    {q: `In double area(double r), r is…`, o: [`An actual parameter`, `A formal parameter`, `A global variable`, `A return value`], a: 1, why: `Variables in the function heading are formal parameters.`},
    {q: `Which C++ heading lets the function change the caller's variable?`, o: [`void update(int x)`, `void update(int &x)`, `void update(&int x)`, `int update(x)`], a: 1, why: `int &x is a reference parameter.`, m: 1},
    {q: `A variable declared inside a function is…`, o: [`Global`, `Local to that function`, `A constant`, `Shared by all functions`], a: 1, why: `It exists only while that function runs.`},
    {q: `What does this Python code print?`, qc: `def f(a, b=2):\n    return a * b\n\nprint(f(3))`, o: [`6`, `5`, `3`, `An error`], a: 0, why: `b takes its default value 2, so 3 × 2 = 6.`},
  ],
},
{
  id: 7, title: `Arrays & strings`,
  blurb: `Store many values in arrays: traverse, total, find the highest, search, 2D tables and string handling.`,
  refs: [`SC025 4.4`, `CSC128 Array`, `SECJ1013 Ch 5`, `WIX1002 L05`],
  lessons: [
    { title: `One-dimensional arrays`, mins: 12, body: [
      ['p', `An <b>array</b> stores many values of the same type under one name. Each element has an <b>index</b> that starts at 0, so an array of size 5 has indexes 0 to 4.`],
      ['table', ['Task', 'C++', 'Java', 'Python (list)'], [
        ['Declare 5 ints', '<code>int marks[5];</code>', '<code>int[] marks = new int[5];</code>', '<code>marks = [0] * 5</code>'],
        ['Declare with values', '<code>int marks[] = {78, 85};</code>', '<code>int[] marks = {78, 85};</code>', '<code>marks = [78, 85]</code>'],
        ['First element', '<code>marks[0]</code>', '<code>marks[0]</code>', '<code>marks[0]</code>'],
        ['Number of elements', 'keep a SIZE constant', '<code>marks.length</code>', '<code>len(marks)</code>'],
      ]],
      ['code', {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    const int SIZE = 5;
    int marks[SIZE] = {78, 85, 62, 90, 71};
    int total = 0, highest = marks[0];

    cout << "Marks:";
    for (int i = 0; i < SIZE; i++) {
        cout << " " << marks[i];
        total += marks[i];
        if (marks[i] > highest) {
            highest = marks[i];
        }
    }
    cout << endl;

    cout << "Total = " << total << endl;
    cout << fixed << setprecision(2);
    cout << "Average = " << (double) total / SIZE << endl;
    cout << "Highest = " << highest << endl;
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        int[] marks = {78, 85, 62, 90, 71};
        int total = 0, highest = marks[0];

        System.out.print("Marks:");
        for (int i = 0; i < marks.length; i++) {
            System.out.print(" " + marks[i]);
            total += marks[i];
            if (marks[i] > highest) {
                highest = marks[i];
            }
        }
        System.out.println();

        System.out.println("Total = " + total);
        System.out.printf("Average = %.2f%n", (double) total / marks.length);
        System.out.println("Highest = " + highest);
    }
}`,
py: `marks = [78, 85, 62, 90, 71]
total = 0
highest = marks[0]

print("Marks:", end="")
for m in marks:
    print(" " + str(m), end="")
    total += m
    if m > highest:
        highest = m
print()

print("Total =", total)
print(f"Average = {total / len(marks):.2f}")
print("Highest =", highest)
# Shortcuts: sum(marks), max(marks), min(marks)`
      }, {run: `Marks: 78 85 62 90 71\nTotal = 386\nAverage = 77.20\nHighest = 90`}],
      ['rem', `Reading outside the array, such as <code>marks[5]</code> when the size is 5, is a serious bug. Java and Python stop with an error; C++ may quietly read rubbish from memory.`],
      ['tip', `Start <code>highest</code> at the first element, not at 0. Otherwise an array of negative numbers gives the wrong answer.`],
      ['check', {q: `int a[] = {4, 8, 15, 16, 23}; What is a[2] + a[4]?`, o: [`38`, `23`, `31`, `24`], a: 0, why: `a[2] is 15 and a[4] is 23.`, m: 1}],
    ]},
    { title: `Searching & 2D arrays`, mins: 12, body: [
      ['p', `<b>Linear search</b> checks each element in turn until it finds the target or reaches the end.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int linearSearch(const int arr[], int size, int target) {
    for (int i = 0; i < size; i++) {
        if (arr[i] == target) {
            return i;          // found: return its index
        }
    }
    return -1;                 // not found
}

int main() {
    int ids[] = {1021, 1037, 1043, 1050, 1062};
    int target;
    cout << "Enter ID to find: ";
    cin >> target;

    int pos = linearSearch(ids, 5, target);
    if (pos != -1) {
        cout << "Found at index " << pos << endl;
    } else {
        cout << "Not found" << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    static int linearSearch(int[] arr, int target) {
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == target) {
                return i;          // found: return its index
            }
        }
        return -1;                 // not found
    }

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int[] ids = {1021, 1037, 1043, 1050, 1062};
        System.out.print("Enter ID to find: ");
        int target = input.nextInt();

        int pos = linearSearch(ids, target);
        if (pos != -1) {
            System.out.println("Found at index " + pos);
        } else {
            System.out.println("Not found");
        }
    }
}`,
py: `def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i           # found: return its index
    return -1                  # not found

ids = [1021, 1037, 1043, 1050, 1062]
target = int(input("Enter ID to find: "))

pos = linear_search(ids, target)
if pos != -1:
    print("Found at index", pos)
else:
    print("Not found")`
      }, {run: `Enter ID to find: [[1043]]\nFound at index 2`}],
      ['h', `Two-dimensional arrays`],
      ['p', `A 2D array is a table of rows and columns, written <code>marks[row][col]</code>. Use nested loops: the outer one for rows and the inner one for columns.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    // 3 students (rows) x 3 quizzes (columns)
    int marks[3][3] = {
        {80, 75, 90},
        {60, 85, 70},
        {95, 88, 92}
    };

    for (int row = 0; row < 3; row++) {
        int total = 0;
        for (int col = 0; col < 3; col++) {
            total += marks[row][col];
        }
        cout << "Student " << row + 1 << " total: " << total << endl;
    }
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        // 3 students (rows) x 3 quizzes (columns)
        int[][] marks = {
            {80, 75, 90},
            {60, 85, 70},
            {95, 88, 92}
        };

        for (int row = 0; row < marks.length; row++) {
            int total = 0;
            for (int col = 0; col < marks[row].length; col++) {
                total += marks[row][col];
            }
            System.out.println("Student " + (row + 1) + " total: " + total);
        }
    }
}`,
py: `# 3 students (rows) x 3 quizzes (columns)
marks = [
    [80, 75, 90],
    [60, 85, 70],
    [95, 88, 92],
]

for row in range(len(marks)):
    total = 0
    for col in range(len(marks[row])):
        total += marks[row][col]
    print(f"Student {row + 1} total: {total}")`
      }, {run: `Student 1 total: 245\nStudent 2 total: 215\nStudent 3 total: 275`}],
      ['tip', `Searching, and finding the total, average, highest and lowest of an array, come up in nearly every exam. Learn the loop pattern well, then adapt it.`],
      ['check', {q: `How many elements does int t[3][4] hold?`, o: [`12`, `7`, `20`, `9`], a: 0, why: `3 rows × 4 columns.`, m: 1}],
    ]},
    { title: `Strings`, mins: 10, body: [
      ['p', `A <b>string</b> is a sequence of characters. You can find its length, read one character by its index and loop over it like an array.`],
      ['table', ['Task', 'C++ string', 'Java String', 'Python str'], [
        ['Length', '<code>s.length()</code>', '<code>s.length()</code>', '<code>len(s)</code>'],
        ['Character at i', '<code>s[i]</code>', '<code>s.charAt(i)</code>', '<code>s[i]</code>'],
        ['Join', '<code>s + t</code>', '<code>s + t</code>', '<code>s + t</code>'],
        ['Same text?', '<code>s == t</code>', '<code>s.equals(t)</code>', '<code>s == t</code>'],
        ['Upper case', '<code>toupper(c)</code> per character', '<code>s.toUpperCase()</code>', '<code>s.upper()</code>'],
      ]],
      ['rem', `In Java, compare text with <code>equals()</code>, not <code>==</code>, which only checks whether two variables point to the same object. C-style strings (char arrays), as used in UiTM's CSC128, are compared with <code>strcmp()</code>.`],
      ['code', {
cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word, reversed = "";
    cout << "Enter a word: ";
    cin >> word;

    for (int i = word.length() - 1; i >= 0; i--) {
        reversed += word[i];
    }

    cout << "Length: " << word.length() << endl;
    cout << "First: " << word[0] << ", Last: " << word[word.length() - 1] << endl;
    cout << "Reversed: " << reversed << endl;
    if (word == reversed) {
        cout << "Palindrome: yes" << endl;
    } else {
        cout << "Palindrome: no" << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter a word: ");
        String word = input.next();
        String reversed = "";

        for (int i = word.length() - 1; i >= 0; i--) {
            reversed += word.charAt(i);
        }

        System.out.println("Length: " + word.length());
        System.out.println("First: " + word.charAt(0) + ", Last: " + word.charAt(word.length() - 1));
        System.out.println("Reversed: " + reversed);
        if (word.equals(reversed)) {
            System.out.println("Palindrome: yes");
        } else {
            System.out.println("Palindrome: no");
        }
    }
}`,
py: `word = input("Enter a word: ")
reversed_word = ""

for i in range(len(word) - 1, -1, -1):
    reversed_word += word[i]           # shortcut: word[::-1]

print("Length:", len(word))
print(f"First: {word[0]}, Last: {word[-1]}")
print("Reversed:", reversed_word)
print("Palindrome:", "yes" if word == reversed_word else "no")`
      }, {run: `Enter a word: [[kayak]]\nLength: 5\nFirst: k, Last: k\nReversed: kayak\nPalindrome: yes`}],
      ['check', {q: `In Java, what does "Kayak".equals("kayak") give?`, o: [`false`, `true`, `0`, `An error`], a: 0, why: `equals() is case-sensitive. equalsIgnoreCase() would give true.`, m: 1}],
    ]},
  ],
  quiz: [
    {q: `The last index of an array of size 10 is…`, o: [`10`, `9`, `1`, `11`], a: 1, why: `Indexes run from 0 to size − 1.`},
    {q: `Which Java expression gives the number of elements in int[] data?`, o: [`data.length()`, `data.size()`, `data.length`, `len(data)`], a: 2, why: `For arrays, length is a field with no brackets. Strings use length().`, m: 1},
    {q: `A linear search function returns −1 to mean…`, o: [`The first element`, `The target was not found`, `The array is empty`, `The last index`], a: 1, why: `−1 can never be a real index, so it signals "not found".`},
    {q: `How do you check that Java Strings s and t hold the same text?`, o: [`s == t`, `s.equals(t)`, `s = t`, `equals(s, t)`], a: 1, why: `== compares references; equals() compares the characters.`, m: 1},
    {q: `What does this Python code print?`, qc: `nums = [3, 6, 9]\nnums[1] = nums[0] + nums[2]\nprint(nums)`, o: [`[3, 12, 9]`, `[3, 6, 9]`, `[12, 6, 9]`, `[3, 9, 9]`], a: 0, why: `nums[1] becomes 3 + 9 = 12.`, m: 1},
  ],
},
{
  id: 8, title: `Object-oriented programming`,
  blurb: `Classes, objects, constructors, encapsulation with getters and setters, and a first look at inheritance.`,
  refs: [`SECJ1023 (UTM)`, `WIX1002 L08–L10`, `UniKL OOP`, `Year 1, sem 2`],
  lessons: [
    { title: `Classes & objects`, mins: 12, body: [
      ['p', `Object-oriented programming builds a program from <b>objects</b>. A <b>class</b> is the blueprint and an object is one thing made from it. A Student class describes what every student has (attributes such as name and CGPA) and can do (methods such as display).`],
      ['ul', [
        `<b>Attribute</b> (field, data member): data stored in each object.`,
        `<b>Method</b> (member function): what the object can do.`,
        `<b>Constructor</b>: a special method that runs when an object is created and sets its starting values.`,
        `<b>Object</b> (instance): one thing created from the class.`,
      ]],
      ['code', {
cpp: `#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

class Student {
public:
    string name;
    double cgpa;

    Student(string n, double c) {     // constructor
        name = n;
        cgpa = c;
    }

    void display() {                  // method
        cout << name << " (CGPA " << fixed << setprecision(2) << cgpa << ")" << endl;
    }
};

int main() {
    Student s1("Aisyah", 3.85);       // create objects
    Student s2("Daniel", 3.4);
    s1.display();
    s2.display();
    return 0;
}`,
java: `class Student {
    String name;
    double cgpa;

    Student(String name, double cgpa) {    // constructor
        this.name = name;
        this.cgpa = cgpa;
    }

    void display() {                       // method
        System.out.printf("%s (CGPA %.2f)%n", name, cgpa);
    }
}

public class Main {
    public static void main(String[] args) {
        Student s1 = new Student("Aisyah", 3.85);    // create objects
        Student s2 = new Student("Daniel", 3.4);
        s1.display();
        s2.display();
    }
}`,
py: `class Student:
    def __init__(self, name, cgpa):       # constructor
        self.name = name
        self.cgpa = cgpa

    def display(self):                    # method
        print(f"{self.name} (CGPA {self.cgpa:.2f})")

s1 = Student("Aisyah", 3.85)              # create objects
s2 = Student("Daniel", 3.4)
s1.display()
s2.display()`
      }, {run: `Aisyah (CGPA 3.85)\nDaniel (CGPA 3.40)`}],
      ['rem', `<code>this</code> in C++ and Java, and <code>self</code> in Python, mean "the object this method is running on".`],
      ['check', {q: `A class is to an object as…`, o: [`A blueprint is to a house`, `A house is to a blueprint`, `A variable is to a loop`, `A method is to a parameter`], a: 0, why: `The class describes; the object is the real thing built from that description.`}],
    ]},
    { title: `Encapsulation, getters & setters`, mins: 12, body: [
      ['p', `<b>Encapsulation</b> hides an object's data and lets other code change it only through methods that check the values. Make the attributes <code>private</code>, then provide public get and set methods.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

class Rectangle {
private:
    int width = 1, height = 1;        // hidden from code outside the class

public:
    void setWidth(int w) {
        if (w > 0) {
            width = w;
        } else {
            cout << "Width must be positive." << endl;
        }
    }

    void setHeight(int h) {
        if (h > 0) {
            height = h;
        } else {
            cout << "Height must be positive." << endl;
        }
    }

    int getArea() {
        return width * height;
    }
};

int main() {
    Rectangle r;
    r.setWidth(5);
    r.setHeight(-3);                  // rejected by the setter
    r.setHeight(4);
    // r.width = -3;                  // error: width is private
    cout << "Area = " << r.getArea() << endl;
    return 0;
}`,
java: `class Rectangle {
    private int width = 1, height = 1;     // hidden from code outside the class

    public void setWidth(int w) {
        if (w > 0) {
            width = w;
        } else {
            System.out.println("Width must be positive.");
        }
    }

    public void setHeight(int h) {
        if (h > 0) {
            height = h;
        } else {
            System.out.println("Height must be positive.");
        }
    }

    public int getArea() {
        return width * height;
    }
}

public class Main {
    public static void main(String[] args) {
        Rectangle r = new Rectangle();
        r.setWidth(5);
        r.setHeight(-3);                   // rejected by the setter
        r.setHeight(4);
        // r.width = -3;                   // error: width is private
        System.out.println("Area = " + r.getArea());
    }
}`,
py: `class Rectangle:
    def __init__(self):
        self.__width = 1           # __ makes it private (name-mangled)
        self.__height = 1

    def set_width(self, w):
        if w > 0:
            self.__width = w
        else:
            print("Width must be positive.")

    def set_height(self, h):
        if h > 0:
            self.__height = h
        else:
            print("Height must be positive.")

    def get_area(self):
        return self.__width * self.__height

r = Rectangle()
r.set_width(5)
r.set_height(-3)                   # rejected by the setter
r.set_height(4)
print("Area =", r.get_area())`
      }, {run: `Height must be positive.\nArea = 20`}],
      ['h', `A first look at inheritance`],
      ['p', `A class can <b>inherit</b> the attributes and methods of another: a Square can extend Rectangle, and a PostgradStudent can extend Student. Inheritance and polymorphism are the main topics of the second programming course in most degrees (for example UTM's SECJ1023).`],
      ['table', ['Language', 'Square inherits from Rectangle'], [
        ['C++', '<code>class Square : public Rectangle { … };</code>'],
        ['Java', '<code>class Square extends Rectangle { … }</code>'],
        ['Python', '<code>class Square(Rectangle): …</code>'],
      ]],
      ['check', {q: `Which access modifier hides an attribute from code outside the class?`, o: [`public`, `private`, `static`, `void`], a: 1, why: `private members can only be used inside the class itself.`, m: 1}],
    ]},
  ],
  quiz: [
    {q: `Which method runs automatically when an object is created?`, o: [`Destructor`, `Constructor`, `Getter`, `main`], a: 1, why: `The constructor sets up the new object.`},
    {q: `Making attributes private and reaching them through methods is called…`, o: [`Inheritance`, `Polymorphism`, `Encapsulation`, `Iteration`], a: 2, why: `Encapsulation protects the data behind methods that can check values.`},
    {q: `Which Java keyword creates a new object?`, o: [`class`, `new`, `this`, `create`], a: 1, why: `new Student("Aisyah", 3.85) builds an object.`, m: 1},
    {q: `In Python, the first parameter of an instance method is usually called…`, o: [`this`, `self`, `cls`, `obj`], a: 1, why: `self refers to the object the method is called on.`, m: 1},
    {q: `class Square extends Rectangle shows…`, o: [`Encapsulation`, `Inheritance`, `Overloading`, `An interface`], a: 1, why: `Square inherits Rectangle's attributes and methods.`},
  ],
},
{
  id: 9, title: `Logic gates & Boolean algebra`,
  blurb: `The gates inside the CPU, truth tables, Boolean expressions from simple circuits, and De Morgan's laws.`,
  refs: [`SC015 1.4`, `SECR1013 Digital Logic (UTM)`, `Computer Organisation`],
  lessons: [
    { title: `Logic gates & truth tables`, mins: 10, body: [
      ['p', `Inside the CPU, every decision is made by <b>logic gates</b>: tiny circuits that take bits in and give one bit out. 1 means true or on, 0 means false or off. Switch the inputs below and watch the output.`],
      ['fig', 'gates'],
      ['table', ['Gate', 'Boolean expression', 'Output is 1 when…'], [
        ['AND', 'X = A·B', 'both inputs are 1'], ['OR', 'X = A + B', 'at least one input is 1'],
        ['NOT', "X = A'", 'the input is 0'], ['NAND', "X = (A·B)'", 'the inputs are not both 1'],
        ['NOR', "X = (A + B)'", 'both inputs are 0'], ['XOR', 'X = A ⊕ B', 'the inputs are different'],
        ['XNOR', "X = (A ⊕ B)'", 'the inputs are the same'],
      ]],
      ['p', `A truth table lists every combination of inputs, so n inputs give 2ⁿ rows: 2 inputs give 4 rows and 3 inputs give 8. Programs can print one too:`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "A B | AND OR XOR" << endl;
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            cout << a << " " << b << " |  " << (a & b) << "   "
                 << (a | b) << "   " << (a ^ b) << endl;
        }
    }
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        System.out.println("A B | AND OR XOR");
        for (int a = 0; a <= 1; a++) {
            for (int b = 0; b <= 1; b++) {
                System.out.println(a + " " + b + " |  " + (a & b) + "   "
                        + (a | b) + "   " + (a ^ b));
            }
        }
    }
}`,
py: `print("A B | AND OR XOR")
for a in range(2):
    for b in range(2):
        print(f"{a} {b} |  {a & b}   {a | b}   {a ^ b}")`
      }, {run: `A B | AND OR XOR\n0 0 |  0   0   0\n0 1 |  0   1   1\n1 0 |  0   1   1\n1 1 |  1   1   0`}],
      ['tip', `NAND and NOR are called universal gates: any circuit can be built using only NAND gates, or only NOR gates.`],
      ['check', {q: `Which gate outputs 1 only when its two inputs are different?`, o: [`AND`, `OR`, `XOR`, `XNOR`], a: 2, why: `XOR is "exclusive OR": one or the other, not both.`}],
    ]},
    { title: `Boolean expressions & simple circuits`, mins: 10, body: [
      ['p', `A circuit diagram can be written as a Boolean expression, and the expression can be checked with a truth table. Work from the inputs towards the output, writing the expression at each gate's output.`],
      ['p', `Example: A and B go into an AND gate, and its output goes into an OR gate with C. The output is <b>X = A·B + C</b>.`],
      ['table', ['A', 'B', 'C', 'A·B', 'X = A·B + C'], [
        ['0', '0', '0', '0', '0'], ['0', '0', '1', '0', '1'], ['0', '1', '0', '0', '0'], ['0', '1', '1', '0', '1'],
        ['1', '0', '0', '0', '0'], ['1', '0', '1', '0', '1'], ['1', '1', '0', '1', '1'], ['1', '1', '1', '1', '1'],
      ]],
      ['p', `Type any expression into the generator to check your own tables. It accepts <code>A.B</code>, <code>A+B</code>, <code>A'</code>, <code>AND</code>, <code>OR</code>, <code>NOT</code> and <code>XOR</code>.`],
      ['fig', 'truth'],
      ['h', `Useful laws`],
      ['table', ['Law', 'AND form', 'OR form'], [
        ['Identity', 'A·1 = A', 'A + 0 = A'], ['Null', 'A·0 = 0', 'A + 1 = 1'],
        ['Idempotent', 'A·A = A', 'A + A = A'], ['Complement', "A·A' = 0", "A + A' = 1"],
        ['De Morgan', "(A·B)' = A' + B'", "(A + B)' = A'·B'"],
      ]],
      ['tip', `To show two expressions are equal, write a truth table for each. If every row matches, they are equivalent. That's how you prove De Morgan's laws in an exam.`],
      ['check', {q: `By De Morgan's law, (A + B)' equals…`, o: [`A' + B'`, `A'·B'`, `A·B`, `(A·B)'`], a: 1, why: `Break the bar and change the sign: (A + B)' = A'·B'.`, m: 1}],
    ]},
  ],
  quiz: [
    {q: `An AND gate has inputs A = 1 and B = 0. What is the output?`, o: [`0`, `1`, `2`, `Undefined`], a: 0, why: `AND needs both inputs to be 1.`},
    {q: `How many rows does a truth table for 3 inputs have?`, o: [`3`, `6`, `8`, `9`], a: 2, why: `2³ = 8.`},
    {q: `Which expression describes a NOR gate?`, o: [`A + B`, `(A + B)'`, `(A·B)'`, `A ⊕ B`], a: 1, why: `NOR is OR followed by NOT.`, m: 1},
    {q: `For X = A·B + C, what is X when A = 0, B = 1 and C = 0?`, o: [`0`, `1`, `2`, `It depends`], a: 0, why: `A·B = 0 and C = 0, so X = 0.`},
    {q: `Which gates are called universal gates?`, o: [`AND and OR`, `NAND and NOR`, `XOR and XNOR`, `NOT and OR`], a: 1, why: `Any circuit can be built from NAND gates alone, or from NOR gates alone.`},
  ],
},
{
  id: 10, title: `Web basics: HTML & CSS`,
  blurb: `Structure a page with HTML and style it with CSS, with a live preview to try your own changes.`,
  refs: [`Foundation: Intro to Web Development`, `UniKL FICT & DIT`, `Taylor's FiC`],
  lessons: [
    { title: `HTML: structure a page`, mins: 10, body: [
      ['p', `HTML (HyperText Markup Language) describes the structure of a web page with <b>tags</b>. Most tags come in pairs: an opening tag such as <code>&lt;p&gt;</code> and a closing tag <code>&lt;/p&gt;</code>.`],
      ['code', {html: `<!DOCTYPE html>
<html>
  <head>
    <title>My Profile</title>
  </head>
  <body>
    <h1>Nur Aisyah</h1>
    <p>Future <strong>Computer Science</strong> student.</p>
    <h2>Skills</h2>
    <ul>
      <li>C++</li>
      <li>Java</li>
      <li>Python</li>
    </ul>
    <a href="https://developer.mozilla.org">Learn more</a>
    <img src="photo.jpg" alt="My photo">
  </body>
</html>`}],
      ['table', ['Tag', 'Purpose'], [
        ['<code>&lt;h1&gt;</code> to <code>&lt;h6&gt;</code>', 'Headings, from most to least important'],
        ['<code>&lt;p&gt;</code>', 'Paragraph'],
        ['<code>&lt;a href=""&gt;</code>', 'Link to another page'],
        ['<code>&lt;img src="" alt=""&gt;</code>', 'Image, with alternative text'],
        ['<code>&lt;ul&gt;</code>, <code>&lt;ol&gt;</code>, <code>&lt;li&gt;</code>', 'Bulleted list, numbered list, list item'],
        ['<code>&lt;table&gt;</code>, <code>&lt;tr&gt;</code>, <code>&lt;td&gt;</code>', 'Table, row, cell'],
        ['<code>&lt;div&gt;</code>, <code>&lt;section&gt;</code>', 'Group content into blocks'],
        ['<code>&lt;form&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;button&gt;</code>', 'Forms that collect data'],
      ]],
      ['tip', `Indent nested tags and close every tag you open. The <code>alt</code> text on an image is read aloud by screen readers, so always include it.`],
      ['check', {q: `Which tag creates a link?`, o: [`<link>`, `<a>`, `<href>`, `<url>`], a: 1, why: `<a href="…"> is the anchor tag. <link> connects files such as stylesheets.`, m: 1}],
    ]},
    { title: `CSS: style the page`, mins: 10, body: [
      ['p', `CSS (Cascading Style Sheets) controls how the HTML looks. A rule has a <b>selector</b> and <b>declarations</b>: <code>h1 { color: navy; }</code>.`],
      ['table', ['Selector', 'Selects'], [
        ['<code>p</code>', 'Every &lt;p&gt; element'],
        ['<code>.card</code>', 'Elements with class="card"'],
        ['<code>#main</code>', 'The element with id="main"'],
        ['<code>ul li</code>', 'Every &lt;li&gt; inside a &lt;ul&gt;'],
      ]],
      ['p', `Every element is a box: the <b>content</b>, then <b>padding</b> inside the border, the <b>border</b>, and <b>margin</b> outside it. Edit the HTML and CSS below and the preview updates as you type.`],
      ['fig', 'web'],
      ['tip', `Foundation and diploma web assignments usually ask for several pages sharing one stylesheet. Put your CSS in one file, style.css, and link it from each page with <code>&lt;link rel="stylesheet" href="style.css"&gt;</code>.`],
      ['check', {q: `Which selector matches <div class="card">?`, o: [`#card`, `.card`, `card`, `div#card`], a: 1, why: `A dot selects by class; a hash selects by id.`, m: 1}],
    ]},
  ],
  quiz: [
    {q: `What does HTML stand for?`, o: [`HyperText Markup Language`, `High Tech Modern Language`, `HyperText Machine Logic`, `Home Tool Markup Language`], a: 0, why: `HTML marks up text so browsers know its structure.`},
    {q: `Which tag gives the largest heading?`, o: [`<head>`, `<h6>`, `<h1>`, `<header>`], a: 2, why: `h1 is the top-level heading; h6 is the smallest.`, m: 1},
    {q: `Which CSS property changes the text colour?`, o: [`font-color`, `text-color`, `color`, `foreground`], a: 2, why: `It's simply color.`, m: 1},
    {q: `In the CSS box model, the space outside the border is the…`, o: [`Padding`, `Margin`, `Content`, `Outline`], a: 1, why: `Padding is inside the border; margin is outside it.`},
    {q: `Which attribute gives an image its alternative text?`, o: [`title`, `src`, `alt`, `text`], a: 2, why: `alt describes the image for screen readers and when it fails to load.`, m: 1},
  ],
},
);
