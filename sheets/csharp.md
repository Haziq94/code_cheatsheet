---
id: csharp
order: 13
color: "#9A2E8A"
ink: "#ffffff"
name: C#
version: .NET 8+
lang: cs
file: Program.cs
aliases: c# csharp cs dotnet .net
---

## Basics

### Print output
<!-- tags: console writeline hello world main error | task: print -->
```cs
Console.WriteLine("Hello, «World»!");
Console.Write("No new line. ");
Console.Error.WriteLine("Something failed");
Console.WriteLine(string.Join(", ", new[] { 1, 2, 3 }));
```

### Variables and types
<!-- tags: int double decimal bool string const var parse convert | task: variables -->
```cs
string «name» = "Ada";
int age = 36;
decimal price = 9.99m;       // use decimal for money
bool active = true;
var city = "London";         // the compiler works out the type
const int Limit = 100;

string text = 42.ToString();
int whole = (int)9.99;       // 9, cuts off the decimals
if (int.TryParse("42", out int number)) Console.WriteLine(number);
```

### Handle a missing value
<!-- tags: null nullable coalesce conditional operator ?? ?. default | task: missing -->
```cs
string? «nickname» = null;
int? score = null;

string shown = «nickname» ?? "none";
int length = «nickname»?.Length ?? 0;
«nickname» ??= "Ada";                 // set it if it is null

if (score is int points) Console.WriteLine(points);
if («nickname» is not null) Console.WriteLine(«nickname»);
```

### Ask a question
<!-- tags: console readline input prompt number read -->
```cs
Console.Write("Your name: ");
string «name» = Console.ReadLine() ?? "";

int age;
do
{
    Console.Write("Your age: ");
} while (!int.TryParse(Console.ReadLine(), out age));

Console.WriteLine($"{«name»} is {age}");
```

## Text

### Put values in a string
<!-- tags: interpolation format decimals pad currency | task: string-format -->
```cs
string «name» = "Ada";
double total = 1234.5;

string a = $"Hi {«name»}, in a year: {36 + 1}";
string b = $"{total:N2}";          // 1,234.50
string c = $"{0.256:P1}";          // 25.6%
string d = $"{7:D3}";              // 007
string e = $"{«name»,-10}|";         // Ada       |
string f = $"{DateTime.Now:yyyy-MM-dd}";
```

### Split and join
<!-- tags: array list csv separator trim lines | task: split-join -->
```cs
string[] parts = "red,green,blue".Split('«,»');
string line = string.Join(" | ", parts);

string[] clean = " a , b ,, ".Split(',',
    StringSplitOptions.TrimEntries |
    StringSplitOptions.RemoveEmptyEntries);     // a, b
string[] rows = text.ReplaceLineEndings("\n").Split('\n');
```

### Change and search text
<!-- tags: replace trim upper contains substring range indexof stringbuilder -->
```cs
using System.Text;

string text = "  Hello World  ";
string trimmed = text.Trim();
string upper = text.ToUpperInvariant();
string swapped = text.Replace("World", "«Ada»");
bool has = text.Contains("world", StringComparison.OrdinalIgnoreCase);
bool web = "https://x.dev".StartsWith("https");
string part = "abcdef"[1..4];      // bcd
string end = "abcdef"[^2..];       // ef
int at = "abcdef".IndexOf('c');    // 2, or -1

var builder = new StringBuilder(); // for many pieces
for (int i = 0; i < 3; i++) builder.Append(i).Append(' ');
string result = builder.ToString();
```

### Write a multi-line string
With `$$`, values go in double braces, so JSON stays readable.
<!-- tags: raw string literal triple quotes json verbatim -->
```cs
string «name» = "Ada";
string json = $$"""
    {
      "name": "{{«name»}}",
      "active": true
    }
    """;

string folder = @"C:\Users\Ada";   // \ is an ordinary character
```

