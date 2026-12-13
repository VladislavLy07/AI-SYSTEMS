"""Independent SQLite practice example; not an official lab assignment."""
import sqlite3

SCHEMA = '''
CREATE TABLE clients(id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL);
CREATE TABLE accounts(id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL REFERENCES clients(id), balance INTEGER NOT NULL CHECK(balance >= 0));
INSERT INTO clients VALUES (1,'Client A','Rostov'),(2,'Client B','Rostov'),(3,'Client C','Kazan');
INSERT INTO accounts VALUES (1,1,1000),(2,1,3000),(3,2,2000),(4,3,500);
'''
CASES = [
    ('Filter', 'SELECT id, balance FROM accounts WHERE balance >= 2000 ORDER BY id', [(2,3000),(3,2000)]),
    ('Group and count', 'SELECT client_id, COUNT(*) FROM accounts GROUP BY client_id ORDER BY client_id', [(1,2),(2,1),(3,1)]),
    ('Aggregate and HAVING', 'SELECT client_id, SUM(balance) FROM accounts GROUP BY client_id HAVING SUM(balance) >= 2000 ORDER BY client_id', [(1,4000),(2,2000)]),
    ('Join and concatenate', "SELECT c.name || ': ' || a.balance FROM clients c JOIN accounts a ON a.client_id=c.id ORDER BY a.id", [('Client A: 1000',),('Client A: 3000',),('Client B: 2000',),('Client C: 500',)]),
]

def main():
    with sqlite3.connect(':memory:') as db:
        db.execute('PRAGMA foreign_keys = ON')
        db.executescript(SCHEMA)
        print('Schema: clients 1 --- N accounts; accounts.client_id -> clients.id')
        for name, query, expected in CASES:
            actual = db.execute(query).fetchall()
            print(f'\n{name}\n{query}\n{actual}')
            if actual != expected:
                raise AssertionError(f'{name}: {actual!r} != {expected!r}')
        assert db.execute('PRAGMA foreign_key_check').fetchall() == []
        print('\nPASS: 4 query checks and foreign-key check')

if __name__ == '__main__':
    main()
