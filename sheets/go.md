---
id: go
order: 11
color: "#00ADD8"
ink: "#1c1c1e"
name: Go
version: 1.23+
lang: go
file: main.go
aliases: go golang
---

## Basics

### Print output
Snippets list every import they need, except `fmt`.
<!-- tags: fmt println printf hello world main package debug | task: print -->
```go
package main

import "fmt"

func main() {
	fmt.Println("Hello, «World»!")

	user := struct{ Name string }{"Ada"}
	fmt.Printf("%v\n", user)  // {Ada}
	fmt.Printf("%+v\n", user) // {Name:Ada}, for debugging
}
```

### Variables and types
Go does not build while a variable or import is unused.
<!-- tags: var const int string float bool convert short declare | task: variables -->
```go
var «name» string = "Ada"
age := 36 // short form, inside functions only
price := 9.99
active := true
var count int // starts at 0
const limit = 100

total := float64(age) * price
fmt.Println(«name», active, count, limit, total)
```

### Convert text and numbers
<!-- tags: strconv atoi itoa parse int float string bool cast -->
```go
import "strconv"

n, err := strconv.Atoi("«42»")
if err != nil {
	return err
}
text := strconv.Itoa(n + 1)
price, _ := strconv.ParseFloat("9.99", 64)
yes, _ := strconv.ParseBool("true")

fmt.Println(text, price, yes)
```

### Change a value through a pointer
<!-- tags: pointer address dereference nil ampersand star -->
```go
func «addOne»(n *int) {
	*n++
}

count := 1
«addOne»(&count)     // pass the address
fmt.Println(count) // 2

var user *User // nil until you set it
if user == nil {
	user = &User{Name: "Ada"}
}
fmt.Println(user.Name)
```

## Text

### Put values in a string
<!-- tags: sprintf format interpolate decimals pad verb | task: string-format -->
```go
«name», total := "Ada", 1234.5

fmt.Sprintf("Hi %s", «name»)
fmt.Sprintf("%q", «name»)      // "Ada", with quotes
fmt.Sprintf("%.2f", total)   // 1234.50
fmt.Sprintf("%03d", 7)       // 007
fmt.Sprintf("%-10s|", «name»)  // Ada       |
fmt.Sprintf("%5.1f%%", 25.6) // " 25.6%"
fmt.Sprintf("%T", total)     // float64
```

### Split and join
<!-- tags: strings split join fields csv separator cut | task: split-join -->
```go
import "strings"

parts := strings.Split("red,green,blue", "«,»")
line := strings.Join(parts, " | ")
words := strings.Fields("  many   spaces ") // [many spaces]
key, value, found := strings.Cut("size=10", "=")

fmt.Println(line, words, key, value, found)
```

### Change and search text
<!-- tags: replace trim upper lower contains prefix suffix index builder -->
```go
import "strings"

text := "  Hello World  "
strings.TrimSpace(text) // "Hello World"
strings.ToUpper(text)
strings.ReplaceAll(text, "World", "«Ada»")
strings.Contains(text, "World")              // true
strings.HasPrefix("https://go.dev", "https") // true
strings.Index(text, "World")                 // 8, or -1

var out strings.Builder // for many pieces
for i := range 3 {
	fmt.Fprintf(&out, "%d ", i)
}
fmt.Println(out.String())
```

### Letters and bytes
`len` counts bytes, and a letter like é takes two.
<!-- tags: rune unicode utf8 length character reverse substring -->
```go
import "unicode/utf8"

text := "«héllo»"
len(text)                    // 6
utf8.RuneCountInString(text) // 5

for i, letter := range text {
	fmt.Println(i, string(letter))
}

letters := []rune(text)
fmt.Println(string(letters[:2])) // hé
```

### Match a pattern
<!-- tags: regex regexp find replace groups mustcompile | task: regex -->
```go
import "regexp"

var datePattern = regexp.MustCompile(`(\d{4})-(\d{2})`)

if m := datePattern.FindStringSubmatch(«text»); m != nil {
	fmt.Println("year", m[1], "month", m[2])
}

spaces := regexp.MustCompile(`\s+`)
clean := spaces.ReplaceAllString(«text», " ")
fmt.Println(clean, datePattern.MatchString(«text»))
```

