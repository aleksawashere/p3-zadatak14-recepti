#!/usr/bin/env bash
# Provera za vežbu – pokreće se iz root direktorijuma projekta:
#   chmod +x checkit-recepti.sh
#   sudo ./checkit-recepti.sh pg20220043
U="$(printf '%s' "${1:-}" | tr '[:upper:]' '[:lower:]')"
if ! [[ "$U" =~ ^[a-z]{2}[0-9]{8}$ ]]; then
  echo "Upotreba: sudo $0 <username>   (dva slova i osam cifara, npr. pg20220043)"
  exit 1
fi
python3 - "$U" <<'PY'
import http.cookiejar, json, os, re, subprocess, sys, urllib.error, urllib.request, zipfile
U = sys.argv[1]
IME = "Recepti: pretraga i dodavanje"; APLIKACIJA = REPO = BAZA = "recepti"; PORT = 8080; BUILD = True; DOKAZ = False; POCETNA = "/api/categories"
K1, K2 = "00000000-0000-0000-0000-000000000301", "00000000-0000-0000-0000-000000000302"; NEMA = "00000000-0000-0000-0000-000000000fff"
FETCH = r"fetch\(\s*[\"'`]/api/recipes"
def ciscenje(): sql("DELETE FROM recipes WHERE title LIKE 'Provera%'")
def next_js():
    k = kolone("recipes")
    ok(4, .75, k.get("title", [])[1:3] == ["NO", "150"], "title do 150 znakova, obavezno")
    ok(4, .5, k.get("minutes", [""])[0:2] == ["integer", "NO"], "minutes ceo broj, obavezno")
    ok(4, .75, k.get("vegan", [""])[0:2] == ["boolean", "NO"] and "false" in k["vegan"][3], "vegan: podrazumevano false, obavezno")
    ok(4, 1, k.get("category_id", [""])[0:2] == ["uuid", "NO"] and "categories" in fk("recipes"), "category_id: obavezan spoljni ključ ka categories")
    ciscenje()
    o = zahtev("POST", "/api/recipes", {"title": "Provera pasta", "minutes": 25, "vegan": True, "categoryId": K1})
    ok(6, 1.25, o[0] == 201 and sql("SELECT vegan FROM recipes WHERE title='Provera pasta'") == "t", "POST: 201 i upis u bazu")
    l = [zahtev("POST", "/api/recipes", {"title": n, "minutes": m, "categoryId": c}) for n, m, c in (("", 5, K1), ("Provera x", 0, K1), ("Provera x", "5", K1), ("Provera x", 5, ""))]
    ok(6, 1, all(i[0] == 400 and ima_gresku(i) for i in l), "POST: 400 za neispravne podatke")
    o = zahtev("POST", "/api/recipes", {"title": "Provera x", "minutes": 5, "categoryId": NEMA})
    ok(6, .75, o[0] == 404 and greska(o, "Kategorija ne postoji"), "POST: 404 za nepostojeću kategoriju")
    sql(f"INSERT INTO recipes (title, minutes, category_id) VALUES ('Provera Grcka salata', 10, '{K2}')")
    def g(p):
        st, d = zahtev("GET", "/api/recipes" + p); return [i for i in d if str(i.get("title", "")).startswith("Provera")] if st == 200 and isinstance(d, list) else []
    sve = g("")
    ok(5, 1, [i["title"] for i in sve] == ["Provera Grcka salata", "Provera pasta"] and sve[0].get("category") == "Salate" and all(x in sve[0] for x in ("id", "minutes", "vegan")), "GET: svi recepti po nazivu, sa imenom kategorije")
    ok(5, 1, [i["title"] for i in g(f"?categoryId={K1}")] == ["Provera pasta"], "GET: filter categoryId")
    ok(5, 1, [i["title"] for i in g("?q=PROVERA%20GRCKA")] == ["Provera Grcka salata"], "GET: pretraga q, bez razlike velikih i malih slova")
    f = "src/components/RecipesClient.tsx"; t = citaj(f)
    ok(7, 1, klijentska(f, "useEffect", "useState", FETCH), "RecipesClient: useEffect, useState i /api/recipes")
    ok(7, 1, re.search(FETCH, t) and re.search(r"\bq\b", t) and "categoryId" in t and re.search(r"\}\s*,\s*\[\s*\w+\s*,\s*\w+", t), "lista se učitava kada se promeni pretraga ili kategorija")
    ok(7, .5, re.search(FETCH, t) and "Sve kategorije" in strana("/"), "izbor kategorije sa opcijom Sve kategorije")
    ok(7, .5, "Nema recepata." in t, "tekst Nema recepata.")
    c = citaj("src/components/RecipeCard.tsx")
    ok(8, 1, all(i in c for i in ("title", "minutes", "vegan", "category", "min", "Vegan")) and "<RecipeCard" in t, "RecipeCard: naziv, kategorija, minuti i oznaka Vegan")
    ok(8, 1.5, klijentska("src/components/RecipeForm.tsx", "useState", r"fetch\(", "POST", "onCreated"), "RecipeForm: klijentska forma sa POST i onCreated")
    ok(8, .5, "Dodaj recept" in strana("/"), "dugme Dodaj recept na stranici")

