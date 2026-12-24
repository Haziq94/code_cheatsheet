---
id: php
order: 1
color: "#4F5B93"
ink: "#ffffff"
name: PHP
version: 8.3+
lang: php
file: snippet.php
aliases: php
---

## Basics

### Start a PHP file
Put `declare(strict_types=1)` first so wrong types raise errors instead of being converted.
<!-- tags: hello world echo output tag | task: print -->
```php
<?php

declare(strict_types=1);

echo "Hello, «World»!\n";
```

### Variables and types
<!-- tags: string int float bool null assign cast | task: variables -->
```php
$«name» = "Ada";
$age = 36;
$price = 9.99;
$active = true;
$nothing = null;

$number = (int) "42";   // convert a string
$text = (string) 42;
```

### Constants
<!-- tags: const define immutable -->
```php
const «MAX_ITEMS» = 50;

class Config
{
    public const string VERSION = "1.0";
}

echo «MAX_ITEMS»;
echo Config::VERSION;
```

### Inspect a value
<!-- tags: debug dump var_dump print_r type isset empty -->
```php
var_dump($«value»);         // type and content
print_r($«value»);          // readable arrays
echo get_debug_type($«value»);

isset($«value»);   // exists and is not null
empty($«value»);   // missing, null, 0, "", "0", [], false
```

### Handle null
<!-- tags: coalesce nullsafe default operator ?? ?-> | task: missing -->
```php
$name = $_GET["«name»"] ?? "Guest";

$options["limit"] ??= 20;   // set only if missing

$city = $user?->address?->city;
```

### Compare values
Use `===`. The loose `==` converts types before comparing.
<!-- tags: equal strict identical spaceship operator -->
```php
"1" == 1;    // true
"1" === 1;   // false

$a <=> $b;   // -1, 0 or 1, handy for sorting
```

## Strings

### Put values in a string
<!-- tags: interpolate format sprintf concat template | task: string-format -->
```php
$«name» = "Ada";
$user = ["age" => 36];

echo "Hi $«name», you are {$user['age']}";
echo 'Hi ' . $«name»;
echo sprintf("%05.2f", 3.14159);        // 03.14
echo number_format(1234567.891, 2);     // 1,234,567.89
```

### Split and join
<!-- tags: explode implode array csv | task: split-join -->
```php
$parts = explode("«,»", "red,green,blue");
$line = implode(" | ", $parts);

$chars = mb_str_split("héllo");
```

### Find and replace text
<!-- tags: search contains substring str_replace starts ends -->
```php
str_contains($text, "«needle»");
str_starts_with($text, "http");
str_ends_with($file, ".php");

$pos = strpos($text, "«needle»");   // false if absent
$new = str_replace("old", "new", $text);
$part = substr($text, 0, 10);
```

### Trim, case and length
The `mb_` versions count characters correctly in non-English text.
<!-- tags: uppercase lowercase capitalize strlen pad -->
```php
trim("  hi  ");              // "hi"
mb_strtoupper("héllo");      // "HÉLLO"
ucfirst("hello");            // "Hello"
mb_strlen("héllo");          // 5
str_pad("7", 3, "0", STR_PAD_LEFT);   // "007"
```

### Match a pattern
<!-- tags: regex regexp preg_match preg_replace | task: regex -->
```php
if (preg_match('/(\d{4})-(\d{2})/', $text, $m)) {
    [$all, $year, $month] = $m;
}

preg_match_all('/#\w+/', $text, $found);
$clean = preg_replace('/\s+/', ' ', $text);
```

### Write a multi-line string
<!-- tags: heredoc nowdoc text block -->
```php
$html = <<<HTML
    <h1>{$title}</h1>
    <p>Variables work here.</p>
    HTML;

$raw = <<<'TEXT'
    $nothing is replaced here.
    TEXT;
```

## Arrays

### Add and remove items
<!-- tags: list push pop shift append unset | task: list -->
```php
$«items» = ["a", "b"];
$«items»[] = "c";                  // add to the end
array_unshift($«items», "z");      // add to the start

$last = array_pop($«items»);
$first = array_shift($«items»);
$total = count($«items»);
```

### Use keys and values
<!-- tags: associative map dictionary hash key | task: dictionary -->
```php
$«user» = ["name" => "Ada", "age" => 36];
$«user»["email"] = "ada@example.com";
unset($«user»["age"]);

if (array_key_exists("name", $«user»)) {
    echo $«user»["name"];
}

$keys = array_keys($«user»);
$values = array_values($«user»);
```

