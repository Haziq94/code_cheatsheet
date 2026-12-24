---
id: rust
order: 5
color: "#DEA584"
ink: "#1c1c1e"
name: Rust
version: Edition 2024
lang: rust
file: main.rs
aliases: rust rs
---

## Basics

### Print output
<!-- tags: hello world println debug main format | task: print -->
```rust
fn main() {
    println!("Hello, «World»!");
    eprintln!("This goes to stderr");

    let point = (1, 2);
    println!("{point:?}");      // debug format
    dbg!(point);                // with file and line
}
```

### Variables and types
Variables cannot change unless you write `mut`.
<!-- tags: let mut const shadow integer float bool cast | task: variables -->
```rust
let «name» = "Ada";
let mut count = 0;
count += 1;

let big: u64 = 1_000_000;
let price: f64 = 9.99;
let number: i32 = "42".parse().unwrap_or(0);
let small = big as u32;

const MAX_ITEMS: usize = 50;
```

### Tuples and arrays
<!-- tags: fixed size destructure index slice -->
```rust
let «point» = (3, "north");
let (x, direction) = «point»;
println!("{} {}", «point».0, direction);

let nums = [1, 2, 3, 4];
let zeros = [0; 10];
let middle = &nums[1..3];     // [2, 3]
```

## Strings

### String and &str
`String` owns its text. `&str` borrows it. Take `&str` in function arguments.
<!-- tags: owned borrowed convert push to_string -->
```rust
let mut owned = String::from("«Hello»");
owned.push_str(", world");
owned.push('!');

let borrowed: &str = &owned;
let again: String = borrowed.to_string();

println!("{} bytes", owned.len());
println!("{} characters", owned.chars().count());
```

### Put values in a string
<!-- tags: format interpolate decimals pad width | task: string-format -->
```rust
let «name» = "Ada";
let total = 1234.5;

let text = format!("Hi {«name»}, you owe {total:.2}");
let padded = format!("{:03}", 7);        // 007
let right = format!("{«name»:>10}");
let sum = format!("{}", 1 + 2);
```

### Split and join
<!-- tags: separator collect vec lines | task: split-join -->
```rust
let parts: Vec<&str> = "red,green,blue".split('«,»').collect();
let line = parts.join(" | ");

for row in text.lines() {
    println!("{row}");
}

if let Some((key, value)) = "size=10".split_once('=') {
    println!("{key} is {value}");
}
```

### Change and search text
<!-- tags: replace trim uppercase contains starts find -->
```rust
let text = "  Hello World  ";

text.trim();
text.to_lowercase();
text.replace("World", "«Ada»");
text.contains("World");
text.trim().starts_with("Hello");
let position: Option<usize> = text.find("World");
```

### Match a pattern
Needs `cargo add regex`.
<!-- tags: regex regexp captures replace | task: regex -->
```rust
use regex::Regex;

let re = Regex::new(r"(?<year>\d{4})-(?<month>\d{2})").unwrap();

if let Some(m) = re.captures(text) {
    println!("{} {}", &m["year"], &m["month"]);
}

let clean = Regex::new(r"\s+").unwrap().replace_all(text, " ");
```

## Ownership

### Move, borrow and clone
A value has one owner. Pass a reference to use it without taking it.
<!-- tags: ownership reference borrow checker moved value -->
```rust
let «name» = String::from("Ada");

let moved = «name»;              // `«name»` is gone now
let copy = moved.clone();      // a second String
let size = measure(&moved);    // only borrowed
println!("{moved} {copy} {size}");

fn measure(text: &str) -> usize {
    text.len()
}
```

### Change a borrowed value
You can have many `&` references or one `&mut`, never both at once.
<!-- tags: mutable reference mut deref -->
```rust
fn «add_tag»(tags: &mut Vec<String>, tag: &str) {
    tags.push(tag.to_string());
}

let mut tags = Vec::new();
«add_tag»(&mut tags, "new");

let mut n = 5;
let r = &mut n;
*r += 1;
```

