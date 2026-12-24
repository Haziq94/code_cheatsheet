---
id: java
order: 12
color: "#F89820"
ink: "#1c1c1e"
name: Java
version: 21+
lang: java
file: Main.java
aliases: java jdk
---

## Basics

### Print output
Run a single file with `java Main.java`.
<!-- tags: system out println printf hello world main class | task: print -->
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, «World»!");
        System.out.printf("%s is %d%n", "Ada", 36);
        System.err.println("Something failed");
    }
}
```

### Variables and types
<!-- tags: int double boolean string final var convert parse cast | task: variables -->
```java
String «name» = "Ada";
int age = 36;
double price = 9.99;
boolean active = true;
var city = "London";         // the compiler works out the type
final int limit = 100;       // cannot change

int number = Integer.parseInt("42");
String text = String.valueOf(42);
int whole = (int) price;     // 9, cuts off the decimals
```

### Compare values
Use `equals` for text and objects. `==` only asks if they are the same object.
<!-- tags: equals equality string identity ignore case compareto -->
```java
import java.util.*;

String a = "«hello»";
String b = new String("«hello»");

a.equals(b);                  // true
a.equalsIgnoreCase("HELLO");
"x".equals(null);             // false, and no error
Objects.equals(a, null);      // safe when either is null
boolean first = a.compareTo("world") < 0;
```

### Handle a missing value
<!-- tags: null optional nullpointerexception default orelse | task: missing -->
```java
import java.util.*;
import java.util.stream.*;

String city = null;
String shown = Objects.requireNonNullElse(city, "Unknown");

Optional<String> «found» = Stream.of("Ada", "Sam")
    .filter(name -> name.startsWith("S"))
    .findFirst();

«found».ifPresent(System.out::println);
String name = «found».orElse("nobody");
int length = «found».map(String::length).orElse(0);
String must = «found».orElseThrow();   // error if empty
```

## Text

### Put values in a string
<!-- tags: format formatted concatenate decimals pad | task: string-format -->
```java
String «name» = "Ada";
double total = 1234.5;

String hi = "Hi " + «name» + "!";
String owed = "Hi %s, you owe %.2f".formatted(«name», total);
String.format("%,.2f", total);    // 1,234.50
String.format("%03d", 7);         // 007
String.format("%-10s|", «name»);    // Ada       |
```

### Split and join
<!-- tags: array list csv separator lines stringjoiner | task: split-join -->
```java
import java.util.*;
import java.util.stream.*;

String[] parts = "red,green,blue".split("«,»");
String line = String.join(" | ", parts);
List<String> rows = text.lines().toList();

String csv = Stream.of(1, 2, 3)
    .map(String::valueOf)
    .collect(Collectors.joining(", "));   // 1, 2, 3
```

### Change and search text
<!-- tags: replace strip trim upper contains substring indexof stringbuilder -->
```java
String text = "  Hello World  ";
text.strip();                      // "Hello World"
text.toUpperCase();
text.replace("World", "«Ada»");
text.contains("World");            // true
text.isBlank();                    // false
"abcdef".substring(1, 4);          // bcd
"abcdef".indexOf("c");             // 2, or -1
"ab".repeat(3);                    // ababab

var out = new StringBuilder();     // for many pieces
for (int i = 0; i < 3; i++) out.append(i).append(' ');
String result = out.toString();
```

### Write a multi-line string
<!-- tags: text block triple quotes json heredoc -->
```java
String «json» = """
    {
      "name": "%s",
      "active": true
    }
    """.formatted("Ada");
```

### Match a pattern
<!-- tags: regex regexp pattern matcher find replaceall groups | task: regex -->
```java
import java.util.regex.*;

Pattern date = Pattern.compile("(?<year>\\d{4})-(?<month>\\d{2})");
Matcher m = date.matcher(«text»);
while (m.find()) {
    System.out.println(m.group("year") + " " + m.group("month"));
}

boolean digits = "123".matches("\\d+");   // the whole text
String clean = «text».replaceAll("\\s+", " ");
```

## Collections

### Lists
<!-- tags: arraylist array add remove get size immutable copy | task: list -->
```java
import java.util.*;

List<String> «items» = new ArrayList<>(List.of("a", "b"));
«items».add("c");
«items».add(0, "z");
«items».remove("a");              // by value
«items».remove(0);                // by index
String first = «items».get(0);
int count = «items».size();
boolean has = «items».contains("c");

