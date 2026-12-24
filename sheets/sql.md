---
id: sql
order: 9
color: "#0F6B66"
ink: "#ffffff"
name: SQL
version: PostgreSQL 15+
lang: sql
file: query.sql
aliases: sql postgres postgresql psql
---

## Read data

### Select rows
<!-- tags: query get columns alias from table | task: database -->
```sql
SELECT id, name, email
FROM «users»
WHERE city = 'London';

SELECT name AS full_name, age + 1 AS next_age
FROM «users»;
```

### Filter rows
<!-- tags: where and or not in between equals condition | task: map-filter -->
```sql
SELECT *
FROM «users»
WHERE age >= 18
  AND city IN ('London', 'Paris')
  AND NOT (name = 'Guest');

SELECT *
FROM orders
WHERE total BETWEEN 10 AND 50;   -- includes 10 and 50
```

### Sort and limit
<!-- tags: order by asc desc top first nulls last | task: sort -->
```sql
SELECT name, age
FROM «users»
ORDER BY age DESC NULLS LAST, name
LIMIT 10;
```

### Match a pattern
In MySQL, use `LIKE` for both cases and `REGEXP` in place of `~`.
<!-- tags: like ilike regex regexp search contains wildcard text | task: regex -->
```sql
SELECT *
FROM «users»
WHERE name LIKE 'A%'                -- starts with A
   OR email ILIKE '%@example.com'   -- any letter case
   OR name LIKE '_da'               -- _ is one character
   OR name ~ '^[A-C]';              -- a regular expression
```

### Handle missing values
`= NULL` is never true. Use `IS NULL`.
<!-- tags: null coalesce nullif is not default empty | task: missing -->
```sql
SELECT name, COALESCE(email, 'none') AS email
FROM «users»
WHERE city IS NOT NULL;

SELECT 100 / NULLIF(age, 0) AS safe_divide   -- NULL, not an error
FROM «users»;

SELECT *
FROM «users»
WHERE city IS DISTINCT FROM 'London';   -- keeps rows with no city
```

### Choose with a condition
<!-- tags: case when then else if label | task: if -->
```sql
SELECT name,
       CASE
         WHEN age >= 18 THEN 'Adult'
         WHEN age >= 13 THEN 'Teen'
         ELSE 'Child'
       END AS «age_group»
FROM users;
```

### Remove duplicates
<!-- tags: distinct unique different values -->
```sql
SELECT DISTINCT city
FROM «users»;

SELECT COUNT(DISTINCT city)
FROM «users»;

-- the newest order of each user (PostgreSQL only)
SELECT DISTINCT ON (user_id) *
FROM orders
ORDER BY user_id, created_at DESC;
```

### Page through results
The second form stays fast on large tables. Pass the last `id` you showed.
<!-- tags: pagination offset limit keyset cursor next -->
```sql
SELECT id, name
FROM «users»
ORDER BY id
LIMIT 20 OFFSET 40;     -- page 3

SELECT id, name
FROM «users»
WHERE id > 40
ORDER BY id
LIMIT 20;
```

### Convert a value
<!-- tags: cast type integer text numeric date -->
```sql
SELECT CAST('42' AS integer),
       CAST(3.7 AS integer),            -- 4, rounded
       '2026-01-01'::date,              -- PostgreSQL short form
       ROUND(1234.567, 2),              -- 1234.57
       7 / 2,                           -- 3, whole numbers
       7 / 2.0;                         -- 3.5
```

## Combine tables

### Join two tables
<!-- tags: inner left outer relation combine foreign key on -->
```sql
-- only users who have orders
SELECT u.name, o.total
FROM users AS u
JOIN «orders» AS o ON o.user_id = u.id;

-- every user, with NULL where there is no order
SELECT u.name, o.total
FROM users AS u
LEFT JOIN «orders» AS o ON o.user_id = u.id;
```

### Find rows with no match
<!-- tags: anti join not exists missing orphan left null -->
```sql
SELECT u.*
FROM users AS u
WHERE NOT EXISTS (
  SELECT 1
  FROM «orders» AS o
  WHERE o.user_id = u.id
);
```

### Join through a linking table
<!-- tags: many to many junction pivot tags three tables -->
```sql
SELECT p.title, t.name AS tag
FROM «posts» AS p
JOIN post_tags AS pt ON pt.post_id = p.id
JOIN tags AS t ON t.id = pt.tag_id
WHERE t.name = 'news';
```