### Lifetimes
Says the returned reference lives as long as the inputs.
<!-- tags: lifetime 'a static reference struct -->
```rust
fn «longest»<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

struct Parser<'a> {
    input: &'a str,
}
```

### Share ownership
<!-- tags: rc arc refcell mutex box smart pointer heap -->
```rust
use std::cell::RefCell;
use std::rc::Rc;

let boxed: Box<i32> = Box::new(5);     // one owner, on the heap

let shared = Rc::new(RefCell::new(vec![1]));
let other = Rc::clone(&shared);
other.borrow_mut().push(2);
println!("{:?}", shared.borrow());     // [1, 2]
```

## Collections

### Vectors
<!-- tags: vec list array push pop insert remove | task: list -->
```rust
let mut «items» = vec!["a", "b"];
«items».push("c");
«items».insert(0, "z");

let last: Option<&str> = «items».pop();
let first = «items».remove(0);

if let Some(item) = «items».get(1) {
    println!("{item}");
}
println!("{}", «items».len());
```

### Hash maps
<!-- tags: hashmap dictionary key value entry count | task: dictionary -->
```rust
use std::collections::HashMap;

let mut «ages» = HashMap::from([("Ada", 36)]);
«ages».insert("Alan", 41);
«ages».remove("Alan");

if let Some(age) = «ages».get("Ada") {
    println!("{age}");
}

*«ages».entry("Grace").or_insert(0) += 1;

for (name, age) in &«ages» {
    println!("{name}: {age}");
}
```

### Map, filter and sum
<!-- tags: iterator transform collect fold any all find | task: map-filter -->
```rust
let «prices» = vec![5, 12, 30];

let doubled: Vec<i32> = «prices».iter().map(|p| p * 2).collect();
let cheap: Vec<i32> =
    «prices».iter().copied().filter(|&p| p < 20).collect();
let total: i32 = «prices».iter().sum();

let has_big = «prices».iter().any(|&p| p > 20);
let found = «prices».iter().find(|&&p| p > 10);   // Some(12)
```

### Sort
<!-- tags: order sort_by_key reverse float max min | task: sort -->
```rust
numbers.sort();
numbers.sort_by(|a, b| b.cmp(a));             // high to low
floats.sort_by(|a, b| a.total_cmp(b));

«users».sort_by_key(|u| u.«age»);
«users».sort_by(|a, b| a.name.cmp(&b.name));

let oldest = «users».iter().max_by_key(|u| u.«age»);
```

### Sets
<!-- tags: hashset unique union intersection btree -->
```rust
use std::collections::HashSet;

let a: HashSet<i32> = [1, 2, 3].into();
let b: HashSet<i32> = [3, 4].into();

let both: Vec<_> = a.intersection(&b).collect();
let all: HashSet<_> = a.union(&b).copied().collect();
println!("{} {both:?} {}", a.contains(&2), all.len());
```

## Control flow

### If and else
`if` gives back a value, so you can assign it.
<!-- tags: condition ternary branch let | task: if -->
```rust
if «age» >= 18 {
    println!("Adult");
} else if «age» >= 13 {
    println!("Teen");
} else {
    println!("Child");
}

let label = if «age» >= 18 { "Adult" } else { "Minor" };
```

### Loop over items
<!-- tags: for while loop range enumerate break continue iterate | task: loop -->
```rust
for item in &«items» {
    println!("{item}");
}

for (i, item) in «items».iter().enumerate() {
    println!("{i}: {item}");
}

for n in 0..10 { }         // 0 to 9
for n in (0..=10).rev() { }  // 10 down to 0

let answer = loop {
    tries += 1;
    if tries == 3 { break tries * 2; }
};
```

### Match a value
The compiler checks that every case is covered.
<!-- tags: switch case pattern guard range | task: match -->
```rust
let text = match «status» {
    200 | 201 => "OK",
    400..=499 => "Client error",
    n if n >= 500 => "Server error",
    _ => "Unknown",
};
```

### Unpack one case
<!-- tags: if let else option guard early return -->
```rust
if let Some(user) = «find_user»(1) {
    println!("{}", user.name);
}

let Some(user) = «find_user»(1) else {
    return;
};

while let Some(task) = queue.pop() {
    println!("{task}");
}
```