### Map, filter and reduce
<!-- tags: transform array_map array_filter sum functional | task: map-filter -->
```php
$«prices» = [5, 12, 30];

$doubled = array_map(fn($p) => $p * 2, $«prices»);
$cheap = array_filter($«prices», fn($p) => $p < 20);
$cheap = array_values($cheap);   // renumber the keys
$total = array_reduce($«prices», fn($sum, $p) => $sum + $p, 0);
```

### Sort
These change the array in place.
<!-- tags: order usort ksort asort rsort descending | task: sort -->
```php
sort($numbers);      // low to high
rsort($numbers);     // high to low
ksort($map);         // by key
asort($map);         // by value, keeps keys

usort($«users», fn($a, $b) => $a["«age»"] <=> $b["«age»"]);
```

### Search in an array
<!-- tags: find in_array contains exists column -->
```php
in_array("«red»", $colors, true);          // true or false
$key = array_search("«red»", $colors, true);

$emails = array_column($users, "email");
$byId = array_column($users, null, "id");

$unique = array_unique($colors);
```

### Merge, slice and unpack
<!-- tags: spread combine destructure concat -->
```php
$all = [...$first, ...$second];
$page = array_slice($all, 0, 10);

[$x, $y] = [10, 20];
["name" => $name, "age" => $age] = $user;
```

## Control flow

### If and else
<!-- tags: condition ternary branch elseif | task: if -->
```php
if ($«age» >= 18) {
    echo "Adult";
} elseif ($«age» >= 13) {
    echo "Teen";
} else {
    echo "Child";
}

$label = $«age» >= 18 ? "Adult" : "Minor";
```

### Match a value
`match` compares strictly and throws if nothing fits, so add a `default`.
<!-- tags: switch case pattern | task: match -->
```php
$message = match ($«status») {
    200, 201 => "OK",
    404 => "Not found",
    default => "Unknown",
};

$size = match (true) {
    $n < 10 => "small",
    $n < 100 => "medium",
    default => "large",
};
```

### Loop over items
<!-- tags: foreach for while iterate each | task: loop -->
```php
foreach ($«items» as $item) {
    echo $item;
}

foreach ($«items» as $key => $value) {
    echo "$key: $value\n";
}

for ($i = 0; $i < 10; $i++) {
    if ($i === 3) continue;
    if ($i === 8) break;
}
```

## Functions

### Write a function
<!-- tags: def return typed parameters union nullable | task: function -->
```php
function «greet»(string $name, ?string $title = null): string
{
    return $title ? "$title $name" : $name;
}

echo «greet»("Ada");
echo «greet»(name: "Ada", title: "Dr");   // named arguments
```

### Arrow functions and closures
Arrow functions see outer variables. Closures need `use`.
<!-- tags: lambda anonymous callback callable -->
```php
$tax = 0.06;

$withTax = fn(float $n) => $n * (1 + $tax);

$log = function (string $msg) use ($tax): void {
    echo "$msg at $tax";
};

$upper = array_map(strtoupper(...), ["a", "b"]);
```

### Accept any number of arguments
<!-- tags: variadic rest spread params -->
```php
function «total»(int ...$numbers): int
{
    return array_sum($numbers);
}

«total»(1, 2, 3);
«total»(...[4, 5, 6]);
```

### Generate values one at a time
Keeps memory low for large files or ranges.
<!-- tags: yield generator lazy iterator stream -->
```php
function «readLines»(string $path): Generator
{
    $file = fopen($path, "r");
    while (($line = fgets($file)) !== false) {
        yield rtrim($line);
    }
    fclose($file);
}

foreach («readLines»("big.log") as $line) {
    echo $line;
}
```

## Classes

### Write a class
Constructor promotion declares and assigns the properties in one place.
<!-- tags: object oop constructor property method new | task: class -->
```php
class «User»
{
    public function __construct(
        public readonly string $name,
        private int $age = 0,
    ) {}

    public function isAdult(): bool
    {
        return $this->age >= 18;
    }
}

$user = new «User»("Ada", 36);
echo $user->name;
```

