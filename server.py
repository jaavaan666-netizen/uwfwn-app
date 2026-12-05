from flask import Flask, request, jsonify
import subprocess, json, re, os, tempfile

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024
USED = set()
if os.path.exists("used.txt"):
    USED = set(open("used.txt").read().split())

def sms_za_simu():
    out = subprocess.check_output(
        ["termux-sms-list", "-l", "200", "-t", "inbox"])
    return json.loads(out)

def pata_id(text):
    m = re.search(r'\b\d{3}_[A-Z0-9]{6,}\b', text.upper())
    return m.group(0) if m else None

def pata_kiasi(text):
    m = re.search(r'UMEPOKEA\s*TSH\s*([\d,\.]+)', text.upper())
    return re.sub(r'[,\.]', '', m.group(1)) if m else None

def norm(t):
    return re.sub(r'\s+', '', t.upper())

def ocr(path):
    r = subprocess.run(["tesseract", path, "stdout"],
                       capture_output=True, text=True, timeout=90)
    return r.stdout

def zilizopatikana(text, smss):
    """Rudisha seti ya namba za muamala zilizo kwenye 'text' NA kwenye SMS halisi."""
    n = norm(text)
    ok = set()
    for s in smss:
        sid = pata_id(s["body"])
        kiasi = pata_kiasi(s["body"])
        if not sid or not kiasi:
            continue
        if sid in n and ("UMEPOKEATSH" + kiasi) in re.sub(r'[,\.]', '', n):
            ok.add(sid)
    return ok

@app.post("/thibitisha")
def thibitisha():
    ujumbe = (request.form.get("ujumbe") or "").strip()
    picha = request.files.get("picha")
    if not ujumbe and not picha:
        return jsonify(ok=False, msg="Weka meseji au picha")

    smss = sms_za_simu()
    seti = []

    if ujumbe:
        if not pata_id(ujumbe):
            return jsonify(ok=False, msg="Namba ya muamala haikupatikana kwenye meseji")
        seti.append(zilizopatikana(ujumbe, smss))

    if picha:
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
        try:
            picha.save(tmp.name)
            tmp.close()
            maandishi = ocr(tmp.name)
        except Exception:
            return jsonify(ok=False, msg="Picha haikusomeka")
        finally:
            try: os.unlink(tmp.name)
            except Exception: pass
        seti.append(zilizopatikana(maandishi, smss))

    ids = set.intersection(*seti)
    if not ids:
        if len(seti) == 2 and all(seti):
            return jsonify(ok=False, msg="Meseji na picha havilingani")
        return jsonify(ok=False, msg="Malipo hayajapatikana")

    id_ = sorted(ids)[0]
    if id_ in USED:
        return jsonify(ok=False, msg="Muamala huu umeshatumika")
    USED.add(id_)
    open("used.txt", "a").write(id_ + "\n")
    return jsonify(ok=True, msg="Malipo yamethibitishwa")

@app.get("/")
def home():
    return open("index.html", encoding="utf-8").read()

app.run(host="0.0.0.0", port=5000)