### Match a pattern
<!-- tags: regex regexp match replace groups ismatch | task: regex -->
```cs
using System.Text.RegularExpressions;

Match m = Regex.Match(«text», @"(?<year>\d{4})-(?<month>\d{2})");
if (m.Success)
{
    Console.WriteLine($"{m.Groups["year"]} {m.Groups["month"]}");
}

bool digits = Regex.IsMatch("123", @"^\d+$");
string clean = Regex.Replace(«text», @"\s+", " ");
foreach (Match tag in Regex.Matches(«text», @"#\w+"))
{
    Console.WriteLine(tag.Value);
}
```

## Collections

### Lists
<!-- tags: array add remove insert count contains spread collection | task: list -->
```cs
List<string> «items» = ["a", "b"];
«items».Add("c");
«items».Insert(0, "z");
«items».Remove("a");              // by value
«items».RemoveAt(0);              // by index
«items».AddRange(["d", "e"]);

string first = «items»[0];
string last = «items»[^1];
int count = «items».Count;
bool has = «items».Contains("c");

int[] numbers = [3, 1, 2];
int[] more = [.. numbers, 4];   // copy, then add
```

### Dictionaries
<!-- tags: dictionary map key value trygetvalue hash | task: dictionary -->
```cs
var «ages» = new Dictionary<string, int>
{
    ["Ada"] = 36,
    ["Sam"] = 20,
};
«ages»["Kim"] = 41;
«ages».Remove("Sam");

if («ages».TryGetValue("Ada", out int age)) Console.WriteLine(age);
int unknown = «ages».GetValueOrDefault("Zoe", 0);

foreach (var (name, years) in «ages»)
{
    Console.WriteLine($"{name} is {years}");
}
```

### Transform and filter
<!-- tags: linq select where sum any all first aggregate lambda | task: map-filter -->
```cs
List<decimal> «prices» = [5, 12, 30];

var doubled = «prices».Select(p => p * 2).ToList();
var cheap = «prices».Where(p => p < 20).ToList();
decimal total = «prices».Sum();
decimal highest = «prices».Max();

bool any = «prices».Any(p => p > 20);
bool all = «prices».All(p => p > 0);
decimal found = «prices».FirstOrDefault(p => p > 10);   // or 0

foreach (var (item, index) in «prices».Select((p, i) => (p, i)))
{
    Console.WriteLine($"{index}: {item}");
}
```

### Group and count
<!-- tags: linq groupby tolookup todictionary distinct join -->
```cs
var byCity = «users».GroupBy(u => u.City);
foreach (var group in byCity)
{
    Console.WriteLine($"{group.Key}: {group.Count()}");
}

var counts = «users»
    .GroupBy(u => u.City)
    .ToDictionary(g => g.Key, g => g.Count());

var byId = «users».ToDictionary(u => u.Id);
var cities = «users».Select(u => u.City).Distinct().ToList();
```

### Sort
<!-- tags: order orderby thenby descending comparer linq | task: sort -->
```cs
numbers.Sort();                        // changes the list
numbers.Sort((a, b) => b.CompareTo(a));

var sorted = «users»                     // a sorted copy
    .OrderBy(u => u.Age)
    .ThenByDescending(u => u.Name)
    .ToList();

User? oldest = «users».MaxBy(u => u.Age);
```

## Control flow

### If and else
<!-- tags: condition ternary branch and or is pattern | task: if -->
```cs
if («age» >= 18)
{
    Console.WriteLine("Adult");
}
else if («age» >= 13)
{
    Console.WriteLine("Teen");
}
else
{
    Console.WriteLine("Child");
}

string label = «age» >= 18 ? "Adult" : "Minor";
bool working = «age» is >= 18 and < 67;
```

### Loop over items
<!-- tags: foreach for while do break continue index range | task: loop -->
```cs
foreach (string item in «items»)
{
    Console.WriteLine(item);
}

for (int i = 0; i < «items».Count; i++)
{
    if (i == 3) continue;
    if (i == 8) break;
    Console.WriteLine($"{i} {«items»[i]}");
}

while (queue.TryDequeue(out string? next))
{
    Console.WriteLine(next);
}
```