URL = f"http://localhost:{PORT}"
APP, DB, IMG = f"{U}-app", f"{U}-baza", f"{U}-web"
B = {i: 0.0 for i in range(1, 11)}
FALI = {i: [] for i in B}
def run(*a, t=30):
    try:
        r = subprocess.run(a, capture_output=True, text=True, timeout=t, env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
        return r.stdout.strip() if r.returncode == 0 else ""
    except Exception:
        return ""
def ok(n, poeni, uslov, opis):
    if uslov: B[n] += poeni
    else: FALI[n].append(opis)
# tekst se poredi i sa i bez naših slova (č ili c, đ ili dj ...), jer VM ima samo englesku tastaturu
def slova(t):
    for a, b in ("čc", "ćc", "žz", "šs", "đd", "ČC", "ĆC", "ŽZ", "ŠS", "ĐD"): t = t.replace(a, b)
    return t.replace("dj", "d").replace("Dj", "D")
class Tekst(str):
    def __contains__(self, x): return slova(x) in slova(str(self))
def citaj(p):
    try: return Tekst(open(p, encoding="utf-8").read())
    except OSError: return Tekst("")
def sql(q): return run("docker", "exec", DB, "psql", "-U", "student", "-d", BAZA, "-tAc", q)
def klijent(): return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def zahtev(metoda, putanja, telo=None, k=None):
    r = urllib.request.Request(URL + putanja, method=metoda, data=None if telo is None else json.dumps(telo).encode(), headers={"Content-Type": "application/json"})
    try:
        with (k or klijent()).open(r, timeout=40) as o: st, t = o.status, o.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e: st, t = e.code, e.read().decode("utf-8", "replace")
    except Exception: return 0, None
    try: return st, json.loads(t)
    except ValueError: return st, t
def strana(p, k=None):
    st, t = zahtev("GET", p, k=k)
    t = t if isinstance(t, str) else ""
    # samo vidljiv tekst: bez skripti, komentara i tagova
    t = re.sub(r"(?s)<script.*?</script>|<!--.*?-->", "", t)
    return Tekst(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t)).replace("&quot;", '"').replace("&amp;", "&"))
def greska(o, tekst): return isinstance(o[1], dict) and slova(str(o[1].get("error"))) == slova(tekst)
def ima_gresku(o): return isinstance(o[1], dict) and bool(o[1].get("error"))
def kolone(t):
    r = {}
    for l in sql(f"SELECT column_name||'|'||data_type||'|'||is_nullable||'|'||coalesce(character_maximum_length::text,'')||'|'||coalesce(column_default,'') FROM information_schema.columns WHERE table_name='{t}'").splitlines():
        p = l.split("|"); r[p[0]] = p[1:]
    return r
def fk(t): return set(sql(f"SELECT ccu.table_name FROM information_schema.table_constraints tc JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name=ccu.constraint_name WHERE tc.table_name='{t}' AND tc.constraint_type='FOREIGN KEY'").split())
def klijentska(p, *delovi):
    t = citaj(p)
    return bool(re.search(r"^\s*['\"]use client['\"]", t)) and all(re.search(d, t) for d in delovi)

print(f"PROVERA – {IME} – {U}\nDirektorijum: {os.getcwd()}\n")
# 1 Dockerfile
d = citaj("Dockerfile")
def red(r):
    m = re.search(r"(?im)^\s*" + r, d)
    return m.start() if m else -1
