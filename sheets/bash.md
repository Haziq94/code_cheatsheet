---
id: bash
order: 10
color: "#4EAA25"
ink: "#1c1c1e"
name: Bash
version: 5+
lang: bash
file: script.sh
aliases: bash sh shell
---

## Basics

### Start a script
On Windows, use Git Bash or WSL. macOS comes with Bash 3.2, so install a newer one with `brew install bash`.
<!-- tags: shebang set strict mode run chmod executable | task: new-project -->
```bash
#!/usr/bin/env bash
set -euo pipefail   # stop at the first mistake

cd "$(dirname "$0")"
echo "Running in $PWD"

# save as «deploy».sh, then:
#   chmod +x «deploy».sh
#   ./«deploy».sh
```

### Print output
<!-- tags: echo printf hello world heredoc cat stderr | task: print -->
```bash
echo "Hello, «World»!"
printf "%s is %d years old\n" "Ada" 36
echo "Something failed" >&2       # to the error output

cat <<EOF
Hi «Ada»,
today is $(date +%F)
EOF
```

### Store a value
Put `"$name"` in quotes, or a space in the value splits it in two.
<!-- tags: variable assign quote command substitution readonly export | task: variables -->
```bash
«name»="Ada Lovelace"        # no spaces around =
echo "Hi $«name»"
echo "${«name»}_backup"

today=$(date +%F)          # save the output of a command
count=$((2 + 3))
readonly MAX=10
```

### Use a default value
<!-- tags: unset empty missing fallback parameter expansion required | task: missing -->
```bash
city="${«CITY»:-London}"      # if unset or empty
port="${1:-3000}"           # first argument, or 3000

: "${«API_KEY»:?Set «API_KEY» first}"    # stop with a message

if [[ -z "${«CITY»:-}" ]]; then
  echo "No city"
fi
```

### Do maths
Bash only knows whole numbers. Use `awk` for the rest.
<!-- tags: arithmetic add divide decimal random increment -->
```bash
a=7
b=2
echo $((a / b))                     # 3
echo $((a % b))                     # 1
echo $((a ** b))                    # 49
a=$((a + 1))

awk 'BEGIN { print 7 / 2 }'         # 3.5
echo $((RANDOM % 6 + 1))            # roll a dice
```

### Ask a question
<!-- tags: read input prompt password confirm yes no -->
```bash
read -rp "Your name: " «name»
read -rsp "Password: " password     # hides the typing
echo

read -rp "Delete everything? [y/N] " answer
if [[ "$answer" == [yY] ]]; then
  echo "Deleting"
fi
```

## Text

### Put values in a string
<!-- tags: interpolate concatenate printf pad format | task: string-format -->
```bash
«name»="Ada"
total=1234.5

echo "Hi $«name», today is $(date +%A)"
printf "%.2f\n" "$total"            # 1234.50
printf "%03d\n" 7                   # 007
printf "%-10s|%5s\n" "$«name»" 36     # lined up in columns
label=$(printf "%s-%s" "$«name»" v1)  # save it
```

### Change and cut text
<!-- tags: replace uppercase lowercase substring length trim extension basename -->
```bash
text="Hello World"
echo "${#text}"                # 11, the length
echo "${text^^}"               # HELLO WORLD
echo "${text,,}"               # hello world
echo "${text:0:5}"             # Hello
echo "${text/World/«Ada»}"       # replace the first
echo "${text//o/0}"            # replace all

file="photos/cat.jpg"
echo "${file##*/}"             # cat.jpg
echo "${file%.*}"              # photos/cat
echo "${file##*.}"             # jpg
```

### Split and join
<!-- tags: ifs read array csv separator mapfile lines | task: split-join -->
```bash
IFS="«,»" read -ra parts <<< "red,green,blue"
echo "${parts[1]}"                       # green

line=$(IFS="|"; echo "${parts[*]}")      # red|green|blue
echo "$line"

mapfile -t rows < «names.txt»             # one item per line
echo "${#rows[@]} lines"
```

### Match a pattern
Put the pattern in a variable, without quotes around it in the test.
<!-- tags: regex regexp bash_rematch test groups glob | task: regex -->
```bash
text="Released on 2026-01-15"
pattern='([0-9]{4})-([0-9]{2})'

if [[ "$text" =~ $pattern ]]; then
  echo "year ${BASH_REMATCH[1]}, month ${BASH_REMATCH[2]}"
fi

if [[ "«photo.jpg»" == *.jpg ]]; then
  echo "A picture"
fi
```

## Lists

