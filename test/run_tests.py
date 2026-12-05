"""Compile and run every sample; stdout must equal the sample run with typed input removed."""
import json, os, re, subprocess, sys, tempfile

data = json.load(open(sys.argv[1]))
norm = lambda s: "\n".join(line.rstrip() for line in s.rstrip().split("\n"))
fails = 0
for c in data["cases"]:
    stdin = "\n".join(re.findall(r"\[\[(.*?)\]\]", c["run"])) + "\n"
    expected = re.sub(r"\[\[(.*?)\]\]\n?", "", c["run"])
    d = tempfile.mkdtemp()
    if c["lang"] == "cpp":
        open(f"{d}/a.cpp", "w").write(c["code"])
        r = subprocess.run(["g++", "-std=c++17", "-Wall", "-Wextra", "-o", f"{d}/a", f"{d}/a.cpp"], capture_output=True, text=True)
        cmd = [f"{d}/a"]
    elif c["lang"] == "java":
        open(f"{d}/Main.java", "w").write(c["code"])
        r = subprocess.run(["javac", "-Xlint:all", f"{d}/Main.java"], capture_output=True, text=True)
        r.stderr = "\n".join(l for l in r.stderr.splitlines() if "Picked up" not in l)
        cmd = ["java", "-cp", d, "Main"]
    else:
        open(f"{d}/a.py", "w").write(c["code"])
        r = subprocess.CompletedProcess([], 0, "", "")
        cmd = [sys.executable, f"{d}/a.py"]
    if r.returncode != 0 or r.stderr.strip():
        print(f"BUILD {c['id']} [{c['lang']}]:\n{r.stderr}")
        if r.returncode != 0:
            fails += 1
            continue
    out = subprocess.run(cmd, input=stdin, capture_output=True, text=True, timeout=20)
    if norm(out.stdout) != norm(expected):
        fails += 1
        print(f"FAIL {c['id']} [{c['lang']}]\n--- expected\n{expected}\n--- got\n{out.stdout}{out.stderr}")
print(f"{len(data['cases']) - fails}/{len(data['cases'])} samples pass")
sys.exit(1 if fails else 0)
