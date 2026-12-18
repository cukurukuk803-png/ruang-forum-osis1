"""Build the Android site archive from Git-tracked sources, never local sessions."""
import os
import subprocess
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
os.chdir(root)
archive = Path("site (1).zip")
stage = archive.with_suffix(".zip.part")
names = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
# Keep the offline catalog and models needed for npm test. Omit the old
# deployment configuration, nested archives, and working copies.
files = {"Dockerfile", ".dockerignore", ".gitignore", "README.md", "robots.txt",
         "index.html", "404.html", "package.json", "package-lock.json",
         "schema.sql", "server.mjs"}
folders = {"assets", "art", "css", "docs", "fictur", "js", "tests", "scripts", "references"}
selected = []
for name in names:
    path = Path(name)
    if not name or (name not in files and path.parts[0] not in folders):
        continue
    if path.is_symlink() or path.suffix.lower() == ".zip":
        continue
    if any(part.startswith(".env") or part in {"node_modules", ".local-db"} for part in path.parts):
        raise ValueError(name)
    selected.append(name)

try:
    with zipfile.ZipFile(stage, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=5) as out:
        for name in selected:
            out.write(name)
    with zipfile.ZipFile(stage) as check:
        if check.testzip() or not files.issubset(check.namelist()):
            raise RuntimeError("Arsip tidak lengkap")
        for name in selected:
            if check.read(name) != Path(name).read_bytes():
                raise ValueError(name)
    stage.replace(archive)
    print(f"OK {archive} · {len(selected)} berkas")
finally:
    stage.unlink(missing_ok=True)
