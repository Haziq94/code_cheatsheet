---
id: python
order: 4
color: "#FFD43B"
ink: "#1c1c1e"
name: Python
version: 3.11+
lang: python
file: main.py
aliases: python python3 py
---

## Basics

### Print and read input
<!-- tags: hello world output input console | task: print -->
```python
print("Hello, «World»!")
print("a", "b", sep=", ", end="\n")

name = input("Your name: ")
print(f"Hi {name}")
```

### Variables and types
<!-- tags: string int float bool none assign convert cast | task: variables -->
```python
«name» = "Ada"
age = 36
price = 9.99
active = True
nothing = None

number = int("42")
text = str(42)
print(type(«name»), isinstance(age, int))
```

### Run code only as a script
<!-- tags: main entry point __name__ import -->
```python
def «main»() -> None:
    print("Running")


if __name__ == "__main__":
    «main»()
```

### Operators worth knowing
<!-- tags: floor divide modulo power walrus chained in is -->
```python
7 // 2          # 3, whole division
7 % 2           # 1, remainder
2 ** 10         # 1024
0 < x < 10      # chained comparison
"a" in "cat"    # True
x is None       # check for None with "is"
name = user_name or "Guest"

if (n := len(items)) > 10:
    print(f"{n} is too many")
```

## Strings

### Put values in a string
<!-- tags: fstring format interpolate decimals pad | task: string-format -->
```python
«name», total = "Ada", 1234.5

f"Hi {«name»}"
f"{total:,.2f}"     # 1,234.50
f"{0.256:.1%}"      # 25.6%
f"{7:03}"           # 007
f"{«name»:>10}"       # right-aligned, 10 wide
f"{total=}"         # total=1234.5, for debugging
```

### Split and join
<!-- tags: list csv separator lines | task: split-join -->
```python
parts = "red,green,blue".split("«,»")
line = " | ".join(parts)

rows = text.splitlines()
key, _, value = "size=10".partition("=")
```

### Change and search text
<!-- tags: replace strip upper lower find startswith slice -->
```python
text = "  Hello World  "

text.strip()
text.lower()
text.replace("World", "«Ada»")
"World" in text
text.startswith("http")
text.find("World")      # -1 if absent

s = "abcdef"
s[0], s[-1], s[1:4], s[::-1]   # a, f, bcd, fedcba
```

### Match a pattern
<!-- tags: regex regexp re findall sub | task: regex -->
```python
import re

m = re.search(r"(?P<year>\d{4})-(?P<month>\d{2})", text)
if m:
    print(m["year"], m["month"])

tags = re.findall(r"#\w+", text)
clean = re.sub(r"\s+", " ", text)
```

## Collections

### Lists
<!-- tags: array append pop insert remove slice | task: list -->
```python
«items» = ["a", "b"]
«items».append("c")
«items».insert(0, "z")
«items».extend(["d", "e"])

last = «items».pop()
«items».remove("a")      # the first match
first_two = «items»[:2]
total = len(«items»)
```

### Dictionaries
<!-- tags: map hash key value object get | task: dictionary -->
```python
«user» = {"name": "Ada", "age": 36}
«user»["email"] = "ada@example.com"

«user».get("city", "unknown")   # no error if missing
age = «user».pop("age")

if "name" in «user»:
    print(«user»["name"])

for key, value in «user».items():
    print(key, value)

merged = «user» | {"role": "admin"}
```

### Transform and filter
<!-- tags: comprehension map filter sum any all | task: map-filter -->
```python
«prices» = [5, 12, 30]

doubled = [p * 2 for p in «prices»]
cheap = [p for p in «prices» if p < 20]
by_name = {u["name"]: u for u in users}
total = sum(«prices»)

any(p > 20 for p in «prices»)
all(p > 0 for p in «prices»)
```

### Sort
<!-- tags: order sorted key reverse min max | task: sort -->
```python
numbers.sort()                        # in place
newest = sorted(numbers, reverse=True)   # a new list

«users».sort(key=lambda u: u["«age»"])
oldest = max(«users», key=lambda u: u["«age»"])

# by last name, then first name
«users».sort(key=lambda u: (u["last"], u["first"]))
```

