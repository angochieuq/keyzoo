//! Self-update from GitHub releases, the way KuroCat does it (no signing keys):
//! find the newest tag, download this build's file, check its SHA-256 against the digest GitHub
//! publishes for the asset, then swap it in and restart. Windows, macOS and Linux (AppImage, or the .deb through pkexec);
//! when that fails the download page opens. The only data sent is a plain request to github.com.
use std::process::Command;

const REPO: &str = "angochieuq/keyzoo";
pub const CURRENT: &str = env!("CARGO_PKG_VERSION");
pub const PAGE: &str = "https://github.com/angochieuq/keyzoo/releases/latest";

/// run a program without a console window; Some(stdout) when it exits with success
fn run(cmd: &str, args: &[&str]) -> Option<Vec<u8>> {
    let mut c = Command::new(cmd);
    c.args(args);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    let o = c.output().ok()?;
    o.status.success().then_some(o.stdout)
}

/// newest released version, e.g. "1.9.0". Reads where /releases/latest redirects to, which is not
/// counted against GitHub's API limit (60 calls an hour per office IP).
pub fn latest() -> Option<String> {
    let null = if cfg!(windows) { "NUL" } else { "/dev/null" };
    let url = format!("https://github.com/{REPO}/releases/latest");
    let out = run("curl", &["-s", "--max-time", "20", "-o", null, "-w", "%{redirect_url}", &url])?;
    let tag = String::from_utf8(out).ok()?.trim().rsplit('/').next()?.trim_start_matches('v').to_string();
    (parse(&tag) != (0, 0, 0)).then_some(tag)
}

fn parse(v: &str) -> (u64, u64, u64) {
    let mut p = v.trim().trim_start_matches('v').split('-').next().unwrap_or("").split('.').map(|x| x.parse().unwrap_or(0));
    (p.next().unwrap_or(0), p.next().unwrap_or(0), p.next().unwrap_or(0))
}

pub fn newer(latest: &str, current: &str) -> bool {
    parse(latest) > parse(current)
}

pub fn open_page() {
    #[cfg(windows)]
    let _ = Command::new("explorer").arg(PAGE).spawn();
    #[cfg(target_os = "macos")]
    let _ = Command::new("open").arg(PAGE).spawn();
    #[cfg(all(unix, not(target_os = "macos")))]
    let _ = Command::new("xdg-open").arg(PAGE).spawn();
}

/// Download and start version `ver`. Ok(true) = the new version is starting and this one must exit.
#[cfg(windows)]
pub fn install(ver: &str) -> Result<bool, String> {
    use std::os::windows::process::CommandExt;
    if parse(ver) == (0, 0, 0) {
        return Err("Số phiên bản không hợp lệ.".into());
    }
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    // the installer puts uninstall.exe next to the app; the "run directly" exe stands alone
    let installed = exe.parent().map(|d| d.join("uninstall.exe").exists()).unwrap_or(false);
    let name = format!("Windows-KeyZoo-{}-v{ver}.exe", if installed { "CaiDat" } else { "ChayLuon" });
    let tmp = download(ver, &name)?;

    if installed {
        // Tauri's NSIS installer: /P passive (progress bar only), /UPDATE keep shortcuts, /R start KeyZoo again after
        Command::new(&tmp).args(["/P", "/R", "/UPDATE"]).spawn().map_err(|e| e.to_string())?;
    } else {
        // a running exe can be renamed on Windows: move it aside, put the new one in its place
        let old = exe.with_extension("exe.old");
        let _ = std::fs::remove_file(&old);
        std::fs::rename(&exe, &old).map_err(|_| "Không thay được file KeyZoo (thư mục bị khoá quyền?).")?;
        if std::fs::copy(&tmp, &exe).is_err() {
            let _ = std::fs::rename(&old, &exe);
            return Err("Không chép được bản mới.".into());
        }
        let _ = std::fs::remove_file(&tmp);
        // start it after this one has exited (only one KeyZoo may run at a time)
        let line = format!("ping -n 3 127.0.0.1 >nul & start \"\" \"{}\"", exe.display());
        Command::new("cmd").arg("/C").raw_arg(&line).creation_flags(0x0800_0000).spawn().map_err(|e| e.to_string())?;
    }
    Ok(true)
}