## Functions

### Write a function
The last expression, without a semicolon, is the return value.
<!-- tags: fn return parameters arguments | task: function -->
```rust
fn «greet»(name: &str, title: Option<&str>) -> String {
    match title {
        Some(title) => format!("{title} {name}"),
        None => name.to_string(),
    }
}

«greet»("Ada", None);
«greet»("Ada", Some("Dr"));
```

### Closures
<!-- tags: lambda anonymous callback move fn capture -->
```rust
let tax = 0.06;
let with_tax = |n: f64| n * (1.0 + tax);
println!("{}", with_tax(100.0));

fn «apply»(n: i32, f: impl Fn(i32) -> i32) -> i32 {
    f(n)
}
«apply»(2, |n| n * 10);

let name = String::from("Ada");
let hello = move || println!("Hi {name}");   // takes `name`
hello();
```

### Generics
<!-- tags: type parameter trait bound where impl | task: generics -->
```rust
fn «largest»<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
    let mut best = *items.first()?;
    for &item in items {
        if item > best { best = item; }
    }
    Some(best)
}

struct Pair<A, B> {
    left: A,
    right: B,
}
```

## Structs and traits

### Write a struct with methods
<!-- tags: class object impl new self associated | task: class -->
```rust
#[derive(Debug, Clone, PartialEq)]
struct «User» {
    name: String,
    age: u32,
}

impl «User» {
    fn new(name: &str, age: u32) -> Self {
        Self { name: name.to_string(), age }
    }

    fn is_adult(&self) -> bool {
        self.age >= 18
    }

    fn birthday(&mut self) {
        self.age += 1;
    }
}

let user = «User»::new("Ada", 36);
let older = «User» { age: 37, ..user.clone() };
```

### Enums that carry data
<!-- tags: enumeration variant match sum type | task: enum -->
```rust
use std::f64::consts::PI;

enum «Shape» {
    Circle { radius: f64 },
    Square(f64),
    Empty,
}

fn area(shape: &«Shape») -> f64 {
    match shape {
        «Shape»::Circle { radius } => PI * radius * radius,
        «Shape»::Square(side) => side * side,
        «Shape»::Empty => 0.0,
    }
}
```

### Traits
<!-- tags: interface implement default method dyn polymorphism | task: interface -->
```rust
trait «Describe» {
    fn name(&self) -> String;

    fn describe(&self) -> String {
        format!("This is {}", self.name())
    }
}

struct Cat;

impl «Describe» for Cat {
    fn name(&self) -> String {
        "a cat".to_string()
    }
}

fn show(item: &impl «Describe») {
    println!("{}", item.describe());
}

let pets: Vec<Box<dyn «Describe»>> = vec![Box::new(Cat)];
```

### Common traits to implement
<!-- tags: display default from into operator iterator -->
```rust
use std::fmt;

#[derive(Default)]
struct «Money» {
    cents: i64,
}

impl fmt::Display for «Money» {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}.{:02}", self.cents / 100, self.cents % 100)
    }
}

impl From<i64> for «Money» {
    fn from(cents: i64) -> Self {
        Self { cents }
    }
}

let price: «Money» = 1999.into();
println!("{price}");      // 19.99
```

### Organise code in modules
<!-- tags: mod pub use crate file import -->
```rust
mod «billing» {
    pub fn total() -> u32 {
        tax() + 100
    }

    fn tax() -> u32 { 6 }     // private
}

use «billing»::total;

// `mod users;` loads src/users.rs or src/users/mod.rs
```

## Errors

### Handle a Result
<!-- tags: result ok err match unwrap expect question mark | task: errors -->
```rust
match «text».parse::<i32>() {
    Ok(n) => println!("Got {n}"),
    Err(err) => eprintln!("Not a number: {err}"),
}

let n = «text».parse().unwrap_or(0);

// `?` returns the error to the caller
fn double(text: &str) -> Result<i32, std::num::ParseIntError> {
    let n: i32 = text.parse()?;
    Ok(n * 2)
}
```

