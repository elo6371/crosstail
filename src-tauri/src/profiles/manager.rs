use rusqlite::params;
use crate::commands::profiles::Profile;
use crate::db::DbConnection;
use tauri::AppHandle;

pub struct ProfileManager {
    db: Option<DbConnection>,
    _app: AppHandle,
}

impl ProfileManager {
    pub fn new(app: AppHandle) -> Self { Self { db: None, _app: app } }
    pub fn set_db(&mut self, db: DbConnection) { self.db = Some(db); }

    fn db(&self) -> Result<&DbConnection, String> {
        self.db.as_ref().ok_or_else(|| "DB not initialized".into())
    }

    pub fn list_all(&self) -> Result<Vec<Profile>, String> {
        let conn = self.db()?.lock().map_err(|e| e.to_string())?;
        let mut stmt = conn.prepare(
            "SELECT id, name, game, config, created_at, updated_at FROM profiles ORDER BY updated_at DESC"
        ).map_err(|e| e.to_string())?;
        let profiles = stmt.query_map([], |row| {
            let cs: String = row.get(3)?;
            Ok(Profile { id: Some(row.get(0)?), name: row.get(1)?, game: row.get(2)?,
                config: serde_json::from_str(&cs).unwrap_or_default(),
                created_at: row.get(4)?, updated_at: row.get(5)? })
        }).map_err(|e| e.to_string())?.filter_map(|r| r.ok()).collect();
        Ok(profiles)
    }

    pub fn save(&mut self, profile: Profile) -> Result<Profile, String> {
        let conn = self.db()?.lock().map_err(|e| e.to_string())?;
        let cs = serde_json::to_string(&profile.config).map_err(|e| e.to_string())?;
        if let Some(id) = profile.id {
            conn.execute("UPDATE profiles SET name=?, game=?, config=?, updated_at=CURRENT_TIMESTAMP WHERE id=?",
                params![profile.name, profile.game, cs, id]).map_err(|e| e.to_string())?;
            Self::load_from_conn(&conn, id)
        } else {
            conn.execute("INSERT INTO profiles (name, game, config) VALUES (?, ?, ?)",
                params![profile.name, profile.game, cs]).map_err(|e| e.to_string())?;
            Self::load_from_conn(&conn, conn.last_insert_rowid())
        }
    }

    pub fn delete(&self, id: i64) -> Result<(), String> {
        self.db()?.lock().map_err(|e| e.to_string())?
            .execute("DELETE FROM profiles WHERE id=?", params![id]).map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn load(&self, id: i64) -> Result<Profile, String> {
        let conn = self.db()?.lock().map_err(|e| e.to_string())?;
        Self::load_from_conn(&conn, id)
    }

    fn load_from_conn(conn: &rusqlite::Connection, id: i64) -> Result<Profile, String> {
        conn.query_row(
            "SELECT id, name, game, config, created_at, updated_at FROM profiles WHERE id=?", params![id],
            |row| { let cs: String = row.get(3)?; Ok(Profile { id: Some(row.get(0)?), name: row.get(1)?,
                game: row.get(2)?, config: serde_json::from_str(&cs).unwrap_or_default(),
                created_at: row.get(4)?, updated_at: row.get(5)? }) }
        ).map_err(|e| e.to_string())
    }

    pub fn export_to_file(&self, id: i64, path: &str) -> Result<(), String> {
        let p = self.load(id)?;
        std::fs::write(path, serde_json::to_string_pretty(&p).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
    }

    pub fn import_from_file(&mut self, path: &str) -> Result<Profile, String> {
        let json = std::fs::read_to_string(path).map_err(|e| e.to_string())?;
        let mut p: Profile = serde_json::from_str(&json).map_err(|e| e.to_string())?;
        p.id = None;
        self.save(p)
    }
}
