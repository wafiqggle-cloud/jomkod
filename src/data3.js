// Exam-style practice. Each solution must reproduce `run` exactly (tested).
const PRACTICE = [
{ id: 'p1', title: `Rectangle area & perimeter`, topic: 'Sequence', level: 'Easy', mod: 3,
  task: `Read the length and width of a rectangle (they may have decimals). Display its area and perimeter to 2 decimal places.`,
  hint: `Area = length × width and perimeter = 2 × (length + width). Use double (or float in Python) so 6.5 is accepted.`,
  run: `Enter length: [[6.5]]\nEnter width: [[4]]\nArea = 26.00\nPerimeter = 21.00`,
  code: {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double length, width;
    cout << "Enter length: ";
    cin >> length;
    cout << "Enter width: ";
    cin >> width;

    double area = length * width;
    double perimeter = 2 * (length + width);

    cout << fixed << setprecision(2);
    cout << "Area = " << area << endl;
    cout << "Perimeter = " << perimeter << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter length: ");
        double length = input.nextDouble();
        System.out.print("Enter width: ");
        double width = input.nextDouble();

        double area = length * width;
        double perimeter = 2 * (length + width);

        System.out.printf("Area = %.2f%n", area);
        System.out.printf("Perimeter = %.2f%n", perimeter);
    }
}`,
py: `length = float(input("Enter length: "))
width = float(input("Enter width: "))

area = length * width
perimeter = 2 * (length + width)

print(f"Area = {area:.2f}")
print(f"Perimeter = {perimeter:.2f}")`}},

{ id: 'p2', title: `Celsius to Fahrenheit`, topic: 'Sequence', level: 'Easy', mod: 3,
  task: `Read a temperature in degrees Celsius and display it in Fahrenheit to 2 decimal places.`,
  hint: `F = C × 9 / 5 + 32. In C++ and Java write 9.0 / 5, because 9 / 5 is integer division and gives 1.`,
  run: `Enter temperature in Celsius: [[37.5]]\nFahrenheit = 99.50`,
  code: {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double celsius;
    cout << "Enter temperature in Celsius: ";
    cin >> celsius;

    double fahrenheit = celsius * 9.0 / 5 + 32;

    cout << fixed << setprecision(2);
    cout << "Fahrenheit = " << fahrenheit << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter temperature in Celsius: ");
        double celsius = input.nextDouble();

        double fahrenheit = celsius * 9.0 / 5 + 32;

        System.out.printf("Fahrenheit = %.2f%n", fahrenheit);
    }
}`,
py: `celsius = float(input("Enter temperature in Celsius: "))

fahrenheit = celsius * 9 / 5 + 32

print(f"Fahrenheit = {fahrenheit:.2f}")`}},

{ id: 'p3', title: `Even or odd`, topic: 'Selection', level: 'Easy', mod: 4,
  task: `Read an integer and display whether it is even or odd.`,
  hint: `A number is even when the remainder after dividing by 2 is 0: n % 2 == 0.`,
  run: `Enter an integer: [[17]]\n17 is odd`,
  code: {
cpp: `#include <iostream>
using namespace std;

int main() {
    int n;
    cout << "Enter an integer: ";
    cin >> n;

    if (n % 2 == 0) {
        cout << n << " is even" << endl;
    } else {
        cout << n << " is odd" << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter an integer: ");
        int n = input.nextInt();

        if (n % 2 == 0) {
            System.out.println(n + " is even");
        } else {
            System.out.println(n + " is odd");
        }
    }
}`,
py: `n = int(input("Enter an integer: "))

if n % 2 == 0:
    print(n, "is even")
else:
    print(n, "is odd")`}},