### Match a value
<!-- tags: switch expression pattern matching when type case | task: match -->
```cs
string label = «status» switch
{
    200 or 201 => "OK",
    404 => "Not found",
    >= 500 => "Server error",
    _ => "Unknown",
};

string Describe(object? value) => value switch
{
    null => "nothing",
    int n when n > 100 => "a big number",
    string { Length: 0 } => "empty text",
    string s => $"text: {s}",
    User { Age: >= 18 } u => $"{u.Name} is an adult",
    _ => value.GetType().Name,
};
```

## Methods and classes

### Write a method
<!-- tags: function return default named optional arguments params tuple | task: function -->
```cs
string «Greet»(string name, string title = "")
{
    return title == "" ? name : $"{title} {name}";
}

int Add(int a, int b) => a + b;
int Sum(params int[] numbers) => numbers.Sum();
(int Min, int Max) Range(List<int> n) => (n.Min(), n.Max());

«Greet»("Ada");
«Greet»("Ada", title: "Dr");
var (min, max) = Range([3, 1, 2]);
Console.WriteLine(Add(min, max) + Sum(1, 2, 3));
```

### Pass a function to a method
<!-- tags: lambda func action delegate callback event -->
```cs
Func<int, int> «twice» = n => n * 2;
Func<int, int, int> add = (a, b) => a + b;
Action<string> show = text => Console.WriteLine(text);

void Repeat(int times, Action<int> action)
{
    for (int i = 0; i < times; i++) action(i);
}

Repeat(3, i => show($"{i}: {«twice»(i)}"));
Console.WriteLine(add(1, 2));
```

### Write a class
<!-- tags: object oop property constructor private static get set | task: class -->
```cs
var user = new «User»("Ada", 36) { Email = "ada@example.com" };
Console.WriteLine($"{user} {user.IsAdult}");

public class «User»
{
    private readonly int _age;

    public string Name { get; set; }
    public string? Email { get; init; }      // set once
    public bool IsAdult => _age >= 18;
    public static int Count { get; private set; }

    public «User»(string name, int age)
    {
        Name = name;
        _age = age;
        Count++;
    }

    public override string ToString() => $"«User»({Name})";
}
```

### Records
Writes the constructor, `Equals` and `ToString` for you.
<!-- tags: record data class immutable with value struct dto -->
```cs
var tea = new «Product»("Tea", 3.50m);
var cheaper = tea with { Price = 2.50m };       // a changed copy

Console.WriteLine(cheaper);
Console.WriteLine(tea == new «Product»("Tea", 3.50m));   // True

public record «Product»(string Name, decimal Price);
public record struct Point(int X, int Y);
```

### Share behaviour with an interface
<!-- tags: interface implement inherit abstract virtual override base | task: interface -->
```cs
«INotifier» notifier = new LoudNotifier();
notifier.Send("Hi");

public interface «INotifier»
{
    void Send(string message);
}

public class EmailNotifier : «INotifier»
{
    public virtual void Send(string message) =>
        Console.WriteLine($"Email: {message}");
}

public class LoudNotifier : EmailNotifier
{
    public override void Send(string message) =>
        base.Send(message.ToUpperInvariant());
}
```

### Allow only certain values
<!-- tags: enum constant parse names flags enumeration | task: enum -->
```cs
«Status» status = «Status».Live;
Console.WriteLine($"{status} {(int)status}");   // Live 1

if (Enum.TryParse("draft", ignoreCase: true, out «Status» parsed))
{
    Console.WriteLine(parsed);
}
foreach (var name in Enum.GetNames<«Status»>()) Console.WriteLine(name);

public enum «Status» { Draft, Live, Archived }
```

### Write code for any type
<!-- tags: generics type parameter constraint where new | task: generics -->
```cs
T «Largest»<T>(IEnumerable<T> items) where T : IComparable<T>
{
    T best = items.First();
    foreach (T item in items)
    {
        if (item.CompareTo(best) > 0) best = item;
    }
    return best;
}

Console.WriteLine(«Largest»([3, 9, 4]));

var box = new Box<string>("tea");
Console.WriteLine(box.Value);

public class Box<T>(T value)
{
    public T Value { get; } = value;
}
```