### Work with an Option
<!-- tags: some none null default map and_then | task: missing -->
```rust
let «nickname»: Option<&str> = None;

let shown = «nickname».unwrap_or("no name");
let size = «nickname».map(|n| n.len());
let first = «nickname».and_then(|n| n.chars().next());
let result = «nickname».ok_or("missing");   // Option to Result

if «nickname».is_some_and(|n| n.len() > 3) {
    println!("Long");
}
```

### Define your own error
Needs `cargo add thiserror`.
<!-- tags: custom error enum thiserror from -->
```rust
use thiserror::Error;

#[derive(Debug, Error)]
enum «AppError» {
    #[error("no user with id {0}")]
    NotFound(u32),

    #[error("could not read the file")]
    Io(#[from] std::io::Error),
}

fn load(id: u32) -> Result<String, «AppError»> {
    if id == 0 {
        return Err(«AppError»::NotFound(id));
    }
    Ok(std::fs::read_to_string("user.txt")?)
}
```

### Use any error in an app
Needs `cargo add anyhow`.
<!-- tags: anyhow context main bail -->
```rust
use anyhow::{Context, Result, bail};

fn main() -> Result<()> {
    let text = std::fs::read_to_string("«config.toml»")
        .context("could not read the config")?;

    if text.is_empty() {
        bail!("the config is empty");
    }
    Ok(())
}
```

## Files and data

### Read a file
<!-- tags: open load lines bufreader fs | task: read-file -->
```rust
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    let text = fs::read_to_string("«notes.txt»")?;
    println!("{text}");

    let file = File::open("«notes.txt»")?;
    for line in BufReader::new(file).lines() {
        println!("{}", line?);
    }
    Ok(())
}
```

### Write a file
<!-- tags: save append create openoptions fs | task: write-file -->
```rust
use std::fs::{self, OpenOptions};
use std::io::{self, Write};

fn main() -> io::Result<()> {
    fs::create_dir_all("out")?;
    fs::write("out/«notes.txt»", "Hello\n")?;

    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open("out/«notes.txt»")?;
    writeln!(file, "One more line")?;
    Ok(())
}
```

### Read and write JSON
Needs `cargo add serde --features derive` and `cargo add serde_json`.
<!-- tags: serde parse serialize deserialize | task: json -->
```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
struct «User» {
    name: String,
    #[serde(default)]
    age: u32,
}

fn main() -> serde_json::Result<()> {
    let user: «User» = serde_json::from_str(r#"{"name":"Ada"}"#)?;
    let text = serde_json::to_string_pretty(&user)?;
    println!("{text}");
    Ok(())
}
```

### Work with dates
Needs `cargo add chrono`.
<!-- tags: time datetime chrono format duration now instant | task: dates -->
```rust
use chrono::{Duration, NaiveDate, Utc};

let now = Utc::now();
println!("{}", now.format("%Y-%m-%d %H:%M"));

let later = now + Duration::days(«7»);
let start = NaiveDate::parse_from_str("2026-01-01", "%Y-%m-%d");
if let Ok(start) = start {
    println!("{}", (now.date_naive() - start).num_days());
}
```

### Read an environment variable
<!-- tags: env config secret var | task: env -->
```rust
use std::env;

let port = env::var("«PORT»").unwrap_or_else(|_| "3000".into());

let Ok(key) = env::var("API_KEY") else {
    eprintln!("API_KEY is not set");
    std::process::exit(1);
};
```

### Query a database
Needs `cargo add sqlx --features runtime-tokio,sqlite` and `cargo add tokio --features full`.
<!-- tags: sql sqlite postgres sqlx select insert | task: database -->
```rust
use sqlx::{FromRow, SqlitePool};

#[derive(Debug, FromRow)]
struct User {
    id: i64,
    name: String,
}

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let pool = SqlitePool::connect("sqlite:«app.db»").await?;

    sqlx::query("INSERT INTO «users» (name) VALUES (?)")
        .bind("Ada")
        .execute(&pool)
        .await?;

    let users: Vec<User> =
        sqlx::query_as("SELECT id, name FROM «users» WHERE name = ?")
            .bind("Ada")
            .fetch_all(&pool)
            .await?;
    println!("{users:?}");
    Ok(())
}
```