### Add and remove items
<!-- tags: array append length index slice unset | task: list -->
```bash
«items»=("a" "b" "two words")
«items»+=("c")

echo "${«items»[0]}"           # first
echo "${«items»[-1]}"          # last
echo "${#«items»[@]}"          # how many
echo "${«items»[@]:1:2}"       # two items, from index 1

unset "«items»[0]"             # the other indexes stay the same
«items»=("${«items»[@]}")        # number them from 0 again
```

### Use keys and values
<!-- tags: associative array dictionary map declare hash | task: dictionary -->
```bash
declare -A «ages»=([Ada]=36 [Sam]=20)
«ages»[Kim]=41

echo "${«ages»[Ada]}"
unset "«ages»[Sam]"

if [[ -v «ages»[Ada] ]]; then
  echo "Ada is in the list"
fi

for key in "${!«ages»[@]}"; do
  echo "$key is ${«ages»[$key]}"
done
```

## Control flow

### If and else
<!-- tags: test condition compare number string and or elif | task: if -->
```bash
«age»=20
if (( «age» >= 18 )); then
  echo "Adult"
elif (( «age» >= 13 )); then
  echo "Teen"
else
  echo "Child"
fi

if [[ "$USER" == "root" || "$PWD" == "/" ]]; then
  echo "Careful"
fi

if grep -q "error" «app.log»; then    # did the command work?
  echo "Found errors"
fi
```

### Test a file or a value
<!-- tags: exists directory empty readable flags -f -d -z -->
```bash
[[ -e «file.txt» ]]      # exists
[[ -f «file.txt» ]]      # is a file
[[ -d «folder» ]]        # is a folder
[[ -s «file.txt» ]]      # is not empty
[[ -x «script.sh» ]]     # can be run
[[ a.txt -nt b.txt ]]  # is newer than

[[ -z "$text" ]]       # empty text
[[ -n "$text" ]]       # not empty
[[ ! -e «file.txt» ]] && echo "Missing"
```

### Loop over items
<!-- tags: for while range sequence files break continue | task: loop -->
```bash
for item in "${«items»[@]}"; do
  echo "$item"
done

for file in *.txt; do
  [[ -e "$file" ]] || continue    # no match
  echo "$file"
done

for i in {1..5}; do echo "$i"; done

for (( i = 0; i < 10; i += 2 )); do
  echo "$i"
done
```

### Match a value
<!-- tags: case switch esac pattern options | task: match -->
```bash
case "$«command»" in
  start | run)
    echo "Starting"
    ;;
  stop)
    echo "Stopping"
    ;;
  *.log)
    echo "A log file"
    ;;
  *)
    echo "Unknown: $«command»"
    ;;
esac
```

## Functions

### Write a function
A function gives back text with `echo`, and success or failure with `return`.
<!-- tags: arguments local return parameters $1 $@ | task: function -->
```bash
«greet»() {
  local name="$1"
  local title="${2:-}"
  echo "Hello ${title:+$title }$name"
}

is_even() {
  (( $1 % 2 == 0 ))
}

message=$(«greet» "Ada" "Dr")
echo "$message"

if is_even 4; then echo "Even"; fi
```

### Handle errors
<!-- tags: trap exit status code or cleanup set -e catch | task: errors -->
```bash
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT       # always tidy up

fail() {
  echo "Error: $*" >&2
  exit 1
}

cp «data.csv» "$work" || fail "Could not copy the file"

if ! grep -q "id" "$work/«data.csv»"; then
  echo "No id column, carrying on"
fi
```

### Read command-line arguments
<!-- tags: options flags getopts shift usage $1 $@ $# | task: cli-args -->
```bash
limit=10
verbose=false
files=()

while (( $# > 0 )); do
  case "$1" in
    --limit) limit="$2"; shift 2 ;;
    -v | --verbose) verbose=true; shift ;;
    -h | --help) echo "Usage: $0 [--limit N] FILE..."; exit ;;
    -*) echo "Unknown option: $1" >&2; exit 2 ;;
    *) files+=("$1"); shift ;;
  esac
done

echo "$limit $verbose ${files[*]}"
```

## Files

### Read a file
<!-- tags: cat while line load lines | task: read-file -->
```bash
text=$(< «notes.txt»)

while IFS= read -r line; do
  echo "$line"
done < «notes.txt»

# columns, separated by commas
while IFS="," read -r name age; do
  echo "$name is $age"
done < «people.csv»
```