## Lists and maps

### Lists
<!-- tags: slice array append remove insert contains copy length | task: list -->
```go
import "slices"

«items» := []string{"a", "b"}
«items» = append(«items», "c", "d")
«items» = slices.Insert(«items», 0, "z")
«items» = slices.Delete(«items», 1, 2) // remove index 1

first, last := «items»[0], «items»[len(«items»)-1]
part := «items»[1:3] // shares the same memory
own := slices.Clone(«items»)

fmt.Println(first, last, part, own, slices.Contains(«items», "c"))
```

### Dictionaries
<!-- tags: map key value delete exists comma ok lookup | task: dictionary -->
```go
«ages» := map[string]int{"Ada": 36, "Sam": 20}
«ages»["Kim"] = 41
delete(«ages», "Sam")

if age, ok := «ages»["Ada"]; ok {
	fmt.Println("Ada is", age)
}

for name, age := range «ages» { // in random order
	fmt.Println(name, age)
}
fmt.Println(len(«ages»))
```

### Transform and filter
Go has no `map` or `filter` for lists, so write a loop.
<!-- tags: map filter reduce sum loop slice transform | task: map-filter -->
```go
«prices» := []float64{5, 12, 30}

doubled := make([]float64, 0, len(«prices»))
var cheap []float64
var total float64

for _, p := range «prices» {
	doubled = append(doubled, p*2)
	if p < 20 {
		cheap = append(cheap, p)
	}
	total += p
}
fmt.Println(doubled, cheap, total)
```

### Sort
<!-- tags: order slices sortfunc compare descending maps keys | task: sort -->
```go
import (
	"cmp"
	"maps"
	"slices"
)

slices.Sort(numbers)
slices.SortFunc(numbers, func(a, b int) int { return b - a })

// by age, then by name
slices.SortFunc(«users», func(a, b User) int {
	return cmp.Or(
		cmp.Compare(a.Age, b.Age),
		cmp.Compare(a.Name, b.Name),
	)
})

names := slices.Sorted(maps.Keys(ages))
```

## Control flow

### If and else
There is no `?:` in Go.
<!-- tags: condition else branch short statement scope | task: if -->
```go
if «age» >= 18 {
	fmt.Println("Adult")
} else if «age» >= 13 {
	fmt.Println("Teen")
} else {
	fmt.Println("Child")
}

// n exists only inside this if
if n := len(items); n > 10 {
	fmt.Println(n, "is too many")
}
```

### Loop over items
`for` is the only loop.
<!-- tags: for range while break continue index iterate | task: loop -->
```go
for i, item := range «items» {
	fmt.Println(i, item)
}

for i := range 5 { // 0 to 4
	fmt.Println(i)
}

for i := 10; i > 0; i -= 2 {
	if i == 4 {
		break
	}
}

for count < 3 { // like while
	count++
}
```

### Match a value
Cases do not fall through, so there is no `break`.
<!-- tags: switch case default condition | task: match -->
```go
switch «status» {
case 200, 201:
	fmt.Println("OK")
case 404:
	fmt.Println("Not found")
default:
	fmt.Println("Unknown")
}

switch { // a tidy if and else
case age >= 18:
	fmt.Println("Adult")
default:
	fmt.Println("Minor")
}
```

### Clean up with defer
It runs when the function ends, also after an error.
<!-- tags: defer close file unlock finally order -->
```go
import (
	"bufio"
	"os"
)

func «readFirst»(path string) (string, error) {
	file, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)
	scanner.Scan()
	return scanner.Text(), scanner.Err()
}
```

## Functions

### Write a function
<!-- tags: func return multiple values variadic closure arguments | task: function -->
```go
import "errors"

func «greet»(title, name string) string {
	return title + " " + name
}

func divide(a, b float64) (float64, error) {
	if b == 0 {
		return 0, errors.New("cannot divide by zero")
	}
	return a / b, nil
}

func sum(numbers ...int) int {
	total := 0
	for _, n := range numbers {
		total += n
	}
	return total
}

fmt.Println(«greet»("Dr", "Ada"), sum(1, 2, 3))
```