### Filter by another query
<!-- tags: subquery nested in exists average -->
```sql
SELECT name
FROM users
WHERE id IN (SELECT user_id FROM «orders» WHERE total > 100);

SELECT *
FROM «orders»
WHERE total > (SELECT AVG(total) FROM «orders»);
```

### Put results on top of each other
<!-- tags: union all intersect except merge combine -->
```sql
SELECT email FROM users
UNION                    -- removes duplicates
SELECT email FROM «customers»;

SELECT email FROM users
UNION ALL                -- keeps them, and is faster
SELECT email FROM «customers»;

SELECT email FROM users
EXCEPT                   -- in the first, not in the second
SELECT email FROM «customers»;
```

### Name each step of a query
<!-- tags: cte with common table expression readable temporary -->
```sql
WITH «big_orders» AS (
  SELECT user_id, total
  FROM orders
  WHERE total > 100
),
totals AS (
  SELECT user_id, SUM(total) AS spent
  FROM «big_orders»
  GROUP BY user_id
)
SELECT u.name, t.spent
FROM totals AS t
JOIN users AS u ON u.id = t.user_id;
```

### Walk a tree
<!-- tags: recursive cte hierarchy parent child category manager -->
```sql
WITH RECURSIVE tree AS (
  SELECT id, name, 1 AS level
  FROM «categories»
  WHERE parent_id IS NULL

  UNION ALL

  SELECT c.id, c.name, tree.level + 1
  FROM «categories» AS c
  JOIN tree ON c.parent_id = tree.id
)
SELECT * FROM tree ORDER BY level, name;
```

## Count and group

### Count, add up and average
<!-- tags: aggregate sum avg min max total number of rows -->
```sql
SELECT COUNT(*) AS orders,
       COUNT(paid_at) AS paid,      -- skips NULL
       SUM(total) AS revenue,
       ROUND(AVG(total), 2) AS average,
       MIN(total) AS smallest,
       MAX(total) AS largest
FROM «orders»;
```

### Group rows
`WHERE` filters rows before grouping. `HAVING` filters the groups.
<!-- tags: group by having count per each total -->
```sql
SELECT «city», COUNT(*) AS people, AVG(age) AS average_age
FROM users
WHERE age >= 18
GROUP BY «city»
HAVING COUNT(*) > 1
ORDER BY people DESC;
```

### Count several things in one query
<!-- tags: filter case pivot conditional aggregate status -->
```sql
SELECT COUNT(*) FILTER (WHERE status = 'paid') AS paid,
       COUNT(*) FILTER (WHERE status = 'open') AS open
FROM «orders»;

-- works in every database
SELECT SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid
FROM «orders»;
```

### Join and split text
In MySQL, use `GROUP_CONCAT(name SEPARATOR ', ')`.
<!-- tags: string_agg group_concat array comma list split_part | task: split-join -->
```sql
SELECT city, STRING_AGG(«name», ', ' ORDER BY «name») AS people
FROM users
GROUP BY city;

SELECT SPLIT_PART('red,green,blue', ',', 2);        -- green
SELECT UNNEST(STRING_TO_ARRAY('red,green', ','));   -- 2 rows
```

## Compare rows

### Number and rank rows
<!-- tags: window row_number rank dense_rank over partition position -->
```sql
SELECT name, city, age,
       ROW_NUMBER() OVER (ORDER BY age DESC) AS position,
       RANK() OVER (PARTITION BY «city» ORDER BY age DESC) AS in_city
FROM users;
```

### Get the top rows of each group
<!-- tags: window latest newest per user partition greatest n -->
```sql
SELECT *
FROM (
  SELECT o.*,
         ROW_NUMBER() OVER (
           PARTITION BY «user_id»
           ORDER BY total DESC
         ) AS place
  FROM orders AS o
) AS ranked
WHERE place <= 3;
```

### Keep a running total
<!-- tags: window sum cumulative moving average over rows -->
```sql
SELECT created_at, total,
       SUM(total) OVER (ORDER BY created_at, id) AS running_total,
       AVG(total) OVER (
         ORDER BY created_at, id
         ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
       ) AS last_7_rows
FROM «orders»;
```