### Write a file
<!-- tags: redirect append save tee heredoc create | task: write-file -->
```bash
mkdir -p out
echo "Hello" > "out/«notes.txt»"           # replace
echo "One more line" >> "out/«notes.txt»"  # add to the end

cat > "out/config.ini" <<'EOF'
[server]
port = $PORT
EOF

date | tee "out/log.txt"      # save it and show it
```

### Copy, move and delete
`rm` does not use a recycle bin, so list the files first.
<!-- tags: cp mv rm mkdir folder rename backup symlink ln -->
```bash
mkdir -p «backup»/2026
cp «notes.txt» «backup»/
cp -r photos «backup»/
mv old.txt new.txt
ln -s "$PWD/photos" latest    # a link to a folder

ls -- *.tmp                   # look first
rm -- *.tmp
rm -r «backup»
```

### Find files
<!-- tags: search name size modified older delete exec find -->
```bash
find . -name "«*.log»"
find . -type d -name node_modules -prune
find . -type f -size +100M
find . -type f -mtime -1            # changed in the last day

find . -name "«*.log»" -mtime +30 -print    # check the list
find . -name "«*.log»" -mtime +30 -delete   # then delete

find . -name "*.sh" -exec chmod +x {} +
```

### Change who can use a file
<!-- tags: permissions chmod chown owner executable read write -->
```bash
ls -l «script.sh»
chmod +x «script.sh»          # let it run
chmod 644 notes.txt         # you write, everyone reads
chmod 600 ~/.ssh/id_ed25519   # only you
sudo chown -R "$USER" «folder»
```

### Pack and unpack
<!-- tags: tar gzip zip compress archive extract unzip -->
```bash
tar -czf «backup».tar.gz «folder»     # pack
tar -tzf «backup».tar.gz            # list
tar -xzf «backup».tar.gz            # unpack here
tar -xzf «backup».tar.gz -C /tmp    # unpack there

zip -r «backup».zip «folder»
unzip «backup».zip
```

### See what fills the disk
<!-- tags: size space df du usage free largest folder -->
```bash
df -h .                              # free space
du -sh «folder»                        # one folder
du -h --max-depth=1 . | sort -h      # the largest last
```

## Search and change text

### Search in files
<!-- tags: grep find text recursive ignore case count context -->
```bash
grep -rn "«TODO»" src               # with file and line number
grep -ri "«todo»" .                 # any letter case
grep -rl "«TODO»" src               # file names only
grep -v "debug" app.log           # lines without it
grep -c "error" app.log           # how many lines
grep -C 2 "error" app.log         # two lines around it
grep -E "warn|error" app.log      # one or the other
```

### Replace text in files
On macOS, write `sed -i ''` in place of `sed -i`.
<!-- tags: sed substitute edit in place delete lines -->
```bash
sed "s/«old»/«new»/g" notes.txt          # show the result
sed -i "s/«old»/«new»/g" notes.txt       # change the file

sed -n "5,10p" notes.txt             # lines 5 to 10
sed "/^#/d" config.ini               # without comment lines
sed "s|/usr/local|/opt|" paths.txt   # | is easier with paths

grep -rl "«old»" src | xargs sed -i "s/«old»/«new»/g"
```

### Pick columns
<!-- tags: awk cut field csv sum tsv column print | task: map-filter -->
```bash
cut -d "," -f 1,3 «people.csv»
awk -F "," '{ print $1 }' «people.csv»
awk -F "," '$2 > 30 { print $1, $2 }' «people.csv»
awk -F "," '{ sum += $2 } END { print sum }' «people.csv»
awk -F "," 'NR > 1' «people.csv»       # skip the header
```

### Sort and count lines
<!-- tags: uniq unique order numeric top frequency reverse | task: sort -->
```bash
sort «names.txt»
sort -n numbers.txt                # as numbers
sort -t "," -k 2 -nr people.csv    # by column 2, largest first
sort -u «names.txt»                  # without duplicates

# the ten most common lines
sort «names.txt» | uniq -c | sort -nr | head -n 10
```

### See part of a file
<!-- tags: head tail less wc follow log lines count -->
```bash
head -n 20 «app.log»
tail -n 20 «app.log»
tail -f «app.log»              # follow it, stop with Ctrl+C
less «app.log»                 # scroll, press q to leave
wc -l «app.log»                # count the lines
diff old.txt new.txt         # what changed
```

### Read and write JSON
Needs `jq`.
<!-- tags: jq parse filter json api object | task: json -->
```bash
jq . «data.json»                          # tidy it up
name=$(jq -r ".user.name" «data.json»)    # one value, no quotes
echo "$name"

jq -r ".items[].id" «data.json»           # every id
jq '.items | map(select(.price > 10))' «data.json»

jq -n --arg name "$name" '{ name: $name, active: true }'
```