### Interfaces and inheritance
<!-- tags: extends implements abstract polymorphism | task: interface -->
```php
interface «Notifier»
{
    public function send(string $message): void;
}

abstract class BaseNotifier implements «Notifier»
{
    public function __construct(protected string $to) {}
}

final class EmailNotifier extends BaseNotifier
{
    public function send(string $message): void
    {
        mail($this->to, "Notice", $message);
    }
}
```

### Enums
<!-- tags: enumeration cases backed constant | task: enum -->
```php
enum «Status»: string
{
    case Draft = "draft";
    case Live = "live";

    public function label(): string
    {
        return ucfirst($this->value);
    }
}

$status = «Status»::from("live");        // throws if unknown
$maybe = «Status»::tryFrom("nope");      // null if unknown
echo $status->label();
```

### Share code with a trait
<!-- tags: mixin reuse use -->
```php
trait «HasTimestamps»
{
    public ?DateTimeImmutable $updatedAt = null;

    public function touch(): void
    {
        $this->updatedAt = new DateTimeImmutable();
    }
}

class Post
{
    use «HasTimestamps»;
}
```

### Namespaces and imports
<!-- tags: use autoload psr-4 import module -->
```php
<?php

namespace App\«Services»;

use App\Models\User;
use InvalidArgumentException;

class Mailer
{
}
```

## Errors

### Catch an error
<!-- tags: exception try finally throwable | task: errors -->
```php
try {
    $result = «riskyWork»();
} catch (InvalidArgumentException | TypeError $e) {
    echo "Bad input: " . $e->getMessage();
} catch (Throwable $e) {
    error_log((string) $e);
    throw $e;
} finally {
    echo "Always runs";
}
```

### Throw your own exception
<!-- tags: custom raise error -->
```php
class «OutOfStock» extends RuntimeException {}

function reserve(int $left): void
{
    if ($left < 1) {
        throw new «OutOfStock»("Nothing left to reserve");
    }
}
```

## Files and data

### Read a file
<!-- tags: open load contents lines | task: read-file -->
```php
$text = file_get_contents("«notes.txt»");

$lines = file(
    "«notes.txt»",
    FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES,
);

if (!is_file("«notes.txt»")) {
    echo "Missing";
}
```

### Write a file
<!-- tags: save append create put | task: write-file -->
```php
file_put_contents("«notes.txt»", "Hello\n");

file_put_contents(
    "«notes.txt»",
    "One more line\n",
    FILE_APPEND | LOCK_EX,
);
```

### Read and write JSON
<!-- tags: json_encode json_decode parse stringify | task: json -->
```php
$data = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
echo $data["«name»"];

$json = json_encode(
    $data,
    JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR,
);
```

### Read a CSV file
<!-- tags: fgetcsv spreadsheet rows import -->
```php
$file = fopen("«data.csv»", "r");
$header = fgetcsv($file, escape: "");

while (($row = fgetcsv($file, escape: "")) !== false) {
    $record = array_combine($header, $row);
    echo $record["name"];
}
fclose($file);
```

### Work with dates
<!-- tags: time datetime format timezone add diff now | task: dates -->
```php
$now = new DateTimeImmutable("now", new DateTimeZone("«UTC»"));

echo $now->format("Y-m-d H:i");
$later = $now->modify("+7 days");

$start = new DateTimeImmutable("2026-01-01");
echo $start->diff($now)->days;
```

### Call an API
<!-- tags: http request get post curl fetch rest | task: http-get -->
```php
$ch = curl_init("«https://api.example.com/users»");
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
    CURLOPT_HTTPHEADER => ["Accept: application/json"],
]);

$body = curl_exec($ch);
if ($body === false) {
    throw new RuntimeException(curl_error($ch));
}
$status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$users = json_decode($body, true);
```

### Read an environment variable
<!-- tags: getenv config secret dotenv | task: env -->
```php
$key = getenv("«API_KEY»");

if ($key === false) {
    throw new RuntimeException("«API_KEY» is not set");
}
```

## Web

### Handle a form
Check the method, validate every field, then use the values.
<!-- tags: post submit filter_input validate request | task: form -->
```php
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $email = filter_input(
        INPUT_POST, "«email»", FILTER_VALIDATE_EMAIL,
    );
    $name = trim($_POST["name"] ?? "");

    $errors = [];
    if (!$email) $errors["«email»"] = "Enter a valid email";
    if ($name === "") $errors["name"] = "Enter your name";
}
```