/// macOS: mount the release's dmg, copy KeyZoo.app beside the running one, swap the two, restart.
/// curl does not mark the file as downloaded from the internet, so Gatekeeper does not ask again.
#[cfg(target_os = "macos")]
pub fn install(ver: &str) -> Result<bool, String> {
    if parse(ver) == (0, 0, 0) {
        return Err("Số phiên bản không hợp lệ.".into());
    }
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    // .../KeyZoo.app/Contents/MacOS/keyzoo
    let app = exe.ancestors().nth(3).filter(|p| p.extension().is_some_and(|e| e == "app"))
        .ok_or("KeyZoo không chạy từ gói .app.")?.to_path_buf();
    let dmg = download(ver, &format!("MacOS-KeyZoo-v{ver}.dmg"))?;
    let mnt = std::env::temp_dir().join("keyzoo-update-mnt");
    let _ = run("hdiutil", &["detach", "-force", &mnt.to_string_lossy()]);
    run("hdiutil", &["attach", "-nobrowse", "-readonly", "-mountpoint", &mnt.to_string_lossy(), &dmg.to_string_lossy()])
        .ok_or("Không mở được file dmg.")?;
    let (new, old) = (app.with_extension("app.new"), app.with_extension("app.old"));
    let _ = std::fs::remove_dir_all(&new);
    let _ = std::fs::remove_dir_all(&old);
    let copied = run("ditto", &[&mnt.join("KeyZoo.app").to_string_lossy(), &new.to_string_lossy()]).is_some();
    let _ = run("hdiutil", &["detach", "-force", &mnt.to_string_lossy()]);
    let _ = std::fs::remove_file(&dmg);
    if !copied {
        let _ = std::fs::remove_dir_all(&new);
        return Err("Không chép được bản mới (thư mục Applications bị khoá quyền?).".into());
    }
    // a running app's bundle can be renamed: move it aside, put the new one in its place
    std::fs::rename(&app, &old).map_err(|_| "Không thay được KeyZoo (thư mục bị khoá quyền?).")?;
    if std::fs::rename(&new, &app).is_err() {
        let _ = std::fs::rename(&old, &app);
        return Err("Không đặt được bản mới vào chỗ cũ.".into());
    }
    // start it after this one has exited (only one KeyZoo may run at a time)
    Command::new("sh").args(["-c", "sleep 2; open \"$0\"", &app.to_string_lossy()]).spawn().map_err(|e| e.to_string())?;
    Ok(true)
}

/// Linux: an AppImage is swapped in place like the Windows exe; the .deb is installed with pkexec
/// (the system asks for the password), then KeyZoo starts again.
#[cfg(all(unix, not(target_os = "macos")))]
pub fn install(ver: &str) -> Result<bool, String> {
    use std::os::unix::fs::PermissionsExt;
    if parse(ver) == (0, 0, 0) {
        return Err("Số phiên bản không hợp lệ.".into());
    }
    let target = if let Some(img) = std::env::var_os("APPIMAGE").map(std::path::PathBuf::from) {
        let tmp = download(ver, &format!("Linux-KeyZoo-v{ver}.AppImage"))?;
        let new = img.with_extension("AppImage.new");
        std::fs::copy(&tmp, &new).map_err(|_| "Không chép được bản mới (thư mục bị khoá quyền?).")?;
        let _ = std::fs::remove_file(&tmp);
        let _ = std::fs::set_permissions(&new, std::fs::Permissions::from_mode(0o755));
        // a running AppImage can be replaced: its mounted copy stays until it exits
        std::fs::rename(&new, &img).map_err(|_| "Không thay được KeyZoo (thư mục bị khoá quyền?).")?;
        img
    } else {
        let deb = download(ver, &format!("Linux-KeyZoo-Ubuntu-Debian-v{ver}.deb"))?;
        let ok = run("pkexec", &["apt-get", "install", "-y", "--allow-downgrades", &deb.to_string_lossy()]).is_some();
        let _ = std::fs::remove_file(&deb);
        if !ok {
            return Err("Chưa cài được bản mới (chưa nhập mật khẩu?).".into());
        }
        // Cinnamon (Linux Mint) drops KeyZoo from its menu after the upgrade until it restarts: a .desktop file
        // appearing and going in the user's own folder makes the menu read the launchers again
        let _ = run("sh", &["-c", "d=\"${XDG_DATA_HOME:-$HOME/.local/share}/applications\"; mkdir -p \"$d\" && touch \"$d/keyzoo-refresh.desktop\" && sleep 1 && rm -f \"$d/keyzoo-refresh.desktop\""]);
        std::env::current_exe().map_err(|e| e.to_string())?
    };
    // start it after this one has exited (only one KeyZoo may run at a time)
    Command::new("sh").args(["-c", "sleep 2; exec \"$0\"", &target.to_string_lossy()]).spawn().map_err(|e| e.to_string())?;
    Ok(true)
}