List<String> fixed = List.of("a", "b");   // cannot change
int[] numbers = {3, 1, 2};
```

### Dictionaries
<!-- tags: map hashmap key value getordefault merge entryset | task: dictionary -->
```java
import java.util.*;

Map<String, Integer> «ages» = new HashMap<>(Map.of("Ada", 36));
«ages».put("Sam", 20);
«ages».getOrDefault("Kim", 0);
«ages».putIfAbsent("Kim", 41);
«ages».merge("Ada", 1, Integer::sum);   // add 1
«ages».remove("Sam");

if («ages».containsKey("Ada")) System.out.println(«ages».get("Ada"));

for (var entry : «ages».entrySet()) {
    System.out.println(entry.getKey() + " " + entry.getValue());
}
```

### Sets
<!-- tags: unique hashset union intersection duplicates linkedhashset -->
```java
import java.util.*;

Set<Integer> a = new HashSet<>(List.of(1, 2, 3));
Set<Integer> b = Set.of(3, 4);

a.contains(2);
a.addAll(b);       // everything in either
a.retainAll(b);    // only what is in both
a.removeAll(b);    // without what is in b

List<String> unique = «items».stream().distinct().toList();
```

### Transform and filter
<!-- tags: stream map filter reduce sum collect lambda anymatch | task: map-filter -->
```java
import java.util.*;
import java.util.stream.*;

List<Double> «prices» = List.of(5.0, 12.0, 30.0);

List<Double> doubled = «prices».stream().map(p -> p * 2).toList();
List<Double> cheap = «prices».stream().filter(p -> p < 20).toList();
double total = «prices».stream().mapToDouble(p -> p).sum();

boolean any = «prices».stream().anyMatch(p -> p > 20);
Optional<Double> top = «prices».stream().max(Double::compare);

int sum = IntStream.rangeClosed(1, 10).sum();   // 55
```

### Group and count
<!-- tags: collectors groupingby counting partition tomap stream -->
```java
import java.util.*;
import java.util.stream.*;

Map<String, List<User>> byCity = «users».stream()
    .collect(Collectors.groupingBy(User::city));

Map<String, Long> counts = «users».stream()
    .collect(Collectors.groupingBy(User::city, Collectors.counting()));

Map<Integer, User> byId = «users».stream()
    .collect(Collectors.toMap(User::id, u -> u));
```

### Sort
<!-- tags: order comparator comparing reversed thencomparing | task: sort -->
```java
import java.util.*;

numbers.sort(null);                        // smallest first
numbers.sort(Comparator.reverseOrder());

// by age, then by name
«users».sort(Comparator.comparingInt(User::age)
    .thenComparing(User::name));

List<User> newest = «users».stream()         // a sorted copy
    .sorted(Comparator.comparing(User::age).reversed())
    .toList();

int[] array = {3, 1, 2};
Arrays.sort(array);
```

## Control flow

### If and else
<!-- tags: condition ternary branch boolean | task: if -->
```java
if («age» >= 18) {
    System.out.println("Adult");
} else if («age» >= 13) {
    System.out.println("Teen");
} else {
    System.out.println("Child");
}

String label = «age» >= 18 ? "Adult" : "Minor";
```

### Loop over items
<!-- tags: for each while do break continue index iterate | task: loop -->
```java
for (String item : «items») {
    System.out.println(item);
}

for (int i = 0; i < «items».size(); i++) {
    if (i == 3) continue;
    if (i == 8) break;
    System.out.println(i + " " + «items».get(i));
}

«items».forEach(System.out::println);

while (!queue.isEmpty()) {
    String task = queue.poll();
}
```

### Match a value
<!-- tags: switch expression case arrow yield default | task: match -->
```java
String label = switch («status») {
    case 200, 201 -> "OK";
    case 404 -> "Not found";
    default -> {
        System.out.println("Unexpected: " + «status»);
        yield "Unknown";
    }
};
```

### Match on the type
<!-- tags: instanceof pattern matching record when guard switch -->
```java
import java.util.*;

static String «describe»(Object value) {
    return switch (value) {
        case null -> "nothing";
        case Integer n when n > 100 -> "a big number";
        case Integer n -> "number " + n;
        case String s -> "text of " + s.length();
        case List<?> list -> list.size() + " items";
        default -> value.getClass().getSimpleName();
    };
}

Object value = "hi";
if (value instanceof String s && !s.isEmpty()) {
    System.out.println(s.toUpperCase());
}
```

## Methods and classes

### Write a method
Java has no default values, so write a second method with the same name.
<!-- tags: function static void return overload varargs parameters | task: function -->
```java
static String «greet»(String name) {
    return «greet»(name, "");
}