### Compare with the previous row
<!-- tags: window lag lead difference change growth -->
```sql
SELECT id, total,
       total - LAG(total) OVER (ORDER BY id) AS change,
       LEAD(total) OVER (ORDER BY id) AS next_total
FROM «orders»;
```

## Change data

### Insert rows
`RETURNING` also works in SQLite and MariaDB, but not in MySQL.
<!-- tags: add create new row values returning id -->
```sql
INSERT INTO «users» (name, email)
VALUES ('Ada', 'ada@example.com'),
       ('Sam', 'sam@example.com')
RETURNING id;

INSERT INTO archive (name, email)
SELECT name, email
FROM «users»
WHERE age > 90;
```

### Update rows
Run it as a `SELECT` with the same `WHERE` first, to see what will change.
<!-- tags: change edit set where from another table -->
```sql
UPDATE «users»
SET city = 'Paris', age = age + 1
WHERE id = 1;

-- use values from another table
UPDATE orders AS o
SET status = 'vip'
FROM «users» AS u
WHERE u.id = o.user_id
  AND u.city = 'Paris';
```

### Delete rows
Without `WHERE`, every row goes.
<!-- tags: remove truncate where cascade -->
```sql
DELETE FROM «orders»
WHERE status = 'cancelled'
RETURNING id;

TRUNCATE «orders»;   -- empty the whole table
```

### Insert, or update if it exists
In MySQL, use `ON DUPLICATE KEY UPDATE`.
<!-- tags: upsert on conflict duplicate unique merge -->
```sql
INSERT INTO «users» (email, name)
VALUES ('ada@example.com', 'Ada')
ON CONFLICT (email)               -- needs a UNIQUE email
DO UPDATE SET name = EXCLUDED.name;

INSERT INTO «users» (email, name)
VALUES ('ada@example.com', 'Ada')
ON CONFLICT DO NOTHING;
```

### Change several things together
If one step fails, `ROLLBACK` undoes them all.
<!-- tags: transaction begin commit rollback atomic lock for update | task: errors -->
```sql
BEGIN;

SELECT balance FROM «accounts» WHERE id = 1 FOR UPDATE;   -- lock it

UPDATE «accounts» SET balance = balance - 50 WHERE id = 1;
UPDATE «accounts» SET balance = balance + 50 WHERE id = 2;

COMMIT;       -- or ROLLBACK;
```

## Tables

### Create a table
MySQL uses `INT AUTO_INCREMENT PRIMARY KEY`. SQLite uses `INTEGER PRIMARY KEY`.
<!-- tags: primary foreign key unique not null default check reference -->
```sql
CREATE TABLE «invoices» (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  number     text NOT NULL UNIQUE,
  total      numeric(10, 2) NOT NULL CHECK (total >= 0),
  is_paid    boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

### Change a table
<!-- tags: alter add drop rename column type migration -->
```sql
ALTER TABLE «users» ADD COLUMN phone text;
ALTER TABLE «users» RENAME COLUMN phone TO mobile;
ALTER TABLE «users» ALTER COLUMN mobile SET DEFAULT '';
ALTER TABLE «users» ALTER COLUMN age TYPE smallint;
ALTER TABLE «users» DROP COLUMN mobile;

DROP TABLE IF EXISTS old_table;
```

### Allow only certain values
<!-- tags: enum check constraint type status options | task: enum -->
```sql
CREATE TABLE «tickets» (
  id     integer PRIMARY KEY,
  status text NOT NULL DEFAULT 'open'
         CHECK (status IN ('open', 'closed'))
);

-- or a named type you can reuse (PostgreSQL)
CREATE TYPE priority AS ENUM ('low', 'high');
ALTER TABLE «tickets» ADD COLUMN priority priority;
```

### Make lookups faster
Index the columns you filter, join and sort by. Each index makes writes a little slower.
<!-- tags: create index unique performance speed slow -->
```sql
CREATE INDEX orders_user_idx ON «orders» (user_id, created_at);

CREATE UNIQUE INDEX users_email_idx ON users (LOWER(email));

-- only the rows you search for
CREATE INDEX open_orders_idx ON «orders» (created_at)
WHERE status = 'open';
```

### Find out why a query is slow
`Seq Scan` on a large table often means a missing index. `ANALYZE` really runs the query.
<!-- tags: explain analyze plan performance index scan -->
```sql
EXPLAIN ANALYZE
SELECT *
FROM «orders»
WHERE user_id = 1
ORDER BY created_at DESC;
```

### Save a query as a view
<!-- tags: create view materialized refresh reuse -->
```sql
CREATE VIEW «active_users» AS
SELECT id, name
FROM users
WHERE city IS NOT NULL;