### Return a function
<!-- tags: closure anonymous func callback counter state -->
```go
func «counter»() func() int {
	n := 0
	return func() int {
		n++
		return n
	}
}

next := «counter»()
fmt.Println(next(), next()) // 1 2
```

### Write code for any type
<!-- tags: generics type parameter constraint any comparable ordered | task: generics -->
```go
func «Map»[T, U any](items []T, change func(T) U) []U {
	out := make([]U, len(items))
	for i, item := range items {
		out[i] = change(item)
	}
	return out
}

type Number interface {
	~int | ~float64
}

func Sum[T Number](items []T) T {
	var total T
	for _, item := range items {
		total += item
	}
	return total
}

lengths := «Map»([]string{"a", "bb"}, func(s string) int { return len(s) })
fmt.Println(Sum(lengths)) // 3
```

## Structs and interfaces

### Write a struct with methods
Use a pointer receiver, `*User`, when a method changes the value.
<!-- tags: class object type method receiver constructor new | task: class -->
```go
type «User» struct {
	Name string // capital letter: visible to other packages
	age  int    // small letter: private to this package
}

func New«User»(name string, age int) *«User» {
	return &«User»{Name: name, age: age}
}

func (u «User») IsAdult() bool {
	return u.age >= 18
}

func (u *«User») Rename(name string) {
	u.Name = name
}

user := New«User»("Ada", 36)
user.Rename("Ada L.")
fmt.Println(user.Name, user.IsAdult())
```

### Share behaviour with an interface
A type fits an interface when it has the methods. You do not declare it.
<!-- tags: interface implement polymorphism stringer duck typing | task: interface -->
```go
import "math"

type «Shape» interface {
	Area() float64
}

type Square struct{ Side float64 }
type Circle struct{ Radius float64 }

func (s Square) Area() float64 { return s.Side * s.Side }
func (c Circle) Area() float64 { return math.Pi * c.Radius * c.Radius }

shapes := []«Shape»{Square{2}, Circle{1}}
for _, shape := range shapes {
	fmt.Printf("%.2f\n", shape.Area())
}
```

### Build a type from another type
<!-- tags: embed embedding composition inheritance extends -->
```go
type «Animal» struct {
	Name string
}

func (a «Animal») Hello() string { return "I am " + a.Name }

type Dog struct {
	«Animal» // Dog gets its fields and methods
	Breed  string
}

dog := Dog{«Animal»: «Animal»{Name: "Rex"}, Breed: "Collie"}
fmt.Println(dog.Name, dog.Hello())
```

### Find out which type you have
<!-- tags: type switch assertion any interface dynamic -->
```go
func «describe»(value any) string {
	switch v := value.(type) {
	case nil:
		return "nothing"
	case string:
		return "text: " + v
	case int, int64:
		return fmt.Sprintf("number: %d", v)
	case error:
		return "error: " + v.Error()
	default:
		return fmt.Sprintf("something else: %T", v)
	}
}

var value any = "hi"
text, ok := value.(string) // ok is false for another type
fmt.Println(text, ok, «describe»(42))
```

### Allow only certain values
<!-- tags: enum iota const constants string stringer | task: enum -->
```go
type «Status» int

const (
	Draft    «Status» = iota // 0
	Live                   // 1
	Archived               // 2
)

func (s «Status») String() string {
	return [...]string{"draft", "live", "archived"}[s]
}

fmt.Println(Live) // live
```

## Errors

### Handle an error
Errors are ordinary values. Check them right after the call.
<!-- tags: err nil return wrap fmt errorf log fatal | task: errors -->
```go
import (
	"errors"
	"log"
	"os"
)

func «loadConfig»(path string) ([]byte, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("load config: %w", err)
	}
	return data, nil
}

data, err := «loadConfig»("«app.json»")
if errors.Is(err, os.ErrNotExist) {
	fmt.Println("There is no config yet")
} else if err != nil {
	log.Fatal(err)
}
fmt.Println(len(data))
```

### Make your own errors
<!-- tags: custom error type errors.as errors.is sentinel throw -->
```go
import "errors"

var ErrEmpty = errors.New("the name is empty")

type «NotFoundError» struct{ ID int }

func (e *«NotFoundError») Error() string {
	return fmt.Sprintf("no user %d", e.ID)
}

func find(id int) error {
	return fmt.Errorf("find: %w", &«NotFoundError»{ID: id})
}

err := find(7)
var missing *«NotFoundError»
if errors.As(err, &missing) {
	fmt.Println("missing id", missing.ID)
}
fmt.Println(errors.Is(err, ErrEmpty)) // false
```