### Sets and tuples
<!-- tags: unique union intersection unpack immutable -->
```python
a = {1, 2, 3}
b = {3, 4}
a | b        # union
a & b        # in both
a - b        # only in a
unique = list(set(«items»))

point = (3, 4)
x, y = point
first, *rest = [1, 2, 3]
```

### Count and group
<!-- tags: counter defaultdict collections frequency -->
```python
from collections import Counter, defaultdict

counts = Counter("banana")
counts.most_common(2)      # [('a', 3), ('n', 2)]

groups = defaultdict(list)
for user in «users»:
    groups[user["city"]].append(user)
```

## Control flow

### If and else
<!-- tags: condition elif ternary branch | task: if -->
```python
if «age» >= 18:
    print("Adult")
elif «age» >= 13:
    print("Teen")
else:
    print("Child")

label = "Adult" if «age» >= 18 else "Minor"
```

### Loop over items
<!-- tags: for while enumerate zip range break continue iterate | task: loop -->
```python
for item in «items»:
    print(item)

for i, item in enumerate(«items», start=1):
    print(i, item)

for name, score in zip(names, scores):
    print(name, score)

for n in range(0, 10, 2):
    print(n)            # 0, 2, 4, 6, 8

while queue:
    task = queue.pop()
```

### Match a value
<!-- tags: switch case structural pattern | task: match -->
```python
match «command».split():
    case ["go", direction]:
        print(f"Going {direction}")
    case ["quit" | "exit"]:
        print("Bye")
    case _:
        print("Unknown")
```

## Functions

### Write a function
<!-- tags: def return default arguments type hints keyword | task: function -->
```python
def «greet»(name: str, title: str | None = None) -> str:
    """Return a polite greeting."""
    return f"{title} {name}" if title else name


«greet»("Ada")
«greet»("Ada", title="Dr")
```

### Accept any number of arguments
<!-- tags: args kwargs variadic star unpack -->
```python
def «report»(*values: int, **options: str) -> None:
    print(sum(values), options)


«report»(1, 2, 3, unit="kg")
«report»(*[4, 5], **{"unit": "cm"})
```

### Default to an empty list safely
A default value is created once and shared between calls.
<!-- tags: mutable default bug gotcha -->
```python
def «add_item»(item: str, items: list[str] | None = None):
    items = items if items is not None else []
    items.append(item)
    return items
```

### Wrap a function with a decorator
<!-- tags: decorator wraps timing cache functools -->
```python
import time
from functools import cache, wraps


def «timed»(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(func.__name__, time.perf_counter() - start)
    return wrapper


@«timed»
def work(): ...


@cache                      # remember past results
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

### Generate values one at a time
<!-- tags: yield generator lazy iterator memory -->
```python
def «read_lines»(path: str):
    with open(path, encoding="utf-8") as file:
        for line in file:
            yield line.rstrip("\n")


total = sum(len(line) for line in «read_lines»("big.log"))
```

## Classes

### Write a class
<!-- tags: object oop init self property method | task: class -->
```python
class «User»:
    def __init__(self, name: str, age: int = 0) -> None:
        self.name = name
        self._age = age

    @property
    def is_adult(self) -> bool:
        return self._age >= 18

    def __repr__(self) -> str:
        return f"«User»({self.name!r})"


user = «User»("Ada", 36)
print(user.is_adult)
```

### Data classes
Writes `__init__`, `__repr__` and `==` for you.
<!-- tags: dataclass struct record frozen field -->
```python
from dataclasses import dataclass, field


@dataclass
class «Product»:
    name: str
    price: float = 0.0
    tags: list[str] = field(default_factory=list)


@dataclass(frozen=True)
class Point:
    x: int
    y: int
```

### Inherit and override
<!-- tags: extends super abstract abc subclass | task: interface -->
```python
from abc import ABC, abstractmethod


class «Shape»(ABC):
    @abstractmethod
    def area(self) -> float: ...