{ id: 'p4', title: `Grade from marks`, topic: 'Selection', level: 'Easy', mod: 4,
  task: `Read a mark from 0 to 100 and display its grade: A for 80–100, B for 60–79, C for 50–59, D for 40–49 and F below 40. Display "Invalid marks" for anything outside 0–100. (Example scale; your university's will differ.)`,
  hint: `Reject invalid marks first, then test from the highest band down with an else-if ladder.`,
  run: `Enter marks (0-100): [[72]]\nGrade: B`,
  code: {
cpp: `#include <iostream>
using namespace std;

int main() {
    int marks;
    cout << "Enter marks (0-100): ";
    cin >> marks;

    if (marks < 0 || marks > 100) {
        cout << "Invalid marks" << endl;
    } else if (marks >= 80) {
        cout << "Grade: A" << endl;
    } else if (marks >= 60) {
        cout << "Grade: B" << endl;
    } else if (marks >= 50) {
        cout << "Grade: C" << endl;
    } else if (marks >= 40) {
        cout << "Grade: D" << endl;
    } else {
        cout << "Grade: F" << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter marks (0-100): ");
        int marks = input.nextInt();

        if (marks < 0 || marks > 100) {
            System.out.println("Invalid marks");
        } else if (marks >= 80) {
            System.out.println("Grade: A");
        } else if (marks >= 60) {
            System.out.println("Grade: B");
        } else if (marks >= 50) {
            System.out.println("Grade: C");
        } else if (marks >= 40) {
            System.out.println("Grade: D");
        } else {
            System.out.println("Grade: F");
        }
    }
}`,
py: `marks = int(input("Enter marks (0-100): "))

if marks < 0 or marks > 100:
    print("Invalid marks")
elif marks >= 80:
    print("Grade: A")
elif marks >= 60:
    print("Grade: B")
elif marks >= 50:
    print("Grade: C")
elif marks >= 40:
    print("Grade: D")
else:
    print("Grade: F")`}},

{ id: 'p5', title: `Largest of three numbers`, topic: 'Selection', level: 'Easy', mod: 4,
  task: `Read three integers on one line and display the largest.`,
  hint: `Assume the first number is the largest, then compare it with each of the others in turn.`,
  run: `Enter three integers: [[12 45 7]]\nLargest = 45`,
  code: {
cpp: `#include <iostream>
using namespace std;

int main() {
    int a, b, c;
    cout << "Enter three integers: ";
    cin >> a >> b >> c;

    int largest = a;
    if (b > largest) {
        largest = b;
    }
    if (c > largest) {
        largest = c;
    }

    cout << "Largest = " << largest << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter three integers: ");
        int a = input.nextInt(), b = input.nextInt(), c = input.nextInt();

        int largest = a;
        if (b > largest) {
            largest = b;
        }
        if (c > largest) {
            largest = c;
        }

        System.out.println("Largest = " + largest);
    }
}`,
py: `a, b, c = map(int, input("Enter three integers: ").split())

largest = a
if b > largest:
    largest = b
if c > largest:
    largest = c

print("Largest =", largest)`}},

{ id: 'p6', title: `Parking fee`, topic: 'Selection', level: 'Medium', mod: 4,
  task: `A car park charges RM3.00 for the first hour and RM2.00 for each extra hour, up to a daily maximum of RM20.00 (made-up rates). Read the whole number of hours parked and display the fee. Display "Invalid hours" for 0 or less.`,
  hint: `fee = 3 + (hours − 1) × 2. Then, if the fee is above 20, set it to 20.`,
  run: `Enter hours parked: [[5]]\nParking fee: RM11.00`,
  code: {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int hours;
    cout << "Enter hours parked: ";
    cin >> hours;

    if (hours <= 0) {
        cout << "Invalid hours" << endl;
        return 0;
    }

    double fee = 3.00 + (hours - 1) * 2.00;
    if (fee > 20.00) {
        fee = 20.00;                  // daily maximum
    }

    cout << fixed << setprecision(2);
    cout << "Parking fee: RM" << fee << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter hours parked: ");
        int hours = input.nextInt();

        if (hours <= 0) {
            System.out.println("Invalid hours");
            return;
        }

        double fee = 3.00 + (hours - 1) * 2.00;
        if (fee > 20.00) {
            fee = 20.00;                  // daily maximum
        }

        System.out.printf("Parking fee: RM%.2f%n", fee);
    }
}`,
py: `hours = int(input("Enter hours parked: "))

if hours <= 0:
    print("Invalid hours")
else:
    fee = 3.00 + (hours - 1) * 2.00
    if fee > 20.00:
        fee = 20.00                   # daily maximum
    print(f"Parking fee: RM{fee:.2f}")`}},

{ id: 'p7', title: `Sum & average of N numbers`, topic: 'Repetition', level: 'Easy', mod: 5,
  task: `Ask how many whole numbers will be entered, read them one by one, then display their sum and their average to 2 decimal places.`,
  hint: `Use a counter-controlled for loop that runs n times and adds each number to sum. Divide as a decimal: (double) sum / n.`,
  run: `How many numbers? [[4]]\nNumber 1: [[10]]\nNumber 2: [[20]]\nNumber 3: [[15]]\nNumber 4: [[5]]\nSum = 50\nAverage = 12.50`,
  code: {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n, num, sum = 0;
    cout << "How many numbers? ";
    cin >> n;
    if (n <= 0) {
        cout << "Nothing to average" << endl;
        return 0;
    }

    for (int i = 1; i <= n; i++) {
        cout << "Number " << i << ": ";
        cin >> num;
        sum += num;
    }

    cout << "Sum = " << sum << endl;
    cout << fixed << setprecision(2);
    cout << "Average = " << (double) sum / n << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("How many numbers? ");
        int n = input.nextInt();
        if (n <= 0) {
            System.out.println("Nothing to average");
            return;
        }

        int sum = 0;
        for (int i = 1; i <= n; i++) {
            System.out.print("Number " + i + ": ");
            sum += input.nextInt();
        }

        System.out.println("Sum = " + sum);
        System.out.printf("Average = %.2f%n", (double) sum / n);
    }
}`,
py: `n = int(input("How many numbers? "))

if n <= 0:
    print("Nothing to average")
else:
    total = 0
    for i in range(1, n + 1):
        total += int(input(f"Number {i}: "))
    print("Sum =", total)
    print(f"Average = {total / n:.2f}")`}},