static String «greet»(String name, String title) {
    return title.isEmpty() ? name : title + " " + name;
}

static int sum(int... numbers) {
    int total = 0;
    for (int n : numbers) total += n;
    return total;
}

System.out.println(«greet»("Ada", "Dr") + sum(1, 2, 3));
```

### Pass a function to a method
<!-- tags: lambda functional interface function predicate supplier consumer -->
```java
import java.util.function.*;

Function<String, Integer> length = s -> s.length();
BiFunction<Integer, Integer, Integer> add = (a, b) -> a + b;
Predicate<String> empty = String::isEmpty;
Supplier<String> make = () -> "new";
Consumer<String> show = System.out::println;

int n = length.apply("«hello»");
boolean filled = empty.negate().test("x");
show.accept(make.get());
```

### Write a class
<!-- tags: object oop constructor private getter static this | task: class -->
```java
public class «User» {
    private static int count = 0;

    private final String name;
    private int age;

    public «User»(String name, int age) {
        this.name = name;
        this.age = age;
        count++;
    }

    public String getName() { return name; }
    public boolean isAdult() { return age >= 18; }
    public void setAge(int age) { this.age = age; }

    public static int getCount() { return count; }

    @Override
    public String toString() { return "User(" + name + ")"; }
}
```

### Records
Writes the constructor, `equals`, `hashCode` and `toString` for you.
<!-- tags: record data class immutable value struct dto -->
```java
record «Product»(String name, double price) {
    «Product» {                       // checks before saving
        if (price < 0) throw new IllegalArgumentException("price");
    }

    «Product» withPrice(double price) {
        return new «Product»(name, price);
    }
}

var tea = new «Product»("Tea", 3.5);
System.out.println(tea.name() + " " + tea.withPrice(4));
```

### Share behaviour with an interface
<!-- tags: interface implements extends abstract default override | task: interface -->
```java
import java.util.*;

interface «Notifier» {
    void send(String message);

    default void sendAll(List<String> messages) {
        messages.forEach(this::send);
    }
}

class EmailNotifier implements «Notifier» {
    @Override
    public void send(String message) {
        System.out.println("Email: " + message);
    }
}

class LoudNotifier extends EmailNotifier {
    @Override
    public void send(String message) {
        super.send(message.toUpperCase());
    }
}

«Notifier» notifier = new LoudNotifier();
notifier.sendAll(List.of("Hi", "Bye"));
```

### Allow only some subtypes
The switch needs no `default`, and stops building if you add a shape.
<!-- tags: sealed permits record pattern exhaustive union sum type -->
```java
sealed interface «Shape» permits Circle, Square {}
record Circle(double radius) implements «Shape» {}
record Square(double side) implements «Shape» {}

static double area(«Shape» shape) {
    return switch (shape) {
        case Circle(double r) -> Math.PI * r * r;
        case Square(double s) -> s * s;
    };
}

System.out.println(area(new Square(3)));
```

### Allow only certain values
<!-- tags: enum constant values valueof enumeration | task: enum -->
```java
enum «Status» {
    DRAFT("Draft"), LIVE("Live");

    private final String label;

    «Status»(String label) { this.label = label; }

    String label() { return label; }
}

«Status» status = «Status».valueOf("LIVE");   // error if unknown
System.out.println(status.label());
for («Status» s : «Status».values()) System.out.println(s);
```

### Write code for any type
<!-- tags: generics type parameter bounded wildcard extends | task: generics -->
```java
import java.util.*;

record «Pair»<A, B>(A first, B second) {}

static <T extends Comparable<T>> T «largest»(List<T> items) {
    T best = items.get(0);
    for (T item : items) {
        if (item.compareTo(best) > 0) best = item;
    }
    return best;
}

static double total(List<? extends Number> numbers) {
    return numbers.stream().mapToDouble(Number::doubleValue).sum();
}

var pair = new «Pair»<>("Ada", 36);
System.out.println(«largest»(List.of(3, 9, 4)) + total(List.of(1, 2)));
```

## Errors

### Catch an error
<!-- tags: exception try catch finally throw resources close | task: errors -->
```java
try {
    int value = Integer.parseInt(«text»);
    System.out.println(value);
} catch (NumberFormatException e) {
    System.err.println("Not a number: " + e.getMessage());
} catch (IllegalStateException | NullPointerException e) {
    throw new RuntimeException("Could not read the value", e);
} finally {
    System.out.println("Always runs");
}
```

### Make your own exception
<!-- tags: custom throw throws extends runtimeexception checked -->
```java
import java.util.*;