### Escape output in a page
Escape anything a user typed. This stops cross-site scripting (XSS).
<!-- tags: htmlspecialchars xss security template | task: escape-html -->
```php
<?php foreach ($«comments» as $c): ?>
  <p><?= htmlspecialchars($c["text"]) ?></p>
<?php endforeach; ?>
```

### Sessions
<!-- tags: login state user cookie session_start -->
```php
session_start();

$_SESSION["«user_id»"] = 42;
session_regenerate_id(true);   // do this right after login

$id = $_SESSION["«user_id»"] ?? null;

$_SESSION = [];
session_destroy();             // log out
```

### Hash and check a password
<!-- tags: password_hash password_verify login security bcrypt | task: password -->
```php
$hash = password_hash($password, PASSWORD_DEFAULT);

if (password_verify($password, $hash)) {
    echo "Welcome";
}
```

### Send JSON or redirect
Send headers before any other output.
<!-- tags: response header api location status -->
```php
http_response_code(201);
header("Content-Type: application/json");
echo json_encode(["ok" => true]);
exit;

// or send the visitor somewhere else
header("Location: «/dashboard»", true, 303);
exit;
```

### Save an uploaded file
Never trust the original name. Make your own and check the real type.
<!-- tags: upload files image move_uploaded_file | task: upload -->
```php
$file = $_FILES["«photo»"];
$types = ["image/jpeg" => "jpg", "image/png" => "png"];

if ($file["error"] !== UPLOAD_ERR_OK) {
    exit("Upload failed");
}

$mime = mime_content_type($file["tmp_name"]);
if (!isset($types[$mime])) {
    exit("Use a JPG or PNG");
}

$name = bin2hex(random_bytes(16)) . "." . $types[$mime];
move_uploaded_file($file["tmp_name"], "uploads/$name");
```

## Database

### Connect with PDO
<!-- tags: mysql database connection dsn sql -->
```php
$pdo = new PDO(
    "mysql:host=localhost;dbname=«shop»;charset=utf8mb4",
    getenv("DB_USER"),
    getenv("DB_PASS"),
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ],
);
```

### Query safely
Always pass values separately. Never build SQL by joining strings.
<!-- tags: select prepare execute fetch sql injection | task: database -->
```php
$stmt = $pdo->prepare(
    "SELECT id, name FROM «users» WHERE email = :email",
);
$stmt->execute(["email" => $email]);

$one = $stmt->fetch();      // one row, or false
$all = $stmt->fetchAll();   // the remaining rows
```

### Insert, update and delete
<!-- tags: sql save lastInsertId rowCount -->
```php
$stmt = $pdo->prepare(
    "INSERT INTO «users» (name, email) VALUES (?, ?)",
);
$stmt->execute([$name, $email]);
$id = $pdo->lastInsertId();

$stmt = $pdo->prepare("DELETE FROM «users» WHERE id = ?");
$stmt->execute([$id]);
echo $stmt->rowCount();
```

### Run a transaction
<!-- tags: commit rollback atomic sql -->
```php
$pdo->beginTransaction();
try {
    $pdo->prepare("UPDATE «accounts» SET total = total - ? WHERE id = ?")
        ->execute([$amount, $from]);
    $pdo->prepare("UPDATE «accounts» SET total = total + ? WHERE id = ?")
        ->execute([$amount, $to]);
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
```

## Tools

### Start a project with Composer
<!-- tags: install package dependency autoload require init | task: new-project -->
```sh
composer init
composer require «monolog/monolog»
composer require --dev phpunit/phpunit
composer install
composer update
```

### Run a local server
<!-- tags: serve localhost development start | task: http-server -->
```sh
php -S localhost:«8000» -t public
```

### Write a test
Run it with `vendor/bin/phpunit tests`.
<!-- tags: phpunit unit assert testing | task: test -->
```php
<?php

use PHPUnit\Framework\TestCase;

final class «Cart»Test extends TestCase
{
    public function testItAddsUp(): void
    {
        $this->assertSame(4, 2 + 2);
    }
}
```

### Read command-line arguments
<!-- tags: argv cli script getopt terminal | task: cli-args -->
```php
// php script.php report --limit=5
$command = $argv[1] ?? "help";

// options must come first: php script.php --limit=5
$options = getopt("", ["limit:", "verbose"]);
$limit = (int) ($options["limit"] ?? 10);
```
