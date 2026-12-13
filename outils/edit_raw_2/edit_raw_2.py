#!/usr/bin/env python3
"""Style de montage « Edit RAW 2 » (plan unique, serif autour du visage).

Plan unique face caméra, aucun effet, sous-titres en Instrument Serif blanc posés
à hauteur des yeux de part et d'autre du visage, qui s'allument mot par mot sur
place (sans glisser, sans fondu). Voir styles/06-edit-raw-2.md.

Usage :
  python3 outils/edit_raw_2/edit_raw_2.py <video> [options]

Options :
  --format vertical|paysage   vertical 1080x1920 (défaut) ou paysage 1920x1080 comme l'original
  --langue fr                 langue de la transcription (défaut fr)
  --look raw|aucun            vignette ronde + étalonnage chaud (défaut raw)
  --fisheye                   ajoute une déformation grand angle
  --musique CHEMIN|aucune     défaut : aucune
  --musique-gain -16          gain de la musique en dB
  --cartes FICHIER            découpage corrigé à la main (format de cartes.txt)
  --sortie DOSSIER            défaut : projets/<nom de la vidéo>
  --calque                    texte cyan semi transparent (test de superposition)

L'original n'est jamais modifié : tout est écrit dans le dossier de sortie.
"""
import argparse, json, os, re, shutil, statistics, subprocess, sys, unicodedata
from pathlib import Path
from PIL import Image, ImageFont

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
POLICES = ICI / "polices"
POLICE = POLICES / "InstrumentSerif-Regular.ttf"
MUSIQUE_DEFAUT = "aucune"
FF = shutil.which("ffmpeg") or "ffmpeg"
FP = shutil.which("ffprobe") or "ffprobe"

# Mesures relevées sur l'original (1080 x 608, visage de 160 px de large)
TAILLE_REL = 46 / 1080      # taille du texte rapportée à la largeur de l'image
ECART_REL = 1.79            # écart entre colonnes rapporté à la largeur du visage
BASE_REL = 0.68             # ligne de base sous la ligne des yeux, en tailles de police
INTERLIGNE = 0.87           # grille d'ouverture : rangées à +0,17 et +1,04 taille sous la base
DECAL_OUVERTURE = 0.048     # grille d'ouverture décalée vers la droite (mesuré sur l'original)
ASS_FACTEUR = 1.30          # taille ASS = taille en pixels x 1,30 (étalonnage libass)
DESCENTE = 0.31             # ancrage \an1/\an3 = ligne de base + 0,31 x taille
MAX_MOTS = 7
PAUSE_COUPE = 1.20          # une pause plus longue ferme la phrase
TENUE_MAX = 2.0             # au delà, la carte s'éteint 0,8 s après le dernier mot

MOTS_OUTILS = set("""a à au aux de du des d le la les l un une et ou mais que qu qui je j tu il
elle on nous vous ils elles me m te t se s ce c en y ne n pas pour par sur dans avec sans
ton ta tes mon ma mes son sa ses leur leurs notre votre est sont the a an of to in and i
my your is am are for with""".split())


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def sonde(video):
    o = json.loads(subprocess.check_output([FP, "-v", "error", "-select_streams", "v:0", "-show_streams",
                                            "-show_format", "-of", "json", video]))
    s = o["streams"][0]
    w, h = s["width"], s["height"]
    rot = 0
    for sd in s.get("side_data_list", []) or []:
        rot = int(sd.get("rotation", 0) or 0)
    if abs(rot) in (90, 270):
        w, h = h, w
    return w, h, float(o["format"]["duration"])