class «OutOfStockException» extends RuntimeException {
    «OutOfStockException»(String item) {
        super("Nothing left of " + item);
    }
}

static void reserve(Map<String, Integer> stock, String item) {
    if (stock.getOrDefault(item, 0) < 1) {
        throw new «OutOfStockException»(item);
    }
    stock.merge(item, -1, Integer::sum);
}
```

## Files and data

### Read a file
<!-- tags: files readstring lines path bufferedreader load | task: read-file -->
```java
import java.nio.file.*;
import java.util.*;

String text = Files.readString(Path.of("«notes.txt»"));
List<String> all = Files.readAllLines(Path.of("«notes.txt»"));

// line by line, for large files
try (var lines = Files.lines(Path.of("«notes.txt»"))) {
    lines.filter(line -> !line.isBlank())
        .forEach(System.out::println);
}
```

### Write a file
<!-- tags: files writestring append create directories save | task: write-file -->
```java
import java.nio.file.*;
import java.util.*;

Path path = Path.of("out", "«notes.txt»");
Files.createDirectories(path.getParent());
Files.writeString(path, "Hello\n");
Files.write(path, List.of("one", "two"));

Files.writeString(path, "One more line\n",
    StandardOpenOption.CREATE, StandardOpenOption.APPEND);
```

### Work with folders and paths
<!-- tags: files walk list exists delete copy move resolve -->
```java
import java.nio.file.*;

Path file = Path.of("«data»").resolve("report.csv");
file.getFileName();
Files.exists(file);
Files.copy(file, Path.of("copy.csv"),
    StandardCopyOption.REPLACE_EXISTING);
Files.deleteIfExists(Path.of("copy.csv"));

try (var paths = Files.walk(Path.of("«data»"))) {
    paths.filter(Files::isRegularFile)
        .forEach(System.out::println);
}
```

### Read and write JSON
Needs the package `com.fasterxml.jackson.core:jackson-databind`.
<!-- tags: jackson objectmapper parse serialize record gson | task: json -->
```java
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;

record «User»(int id, String name) {}

var mapper = new ObjectMapper();
«User» user = mapper.readValue(
    "{\"id\": 1, \"name\": \"Ada\"}", «User».class);

List<«User»> users = mapper.readValue(
    "[]", new TypeReference<List<«User»>>() {});

String text = mapper.writerWithDefaultPrettyPrinter()
    .writeValueAsString(user);
```

### Work with dates
<!-- tags: time localdate instant duration format parse zone period | task: dates -->
```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

LocalDate today = LocalDate.now();
LocalDate start = LocalDate.parse("«2026-01-15»");
LocalDate next = start.plusDays(7);
long days = ChronoUnit.DAYS.between(start, today);
boolean past = start.isBefore(today);

var format = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
String text = ZonedDateTime.now(ZoneId.of("Europe/London"))
    .format(format);
Instant moment = Instant.now();   // UTC, for storing
```

### Read an environment variable
<!-- tags: system getenv property config secret | task: env -->
```java
import java.util.*;

String key = System.getenv("«API_KEY»");
if (key == null) throw new IllegalStateException("Set «API_KEY» first");

String port = System.getenv().getOrDefault("PORT", "3000");
String home = System.getProperty("user.home");
```

### Query a database
Needs a driver such as `org.postgresql:postgresql`. Pass values with `?`, never inside the SQL text.
<!-- tags: jdbc sql preparedstatement resultset select insert injection | task: database -->
```java
import java.sql.*;

String url = "«jdbc:postgresql://localhost/shop»";
String sql = "SELECT id, name FROM «users» WHERE city = ?";

try (var db = DriverManager.getConnection(url, user, password);
     var query = db.prepareStatement(sql)) {
    query.setString(1, "London");
    try (var rows = query.executeQuery()) {
        while (rows.next()) {
            System.out.println(
                rows.getInt("id") + " " + rows.getString("name"));
        }
    }
}
```

## Web and threads

### Call an API
A 404 or 500 does not throw, so check `statusCode()`.
<!-- tags: httpclient request get post json timeout rest | task: http-get -->
```java
import java.net.URI;
import java.net.http.*;
import java.time.Duration;

HttpClient client = HttpClient.newHttpClient();
var get = HttpRequest.newBuilder(
        URI.create("«https://api.example.com/users»"))
    .timeout(Duration.ofSeconds(10))
    .build();

