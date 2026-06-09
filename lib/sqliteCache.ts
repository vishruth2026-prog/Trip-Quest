import initSqlJs from 'sql.js'

let db: any = null

async function init() {
  if (db) return db
  const SQL = await initSqlJs({ locateFile: (file: string) => '/sql-wasm.wasm' })
  db = new SQL.Database()
  db.run("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT);")
  return db
}

export async function saveToCache(key: string, value: any) {
  const db = await init()
  const v = JSON.stringify(value)
  const stmt = db.prepare('INSERT OR REPLACE INTO kv (k,v) VALUES (?,?)')
  stmt.run([key, v])
  stmt.free()
}

export async function loadFromCache(key: string) {
  const db = await init()
  const stmt = db.prepare('SELECT v FROM kv WHERE k = ?')
  stmt.bind([key])
  if (!stmt.step()) { stmt.free(); return null }
  const row = stmt.getAsObject()
  stmt.free()
  return JSON.parse(row.v as string)
}
