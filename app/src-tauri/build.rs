fn main() {
    // Windows: our own manifest asks for "highestAvailable" (admin accounts run elevated, see keyzoo.manifest)
    #[cfg(windows)]
    {
        let win = tauri_build::WindowsAttributes::new().app_manifest(include_str!("keyzoo.manifest"));
        tauri_build::try_build(tauri_build::Attributes::new().windows_attributes(win)).expect("failed to run tauri-build");
    }
    #[cfg(not(windows))]
    tauri_build::build()
}