{ id: 'p8', title: `Multiplication table`, topic: 'Repetition', level: 'Easy', mod: 5,
  task: `Read a number and display its multiplication table from 1 to 12.`,
  hint: `A for loop from 1 to 12; print the number, " x ", the counter, " = " and their product.`,
  run: `Enter a number: [[7]]\n7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70\n7 x 11 = 77\n7 x 12 = 84`,
  code: {
cpp: `#include <iostream>
using namespace std;

int main() {
    int n;
    cout << "Enter a number: ";
    cin >> n;

    for (int i = 1; i <= 12; i++) {
        cout << n << " x " << i << " = " << n * i << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter a number: ");
        int n = input.nextInt();

        for (int i = 1; i <= 12; i++) {
            System.out.println(n + " x " + i + " = " + (n * i));
        }
    }
}`,
py: `n = int(input("Enter a number: "))

for i in range(1, 13):
    print(f"{n} x {i} = {n * i}")`}},

{ id: 'p9', title: `Daily sales until −1`, topic: 'Repetition', level: 'Medium', mod: 5,
  task: `Keep reading sale amounts until −1 is entered. Then display how many sales were entered, the total and the highest sale, with money to 2 decimal places.`,
  hint: `Sentinel loop: read before the loop, and read again at the end of the loop body. Keep a count, a total and a highest value.`,
  run: `Enter sale amount (-1 to stop): [[25.50]]\nEnter sale amount (-1 to stop): [[40]]\nEnter sale amount (-1 to stop): [[12.25]]\nEnter sale amount (-1 to stop): [[-1]]\nSales entered: 3\nTotal: RM77.75\nHighest: RM40.00`,
  code: {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double amount, total = 0, highest = 0;
    int count = 0;

    cout << "Enter sale amount (-1 to stop): ";
    cin >> amount;
    while (amount != -1) {
        total += amount;
        count++;
        if (amount > highest) {
            highest = amount;
        }
        cout << "Enter sale amount (-1 to stop): ";
        cin >> amount;
    }

    cout << fixed << setprecision(2);
    cout << "Sales entered: " << count << endl;
    cout << "Total: RM" << total << endl;
    cout << "Highest: RM" << highest << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        double total = 0, highest = 0;
        int count = 0;

        System.out.print("Enter sale amount (-1 to stop): ");
        double amount = input.nextDouble();
        while (amount != -1) {
            total += amount;
            count++;
            if (amount > highest) {
                highest = amount;
            }
            System.out.print("Enter sale amount (-1 to stop): ");
            amount = input.nextDouble();
        }

        System.out.println("Sales entered: " + count);
        System.out.printf("Total: RM%.2f%n", total);
        System.out.printf("Highest: RM%.2f%n", highest);
    }
}`,
py: `total = 0
highest = 0
count = 0

amount = float(input("Enter sale amount (-1 to stop): "))
while amount != -1:
    total += amount
    count += 1
    if amount > highest:
        highest = amount
    amount = float(input("Enter sale amount (-1 to stop): "))

print("Sales entered:", count)
print(f"Total: RM{total:.2f}")
print(f"Highest: RM{highest:.2f}")`}},

{ id: 'p10', title: `Star triangle`, topic: 'Repetition', level: 'Medium', mod: 5,
  task: `Read the number of rows and print a right-angled triangle of stars, one more star on each row.`,
  hint: `The outer loop counts rows 1 to n. On row i, the inner loop prints i stars, then a new line.`,
  run: `Enter number of rows: [[4]]\n*\n**\n***\n****`,
  code: {
cpp: `#include <iostream>
using namespace std;