### Add a method to an existing type
<!-- tags: extension method static this string helper -->
```cs
Console.WriteLine("hello world".«Shorten»(5));   // hello...

public static class StringExtensions
{
    public static string «Shorten»(this string text, int length) =>
        text.Length <= length ? text : text[..length] + "...";
}
```

## Errors

### Catch an error
<!-- tags: exception try catch finally throw when | task: errors -->
```cs
try
{
    int value = int.Parse(«text»);
    Console.WriteLine(value);
}
catch (FormatException e)
{
    Console.Error.WriteLine($"Not a number: {e.Message}");
}
catch (Exception e) when (e is not OutOfMemoryException)
{
    Console.Error.WriteLine(e.Message);
    throw;      // keeps the original stack trace
}
finally
{
    Console.WriteLine("Always runs");
}
```

### Make your own exception
<!-- tags: custom throw throwifnull argument guard check -->
```cs
void Reserve(Dictionary<string, int> stock, string item)
{
    ArgumentException.ThrowIfNullOrWhiteSpace(item);
    if (stock.GetValueOrDefault(item) < 1)
    {
        throw new «OutOfStockException»(item);
    }
    stock[item]--;
}

Reserve(new() { ["tea"] = 1 }, "tea");

public class «OutOfStockException»(string item)
    : Exception($"Nothing left of {item}");
```

### Close things when you are done
<!-- tags: using dispose idisposable stream cleanup finally -->
```cs
using var writer = new StreamWriter("«log.txt»");   // closed at the end
writer.WriteLine("Hello");

using (var timer = new WorkTimer())
{
    Thread.Sleep(10);
}   // Dispose runs here

public sealed class WorkTimer : IDisposable
{
    private readonly DateTime _start = DateTime.UtcNow;

    public void Dispose() =>
        Console.WriteLine(DateTime.UtcNow - _start);
}
```

## Files and data

### Read a file
<!-- tags: file readalltext readlines async load open | task: read-file -->
```cs
string text = await File.ReadAllTextAsync("«notes.txt»");
string[] all = await File.ReadAllLinesAsync("«notes.txt»");

// line by line, for large files
foreach (string line in File.ReadLines("«notes.txt»"))
{
    Console.WriteLine(line);
}
```

### Write a file
<!-- tags: file writealltext append directory create save | task: write-file -->
```cs
Directory.CreateDirectory("out");
string path = Path.Combine("out", "«notes.txt»");

await File.WriteAllTextAsync(path, "Hello\n");
await File.WriteAllLinesAsync(path, ["one", "two"]);
await File.AppendAllTextAsync(path, "One more line\n");
```

### Work with folders and paths
<!-- tags: directory path exists enumerate delete copy combine extension -->
```cs
string file = Path.Combine("«data»", "report.csv");
string name = Path.GetFileName(file);        // report.csv
string extension = Path.GetExtension(file);  // .csv

if (File.Exists(file)) File.Copy(file, "copy.csv", overwrite: true);
File.Delete("copy.csv");                     // no error if missing

foreach (string path in Directory.EnumerateFiles(
    "«data»", "*.csv", SearchOption.AllDirectories))
{
    Console.WriteLine($"{path} {new FileInfo(path).Length}");
}
```

### Read and write JSON
<!-- tags: jsonserializer serialize deserialize parse options | task: json -->
```cs
using System.Text.Json;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    WriteIndented = true,
};

var user = JsonSerializer.Deserialize<«User»>(
    """{ "id": 1, "name": "Ada" }""", options);
string text = JsonSerializer.Serialize(user, options);

using JsonDocument doc = JsonDocument.Parse(text);
string? name = doc.RootElement.GetProperty("name").GetString();

public record «User»(int Id, string Name);
```

### Work with dates
<!-- tags: datetime dateonly timespan now format parse add timezone | task: dates -->
```cs
DateTimeOffset now = DateTimeOffset.UtcNow;
Console.WriteLine(now.ToString("yyyy-MM-dd HH:mm"));
Console.WriteLine(now.ToString("O"));      // for storing

DateTime start = DateTime.ParseExact("«2026-01-15»", "yyyy-MM-dd", null);
DateTime next = start.AddDays(7);
TimeSpan passed = DateTime.Now - start;
Console.WriteLine($"{next:dddd} {passed.Days}");

DateOnly today = DateOnly.FromDateTime(DateTime.Now);
var zone = TimeZoneInfo.FindSystemTimeZoneById("Europe/London");
var london = TimeZoneInfo.ConvertTime(now, zone);
```

