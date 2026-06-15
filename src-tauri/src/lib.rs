pub mod commands;
pub mod overlay;
pub mod hotkey;
pub mod ai;
pub mod ballistic;
pub mod profiles;
pub mod db;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    env_logger::Builder::from_env(env_logger::Env::default().default_filter_or("info")).init();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            log::info!("Crosstail - Custom Crosshair Overlay - Starting up");

            let db_path = app.path().app_data_dir()
                .expect("failed to get app data dir")
                .join("crosstail.db");
            std::fs::create_dir_all(db_path.parent().unwrap())?;
            let db_conn = db::init_db(&db_path)
                .expect("failed to initialize database");
            app.manage(db_conn.clone());

            let overlay_engine = overlay::OverlayEngine::new();
            app.manage(std::sync::Mutex::new(overlay_engine));

            let app_handle = app.handle().clone();
            let mut profile_mgr = profiles::manager::ProfileManager::new(app_handle);
            profile_mgr.set_db(db_conn);
            app.manage(std::sync::Mutex::new(profile_mgr));

            let trainer = ballistic::trainer::BallisticTrainer::new();
            app.manage(std::sync::Mutex::new(trainer));

            let ai_engine = ai::engine::AIEngine::new();
            app.manage(std::sync::Mutex::new(ai_engine));

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::overlay::show_overlay,
            commands::overlay::hide_overlay,
            commands::overlay::update_crosshair,
            commands::overlay::get_overlay_status,
            commands::profiles::list_profiles,
            commands::profiles::save_profile,
            commands::profiles::delete_profile,
            commands::profiles::load_profile,
            commands::profiles::export_profile,
            commands::profiles::import_profile,
            commands::ai::get_recommendations,
            commands::ai::get_games,
            commands::ai::chat_recommend,
            commands::ballistic::list_patterns,
            commands::ballistic::load_pattern,
            commands::ballistic::start_training,
            commands::ballistic::stop_training,
            commands::ballistic::get_training_state,
            commands::system::get_foreground_process,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Crosstail");
}