### Handle a missing value
<!-- tags: nil zero value comma ok optional pointer default cmp.or | task: missing -->
```go
import "cmp"

type «User» struct {
	Name     string
	Nickname *string // nil means "not set"
}

user := «User»{Name: "Ada"}
if user.Nickname != nil {
	fmt.Println(*user.Nickname)
}

age, ok := ages["Sam"]       // ok is false if absent
city := cmp.Or("", "London") // the first that is not empty
fmt.Println(age, ok, city)
```

## Files and data

### Read a file
<!-- tags: os readfile scanner lines open bufio | task: read-file -->
```go
import (
	"bufio"
	"log"
	"os"
)

data, err := os.ReadFile("«notes.txt»")
if err != nil {
	log.Fatal(err)
}
fmt.Println(string(data))

// line by line, for large files
file, err := os.Open("«notes.txt»")
if err != nil {
	log.Fatal(err)
}
defer file.Close()

scanner := bufio.NewScanner(file)
for scanner.Scan() {
	fmt.Println(scanner.Text())
}
if err := scanner.Err(); err != nil {
	log.Fatal(err)
}
```

### Write a file
<!-- tags: os writefile append create mkdirall save | task: write-file -->
```go
import (
	"log"
	"os"
)

if err := os.MkdirAll("out", 0o755); err != nil {
	log.Fatal(err)
}
err := os.WriteFile("out/«notes.txt»", []byte("Hello\n"), 0o644)
if err != nil {
	log.Fatal(err)
}

// add to the end
flags := os.O_APPEND | os.O_CREATE | os.O_WRONLY
file, err := os.OpenFile("out/«notes.txt»", flags, 0o644)
if err != nil {
	log.Fatal(err)
}
defer file.Close()
fmt.Fprintln(file, "One more line")
```

### Work with folders and paths
<!-- tags: filepath join walkdir readdir exists remove ext base -->
```go
import (
	"errors"
	"io/fs"
	"os"
	"path/filepath"
)

file := filepath.Join("«data»", "2026", "report.csv")
filepath.Base(file) // report.csv
filepath.Ext(file)  // .csv

if _, err := os.Stat(file); errors.Is(err, os.ErrNotExist) {
	fmt.Println("missing")
}

err := filepath.WalkDir("«data»",
	func(path string, entry fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if !entry.IsDir() {
			fmt.Println(path)
		}
		return nil
	})
```

### Read and write JSON
Only fields that start with a capital letter are included.
<!-- tags: marshal unmarshal encoding tags struct parse omitempty | task: json -->
```go
import (
	"encoding/json"
	"log"
)

type «User» struct {
	ID    int    `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email,omitempty"`
}

var user «User»
text := `{"id": 1, "name": "Ada"}`
if err := json.Unmarshal([]byte(text), &user); err != nil {
	log.Fatal(err)
}

out, err := json.MarshalIndent(user, "", "  ")
if err != nil {
	log.Fatal(err)
}
fmt.Println(string(out))
```

### Work with dates
The layout is always this moment: 2006-01-02 15:04:05.
<!-- tags: time now format parse duration add timezone since | task: dates -->
```go
import (
	"log"
	"time"
)

now := time.Now()
fmt.Println(now.Format("2006-01-02 15:04"))
fmt.Println(now.UTC().Format(time.RFC3339))

start, err := time.Parse("2006-01-02", "«2026-01-15»")
if err != nil {
	log.Fatal(err)
}
next := start.AddDate(0, 0, 7)
days := now.Sub(start).Hours() / 24
fmt.Println(next.Weekday(), int(days), now.After(start))

time.Sleep(200 * time.Millisecond)
```

### Read an environment variable
<!-- tags: os getenv lookupenv config secret default | task: env -->
```go
import (
	"log"
	"os"
)

key, ok := os.LookupEnv("«API_KEY»")
if !ok {
	log.Fatal("Set «API_KEY» first")
}