SELECT * FROM «active_users»;

-- stores the result until you refresh it
CREATE MATERIALIZED VIEW city_counts AS
SELECT city, COUNT(*) AS people FROM users GROUP BY city;
REFRESH MATERIALIZED VIEW city_counts;
```

## Text, dates and JSON

### Put values in a string
<!-- tags: concat format upper lower trim substring length replace pad | task: string-format -->
```sql
SELECT CONCAT(«name», ' from ', city),   -- NULL becomes empty
       «name» || ' from ' || city,       -- NULL if either is NULL
       UPPER(«name»),
       TRIM('  hi  '),
       LENGTH(«name»),
       SUBSTRING(«name» FROM 1 FOR 2),
       REPLACE(email, '@', ' at '),
       TO_CHAR(1234.5, 'FM9,999.00'),   -- 1,234.50
       LPAD('7', 3, '0')                -- 007
FROM users;
```

### Work with dates
In MySQL, use `DATE_ADD(d, INTERVAL 7 DAY)` and `DATE_FORMAT`.
<!-- tags: now interval age extract date_trunc format timestamp today | task: dates -->
```sql
SELECT now(), CURRENT_DATE;

SELECT created_at + INTERVAL '7 days',
       EXTRACT(YEAR FROM created_at),
       TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI'),
       CURRENT_DATE - DATE '2026-01-01' AS days_since
FROM «orders»;

SELECT *
FROM «orders»
WHERE created_at >= now() - INTERVAL '30 days';
```

### Add up by month
<!-- tags: date_trunc group report week day generate_series fill gaps -->
```sql
SELECT DATE_TRUNC('month', created_at) AS month, SUM(total)
FROM «orders»
GROUP BY month
ORDER BY month;

-- one row per day, also for days with no orders
SELECT day::date, COUNT(o.id)
FROM GENERATE_SERIES(
       DATE '2026-01-01', DATE '2026-01-07', INTERVAL '1 day'
     ) AS day
LEFT JOIN «orders» AS o ON o.created_at::date = day::date
GROUP BY day
ORDER BY day;
```

### Read and write JSON
<!-- tags: jsonb json_agg json_build_object arrow extract nested | task: json -->
```sql
SELECT data ->> 'name' AS name,             -- as text
       data -> 'address' ->> 'city' AS city,
       (data ->> 'age')::integer AS age
FROM «events»
WHERE data @> '{"active": true}';           -- contains

UPDATE «events»
SET data = JSONB_SET(data, '{name}', '"Sam"')
WHERE id = 1;

SELECT JSONB_AGG(JSONB_BUILD_OBJECT('id', id, 'name', name))
FROM users;
```

## Run and manage

### Write a function
<!-- tags: create function return language stored procedure | task: function -->
```sql
CREATE FUNCTION «total_spent»(wanted integer) RETURNS numeric
LANGUAGE sql STABLE
RETURN (
  SELECT COALESCE(SUM(total), 0)
  FROM orders
  WHERE user_id = wanted
);

SELECT name, «total_spent»(id) FROM users;
```

### Give someone access
<!-- tags: grant revoke role user permission create password read only -->
```sql
CREATE ROLE «reporting» LOGIN;
-- then set a password in psql with: \password «reporting»

GRANT USAGE ON SCHEMA public TO «reporting»;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO «reporting»;
REVOKE SELECT ON users FROM «reporting»;
```

### Use psql in the terminal
<!-- tags: command line connect describe tables csv import export run file -->
```sh
psql «postgres://localhost/shop»       # connect
psql -d «shop» -f query.sql            # run a file
psql -d «shop» -c '\dt'                # list the tables
psql -d «shop» -c '\d users'           # describe one table

psql -d «shop» -c "\copy users TO 'users.csv' CSV HEADER"
psql -d «shop» -c "\copy users FROM 'users.csv' CSV HEADER"
```

### Back up and restore
<!-- tags: pg_dump pg_restore dump export copy database -->
```sh
pg_dump -Fc -d «shop» -f «shop».dump

createdb «shop»_copy
pg_restore -d «shop»_copy «shop».dump
```
