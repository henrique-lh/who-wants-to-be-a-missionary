#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs::{self, File};
use std::io::{self, ErrorKind, Write};
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

// One save slot in the app data folder, which each operating system keeps out of sight but a tester can still find.
fn save_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_data_dir().map(|dir| dir.join("save.json")).map_err(|error| error.to_string())
}

// No file is no save. A file that is not text still loads, so the game sees broken JSON and offers a new game.
// Any other read error stops the game rather than offer a new game over a save that is still there.
#[tauri::command]
fn load_save(app: AppHandle) -> Result<Option<String>, String> {
    match fs::read(save_path(&app)?) {
        Ok(bytes) => Ok(Some(String::from_utf8_lossy(&bytes).into_owned())),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error.to_string()),
    }
}

// Written beside the save and renamed over it, so a kill or a crash mid-write leaves the last whole save.
fn write_whole(path: &Path, text: &str) -> io::Result<()> {
    fs::create_dir_all(path.parent().expect("the save is inside the app data folder"))?;
    let partial = path.with_extension("json.partial");
    let mut file = File::create(&partial)?;
    file.write_all(text.as_bytes())?;
    file.sync_all()?;
    fs::rename(&partial, path)
}

#[tauri::command]
fn write_save(app: AppHandle, text: String) -> Result<(), String> {
    write_whole(&save_path(&app)?, &text).map_err(|error| error.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![load_save, write_save])
        .run(tauri::generate_context!())
        .expect("the game window failed to open");
}