class Square(«Shape»):
    def __init__(self, side: float) -> None:
        super().__init__()
        self.side = side

    def area(self) -> float:
        return self.side ** 2
```

### Enums
<!-- tags: enumeration constant strenum auto | task: enum -->
```python
from enum import StrEnum


class «Status»(StrEnum):
    DRAFT = "draft"
    LIVE = "live"


status = «Status»("live")        # ValueError if unknown
print(status.name, status.value)
```

## Errors

### Catch an error
<!-- tags: exception try except finally raise | task: errors -->
```python
try:
    value = int(«text»)
except ValueError as err:
    print(f"Not a number: {err}")
except (KeyError, IndexError):
    raise
else:
    print("Worked", value)
finally:
    print("Always runs")
```

### Raise your own exception
<!-- tags: custom throw error from -->
```python
class «OutOfStock»(Exception):
    """Nothing left to sell."""


def reserve(stock: dict[str, int], sku: str) -> None:
    try:
        left = stock[sku]
    except KeyError as err:
        raise «OutOfStock»(f"No such item: {sku}") from err
    if left < 1:
        raise «OutOfStock»(sku)
```

### Log what happens
<!-- tags: logging debug info warning print -->
```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)
log = logging.getLogger(__name__)

log.info("Started %s", «job_name»)
try:
    1 / 0
except ZeroDivisionError:
    log.exception("Failed")   # includes the traceback
```

## Files and data

### Read a file
<!-- tags: open load lines pathlib with | task: read-file -->
```python
from pathlib import Path

text = Path("«notes.txt»").read_text(encoding="utf-8")

with open("«notes.txt»", encoding="utf-8") as file:
    for line in file:
        print(line.rstrip())
```

### Write a file
<!-- tags: save append create mkdir pathlib | task: write-file -->
```python
from pathlib import Path

path = Path("out/«notes.txt»")
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text("Hello\n", encoding="utf-8")

with path.open("a", encoding="utf-8") as file:
    file.write("One more line\n")
```

### Work with folders and paths
<!-- tags: pathlib glob directory exists list join -->
```python
from pathlib import Path

folder = Path("«data»")
file = folder / "2026" / "report.csv"

file.exists(), file.name, file.stem, file.suffix

for path in folder.rglob("*.csv"):
    print(path, path.stat().st_size)
```

### Read and write JSON
<!-- tags: parse dumps loads load dump | task: json -->
```python
import json

data = json.loads('{"name": "Ada"}')
text = json.dumps(data, indent=2, ensure_ascii=False)

with open("«data.json»", encoding="utf-8") as file:
    data = json.load(file)

with open("«data.json»", "w", encoding="utf-8") as file:
    json.dump(data, file, indent=2)
```

### Read and write CSV
<!-- tags: spreadsheet rows dictreader dictwriter -->
```python
import csv

with open("«data.csv»", newline="", encoding="utf-8") as file:
    rows = list(csv.DictReader(file))

with open("out.csv", "w", newline="", encoding="utf-8") as file:
    writer = csv.DictWriter(file, fieldnames=["name", "age"])
    writer.writeheader()
    writer.writerows(rows)
```

### Work with dates
On Windows, run `pip install tzdata` once so time zones are found.
<!-- tags: time datetime format parse timezone timedelta now | task: dates -->
```python
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

now = datetime.now(ZoneInfo("«UTC»"))
print(now.strftime("%Y-%m-%d %H:%M"))
print(now.isoformat())

next_week = now + timedelta(days=7)
start = datetime.fromisoformat("2026-01-01T09:00:00+00:00")
print((now - start).days)
```

### Read an environment variable
<!-- tags: os environ config secret dotenv | task: env -->
```python
import os

key = os.environ["«API_KEY»"]            # error if missing
debug = os.environ.get("DEBUG", "0") == "1"
```

### Query a database
Pass values separately with `?`. Never build SQL with an f-string.
<!-- tags: sqlite sql select insert sqlite3 injection | task: database -->
```python
import sqlite3

db = sqlite3.connect("«app.db»")
db.row_factory = sqlite3.Row