port := os.Getenv("PORT") // empty if missing
if port == "" {
	port = "3000"
}
fmt.Println(len(key), port)
```

### Query a database
Needs `go get modernc.org/sqlite`. Pass values with `?`, never inside the SQL text.
<!-- tags: sql sqlite postgres select insert rows scan injection | task: database -->
```go
import (
	"database/sql"

	_ "modernc.org/sqlite"
)

db, err := sql.Open("sqlite", "«app.db»")
if err != nil {
	return err
}
defer db.Close()

_, err = db.Exec("INSERT INTO «users» (name) VALUES (?)", "Ada")
if err != nil {
	return err
}

rows, err := db.Query("SELECT id, name FROM «users» WHERE id > ?", 0)
if err != nil {
	return err
}
defer rows.Close()

for rows.Next() {
	var id int
	var name string
	if err := rows.Scan(&id, &name); err != nil {
		return err
	}
	fmt.Println(id, name)
}
return rows.Err()
```

## At the same time

### Run tasks at the same time
<!-- tags: goroutine waitgroup concurrent parallel sync | task: async -->
```go
import (
	"sync"
	"time"
)

func «fetch»(id int) string {
	time.Sleep(100 * time.Millisecond)
	return fmt.Sprint("item ", id)
}

ids := []int{1, 2, 3}
results := make([]string, len(ids))

var wg sync.WaitGroup
for i, id := range ids {
	wg.Add(1)
	go func() {
		defer wg.Done()
		results[i] = «fetch»(id) // each writes its own slot
	}()
}
wg.Wait()
fmt.Println(results)
```

### Send values between goroutines
<!-- tags: channel worker pool queue close range buffered -->
```go
import "sync"

jobs := make(chan int)
results := make(chan int)

var wg sync.WaitGroup
for range «3» { // workers
	wg.Add(1)
	go func() {
		defer wg.Done()
		for n := range jobs {
			results <- n * n
		}
	}()
}

go func() {
	for n := range 10 {
		jobs <- n
	}
	close(jobs)
	wg.Wait()
	close(results)
}()

for result := range results {
	fmt.Println(result)
}
```

### Stop after a time limit
<!-- tags: context timeout cancel select done deadline -->
```go
import (
	"context"
	"time"
)

ctx, cancel := context.WithTimeout(
	context.Background(), «2»*time.Second)
defer cancel()

answer := make(chan string, 1)
go func() {
	time.Sleep(100 * time.Millisecond)
	answer <- "done"
}()

select {
case text := <-answer:
	fmt.Println(text)
case <-ctx.Done():
	fmt.Println("too slow:", ctx.Err())
}
```

### Protect shared data
Find mistakes with `go run -race .`
<!-- tags: mutex lock unlock race sync atomic once -->
```go
import "sync"

type «Counter» struct {
	mu     sync.Mutex
	counts map[string]int
}

func (c *«Counter») Add(key string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.counts == nil {
		c.counts = make(map[string]int)
	}
	c.counts[key]++
}

var visits «Counter»
visits.Add("home")
```

## Web

### Call an API
A 404 or 500 is not an `err`, so check the status.
<!-- tags: http request get post client timeout json rest | task: http-get -->
```go
import (
	"encoding/json"
	"net/http"
	"strings"
	"time"
)

client := &http.Client{Timeout: 10 * time.Second}

res, err := client.Get("«https://api.example.com/users»")
if err != nil {
	return err
}
defer res.Body.Close()
if res.StatusCode != http.StatusOK {
	return fmt.Errorf("unexpected status: %s", res.Status)
}

var users []User
if err := json.NewDecoder(res.Body).Decode(&users); err != nil {
	return err
}

body := strings.NewReader(`{"name": "Ada"}`)
post, err := client.Post(
	"«https://api.example.com/users»", "application/json", body)
if err != nil {
	return err
}
defer post.Body.Close()
```

### Run a web server
<!-- tags: http handlefunc servemux route path json api listen | task: http-server -->
```go
import (
	"encoding/json"
	"log"
	"net/http"
)