# ---------- transcription ----------
def transcrire(video, travail, langue):
    cache = travail / "mots.json"
    if cache.exists():
        return json.load(open(cache))
    wav = travail / "voix16k.wav"
    run([FF, "-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "16000", str(wav)])
    import mlx_whisper
    r = mlx_whisper.transcribe(str(wav), path_or_hf_repo="mlx-community/whisper-large-v3-turbo",
                               word_timestamps=True, language=langue)
    mots = [{"brut": w["word"].strip(), "debut": float(w["start"]), "fin": float(w["end"])}
            for s in r["segments"] for w in s.get("words", []) if w["word"].strip()]
    recaler(mots, wav)
    json.dump(mots, open(cache, "w"), ensure_ascii=False, indent=1)
    return mots


def recaler(mots, wav):
    """Whisper rattache souvent la pause au mot suivant (mot affiché trop tôt).
    On repousse l'attaque à la fin du dernier creux d'énergie d'au moins 0,15 s."""
    import numpy as np, wave
    with wave.open(str(wav)) as f:
        x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32)
    pas = 160                                   # 10 ms à 16 kHz
    rms = np.sqrt(np.convolve(x ** 2, np.ones(pas) / pas, "same")[::pas] + 1e-9)
    seuil = 0.30 * np.median(rms[rms > np.percentile(rms, 40)])
    for m in mots:
        a, b = int(m["debut"] * 100), int(min(m["fin"], m["debut"] + 1.5) * 100)
        bas = rms[a:b] < seuil
        run_len, dernier = 0, None
        for i, v in enumerate(bas):
            run_len = run_len + 1 if v else 0
            if run_len >= 15:
                dernier = i
        if dernier is not None:
            j = dernier
            while j + 1 < len(bas) and bas[j + 1]:
                j += 1
            nouveau = (a + j + 1) / 100
            if nouveau < m["fin"] - 0.05:
                m["debut"] = round(nouveau, 2)


def nettoyer(brut):
    t = brut.replace("’", "'").replace("-", " ").replace("–", " ").replace("—", " ")
    garde_question = t.rstrip().endswith("?")
    t = re.sub(r"[.,;:!?…\"«»()\[\]]", "", t).strip()
    if not (len(t) >= 2 and t.isupper()):      # SEO, GEO, IA restent en capitales
        t = t.lower()
    return t + ("?" if garde_question else "")


# ---------- visage ----------
def mesurer_visage(video, travail, duree, vf_geo):
    dossier = travail / "visage"
    dossier.mkdir(exist_ok=True)
    imgs = []
    for i in range(7):
        t = duree * (i + 0.5) / 7
        p = dossier / f"v{i}.png"
        run([FF, "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1"] +
            (["-vf", vf_geo] if vf_geo else []) + [str(p)])
        imgs.append(str(p))
    sortie = subprocess.check_output(["swift", str(ICI / "visage.swift")] + imgs, stderr=subprocess.DEVNULL)
    res = [r for r in json.loads(sortie) if r.get("ok")]
    if not res:
        sys.exit("Aucun visage détecté : vérifie que la vidéo est bien face caméra.")
    med = lambda k: statistics.median(r[k] for r in res)
    return {"cx": med("cx"), "eye_y": med("eye_y"), "largeur": med("largeur"), "n": len(res)}


# ---------- mise en page ----------
class Mesure:
    def __init__(self, px):
        self.f = ImageFont.truetype(str(POLICE), max(8, round(px)))
        self.k = px / max(8, round(px))

    def __call__(self, txt):
        return self.f.getlength(txt) * self.k


def couper_en_deux(mots, larg, colmax):
    """Choisit la coupure gauche | droite. La droite porte la charge (le mot clé),
    la gauche finit volontiers sur un mot outil : le visage fait suspense."""
    n = len(mots)
    meilleur = None
    for k in range(1, n):
        g, d = mots[:k], mots[k:]
        wg, wd = larg(g), larg(d)
        if wg > colmax or wd > colmax:
            continue
        cout = abs(wg - wd) / max(colmax, 1)
        if g[-1].rstrip("?").lower() in MOTS_OUTILS:
            cout -= 0.15
        if len(d) > 4:
            cout += 0.4
        if meilleur is None or cout < meilleur[0]:
            meilleur = (cout, k)
    return meilleur[1] if meilleur else None


CONJONCTIONS = set("""et mais ou donc car qui que quand parce pour si alors puis sauf comme
and but that to so if because when or""".split())
ARTICLES = set("le la les un une de du des au aux l d the a an of my mon ma mes ton ta tes".split())


def phrases(mots):
    """Une phrase finit sur . ? ! ou sur une pause de plus de 1,2 s."""
    out, cur = [], []
    for i, m in enumerate(mots):
        cur.append(m)
        nxt = mots[i + 1] if i + 1 < len(mots) else None
        if nxt is None or re.search(r"[.?!]$", m["brut"]) or nxt["debut"] - m["fin"] > PAUSE_COUPE:
            out.append(cur); cur = []
    return out


def grouper(mots, larg, colmax):
    """Découpe chaque phrase en cartes de 3 à 7 mots (5 visé), coupures de préférence
    après une virgule, devant une conjonction ou sur une pause ; jamais après un article."""
    cartes = []
    for p, ph in enumerate(phrases(mots)):
        n = len(ph)
        txt = [w["txt"] for w in ph]
        inf = float("inf")
        best, prev = [0.0] + [inf] * n, [-1] * (n + 1)
        for j in range(1, n + 1):
            for i in range(max(0, j - MAX_MOTS), j):
                if best[i] == inf:
                    continue
                carte, L = txt[i:j], j - i
                if disposition(carte, larg, colmax, p == 0 and i == 0) is None and not (L == 1 and n == 1):
                    continue
                c = 2 + 0.15 * (L - 5) ** 2 + (3 if L < 3 and n >= 3 else 0) + (6 if L == 1 and n >= 2 else 0)
                if j < n:
                    if re.search(r"[,;:]$", ph[j - 1]["brut"]):
                        c -= 1.0
                    if txt[j] in CONJONCTIONS:
                        c -= 1.0
                    c -= 1.5 * min(ph[j]["debut"] - ph[j - 1]["fin"], 0.6)
                    if txt[j - 1] in ARTICLES:
                        c += 1.5
                if best[i] + c < best[j]:
                    best[j], prev[j] = best[i] + c, i
        if best[n] == inf:          # rien ne tient : coupe brute par 2
            cartes += [ph[k:k + 2] for k in range(0, n, 2)]
            continue
        bornes, j = [], n
        while j > 0:
            bornes.append((prev[j], j)); j = prev[j]
        cartes += [ph[i:j] for i, j in reversed(bornes)]
    return cartes


def grille(txt, larg, colmax):
    """Deux rangées lues à travers le visage : « i am | so so / incredibly | rich »."""
    best = None
    for r in range(2, len(txt) - 1):
        a, b = txt[:r], txt[r:]
        ka, kb = couper_en_deux(a, larg, colmax), couper_en_deux(b, larg, colmax)
        if ka and kb:
            c = abs(larg(a) - larg(b))
            if best is None or c < best[0]:
                best = (c, [(a[:ka], a[ka:]), (b[:kb], b[kb:])])
    return best[1] if best else None


def disposition(txt, larg, colmax, ouverture):
    """Une rangée si elle tient ; la carte d'ouverture (4 à 8 mots) passe en grille comme
    l'original ; une carte trop large pour une rangée passe aussi en grille."""
    if ouverture and 4 <= len(txt) <= 8:
        g = grille(txt, larg, colmax)
        if g:
            return g
    if len(txt) >= 2:
        k = couper_en_deux(txt, larg, colmax)
        if k:
            return [(txt[:k], txt[k:])]
    if len(txt) >= 4:
        return grille(txt, larg, colmax)
    return None


def disposer(carte, larg, colmax, ouverture):
    """Renvoie une liste de rangées [(mots_gauche, mots_droite)]."""
    txt = [w["txt"] for w in carte]
    d = disposition(txt, larg, colmax, ouverture)
    if d:
        return d
    k = max(1, len(txt) // 2)
    return [(txt[:k], txt[k:])]


def lire_cartes(fichier, mots):
    """Format : une carte par ligne, « gauche | droite », rangées séparées par « / »."""
    lignes = [l.strip() for l in open(fichier, encoding="utf8") if l.strip() and not l.startswith("#")]
    cartes, dispo, i = [], [], 0
    for l in lignes:
        rangs, carte = [], []
        for r in l.split(" / "):
            g, _, d = r.partition("|")
            gm, dm = g.split(), d.split()
            rangs.append((gm, dm))
            for t in gm + dm:
                if i >= len(mots):
                    sys.exit("cartes.txt contient plus de mots que la transcription.")
                m = dict(mots[i]); m["txt"] = t; carte.append(m); i += 1
        cartes.append(carte); dispo.append(rangs)
    if i != len(mots):
        sys.exit(f"cartes.txt : {i} mots pour {len(mots)} transcrits. Garde le même nombre de mots.")
    return cartes, dispo


# ---------- ASS ----------
def ts(t):
    t = max(0.0, t)
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def ecrire_ass(chemin, W, H, px, cartes, dispo, xg, xd, base, fin_video, larg, calque, decal_ouverture=0.0):
    coul = "&H6600FFFF" if calque else "&H00FFFFFF"
    entete = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
ScaledBorderAndShadow: yes
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Raw,Instrument Serif,{px * ASS_FACTEUR:.1f},{coul},{coul},&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,1,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lignes = []
    for ci, (carte, rangs) in enumerate(zip(cartes, dispo)):
        nxt = cartes[ci + 1][0]["debut"] if ci + 1 < len(cartes) else None
        dern = carte[-1]["fin"]
        if nxt is None:
            fin = fin_video
        elif nxt - dern <= TENUE_MAX:
            fin = nxt
        else:
            fin = dern + 0.8
        # ordre d'allumage = ordre de parole ; rangées lues de gauche à droite
        n_rangs = len(rangs)
        bases = [base] if n_rangs == 1 else [base + 0.17 * px, base + 1.04 * px]
        bord_g = max(larg(g) for g, _ in rangs)
        dx = decal_ouverture if ci == 0 else 0.0   # l'original cale sa grille d'ouverture sur le visage du moment
        for k, mot in enumerate(carte):
            t0 = mot["debut"]
            t1 = carte[k + 1]["debut"] if k + 1 < len(carte) else fin
            if t1 - t0 < 0.02:
                continue
            idx = 0
            for r, (g, d) in enumerate(rangs):
                y = bases[r] + DESCENTE * px
                for cote, groupe in (("g", g), ("d", d)):
                    if not groupe:
                        idx += len(groupe); continue
                    morceaux = []
                    for w in groupe:
                        vis = idx <= k
                        morceaux.append(("" if vis else "{\\alpha&HFF&}") + w + ("" if vis else "{\\alpha&H00&}"))
                        idx += 1
                    texte = " ".join(morceaux)
                    if cote == "g":
                        if n_rangs > 1:   # ouverture : colonne gauche alignée à gauche, comme l'original
                            pos = f"{{\\an1\\pos({xg + dx - bord_g:.0f},{y:.0f})\\blur0.6}}"
                        else:
                            pos = f"{{\\an3\\pos({xg:.0f},{y:.0f})\\blur0.6}}"
                    else:
                        pos = f"{{\\an1\\pos({xd + dx:.0f},{y:.0f})\\blur0.6}}"
                    lignes.append(f"Dialogue: 0,{ts(t0)},{ts(t1)},Raw,,0,0,0,,{pos}{texte}")
    Path(chemin).write_text(entete + "\n".join(lignes) + "\n", encoding="utf8")


# ---------- look ----------
def masque_vignette(chemin, W, H):
    import numpy as np
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2) / np.sqrt(2)
    t = np.clip((d - 0.50) / (1.00 - 0.50), 0, 1)
    t = t * t * (3 - 2 * t)
    v = 1 - 0.90 * t
    Image.fromarray((v * 255).astype("uint8"), "L").convert("RGB").save(chemin)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--format", default="vertical", choices=["vertical", "paysage"])
    ap.add_argument("--langue", default="fr")
    ap.add_argument("--look", default="raw", choices=["raw", "aucun"])
    ap.add_argument("--fisheye", action="store_true")
    ap.add_argument("--musique", default=str(MUSIQUE_DEFAUT))
    ap.add_argument("--musique-gain", type=float, default=-16.0)
    ap.add_argument("--cartes")
    ap.add_argument("--sortie")
    ap.add_argument("--calque", action="store_true")
    a = ap.parse_args()

    video = os.path.abspath(a.video)
    nom = Path(video).stem
    sortie = Path(a.sortie).resolve() if a.sortie else RACINE / "projets" / nom
    travail, rendu = sortie / "travail", sortie / "sortie"
    travail.mkdir(parents=True, exist_ok=True); rendu.mkdir(parents=True, exist_ok=True)

    w, h, duree = sonde(video)
    W, H = (1080, 1920) if a.format == "vertical" else (1920, 1080)

    # 1. visage sur l'image source, puis recadrage centré sur lui
    v0 = mesurer_visage(video, travail, duree, None)
    if w / h > W / H:
        cw, ch = round(h * W / H), h
        cx0 = min(max(v0["cx"] - cw / 2, 0), w - cw); cy0 = 0
    else:
        cw, ch = w, round(w * H / W)
        cx0 = 0; cy0 = min(max(v0["eye_y"] - 0.40 * ch, 0), h - ch)
    cw -= cw % 2; ch -= ch % 2
    geo = f"crop={cw}:{ch}:{int(cx0)}:{int(cy0)},scale={W}:{H}:flags=lanczos,setsar=1"
    if a.fisheye:
        geo += ",lenscorrection=k1=-0.18:k2=-0.04:i=bilinear"
    v = mesurer_visage(video, travail, duree, geo)   # mesure finale dans l'image de sortie

    # 2. mise en page
    px = TAILLE_REL * W
    larg_px = Mesure(px)
    larg = lambda mots: larg_px(" ".join(mots))
    marge = 0.045 * W
    ecart = ECART_REL * v["largeur"]
    axe0 = W / 2 if abs(v["cx"] - W / 2) < 0.08 * W else v["cx"]
    colmax = (min(axe0, W - axe0) - ecart / 2) - marge
    alerte = None
    if colmax < 0.28 * W:          # visage large (vertical serré) : on resserre jusqu'au bord du visage
        ecart = max(1.15 * v["largeur"], 2 * (min(axe0, W - axe0) - marge - 0.28 * W))
        colmax = (min(axe0, W - axe0) - ecart / 2) - marge
    if v["largeur"] > 0.30 * W:
        alerte = (f"Visage trop grand dans le cadre ({100 * v['largeur'] / W:.0f} % de la largeur, "
                  "25 % conseillé) : recule la caméra pour que les deux colonnes respirent.")
    # l'original centre l'écart sur le milieu de l'image quand le visage y est (à 8 % près)
    axe = W / 2 if abs(v["cx"] - W / 2) < 0.08 * W else v["cx"]
    xg, xd = axe - ecart / 2, axe + ecart / 2
    base = v["eye_y"] + BASE_REL * px

    # 3. mots et cartes
    mots = transcrire(video, travail, a.langue)
    # Whisper coupe les élisions françaises (« t » + « 'amener ») : on recolle au mot d'avant (bug vu le 13/12/2026)
    colles = []
    for m in mots:
        if colles and m["brut"].strip()[:1] in ("'", "’", "-"):
            colles[-1] = dict(colles[-1], brut=colles[-1]["brut"].rstrip() + m["brut"].strip(), fin=m["fin"])
        else:
            colles.append(m)
    mots = colles
    for m in mots:
        m["txt"] = nettoyer(m["brut"])
    mots = [m for m in mots if m["txt"]]
    if a.cartes:
        cartes, dispo = lire_cartes(a.cartes, mots)
    else:
        cartes = grouper(mots, larg, colmax)
        dispo = [disposer(c, larg, colmax, i == 0) for i, c in enumerate(cartes)]
    with open(travail / "cartes.txt", "w", encoding="utf8") as f:
        f.write("# Une carte par ligne : gauche | droite. Rangées séparées par « / ». Même nombre de mots.\n")
        for rangs in dispo:
            f.write(" / ".join(f"{' '.join(g)} | {' '.join(d)}" for g, d in rangs) + "\n")
    ass = travail / "edit_raw_2.ass"
    # grille d'ouverture : l'original la pousse de 4,8 % de la largeur vers la droite (placement à la main)
    decal = DECAL_OUVERTURE * W if colmax >= 0.28 * W else 0.0
    ecrire_ass(ass, W, H, px, cartes, dispo, xg, xd, base, duree, larg, a.calque, decal)

    # 4. rendu
    poldir = travail / "polices"; poldir.mkdir(exist_ok=True)
    shutil.copy(POLICE, poldir / POLICE.name)
    chaine = f"[0:v]{geo},fps=30"
    entrees = [FF, "-v", "error", "-y", "-i", video]
    if a.look == "raw":
        masque = travail / "vignette.png"; masque_vignette(masque, W, H)
        entrees += ["-loop", "1", "-i", str(masque)]
        chaine += (",eq=contrast=1.06:saturation=1.12:gamma=0.96,"
                   "colorbalance=rs=0.05:bs=-0.05:rm=0.04:bm=-0.04,format=gbrp[v0];"
                   "[1:v]format=gbrp[m];[v0][m]blend=all_mode=multiply:shortest=1,format=yuv420p")
    chaine += f",ass={ass.name}:fontsdir=polices[v]"
    audio = "[0:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    if a.musique != "aucune":  # ffmpeg tourne dans le dossier de sortie : chemin absolu obligatoire (bug du 13/12/2026)
        a.musique = str(Path(a.musique).resolve())
    if a.musique != "aucune" and Path(a.musique).exists():
        entrees += ["-stream_loop", "-1", "-i", a.musique]
        im = 2 if a.look == "raw" else 1
        audio = (f"[{im}:a]atrim=start=30:duration={duree:.3f},asetpts=PTS-STARTPTS,volume={a.musique_gain}dB,"
                 f"afade=t=in:d=0.3,afade=t=out:st={max(0, duree - 0.5):.3f}:d=0.5[mu];"
                 f"[0:a][mu]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    out = rendu / f"{nom}_edit_raw_2_{a.format}.mp4"
    run(entrees + ["-filter_complex", f"{chaine};{audio}", "-map", "[v]", "-map", "[a]", "-t", f"{duree:.3f}",
                   "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
                   "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)], cwd=travail)

    # 5. images de contrôle (trois cartes pleines)
    ctl = []
    for j, ci in enumerate(sorted({0, len(cartes) // 2, len(cartes) - 1})):
        t = min(cartes[ci][-1]["fin"] + 0.05, duree - 0.05)
        p = rendu / f"controle_{j + 1}.png"
        run([FF, "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(out), "-frames:v", "1", str(p)])
        ctl.append(str(p))
    (sortie / "reglages.md").write_text(
        f"# Réglages Edit RAW 2 : {nom}\n\n"
        f"Format {a.format} {W}x{H}, look {a.look}, fisheye {'oui' if a.fisheye else 'non'}.\n"
        f"Visage : centre x {v['cx']:.0f}, yeux y {v['eye_y']:.0f}, largeur {v['largeur']:.0f} px ({v['n']} images).\n"
        f"Texte : Instrument Serif {px:.0f} px, colonne gauche alignée à droite sur x {xg:.0f}, "
        f"colonne droite alignée à gauche sur x {xd:.0f}, ligne de base y {base:.0f}.\n"
        f"Cartes : {len(cartes)} (voir travail/cartes.txt). Musique : {a.musique} à {a.musique_gain} dB.\n",
        encoding="utf8")
    if alerte:
        print("ATTENTION :", alerte)
    print(json.dumps({"video": str(out), "controles": ctl, "cartes": len(cartes), "alerte": alerte,
                      "visage": v, "texte_px": round(px), "xg": round(xg), "xd": round(xd), "base": round(base)},
                     ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