int main() {
    int rows;
    cout << "Enter number of rows: ";
    cin >> rows;

    for (int i = 1; i <= rows; i++) {        // one line per row
        for (int j = 1; j <= i; j++) {       // row i has i stars
            cout << "*";
        }
        cout << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter number of rows: ");
        int rows = input.nextInt();

        for (int i = 1; i <= rows; i++) {        // one line per row
            for (int j = 1; j <= i; j++) {       // row i has i stars
                System.out.print("*");
            }
            System.out.println();
        }
    }
}`,
py: `rows = int(input("Enter number of rows: "))

for i in range(1, rows + 1):      # one line per row
    for j in range(i):            # row i has i stars
        print("*", end="")
    print()
# Shortcut: print("*" * i)`}},

{ id: 'p11', title: `Prime number function`, topic: 'Functions', level: 'Medium', mod: 6,
  task: `Write a function isPrime(n) that returns true when n is a prime number. In main, read a positive integer and say whether it is prime.`,
  hint: `Numbers below 2 are not prime. Otherwise try dividing by 2, 3, 4 … while d × d ≤ n; any remainder of 0 means not prime.`,
  run: `Enter a positive integer: [[29]]\n29 is prime`,
  code: {
cpp: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; d++) {    // only need to test up to the square root
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

int main() {
    int n;
    cout << "Enter a positive integer: ";
    cin >> n;

    if (isPrime(n)) {
        cout << n << " is prime" << endl;
    } else {
        cout << n << " is not prime" << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    static boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int d = 2; d * d <= n; d++) {    // only need to test up to the square root
            if (n % d == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter a positive integer: ");
        int n = input.nextInt();

        if (isPrime(n)) {
            System.out.println(n + " is prime");
        } else {
            System.out.println(n + " is not prime");
        }
    }
}`,
py: `def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:             # only need to test up to the square root
        if n % d == 0:
            return False
        d += 1
    return True

n = int(input("Enter a positive integer: "))

if is_prime(n):
    print(n, "is prime")
else:
    print(n, "is not prime")`}},

{ id: 'p12', title: `Marks statistics`, topic: 'Arrays', level: 'Medium', mod: 7,
  task: `Read 5 marks into an array. Display the average (2 decimal places), the highest, the lowest, and how many marks are above the average.`,
  hint: `Fill the array and total it in one loop. Work out the average, then loop again to find the highest, the lowest and the count above average.`,
  run: `Enter mark 1: [[65]]\nEnter mark 2: [[80]]\nEnter mark 3: [[45]]\nEnter mark 4: [[90]]\nEnter mark 5: [[70]]\nAverage: 70.00\nHighest: 90\nLowest: 45\nAbove average: 2`,
  code: {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    const int SIZE = 5;
    int marks[SIZE];
    int total = 0;

    for (int i = 0; i < SIZE; i++) {
        cout << "Enter mark " << i + 1 << ": ";
        cin >> marks[i];
        total += marks[i];
    }

    double average = (double) total / SIZE;
    int highest = marks[0], lowest = marks[0], above = 0;
    for (int i = 0; i < SIZE; i++) {
        if (marks[i] > highest) {
            highest = marks[i];
        }
        if (marks[i] < lowest) {
            lowest = marks[i];
        }
        if (marks[i] > average) {
            above++;
        }
    }

    cout << fixed << setprecision(2);
    cout << "Average: " << average << endl;
    cout << "Highest: " << highest << endl;
    cout << "Lowest: " << lowest << endl;
    cout << "Above average: " << above << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int[] marks = new int[5];
        int total = 0;

        for (int i = 0; i < marks.length; i++) {
            System.out.print("Enter mark " + (i + 1) + ": ");
            marks[i] = input.nextInt();
            total += marks[i];
        }

        double average = (double) total / marks.length;
        int highest = marks[0], lowest = marks[0], above = 0;
        for (int m : marks) {
            if (m > highest) {
                highest = m;
            }
            if (m < lowest) {
                lowest = m;
            }
            if (m > average) {
                above++;
            }
        }

        System.out.printf("Average: %.2f%n", average);
        System.out.println("Highest: " + highest);
        System.out.println("Lowest: " + lowest);
        System.out.println("Above average: " + above);
    }
}`,
py: `marks = []
for i in range(5):
    marks.append(int(input(f"Enter mark {i + 1}: ")))

average = sum(marks) / len(marks)
above = 0
for m in marks:
    if m > average:
        above += 1

print(f"Average: {average:.2f}")
print("Highest:", max(marks))
print("Lowest:", min(marks))
print("Above average:", above)`}},

{ id: 'p13', title: `Count the vowels`, topic: 'Strings', level: 'Medium', mod: 7,
  task: `Read a whole sentence (with spaces) and count the vowels a, e, i, o and u in it, in upper or lower case.`,
  hint: `Read the whole line, convert each character to lower case, and add 1 whenever it is one of a, e, i, o, u.`,
  run: `Enter a sentence: [[Computer Science is fun]]\nVowels: 8`,
  code: {
cpp: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string sentence;
    int vowels = 0;
    cout << "Enter a sentence: ";
    getline(cin, sentence);

    for (char c : sentence) {                 // each character in turn
        char lower = tolower(c);
        if (lower == 'a' || lower == 'e' || lower == 'i' || lower == 'o' || lower == 'u') {
            vowels++;
        }
    }

    cout << "Vowels: " << vowels << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter a sentence: ");
        String sentence = input.nextLine();
        int vowels = 0;

        for (char c : sentence.toLowerCase().toCharArray()) {    // each character in turn
            if ("aeiou".indexOf(c) >= 0) {
                vowels++;
            }
        }

        System.out.println("Vowels: " + vowels);
    }
}`,
py: `sentence = input("Enter a sentence: ")
vowels = 0

for ch in sentence.lower():       # each character in turn
    if ch in "aeiou":
        vowels += 1

print("Vowels:", vowels)`}},

{ id: 'p14', title: `Bank account class`, topic: 'OOP', level: 'Hard', mod: 8,
  task: `Write a BankAccount class with a private balance, a constructor that sets the opening balance, deposit and withdraw methods, and getBalance. A withdrawal larger than the balance must be rejected. In main, open an account with RM100, deposit RM50, try to withdraw RM200, then withdraw RM30.`,
  hint: `withdraw checks amount > balance before changing anything. Keep balance private so it can only change through the methods.`,
  run: `Deposited RM50.00. Balance: RM150.00\nWithdrawal of RM200.00 rejected: insufficient balance.\nWithdrew RM30.00. Balance: RM120.00\nFinal balance: RM120.00`,
  code: {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

class BankAccount {
private:
    double balance;

public:
    BankAccount(double opening) {
        balance = opening;
    }

    void deposit(double amount) {
        balance += amount;
        cout << "Deposited RM" << amount << ". Balance: RM" << balance << endl;
    }

    void withdraw(double amount) {
        if (amount > balance) {
            cout << "Withdrawal of RM" << amount << " rejected: insufficient balance." << endl;
        } else {
            balance -= amount;
            cout << "Withdrew RM" << amount << ". Balance: RM" << balance << endl;
        }
    }

    double getBalance() {
        return balance;
    }
};

int main() {
    cout << fixed << setprecision(2);
    BankAccount acc(100.00);
    acc.deposit(50.00);
    acc.withdraw(200.00);
    acc.withdraw(30.00);
    cout << "Final balance: RM" << acc.getBalance() << endl;
    return 0;
}`,
java: `class BankAccount {
    private double balance;

    BankAccount(double opening) {
        balance = opening;
    }

    void deposit(double amount) {
        balance += amount;
        System.out.printf("Deposited RM%.2f. Balance: RM%.2f%n", amount, balance);
    }

    void withdraw(double amount) {
        if (amount > balance) {
            System.out.printf("Withdrawal of RM%.2f rejected: insufficient balance.%n", amount);
        } else {
            balance -= amount;
            System.out.printf("Withdrew RM%.2f. Balance: RM%.2f%n", amount, balance);
        }
    }

    double getBalance() {
        return balance;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount(100.00);
        acc.deposit(50.00);
        acc.withdraw(200.00);
        acc.withdraw(30.00);
        System.out.printf("Final balance: RM%.2f%n", acc.getBalance());
    }
}`,
py: `class BankAccount:
    def __init__(self, opening):
        self.__balance = opening      # __ makes it private (name-mangled)

    def deposit(self, amount):
        self.__balance += amount
        print(f"Deposited RM{amount:.2f}. Balance: RM{self.__balance:.2f}")

    def withdraw(self, amount):
        if amount > self.__balance:
            print(f"Withdrawal of RM{amount:.2f} rejected: insufficient balance.")
        else:
            self.__balance -= amount
            print(f"Withdrew RM{amount:.2f}. Balance: RM{self.__balance:.2f}")

    def get_balance(self):
        return self.__balance


acc = BankAccount(100.00)
acc.deposit(50.00)
acc.withdraw(200.00)
acc.withdraw(30.00)
print(f"Final balance: RM{acc.get_balance():.2f}")`}},
];
