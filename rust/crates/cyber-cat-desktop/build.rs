use std::env;
use std::path::PathBuf;
use std::process::Command;

fn main() {
    println!("cargo:rerun-if-changed=src/macos_bridge.m");

    #[cfg(target_os = "macos")]
    {
        let out_dir = PathBuf::from(env::var("OUT_DIR").expect("OUT_DIR not set"));
        let obj_path = out_dir.join("macos_bridge.o");
        let lib_path = out_dir.join("libmacos_bridge.a");

        let status = Command::new("clang")
            .args([
                "-fobjc-arc",
                "-O2",
                "-Wall",
                "-c",
                "src/macos_bridge.m",
                "-o",
            ])
            .arg(&obj_path)
            .status()
            .expect("failed to run clang");
        assert!(status.success(), "clang failed to compile src/macos_bridge.m");

        let ar_status = Command::new("ar")
            .args(["crs"])
            .arg(&lib_path)
            .arg(&obj_path)
            .status()
            .expect("failed to run ar");
        assert!(ar_status.success(), "ar failed to create libmacos_bridge.a");

        println!("cargo:rustc-link-search=native={}", out_dir.display());
        println!("cargo:rustc-link-lib=static=macos_bridge");
        println!("cargo:rustc-link-lib=framework=AppKit");
        println!("cargo:rustc-link-lib=framework=CoreGraphics");
        println!("cargo:rustc-link-lib=framework=QuartzCore");
        println!("cargo:rustc-link-lib=framework=IOSurface");
    }
}