var res = client.send(get, HttpResponse.BodyHandlers.ofString());
if (res.statusCode() != 200) {
    throw new IllegalStateException("HTTP " + res.statusCode());
}
System.out.println(res.body());

var post = HttpRequest.newBuilder(get.uri())
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("{\"name\":\"Ada\"}"))
    .build();
```

### Run a small web server
Part of the JDK, and good for tests and tools. Spring Boot is the usual choice for real sites.
<!-- tags: httpserver route handler localhost http | task: http-server -->
```java
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

var address = new InetSocketAddress("localhost", «8080»);
HttpServer server = HttpServer.create(address, 0);

server.createContext("/«hello»", exchange -> {
    byte[] body = "Hello".getBytes();
    exchange.sendResponseHeaders(200, body.length);
    try (var out = exchange.getResponseBody()) {
        out.write(body);
    }
});
server.start();
```

### Build an API with Spring Boot
Create the project at start.spring.io with "Spring Web".
<!-- tags: rest controller getmapping postmapping endpoint spring route -->
```java
import java.util.*;
import java.util.concurrent.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/«users»")
class «User»Controller {
    record «User»(int id, String name) {}

    private final Map<Integer, «User»> users = new ConcurrentHashMap<>();

    @GetMapping("/{id}")
    «User» one(@PathVariable int id) {
        var user = users.get(id);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return user;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    «User» create(@RequestBody «User» user) {
        users.put(user.id(), user);
        return user;
    }
}
```

### Run tasks at the same time
<!-- tags: virtual threads executor future concurrent parallel | task: async -->
```java
import java.util.concurrent.*;

static String «fetch»(int id) throws InterruptedException {
    Thread.sleep(100);
    return "item " + id;
}

try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<String> a = pool.submit(() -> «fetch»(1));
    Future<String> b = pool.submit(() -> «fetch»(2));
    System.out.println(a.get() + " " + b.get());
}
```

### Chain work that finishes later
<!-- tags: completablefuture async then combine callback promise -->
```java
import java.util.concurrent.CompletableFuture;

var name = CompletableFuture.supplyAsync(() -> "«Ada»");
var age = CompletableFuture.supplyAsync(() -> 36);

String text = name
    .thenApply(String::toUpperCase)
    .thenCombine(age, (n, a) -> n + " is " + a)
    .exceptionally(error -> "failed: " + error.getMessage())
    .join();
```

### Protect shared data
<!-- tags: synchronized lock atomic concurrenthashmap race thread safe -->
```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger «visits» = new AtomicInteger();
«visits».incrementAndGet();

var counts = new ConcurrentHashMap<String, Integer>();
counts.merge("home", 1, Integer::sum);

Object lock = new Object();
synchronized (lock) {
    System.out.println("One thread at a time");
}
```

## Tools

### Start a project
<!-- tags: maven gradle mvn init package build jar | task: new-project -->
```sh
java «Main.java»                 # run one file, no project needed

gradle init --type java-application
./gradlew run
./gradlew test

mvn archetype:generate -DgroupId=«com.example» -DartifactId=«app» \
  -DarchetypeArtifactId=maven-archetype-quickstart -DinteractiveMode=false
mvn package
```

### Write a test
Needs `org.junit.jupiter:junit-jupiter`.
<!-- tags: junit assert assertequals parameterized unit throws | task: test -->
```java
import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class «Math»Test {
    @ParameterizedTest
    @CsvSource({"1, 2, 3", "0, 0, 0"})
    void adds(int a, int b, int expected) {
        assertEquals(expected, a + b);
    }

    @Test
    void rejectsText() {
        assertThrows(NumberFormatException.class,
            () -> Integer.parseInt("nope"));
    }
}
```

### Read command-line arguments
<!-- tags: args main cli scanner input options | task: cli-args -->
```java
public class Main {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.err.println("Usage: java Main.java «FILE»");
            System.exit(2);
        }
        for (String arg : args) System.out.println(arg);

        var in = new java.util.Scanner(System.in);
        System.out.print("Your name: ");
        System.out.println("Hi " + in.nextLine());
    }
}
```

### Run another program
<!-- tags: processbuilder exec shell command output | task: run-command -->
```java
Process process = new ProcessBuilder("«git»", "--version")
    .redirectErrorStream(true)
    .start();
String output = new String(process.getInputStream().readAllBytes());
int code = process.waitFor();
System.out.println(code + ": " + output);

// show its output while it runs
new ProcessBuilder("«git»", "status").inheritIO().start().waitFor();
```