### Read an environment variable
<!-- tags: environment getenvironmentvariable config secret | task: env -->
```cs
string key = Environment.GetEnvironmentVariable("«API_KEY»")
    ?? throw new InvalidOperationException("Set «API_KEY» first");

string port = Environment.GetEnvironmentVariable("PORT") ?? "3000";
```

### Query a database
Needs `dotnet add package Microsoft.Data.Sqlite`. Pass values as parameters, never inside the SQL text.
<!-- tags: sql sqlite ado select insert parameter reader injection | task: database -->
```cs
using Microsoft.Data.Sqlite;

using var db = new SqliteConnection("Data Source=«app.db»");
db.Open();

using var insert = db.CreateCommand();
insert.CommandText = "INSERT INTO «users» (name) VALUES ($name)";
insert.Parameters.AddWithValue("$name", "Ada");
insert.ExecuteNonQuery();

using var select = db.CreateCommand();
select.CommandText = "SELECT id, name FROM «users»";
using var reader = select.ExecuteReader();
while (reader.Read())
{
    Console.WriteLine($"{reader.GetInt32(0)} {reader.GetString(1)}");
}
```

### Use Entity Framework Core
Needs `Microsoft.EntityFrameworkCore.Sqlite`.
<!-- tags: ef orm dbcontext dbset migration query save database -->
```cs
using Microsoft.EntityFrameworkCore;

using var db = new ShopContext();
db.Database.EnsureCreated();

db.«Users».Add(new User { Name = "Ada", Age = 36 });
await db.SaveChangesAsync();

var adults = await db.«Users»
    .Where(u => u.Age >= 18)
    .OrderBy(u => u.Name)
    .ToListAsync();

public class ShopContext : DbContext
{
    public DbSet<User> «Users» => Set<User>();

    protected override void OnConfiguring(
        DbContextOptionsBuilder options) =>
        options.UseSqlite("Data Source=«shop.db»");
}

public class User
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public int Age { get; set; }
}
```

## Web and async

### Wait for several things at once
<!-- tags: async await task whenall parallel concurrent cancel | task: async -->
```cs
async Task<string> «Fetch»(int id, CancellationToken stop = default)
{
    await Task.Delay(100, stop);
    return $"item {id}";
}

string one = await «Fetch»(1);
string[] many = await Task.WhenAll(«Fetch»(1), «Fetch»(2));

using var limit = new CancellationTokenSource(
    TimeSpan.FromSeconds(«5»));
await Parallel.ForEachAsync([1, 2, 3], limit.Token,
    async (id, stop) => Console.WriteLine(await «Fetch»(id, stop)));
```

### Call an API
Create one `HttpClient` and use it again.
<!-- tags: httpclient request get post json rest timeout | task: http-get -->
```cs
using System.Net.Http.Json;

using var http = new HttpClient
{
    BaseAddress = new Uri("«https://api.example.com/»"),
    Timeout = TimeSpan.FromSeconds(10),
};

var users = await http.GetFromJsonAsync<List<«User»>>("users");

var res = await http.PostAsJsonAsync("users", new «User»(0, "Ada"));
res.EnsureSuccessStatusCode();     // throws on 404 or 500
var created = await res.Content.ReadFromJsonAsync<«User»>();

public record «User»(int Id, string Name);
```

### Build a small API
Start it with `dotnet new web`.
<!-- tags: aspnet minimal api server route endpoint mapget results | task: http-server -->
```cs
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var «users» = new Dictionary<int, User>();

app.MapGet("/", () => "Hello");

app.MapGet("/«users»/{id:int}", (int id) =>
    «users».TryGetValue(id, out var user)
        ? Results.Ok(user)
        : Results.NotFound());

app.MapPost("/«users»", (User user) =>
{
    «users»[user.Id] = user;
    return Results.Created($"/«users»/{user.Id}", user);
});

app.Run("http://localhost:«3000»");

record User(int Id, string Name);
```