/// download release asset `name` of version `ver` to the temp folder, checked against GitHub's SHA-256
fn download(ver: &str, name: &str) -> Result<std::path::PathBuf, String> {
    let api = format!("https://api.github.com/repos/{REPO}/releases/tags/v{ver}");
    let json = run("curl", &["-sL", "--fail", "--max-time", "30", "-H", "User-Agent: KeyZoo", &api])
        .ok_or("Không kết nối được GitHub.")?;
    let rel: serde_json::Value = serde_json::from_slice(&json).map_err(|_| "GitHub trả về dữ liệu lạ.")?;
    let asset = rel["assets"].as_array().and_then(|a| a.iter().find(|x| x["name"] == name))
        .ok_or(format!("Bản v{ver} chưa có file {name}."))?;
    let url = asset["browser_download_url"].as_str().filter(|u| u.starts_with("https://github.com/"))
        .ok_or("Link tải không hợp lệ.")?;
    let want = asset["digest"].as_str().and_then(|d| d.strip_prefix("sha256:")).map(str::to_ascii_lowercase)
        .ok_or("GitHub chưa có mã kiểm tra cho file này.")?;

    let tmp = std::env::temp_dir().join(name);
    run("curl", &["-sL", "--fail", "--max-time", "600", "-o", &tmp.to_string_lossy(), url]).ok_or("Tải bản mới không được.")?;
    let got = sha256(&tmp).ok_or("Không đọc được file vừa tải.")?;
    if got != want {
        let _ = std::fs::remove_file(&tmp);
        return Err("File tải về bị lỗi (sai mã kiểm tra), chưa cài.".into());
    }
    Ok(tmp)
}

/// left over by a "run directly" update (Windows) or the old app bundle (macOS)
pub fn cleanup() {
    if let Ok(exe) = std::env::current_exe() {
        let _ = std::fs::remove_file(exe.with_extension("exe.old"));
        #[cfg(target_os = "macos")]
        if let Some(app) = exe.ancestors().nth(3).filter(|p| p.extension().is_some_and(|e| e == "app")) {
            let _ = std::fs::remove_dir_all(app.with_extension("app.old"));
        }
    }
}

#[cfg(windows)]
fn sha256(path: &std::path::Path) -> Option<String> {
    use sha2::{Digest, Sha256};
    let data = std::fs::read(path).ok()?;
    Some(Sha256::digest(&data).iter().map(|b| format!("{b:02x}")).collect())
}

#[cfg(not(windows))]
fn sha256(path: &std::path::Path) -> Option<String> {
    let p = path.to_string_lossy();
    #[cfg(target_os = "macos")]
    let out = run("shasum", &["-a", "256", &p])?;
    #[cfg(not(target_os = "macos"))]
    let out = run("sha256sum", &[&p])?;
    Some(String::from_utf8(out).ok()?.split_whitespace().next()?.to_ascii_lowercase())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn versions_compare() {
        assert!(newer("1.9.0", "1.8.1"));
        assert!(newer("v1.10.0", "1.9.9"));
        assert!(newer("2.0.0", "1.99.99"));
        assert!(!newer("1.8.1", "1.8.1"));
        assert!(!newer("1.8.0", "1.8.1"));
        assert!(!newer("garbage", "1.8.1"));
    }

    /// real network: finds the published release and downloads + verifies a file of it (cargo test -- --ignored)
    #[cfg(windows)]
    #[test]
    #[ignore]
    fn github_latest_and_verified_download() {
        let v = latest().expect("latest");
        assert!(parse(&v) >= (1, 8, 1), "{v}");
        let f = download("1.8.1", "Windows-KeyZoo-ChayLuon-v1.8.1.exe").expect("download");
        assert!(std::fs::metadata(&f).unwrap().len() > 1_000_000);
        let _ = std::fs::remove_file(f);
        assert!(download("1.8.1", "khong-co.exe").is_err());
    }
}