## Async and threads

### Call an API
Needs `reqwest` with the `json` feature, `serde` with `derive`, and `tokio` with `full`.
<!-- tags: http request get post fetch reqwest rest | task: http-get -->
```rust
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct User {
    name: String,
}

#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let users: Vec<User> =
        reqwest::get("«https://api.example.com/users»")
            .await?
            .error_for_status()?
            .json()
            .await?;
    println!("{users:?}");
    Ok(())
}
```

### Build a small web server
Needs `axum`, `serde` with `derive`, and `tokio` with `full`.
<!-- tags: server axum route api endpoint rest | task: http-server -->
```rust
use axum::{Json, Router, extract::Path, routing::get};
use serde::Serialize;

#[derive(Serialize)]
struct User {
    id: u32,
}

async fn read_user(Path(id): Path<u32>) -> Json<User> {
    Json(User { id })
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/", get(|| async { "Hello" }))
        .route("/«users»/{id}", get(read_user));

    let listener = tokio::net::TcpListener::bind("127.0.0.1:«3000»")
        .await
        .unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

### Run async tasks together
Needs `cargo add tokio --features full`.
<!-- tags: tokio join spawn await concurrent parallel | task: async -->
```rust
use std::time::Duration;
use tokio::time::sleep;

async fn «fetch»(n: u32) -> u32 {
    sleep(Duration::from_secs(1)).await;
    n * 2
}

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(«fetch»(1), «fetch»(2));
    println!("{a} {b}");     // after 1 second, not 2

    let job = tokio::spawn(«fetch»(3));
    println!("{}", job.await.unwrap());
}
```

### Threads and shared data
<!-- tags: thread spawn arc mutex channel mpsc parallel -->
```rust
use std::sync::{Arc, Mutex, mpsc};
use std::thread;

let «total» = Arc::new(Mutex::new(0));
let mut handles = Vec::new();

for n in 1..=4 {
    let «total» = Arc::clone(&«total»);
    handles.push(thread::spawn(move || {
        *«total».lock().unwrap() += n;
    }));
}
for handle in handles {
    handle.join().unwrap();
}
println!("{}", *«total».lock().unwrap());   // 10

let (tx, rx) = mpsc::channel();
thread::spawn(move || tx.send("done").unwrap());
println!("{}", rx.recv().unwrap());
```

## Tools

### Start a project with Cargo
<!-- tags: cargo new add build run check clippy fmt | task: new-project -->
```sh
cargo new «my_app»
cargo add serde --features derive
cargo run
cargo check
cargo clippy
cargo fmt
cargo build --release
```

### Write a test
Run it with `cargo test`.
<!-- tags: unit test assert assert_eq should_panic | task: test -->
```rust
pub fn «add»(a: i32, b: i32) -> i32 {
    a + b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn it_adds() {
        assert_eq!(«add»(2, 2), 4);
    }

    #[test]
    #[should_panic]
    fn it_panics() {
        let empty: Vec<i32> = vec![];
        let _ = empty[0];
    }
}
```

### Read command-line arguments
Needs `cargo add clap --features derive`.
<!-- tags: clap cli args terminal parser | task: cli-args -->
```rust
use clap::Parser;

/// «Resize images»
#[derive(Parser)]
struct Args {
    path: String,

    #[arg(long, default_value_t = 10)]
    limit: u32,

    #[arg(short, long)]
    verbose: bool,
}

fn main() {
    let args = Args::parse();
    println!("{} {} {}", args.path, args.limit, args.verbose);
}
```

### Run another program
<!-- tags: command process shell execute output | task: run-command -->
```rust
use std::process::Command;

let output = Command::new("«git»")
    .arg("--version")
    .output()
    .expect("could not start the program");

if output.status.success() {
    println!("{}", String::from_utf8_lossy(&output.stdout));
}
```