with db:    # commits, or rolls back on an error
    db.execute(
        "CREATE TABLE IF NOT EXISTS «users» "
        "(id INTEGER PRIMARY KEY, name TEXT)"
    )
    db.execute("INSERT INTO «users» (name) VALUES (?)", ("Ada",))

rows = db.execute(
    "SELECT * FROM «users» WHERE name = ?", ("Ada",)
).fetchall()
print(rows[0]["name"])
db.close()
```

## Web and async

### Call an API
Needs `pip install requests`.
<!-- tags: http request get post fetch rest requests | task: http-get -->
```python
import requests

res = requests.get(
    "«https://api.example.com/users»",
    params={"page": 1},
    timeout=10,
)
res.raise_for_status()
users = res.json()

requests.post(
    "«https://api.example.com/users»",
    json={"name": "Ada"},
    timeout=10,
)
```

### Build a small API
Needs `pip install "fastapi[standard]"`. Start it with `fastapi dev main.py`.
<!-- tags: server fastapi route endpoint rest | task: http-server -->
```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()
«users»: dict[int, dict] = {}


class NewUser(BaseModel):
    name: str


@app.get("/«users»/{user_id}")
def read_user(user_id: int):
    if user_id not in «users»:
        raise HTTPException(404, "No such user")
    return «users»[user_id]


@app.post("/«users»", status_code=201)
def create_user(user: NewUser):
    «users»[len(«users») + 1] = user.model_dump()
    return user
```

### Run tasks at the same time
<!-- tags: asyncio await concurrent parallel taskgroup gather | task: async -->
```python
import asyncio


async def «fetch»(n: int) -> int:
    await asyncio.sleep(1)
    return n * 2


async def main() -> None:
    async with asyncio.TaskGroup() as group:
        a = group.create_task(«fetch»(1))
        b = group.create_task(«fetch»(2))
    print(a.result(), b.result())   # after 1 second, not 2


asyncio.run(main())
```

### Escape HTML
<!-- tags: xss security html unescape | task: escape-html -->
```python
from html import escape

safe = escape("«<b>hi</b>»")   # &lt;b&gt;hi&lt;/b&gt;
```

### Hash and check a password
<!-- tags: scrypt hashlib security login salt | task: password -->
```python
import hashlib
import hmac
import os


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    key = hashlib.scrypt(
        password.encode(), salt=salt, n=2**14, r=8, p=5
    )
    return f"{salt.hex()}:{key.hex()}"


def check_password(password: str, saved: str) -> bool:
    salt, key = (bytes.fromhex(p) for p in saved.split(":"))
    test = hashlib.scrypt(
        password.encode(), salt=salt, n=2**14, r=8, p=5
    )
    return hmac.compare_digest(test, key)
```

## Tools

### Start a project
On Windows, activate with `.venv\Scripts\activate`.
<!-- tags: venv virtual environment pip install requirements | task: new-project -->
```sh
python -m venv .venv
source .venv/bin/activate
pip install «requests»
pip freeze > requirements.txt
pip install -r requirements.txt
```

### Write a test
Needs `pip install pytest`. Run it with `pytest`.
<!-- tags: pytest unit assert testing parametrize fixture | task: test -->
```python
import pytest


@pytest.mark.parametrize(
    ("a", "b", "expected"),
    [(1, 2, 3), (0, 0, 0)],
)
def test_«add»(a, b, expected):
    assert a + b == expected


def test_error():
    with pytest.raises(ValueError):
        int("nope")
```

### Read command-line arguments
<!-- tags: argparse cli script argv terminal | task: cli-args -->
```python
import argparse

parser = argparse.ArgumentParser(description="«Resize images»")
parser.add_argument("path")
parser.add_argument("--limit", type=int, default=10)
parser.add_argument("-v", "--verbose", action="store_true")
args = parser.parse_args()

print(args.path, args.limit, args.verbose)
```

### Run another program
<!-- tags: subprocess shell command execute | task: run-command -->
```python
import subprocess

result = subprocess.run(
    ["«git»", "--version"],
    capture_output=True, text=True, check=True,
)
print(result.stdout)
```
