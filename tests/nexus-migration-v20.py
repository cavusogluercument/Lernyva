from pathlib import Path
import sqlite3
db=sqlite3.connect(':memory:')
db.executescript(Path('migrations/0001_personal_backups.sql').read_text());db.executescript(Path('migrations/0003_backup_history.sql').read_text())
db.execute('INSERT INTO personal_backups VALUES(?,?,?)',('A','version1',1));db.execute('INSERT INTO personal_backups VALUES(?,?,?)',('B','private B',1))
for i in range(2,9):
 db.execute('UPDATE personal_backups SET payload=?,updated=? WHERE user_id=? AND updated=?',(f'version{i}',i,'A',i-1))
assert db.execute('SELECT revision FROM personal_backup_history WHERE user_id=? ORDER BY revision DESC',('A',)).fetchall()==[(7,),(6,),(5,),(4,),(3,)]
assert db.execute('SELECT count(*) FROM personal_backup_history WHERE user_id=?',('B',)).fetchone()[0]==0
db.execute('UPDATE personal_backups SET payload=?,updated=? WHERE user_id=? AND updated=?',('bad',9,'A',1))
assert db.execute('SELECT payload,updated FROM personal_backups WHERE user_id=?',('A',)).fetchone()==('version8',8)
assert db.execute('SELECT payload FROM personal_backup_history WHERE user_id=? AND revision=?',('A',7)).fetchone()[0]=='version7'
assert db.execute('SELECT payload FROM personal_backup_history WHERE user_id=? AND revision=?',('B',7)).fetchone() is None
db.commit()
try:
 db.execute('BEGIN')
 db.execute('UPDATE personal_backups SET payload=?,updated=? WHERE user_id=? AND updated=?',('version9',9,'A',8))
 raise RuntimeError('simulate failed transaction')
except RuntimeError:db.rollback()
assert db.execute('SELECT updated FROM personal_backups WHERE user_id=?',('A',)).fetchone()[0]==8
assert db.execute('SELECT revision FROM personal_backup_history WHERE user_id=? ORDER BY revision DESC',('A',)).fetchall()==[(7,),(6,),(5,),(4,),(3,)]
print('PASS actual SQLite migration: atomic archived versions, retention of five, isolation, stale revision and rollback')
