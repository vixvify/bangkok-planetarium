"""Download listed reference images to references/. Python 3 standard library only."""
import json, time, urllib.request, urllib.error
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
BASE = Path(__file__).resolve().parent
ROWS = json.loads((BASE / "sources.json").read_text(encoding="utf-8"))

def download(row):
    target = BASE / "references" / row["category"] / row["filename"]
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists() and target.stat().st_size > 100:
        return {"filename": str(target.relative_to(BASE)), "status": "exists"}
    error = ""
    for attempt in range(2):
        try:
            request = urllib.request.Request(row["url"], headers={"User-Agent": "PlanetariumReferencePack/1.0 (personal architecture research; Python urllib)", "Accept": "image/*", "Referer": row["source"]})
            with urllib.request.urlopen(request, timeout=30) as response:
                data = response.read(60 * 1024 * 1024 + 1)
                if len(data) > 60 * 1024 * 1024 or len(data) < 100:
                    raise ValueError("Unexpected size")
                if not (data.startswith(b"\xff\xd8\xff") or data.startswith(b"\x89PNG\r\n\x1a\n") or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")):
                    raise ValueError("Response is not JPEG, PNG or WebP")
                target.write_bytes(data)
            return {"filename": str(target.relative_to(BASE)), "status": "downloaded", "bytes": len(data)}
        except Exception as exc:
            error = str(exc)
            time.sleep(2 * (attempt + 1))
    return {"filename": row["filename"], "status": "failed", "error": error, "url": row["url"], "source": row["source"]}

def main():
    results=[]
    with ThreadPoolExecutor(max_workers=3) as pool:
        for result in pool.map(download, ROWS):
            results.append(result)
            print(result["status"], result["filename"], flush=True)
    (BASE / "download_report.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Available: {sum(r['status'] != 'failed' for r in results)}/{len(results)}. See download_report.json for failures.")
    print("For blocked links, open the source page and save the original manually. Respect image licenses.")

if __name__ == "__main__":
    main()
