//! Self-update from GitHub releases, the way KuroCat does it (no signing keys):
//! find the newest tag, download this build's file, check its SHA-256 against the digest GitHub
//! publishes for the asset, then swap it in and restart. Windows only; macOS and Linux open the
//! download page. The only data sent is a plain request to github.com.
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

#[cfg(not(windows))]
pub fn install(_ver: &str) -> Result<bool, String> {
    open_page();
    Ok(false)
}

/// download release asset `name` of version `ver` to the temp folder, checked against GitHub's SHA-256
#[cfg(windows)]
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

/// left over by a "run directly" update
pub fn cleanup() {
    if let Ok(exe) = std::env::current_exe() {
        let _ = std::fs::remove_file(exe.with_extension("exe.old"));
    }
}

#[cfg(windows)]
fn sha256(path: &std::path::Path) -> Option<String> {
    use sha2::{Digest, Sha256};
    let data = std::fs::read(path).ok()?;
    Some(Sha256::digest(&data).iter().map(|b| format!("{b:02x}")).collect())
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
