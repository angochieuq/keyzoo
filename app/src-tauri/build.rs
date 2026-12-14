fn main() {
    // Windows release builds: our own manifest asks for "highestAvailable" (admin accounts run elevated, see
    // keyzoo.manifest). Debug builds and tests keep the default manifest, so they run without a UAC prompt.
    #[cfg(windows)]
    println!("cargo:rerun-if-env-changed=KEYZOO_PREVIEW");
    if std::env::var("PROFILE").as_deref() == Ok("release") && std::env::var_os("KEYZOO_PREVIEW").is_none() {
        let win = tauri_build::WindowsAttributes::new().app_manifest(include_str!("keyzoo.manifest"));
        tauri_build::try_build(tauri_build::Attributes::new().windows_attributes(win)).expect("failed to run tauri-build");
        return;
    }
    tauri_build::build()
}