p1, p2, p3 = red(r"COPY\s+.*package"), red(r"RUN\s+npm\s+(install|ci)"), red(r"COPY\s+\.\s+\.")
ok(1, 1, red(r"FROM\s+\S*node:24-alpine") >= 0 and red(r"WORKDIR\s+/app") >= 0 and 0 <= p1 < p2 < p3 and red(r"EXPOSE\s+3000") >= 0 and red(r'CMD\s*\[\s*"npm"\s*,\s*"run"\s*,\s*"dev"\s*\]') >= 0, "Dockerfile: prvo paketi pa kod, EXPOSE 3000, CMD kao niz")
# 2 compose.yaml
try: c = json.loads(run("docker", "compose", "config", "--format", "json") or "{}")
except ValueError: c = {}
s = c.get("services", {}); w = s.get("web", {}); b = s.get("database", {}); sirovo = citaj("compose.yaml")
def meta(x): return {str(v.get("target")): v for v in x.get("volumes") or []}
ok(2, .5, c.get("name") == f"{U}-{APLIKACIJA}", f"naziv aplikacije {U}-{APLIKACIJA}")
ok(2, .25, w.get("container_name") == APP and b.get("container_name") == DB, f"kontejneri {APP} i {DB}")
ok(2, .25, w.get("image") == IMG and (bool(w.get("build")) == BUILD), f"imidž {IMG} " + ("i build" if BUILD else "bez build"))
ok(2, .25, any(str(p.get("published")) == str(PORT) and str(p.get("target")) == "3000" for p in w.get("ports") or []), f"port {PORT} na 3000")
ok(2, .25, "env/web.env" in sirovo and "env/database.env" in sirovo and "env_file" in sirovo, "env fajlovi")
mr = [k for k, v in c.get("networks", {}).items() if (v or {}).get("name") == f"{U}-mreza"]
ok(2, .5, bool(mr) and re.search(rf"name:\s*[\"']?{U}-mreza", sirovo) and all(mr[0] in (x.get("networks") or {}) for x in (w, b)), f"mreža sa eksplicitnim imenom {U}-mreza na oba servisa")
mw, mb = meta(w), meta(b)
ok(2, .25, c.get("name") == f"{U}-{APLIKACIJA}" and mw.get("/app", {}).get("type") == "bind" and "/app/node_modules" in mw and "/app/.next" in mw, "volumeni servisa web")
ok(2, .25, mb.get("/var/lib/postgresql/data", {}).get("source") == f"{U}-pgdata", f"volumen {U}-pgdata")
z = (w.get("depends_on") or {}).get("database") or {}
ok(2, .5, "pg_isready" in " ".join(map(str, (b.get("healthcheck") or {}).get("test") or [])) and z.get("condition") == "service_healthy", "provera baze i čekanje da baza bude zdrava")
# 3 aplikacija radi
radi = all(run("docker", "inspect", "-f", "{{.State.Running}}", x) == "true" for x in (APP, DB)) and zahtev("GET", POCETNA)[0] == 200
if DOKAZ:
    t = citaj(f"{U}-docker.txt"); delovi = re.split(r"(?m)^(IMAGES|CONTAINERS|VOLUMES|NETWORKS)\s*$", t); sek = dict(zip(delovi[1::2], delovi[2::2]))
    ok(3, .5, radi, f"aplikacija nije pokrenuta ({APP}, {DB}, localhost:{PORT})")
    ok(3, .5, f"{U}-web" in sek.get("IMAGES", "") and APP in sek.get("CONTAINERS", "") and f"{U}-pgdata" in sek.get("VOLUMES", "") and f"{U}-mreza" in sek.get("NETWORKS", ""), f"{U}-docker.txt sa sva četiri dela")
else: ok(3, 1, radi, f"aplikacija nije pokrenuta ({APP}, {DB}, localhost:{PORT})")
# 4-8 Next.js
if radi:
    try: next_js()
    finally: ciscenje()
else:
    for i in range(4, 9): FALI[i].append("aplikacija nije pokrenuta u trenutku provere")
# 9-10 Git
G = ("git", "-c", "safe.directory=*"); grana = f"{U}-resenje"
ok(9, 1, run(*G, "rev-parse", "--abbrev-ref", "HEAD") == grana, f"trenutna grana {grana}")
n = run(*G, "rev-list", "--count", f"main..{grana}")
ok(9, 1, n.isdigit() and int(n) >= 3, "bar 3 commit-a posle grane main")
o = run(*G, "remote", "get-url", "origin")
ok(10, 1, re.search(rf"[/:]{REPO}-{U}(\.git)?/?$", o), f"origin je tvoj repozitorijum {REPO}-{U}")
l = run(*G, "rev-parse", grana); r = run(*G, "ls-remote", "origin", f"refs/heads/{grana}").split()
ok(10, 2, l and r and l == r[0], "grana je push-ovana, poslednji commit je isti")
# izveštaj
M = {1: 1, 2: 3, 3: 1, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 2, 10: 3}
R = ["=" * 60, f"SUMARNA PROVERA – {IME} – {U}", "=" * 60]
for i in B:
    if i in (1, 4, 9): R.append({1: "Docker", 4: "Next.js", 9: "Git"}[i])
    R.append(f"  Zahtev {i:2}: {B[i]:.2f} / {M[i]:.2f}" + (" - OK" if not FALI[i] else " - proveriti: " + "; ".join(FALI[i])))
R += ["-" * 60, f"Docker {sum(B[i] for i in (1,2,3)):.2f} / 5   Next.js {sum(B[i] for i in range(4,9)):.2f} / 15   Git {B[9]+B[10]:.2f} / 5", f"UKUPNO: {sum(B.values()):.2f} / 25.00"]
print("\n".join(R))
sp = f"sumarna-provera-{U}.txt"; open(sp, "w", encoding="utf-8").write("\n".join(R) + "\n")
with zipfile.ZipFile(f"dokazi-{U}.zip", "w", zipfile.ZIP_DEFLATED) as zf:
    for f in ["Dockerfile", "compose.yaml", "env/web.env", f"{U}-docker.txt", sp]:
        if os.path.exists(f): zf.write(f)
    for k, _, ff in os.walk("src"):
        for f in ff: zf.write(os.path.join(k, f))
print(f"[OK] Kreiran ZIP fajl: dokazi-{U}.zip")
PY