func readUser(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"id": r.PathValue("id"),
	})
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /«users»/{id}", readUser)

	log.Println("http://localhost:«3000»")
	log.Fatal(http.ListenAndServe("localhost:«3000»", mux))
}
```

### Run code around every request
<!-- tags: middleware handler log auth wrap next -->
```go
import (
	"log"
	"net/http"
	"time"
)

func «logRequests»(next http.Handler) http.Handler {
	return http.HandlerFunc(
		func(w http.ResponseWriter, r *http.Request) {
			start := time.Now()
			next.ServeHTTP(w, r)
			log.Println(r.Method, r.URL.Path, time.Since(start))
		})
}

mux := http.NewServeMux()
handler := «logRequests»(mux)
```

### Handle a form
<!-- tags: post formvalue validate redirect submit input | task: form -->
```go
import (
	"log"
	"net/http"
	"strings"
)

func «signup»(w http.ResponseWriter, r *http.Request) {
	email := strings.TrimSpace(r.FormValue("«email»"))
	if !strings.Contains(email, "@") {
		http.Error(w, "Enter an email address", http.StatusBadRequest)
		return
	}
	log.Println("signed up", email)
	http.Redirect(w, r, "/thanks", http.StatusSeeOther)
}
```

### Show an HTML page
`html/template` escapes values for you. `text/template` does not.
<!-- tags: template escape xss render range security | task: escape-html -->
```go
import (
	"html/template"
	"os"
)

const page = `<h1>Hi {{.Name}}</h1>
{{range .Items}}<li>{{.}}</li>{{else}}<p>Empty</p>{{end}}
`

tmpl := template.Must(template.New("page").Parse(page))
err := tmpl.Execute(os.Stdout, map[string]any{
	"Name":  "«<b>Ada</b>»", // &lt;b&gt;Ada&lt;/b&gt;
	"Items": []string{"a", "b"},
})
```

### Hash and check a password
Needs `go get golang.org/x/crypto/bcrypt`. It takes up to 72 bytes.
<!-- tags: bcrypt security login salt compare | task: password -->
```go
import "golang.org/x/crypto/bcrypt"

hash, err := bcrypt.GenerateFromPassword(
	[]byte(«password»), bcrypt.DefaultCost)
if err != nil {
	return err
}

err = bcrypt.CompareHashAndPassword(hash, []byte(«password»))
if err != nil {
	fmt.Println("Wrong password")
}
```

## Tools

### Start a project
<!-- tags: go mod init get tidy run build install module | task: new-project -->
```sh
go mod init «example.com/myapp»
go get «github.com/google/uuid»
go mod tidy              # add and remove packages to match the code

go run .
go build -o «myapp» .
go fmt ./...
go vet ./...             # find likely mistakes
```

### Write a test
Save it as `math_test.go` and run `go test ./...`
<!-- tags: testing table subtest t.run error benchmark | task: test -->
```go
package main

import "testing"

func «Add»(a, b int) int { return a + b }

func Test«Add»(t *testing.T) {
	tests := map[string]struct{ a, b, want int }{
		"small": {1, 2, 3},
		"zero":  {0, 0, 0},
	}
	for name, tt := range tests {
		t.Run(name, func(t *testing.T) {
			if got := «Add»(tt.a, tt.b); got != tt.want {
				t.Errorf("got %d, want %d", got, tt.want)
			}
		})
	}
}
```

### Read command-line arguments
<!-- tags: flag cli options args parse terminal | task: cli-args -->
```go
import (
	"flag"
	"os"
)

limit := flag.Int("limit", 10, "how many to show")
verbose := flag.Bool("v", false, "show more")
flag.Parse()

if flag.NArg() == 0 {
	fmt.Println("Usage: «resize» [-limit N] [-v] FILE...")
	os.Exit(2)
}
fmt.Println(*limit, *verbose, flag.Args())
```

### Run another program
<!-- tags: exec command shell output process | task: run-command -->
```go
import (
	"log"
	"os"
	"os/exec"
)

out, err := exec.Command("«git»", "--version").Output()
if err != nil {
	log.Fatal(err)
}
fmt.Print(string(out))

// show its output while it runs
cmd := exec.Command("«git»", "status")
cmd.Stdout = os.Stdout
cmd.Stderr = os.Stderr
if err := cmd.Run(); err != nil {
	log.Fatal(err)
}
```