## Run programs

### Pipe and redirect
<!-- tags: stdout stderr pipe dev null output input && || -->
```bash
ls | wc -l                     # output of one into the next
make > build.log               # save the output
make > build.log 2>&1          # and the errors
make 2> /dev/null              # hide the errors

make && ./«app»                  # only if the first worked
make || echo "Build failed"    # only if it did not
diff <(sort a.txt) <(sort b.txt)
```

### Run another program
<!-- tags: command exists check status exit code output | task: run-command -->
```bash
if ! command -v «git» > /dev/null; then
  echo "Install «git» first" >&2
  exit 1
fi

version=$(«git» --version)
echo "$version"

timeout 10 «git» fetch || echo "Failed or took too long"
```

### Run things at the same time
<!-- tags: background parallel wait jobs xargs ampersand | task: async -->
```bash
sleep 1 &
first=$!
sleep 2 &
wait "$first"          # wait for one
wait                   # wait for all
echo "Both done"

# four at a time
find . -name "«*.png»" -print0 |
  xargs -0 -P 4 -I {} echo "Resizing {}"
```

### Find and stop a program
<!-- tags: process kill ps port lsof pid pkill top -->
```bash
ps aux | grep "[n]ode"       # [ ] hides the grep itself
pgrep -fl «node»

lsof -i :«3000»                # what uses this port
kill 1234                    # ask it to stop
kill -9 1234                 # force it
pkill -f «server.js»           # by name
```

### Keep it running after you log out
<!-- tags: nohup background daemon logout detach tmux screen -->
```bash
nohup ./«server.sh» > server.log 2>&1 &
echo $! > server.pid

kill "$(cat server.pid)"     # stop it later
```

### Run it on a schedule
Open the list with `crontab -e`, and use full paths.
<!-- tags: cron crontab timer daily hourly job -->
```sh
# minute hour day month weekday
0 3 * * * /home/ada/«backup.sh» >> /tmp/backup.log 2>&1   # 03:00 daily
*/15 * * * * /home/ada/«check.sh»                         # every 15 min
0 9 * * 1-5 /home/ada/«report.sh»                         # weekdays, 9:00
```

### Read an environment variable
<!-- tags: export env path config secret dotenv source | task: env -->
```bash
echo "$HOME"
export «API_KEY»="abc"          # programs you start can see it
«API_KEY»="abc" node app.js     # only for this command

set -a                        # load a .env file
source .env
set +a

export PATH="$HOME/bin:$PATH"
```

### Work with dates
`-d` is the Linux and Git Bash version. macOS uses `date -v-7d`.
<!-- tags: date format timestamp yesterday add days epoch | task: dates -->
```bash
date +%F                          # 2026-01-15
date "+%Y-%m-%d %H:%M"
date -u +%Y-%m-%dT%H:%M:%SZ       # UTC
date -d "«7 days ago»" +%F

start=$(date -d 2026-01-01 +%s)
end=$(date -d 2026-01-15 +%s)
echo $(( (end - start) / 86400 ))   # 14 days
```

## Network

### Call an API
`-f` makes curl fail on 404 and 500.
<!-- tags: curl http request get post json header token rest | task: http-get -->
```bash
curl -fsS "«https://api.example.com/users»"

curl -fsS -X POST "«https://api.example.com/users»" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "Ada"}'

curl -I "«https://api.example.com/users»"     # only the headers
```

### Download a file
<!-- tags: curl wget save url resume checksum -->
```bash
curl -fLO "«https://example.com/file.zip»"            # same name
curl -fL "«https://example.com/file.zip»" -o app.zip  # your name
curl -fLO -C - "«https://example.com/file.zip»"       # carry on

sha256sum app.zip
```

### Work on another computer
<!-- tags: ssh scp rsync remote server copy key login -->
```bash
ssh «ada@example.com»
ssh «ada@example.com» "df -h"               # run one command
ssh-keygen -t ed25519                     # make a key, once
ssh-copy-id «ada@example.com»               # log in with the key

scp notes.txt «ada@example.com»:/tmp/
rsync -avz --dry-run site/ «ada@example.com»:/var/www/site/
```

### Run a web server
Needs Python. It shares the current folder with your own computer only.
<!-- tags: http static files local localhost serve folder | task: http-server -->
```bash
python3 -m http.server «8000» --bind 127.0.0.1
```