### Handle a form and an upload
Add it to the small API above. If people log in with cookies, use antiforgery tokens and remove the last line.
<!-- tags: post iformfile multipart validate save antiforgery | task: upload -->
```cs
using Microsoft.AspNetCore.Mvc;

app.MapPost("/«profile»", async (
    [FromForm] string email, IFormFile photo) =>
{
    if (!email.Contains('@')) return Results.BadRequest("Bad email");
    if (photo.Length > 2_000_000) return Results.BadRequest("Too big");

    // never use the name the visitor sent
    string path = Path.Combine("uploads", $"{Guid.NewGuid()}.jpg");
    await using var file = File.Create(path);
    await photo.CopyToAsync(file);
    return Results.Ok();
}).DisableAntiforgery();
```

### Escape HTML
Razor pages escape values for you.
<!-- tags: xss security htmlencode encode | task: escape-html -->
```cs
using System.Net;

string safe = WebUtility.HtmlEncode("«<b>hi</b>»");
// &lt;b&gt;hi&lt;/b&gt;
```

### Hash and check a password
Raise the number of rounds as computers get faster.
<!-- tags: pbkdf2 security login salt compare rfc2898 | task: password -->
```cs
using System.Security.Cryptography;

const int Rounds = 600_000;

string Hash(string password)
{
    byte[] salt = RandomNumberGenerator.GetBytes(16);
    byte[] key = Rfc2898DeriveBytes.Pbkdf2(
        password, salt, Rounds, HashAlgorithmName.SHA256, 32);
    return $"{Convert.ToHexString(salt)}:{Convert.ToHexString(key)}";
}

bool Check(string password, string saved)
{
    byte[][] parts = [.. saved.Split(':').Select(Convert.FromHexString)];
    byte[] key = Rfc2898DeriveBytes.Pbkdf2(
        password, parts[0], Rounds, HashAlgorithmName.SHA256, 32);
    return CryptographicOperations.FixedTimeEquals(key, parts[1]);
}

string saved = Hash("«secret»");
Console.WriteLine(Check("«secret»", saved));   // True
```

## Tools

### Start a project
<!-- tags: dotnet new console run build publish add package nuget | task: new-project -->
```sh
dotnet new console -o «MyApp»
cd «MyApp»
dotnet add package «Serilog»
dotnet run
dotnet watch                    # run again after each change
dotnet format
dotnet publish -c Release

dotnet run «script.cs»            # one file, no project (.NET 10+)
```

### Write a test
Start with `dotnet new xunit` and run `dotnet test`.
<!-- tags: xunit unit assert fact theory inlinedata | task: test -->
```cs
using Xunit;

public class «Math»Tests
{
    [Theory]
    [InlineData(1, 2, 3)]
    [InlineData(0, 0, 0)]
    public void Adds(int a, int b, int expected)
    {
        Assert.Equal(expected, a + b);
    }

    [Fact]
    public void RejectsText()
    {
        Assert.Throws<FormatException>(() => int.Parse("nope"));
    }
}
```

### Read command-line arguments
<!-- tags: args main cli options exit code | task: cli-args -->
```cs
if (args.Length == 0)
{
    Console.Error.WriteLine("Usage: «resize» FILE... [--verbose]");
    return 2;
}

bool verbose = args.Contains("--verbose");
foreach (string file in args.Where(a => !a.StartsWith("--")))
{
    Console.WriteLine(verbose ? $"Reading {file}" : file);
}
return 0;
```

### Run another program
<!-- tags: process start shell command output exit code | task: run-command -->
```cs
using System.Diagnostics;

using var process = Process.Start(
    new ProcessStartInfo("«git»", ["--version"])
    {
        RedirectStandardOutput = true,
    })!;

string output = await process.StandardOutput.ReadToEndAsync();
await process.WaitForExitAsync();
Console.WriteLine($"{process.ExitCode}: {output}");
```
