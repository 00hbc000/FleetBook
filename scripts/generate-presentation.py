#!/usr/bin/env python3
"""FleetBook — Présentation story-driven (DevSecOps). Beautiful, minimal text, big visuals."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os
from PIL import Image

CAP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "captures")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "FleetBook-Presentation.pptx")

# ─── Palette ────────────────────────────────────────────
NAVY   = RGBColor(0x0b, 0x1e, 0x3a)
NAVY2  = RGBColor(0x12, 0x2a, 0x4f)
AMBER  = RGBColor(0xf5, 0x9e, 0x0b)
AMBER_D= RGBColor(0xb4, 0x53, 0x09)
GREY   = RGBColor(0x64, 0x74, 0x8b)
LGREY  = RGBColor(0x94, 0xa3, 0xb8)
DARK   = RGBColor(0x1e, 0x29, 0x3b)
LIGHT  = RGBColor(0xf1, 0xf5, 0xf9)
LIGHT2 = RGBColor(0xe2, 0xe8, 0xf0)
WHITE  = RGBColor(0xff, 0xff, 0xff)
GREEN  = RGBColor(0x15, 0x80, 0x3d)
GREEN_L= RGBColor(0xdc, 0xfc, 0xe7)
RED    = RGBColor(0xb9, 0x1c, 0x1c)
RED_L  = RGBColor(0xfe, 0xe2, 0xe2)

prs = Presentation()
prs.slide_width  = Inches(13.333)
prs.slide_height = Inches(7.5)
SW = prs.slide_width
SH = prs.slide_height

def slide_blank(bg=WHITE):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, SW, SH)
    r.fill.solid(); r.fill.fore_color.rgb = bg
    r.line.fill.background(); r.shadow.inherit = False
    sp = r._element.getparent(); sp.remove(r._element); sp.insert(2, r._element)
    return s

def txt(s, text, l, t, w, h, sz=18, c=DARK, b=False, align=PP_ALIGN.LEFT, font="Calibri", italic=False):
    tb = s.shapes.add_textbox(l, t, w, h)
    tf = tb.text_frame; tf.word_wrap = True
    p = tf.paragraphs[0]; p.text = text
    p.font.size = Pt(sz); p.font.color.rgb = c; p.font.bold = b
    p.font.name = font; p.font.italic = italic; p.alignment = align
    return tb

def bullets(s, items, l, t, w, h, sz=14, c=DARK, gap=6):
    tb = s.shapes.add_textbox(l, t, w, h)
    tf = tb.text_frame; tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = f"•  {item}"
        p.font.size = Pt(sz); p.font.color.rgb = c; p.space_after = Pt(gap); p.font.name = "Calibri"
    return tb

def img_fit(s, path, l, t, mw, mh):
    if not os.path.exists(path): return None
    im = Image.open(path); iw, ih = im.size
    r = min(mw/iw, mh/ih); w, h = int(iw*r), int(ih*r)
    return s.shapes.add_picture(path, l+(mw-w)//2, t+(mh-h)//2, width=w, height=h)

def img(s, name, l, t, mw, mh):
    return img_fit(s, os.path.join(CAP, name), l, t, mw, mh)

def rect(s, l, t, w, h, color, line=None):
    sh = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, l, t, w, h)
    sh.fill.solid(); sh.fill.fore_color.rgb = color
    if line: sh.line.color.rgb = line; sh.line.width = Pt(1.5)
    else: sh.line.fill.background()
    sh.shadow.inherit = False
    return sh

def rrect(s, l, t, w, h, color, line=None):
    sh = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, l, t, w, h)
    sh.fill.solid(); sh.fill.fore_color.rgb = color
    if line: sh.line.color.rgb = line; sh.line.width = Pt(1.5)
    else: sh.line.fill.background()
    sh.shadow.inherit = False
    return sh

def accent_bar(s, y=Inches(0)):
    rect(s, 0, y, SW, Inches(0.08), AMBER)

def section_num(s, num, title, subtitle=""):
    """Dark header band with number badge."""
    rect(s, 0, 0, SW, Inches(1.1), NAVY)
    rect(s, 0, Inches(1.1), SW, Inches(0.06), AMBER)
    # number badge
    badge = rrect(s, Inches(0.5), Inches(0.22), Inches(0.65), Inches(0.65), AMBER)
    txt(s, str(num), Inches(0.5), Inches(0.28), Inches(0.65), Inches(0.5), sz=28, c=NAVY, b=True, align=PP_ALIGN.CENTER)
    txt(s, title, Inches(1.35), Inches(0.18), Inches(11), Inches(0.5), sz=24, c=WHITE, b=True)
    if subtitle:
        txt(s, subtitle, Inches(1.35), Inches(0.66), Inches(11), Inches(0.35), sz=13, c=LGREY, italic=True)

def caption(s, text, l, t, w, c=GREY):
    txt(s, text, l, t, w, Inches(0.3), sz=11, c=c, align=PP_ALIGN.CENTER, italic=True)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 1 — TITLE
# ═══════════════════════════════════════════════════════════════════
s = slide_blank(NAVY)
# decorative
rect(s, 0, Inches(3.05), SW, Inches(0.06), AMBER)
txt(s, "FleetBook", Inches(1), Inches(1.5), Inches(11.3), Inches(1.3), sz=60, c=WHITE, b=True, align=PP_ALIGN.CENTER)
txt(s, "Application de location de véhicules — Projet DevSecOps",
    Inches(1), Inches(3.25), Inches(11.3), Inches(0.5), sz=18, c=LGREY, align=PP_ALIGN.CENTER)
# tech tags
tags = ["Next.js", "PostgreSQL", "Kubernetes", "GitHub Actions", "Grafana", "OWASP ZAP"]
tx = Inches(2.0)
for tag in tags:
    w = Inches(0.18 * len(tag) + 0.8)
    rrect(s, tx, Inches(4.3), w, Inches(0.45), NAVY2, line=AMBER)
    txt(s, tag, tx, Inches(4.37), w, Inches(0.35), sz=11, c=AMBER, align=PP_ALIGN.CENTER)
    tx += w + Inches(0.25)
txt(s, "github.com/00hbc000/FleetBook", Inches(1), Inches(6.6), Inches(11.3), Inches(0.4), sz=12, c=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 2 — LE PROBLÈME (cahier des charges)
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "01", "Le problème", "Cahier des charges — ce qu'il fallait résoudre")
# Left: the ask
rrect(s, Inches(0.5), Inches(1.5), Inches(6), Inches(5.3), LIGHT)
txt(s, "Le besoin", Inches(0.8), Inches(1.7), Inches(5.5), Inches(0.4), sz=18, c=NAVY, b=True)
bullets(s, [
    "Concevoir une application web de location de véhicules (catalogue, réservations, authentification, rôles admin/client)",
    "Partir d'une baseline volontairement vulnérable (7 failles OWASP)",
    "Détecter et corriger chaque faille via une démarche CI/CD",
    "Déployer sur Kubernetes avec une sécurité renforcée",
    "Rendre le système observable (métriques + logs)",
    "Tout en local : aucune exposition Internet",
], Inches(0.8), Inches(2.2), Inches(5.4), Inches(4.5), sz=13)
# Right: the constraints
rrect(s, Inches(6.8), Inches(1.5), Inches(6), Inches(5.3), NAVY)
txt(s, "Les contraintes", Inches(7.1), Inches(1.7), Inches(5.5), Inches(0.4), sz=18, c=AMBER, b=True)
bullets(s, [
    "VM Ubuntu locale (VMware) — pas de cloud payant",
    "Cluster Kubernetes kind, pas d'EKS/GKE",
    "Image sur GHCR (GitHub Container Registry)",
    "CI/CD GitHub Actions — pas de GitLab",
    "Pas de domaine, pas de TLS, pas d'hébergement public",
    "Détection multi-niveaux : SAST, SCA, secrets, DAST",
], Inches(7.1), Inches(2.2), Inches(5.4), Inches(4.5), sz=13, c=WHITE)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 3 — LA BASELINE VULNÉRABLE (7 failles)
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "02", "La baseline vulnérable", "7 failles intentionnelles (OWASP Top 10 2021)")
vulns = [
    ("VULN-01", "Injection SQL", "A03", RED_L),
    ("VULN-02", "IDOR réservations", "A01", RED_L),
    ("VULN-03", "Rôle manquant (DELETE)", "A01", RED_L),
    ("VULN-04", "XSS stocké", "A03", RED_L),
    ("VULN-05", "Secrets dans Git", "A02", RED_L),
    ("VULN-06", "lodash vulnérable (CVE)", "A06", RED_L),
    ("VULN-07", "CORS / en-têtes manquants", "A05", RED_L),
]
for i, (vid, name, owasp, bg) in enumerate(vulns):
    col = i % 4
    row = i // 4
    x = Inches(0.5 + col * 3.15)
    y = Inches(1.6 + row * 2.5)
    rrect(s, x, y, Inches(2.9), Inches(2.2), bg, line=RED)
    txt(s, vid, x+Inches(0.2), y+Inches(0.2), Inches(2.5), Inches(0.4), sz=13, c=RED, b=True)
    txt(s, name, x+Inches(0.2), y+Inches(0.7), Inches(2.5), Inches(0.8), sz=15, c=DARK, b=True)
    txt(s, f"OWASP {owasp}", x+Inches(0.2), y+Inches(1.6), Inches(2.5), Inches(0.3), sz=11, c=GREY, italic=True)
# 8th cell = the question
x = Inches(0.5 + 3 * 3.15); y = Inches(6.6 - 2.5) if False else Inches(1.6 + 1*2.5)
# Actually place the 8th (question) at col=3, row=1
rrect(s, Inches(0.5 + 3*3.15), Inches(1.6 + 1*2.5), Inches(2.9), Inches(2.2), NAVY, line=AMBER)
txt(s, "?", Inches(0.5 + 3*3.15), Inches(1.6 + 1*2.5 + 0.3), Inches(2.9), Inches(0.8), sz=40, c=AMBER, b=True, align=PP_ALIGN.CENTER)
txt(s, "Comment les\ndétecter et corriger\nautomatiquement ?", Inches(0.5 + 3*3.15 + 0.2), Inches(1.6 + 1*2.5 + 1.1), Inches(2.5), Inches(1.0), sz=11, c=WHITE, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 4 — L'APPROCHE (DevSecOps / shift-left)
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "03", "L'approche — DevSecOps", "Sécurité décalée à gauche (shift-left) : détecter tôt, corriger vite")
# Pipeline visual: 5 stages as arrows
stages = [
    ("Code", "Développeur\n+ tests unitaires", NAVY),
    ("Détection", "SAST · Secrets · SCA\n+ DAST", AMBER_D),
    ("Correction", "Pull requests\nrevues et fusionnées", NAVY),
    ("Déploiement", "Kubernetes kind\nNetworkPolicies", AMBER_D),
    ("Observabilité", "Métriques · Logs\nDashboards", NAVY),
]
sx = Inches(0.5)
sw = Inches(2.45)
for i, (title, desc, color) in enumerate(stages):
    x = sx + i * Inches(2.55)
    # arrow shape
    sh = s.shapes.add_shape(MSO_SHAPE.PENTAGON, x, Inches(1.8), sw, Inches(1.5))
    sh.fill.solid(); sh.fill.fore_color.rgb = color; sh.line.fill.background(); sh.shadow.inherit = False
    txt(s, title, x, Inches(2.0), sw, Inches(0.4), sz=16, c=WHITE, b=True, align=PP_ALIGN.CENTER)
    txt(s, desc, x, Inches(2.5), sw, Inches(0.7), sz=11, c=WHITE, align=PP_ALIGN.CENTER)
# principle
rrect(s, Inches(0.5), Inches(3.8), Inches(12.3), Inches(3.0), LIGHT)
txt(s, "Le principe DevSecOps", Inches(0.8), Inches(4.0), Inches(12), Inches(0.4), sz=18, c=NAVY, b=True)
bullets(s, [
    "La sécurité n'est pas une étape finale — elle est intégrée à chaque étape du pipeline",
    "Chaque faille détectée = une pull request = une correction tracée dans Git",
    "L'image Docker n'est publiée qu'après que TOUS les scans sont verts",
    "Le déploiement refuse de s'exécuter si la pipeline CI du commit n'est pas verte",
    "L'observabilité permet de détecter les incidents en production (ex: Loki CrashLoopBackOff)",
], Inches(0.8), Inches(4.5), Inches(12), Inches(2.5), sz=14)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 5 — ARCHITECTURE
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "04", "Architecture générale", "Développeur → GitHub Actions → GHCR → kind → Grafana")
arch = "architecture devsecops.jpeg"
if not os.path.exists(os.path.join(CAP, arch)): arch = "DEVSECOPS.jpeg"
img_fit(s, os.path.join(CAP, arch), Inches(0.8), Inches(1.4), Inches(11.7), Inches(5.6))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 6 — ZONE 2: CI/CD Verte
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "05", "Zone 2 — CI/CD : 6 jobs verts", "GitHub Actions — pipeline 100% verte à chaque push")
img(s, "z2-actions-vertes.png", Inches(0.4), Inches(1.4), Inches(6.2), Inches(5.3))
img(s, "z2-ci-5-jobs.png", Inches(6.8), Inches(1.4), Inches(6.2), Inches(5.3))
caption(s, "30 runs — tous verts", Inches(0.4), Inches(6.75), Inches(6.2))
caption(s, "Les 6 jobs du dernier run", Inches(6.8), Inches(6.75), Inches(6.2))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 7 — ZONE 2: Détection (branche vulnerable rouge)
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "05", "Zone 2 — Les détecteurs s'activent", "Branche « vulnerable » : la pipeline devient ROUGE")
img(s, "z2-ci-vulnerable-rouge.png", Inches(0.4), Inches(1.4), Inches(6.2), Inches(5.3))
img(s, "z2-ci-vulnerable-finding.png", Inches(6.8), Inches(1.4), Inches(6.2), Inches(5.3))
caption(s, "Run rouge (commit cbc1d58)", Inches(0.4), Inches(6.75), Inches(6.2), c=RED)
caption(s, "Finding Semgrep : 3 bloquants", Inches(6.8), Inches(6.75), Inches(6.2))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 8 — ZONE 2: 12 PRs
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "05", "Zone 2 — 12 pull requests fusionnées", "Chaque correction = une PR revue et mergeée")
img(s, "z2-prs-fusionnes.png", Inches(0.4), Inches(1.5), Inches(7.5), Inches(5.3))
rrect(s, Inches(8.2), Inches(1.6), Inches(4.7), Inches(5.1), LIGHT)
txt(s, "Les PR clés", Inches(8.5), Inches(1.8), Inches(4.2), Inches(0.4), sz=16, c=NAVY, b=True)
bullets(s, [
    "#6 Fix volume postgres",
    "#7 Permissions initContainer",
    "#8 runAsUser non-root",
    "#9 DAST : X-Powered-By + COOP/CORP",
    "#10 Doc DAST + zap-scan.sh",
    "#11 Stack d'observabilité",
    "#12 DAST automatisé en CI",
], Inches(8.5), Inches(2.3), Inches(4.2), Inches(4.2), sz=12)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 9 — ZONE 2: DAST + surveillance
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "05", "Zone 2 — DAST documenté & surveillance", "Tri des alertes ZAP + notifications email GitHub")
img(s, "z2-pr9-dast.png", Inches(0.4), Inches(1.4), Inches(6.2), Inches(5.3))
img(s, "z2-email-notification.png", Inches(6.8), Inches(1.4), Inches(6.2), Inches(5.3))
caption(s, "PR #9 : tri des alertes ZAP", Inches(0.4), Inches(6.75), Inches(6.2))
caption(s, "Email GitHub (échec CI)", Inches(6.8), Inches(6.75), Inches(6.2))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 10 — ZONE 3: GHCR
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "06", "Zone 3 — Registre GHCR", "Image taguée par SHA : traçabilité commit → image")
img(s, "z3-ghcr-package.png", Inches(1.5), Inches(1.5), Inches(10.3), Inches(5.0))
txt(s, "ghcr.io/00hbc000/fleetbook:<SHA>  —  chaque image = un commit validé par une pipeline verte",
    Inches(0.5), Inches(6.6), Inches(12.3), Inches(0.5), sz=13, c=GREY, align=PP_ALIGN.CENTER, italic=True)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 11 — ZONE 4: Déploiement K8s
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "07", "Zone 4 — Déploiement Kubernetes", "Script k8s-deploy.sh : pipeline verte → app → observabilité")
img(s, "global-redeploiement.png", Inches(0.4), Inches(1.4), Inches(12.5), Inches(5.3))
caption(s, "Fin du script : {\"ok\":true} → rollouts → ligne Grafana", Inches(0.4), Inches(6.75), Inches(12.5))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 12 — ZONE 4: NetworkPolicies
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "07", "Zone 4 — Segmentation réseau", "Default-deny : tout interdit par défaut, puis flux autorisés")
img(s, "z4-networkpolicies.png", Inches(0.4), Inches(1.6), Inches(6.5), Inches(4.5))
rrect(s, Inches(7.2), Inches(1.7), Inches(5.6), Inches(4.8), LIGHT)
txt(s, "Les 6 NetworkPolicies", Inches(7.5), Inches(1.9), Inches(5), Inches(0.4), sz=16, c=NAVY, b=True)
bullets(s, [
    "default-deny-all — interdit tout",
    "allow-dns — résolution DNS",
    "app-ingress-web — trafic web entrant",
    "app-egress-postgres — app → postgres",
    "postgres-ingress — uniquement l'app",
    "migrate-egress — migration → postgres",
], Inches(7.5), Inches(2.4), Inches(5), Inches(4.0), sz=13)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 13 — ZONE 4: Sécurité applicative
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "07", "Zone 4 — En-têtes de sécurité", "CSP, COOP/CORP/COEP, X-Powered-By absent")
img(s, "z4-en-tetes-securite.png", Inches(0.4), Inches(1.4), Inches(8.0), Inches(5.3))
img(s, "z4-sante-app.png", Inches(8.6), Inches(1.6), Inches(4.3), Inches(2.0))
rrect(s, Inches(8.6), Inches(3.9), Inches(4.3), Inches(2.8), GREEN_L, line=GREEN)
txt(s, "✓ Sécurisé", Inches(8.8), Inches(4.0), Inches(4), Inches(0.4), sz=16, c=GREEN, b=True)
bullets(s, [
    "nosniff · DENY · CSP",
    "COOP/CORP/COEP",
    "X-Powered-By absent",
    "{\"ok\":true} healthcheck",
], Inches(8.8), Inches(4.5), Inches(4), Inches(2.2), sz=12)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 14 — ZONE 4: DAST ZAP
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "07", "Zone 4 — DAST OWASP ZAP", "Scan dynamique : 0 FAIL / 2 WARN / 66 PASS")
img(s, "z4-zap-rescan.png", Inches(0.4), Inches(1.4), Inches(7.5), Inches(5.3))
# results
rrect(s, Inches(8.2), Inches(1.6), Inches(4.7), Inches(5.1), LIGHT)
txt(s, "Avant → Après", Inches(8.5), Inches(1.8), Inches(4.2), Inches(0.4), sz=16, c=NAVY, b=True)
# before
rrect(s, Inches(8.5), Inches(2.3), Inches(4.1), Inches(1.6), RED_L, line=RED)
txt(s, "Scan 1 (avant)", Inches(8.6), Inches(2.4), Inches(3.9), Inches(0.3), sz=12, c=RED, b=True)
txt(s, "0 FAIL · 4 WARN · 64 PASS", Inches(8.6), Inches(2.8), Inches(3.9), Inches(0.8), sz=14, c=DARK)
# after
rrect(s, Inches(8.5), Inches(4.1), Inches(4.1), Inches(1.6), GREEN_L, line=GREEN)
txt(s, "Scan 2 (après PR #9)", Inches(8.6), Inches(4.2), Inches(3.9), Inches(0.3), sz=12, c=GREEN, b=True)
txt(s, "0 FAIL · 2 WARN · 66 PASS", Inches(8.6), Inches(4.6), Inches(3.9), Inches(0.8), sz=14, c=DARK)
txt(s, "2 WARN acceptés :\nCSP unsafe-inline (Next.js)\nNon-Storable Content",
    Inches(8.5), Inches(5.9), Inches(4.1), Inches(0.8), sz=10, c=AMBER_D, italic=True)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 15 — ZONE 4: Application
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "07", "Zone 4 — L'application FleetBook", "Catalogue véhicules + console admin")
img(s, "z4-app-accueil.png", Inches(0.4), Inches(1.4), Inches(6.2), Inches(5.3))
img(s, "z4-app-admin.png", Inches(6.8), Inches(1.4), Inches(6.2), Inches(5.3))
caption(s, "Accueil + catalogue (8 véhicules)", Inches(0.4), Inches(6.75), Inches(6.2))
caption(s, "Console admin (réservations, flotte)", Inches(6.8), Inches(6.75), Inches(6.2))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 16 — ZONE 5: Observabilité
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "08", "Zone 5 — Observabilité", "Prometheus · Loki · Promtail · Grafana")
img(s, "z5-pods-monitoring.png", Inches(0.4), Inches(1.4), Inches(6.2), Inches(2.6))
img(s, "z5-grafana-dashboard.png", Inches(0.4), Inches(4.2), Inches(8.0), Inches(3.0))
caption(s, "4 pods 1/1 (Loki 0 restart)", Inches(0.4), Inches(4.05), Inches(6.2), c=GREEN)
rrect(s, Inches(8.6), Inches(1.5), Inches(4.3), Inches(2.5), LIGHT)
txt(s, "La pile", Inches(8.8), Inches(1.6), Inches(4), Inches(0.4), sz=16, c=NAVY, b=True)
bullets(s, [
    "Prometheus v3.16.0 — métriques",
    "Loki 3.7.9 — logs centralisés",
    "Promtail 3.6.11 — collecte",
    "Grafana 13.2.3 — dashboards",
], Inches(8.8), Inches(2.1), Inches(4), Inches(2.0), sz=12)
caption(s, "Dashboard : CPU + mémoire par pod", Inches(0.4), Inches(7.2), Inches(8.0))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 17 — ZONE 5: Logs Loki
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "08", "Zone 5 — Logs centralisés (Loki)", "Grafana Explore : {namespace=\"fleetbook\"}")
img(s, "z5-grafana-logs.png", Inches(0.4), Inches(1.4), Inches(6.2), Inches(5.3))
img(s, "z5-grafana-logs-volumes.png", Inches(6.8), Inches(1.4), Inches(6.2), Inches(5.3))
caption(s, "Lignes de logs (Next.js startup)", Inches(0.4), Inches(6.75), Inches(6.2))
caption(s, "Volume de logs par timestamp", Inches(6.8), Inches(6.75), Inches(6.2))

# ═══════════════════════════════════════════════════════════════════
# SLIDE 18 — L'INCIDENT LOKI (story)
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "09", "Réponse à incident — Loki CrashLoopBackOff", "Une vraie histoire de debugging en production")
steps = [
    ("DÉTECTION", "Loki en CrashLoopBackOff\nRedémarrages : 20 → 8 → 10 → 11\nLes autres pods : OK", RED_L, RED),
    ("DIAGNOSTIC", "kubectl logs --previous\nArrêts PROPRES (SIGTERM)\nrunning_time ≈ 1m29s\nPas un crash mémoire", LIGHT, GREY),
    ("CAUSE RACINE", "livenessProbe: /healthy\nendpoint INEXISTANT dans Loki\n→ 404 → kubelet tue le pod\ntoutes les ~90-120 secondes", AMBER, RGBColor(0x0f, 0x72, 0x2e)),
    ("CORRECTION", "/healthy → /ready\nCommit 440e076\nPipeline verte\nLoki 1/1, 0 restart ✓", GREEN_L, GREEN),
]
for i, (title, desc, bg, line) in enumerate(steps):
    x = Inches(0.4 + i * 3.2)
    rrect(s, x, Inches(1.5), Inches(3.0), Inches(3.8), bg, line=line)
    txt(s, title, x+Inches(0.15), Inches(1.65), Inches(2.7), Inches(0.4), sz=14, c=line, b=True, align=PP_ALIGN.CENTER)
    txt(s, desc, x+Inches(0.2), Inches(2.2), Inches(2.6), Inches(2.9), sz=12, c=DARK, align=PP_ALIGN.CENTER)
    # arrow between
    if i < 3:
        ar = s.shapes.add_shape(MSO_SHAPE.CHEVRON, x+Inches(2.9), Inches(3.0), Inches(0.35), Inches(0.6))
        ar.fill.solid(); ar.fill.fore_color.rgb = AMBER; ar.line.fill.background(); ar.shadow.inherit = False
rrect(s, Inches(0.4), Inches(5.6), Inches(12.5), Inches(1.5), NAVY)
txt(s, "Laçon retenue", Inches(0.7), Inches(5.75), Inches(12), Inches(0.4), sz=14, c=AMBER, b=True)
txt(s, "Un symptôme qui revient après un contournement = mauvaise cause racine. Les sondes Kubernetes doivent cibler de vrais endpoints. Méthode : détecter → diagnostiquer → cause racine → corriger → vérifier.",
    Inches(0.7), Inches(6.2), Inches(12), Inches(0.8), sz=12, c=WHITE)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 19 — RÉSULTATS (7 vulns corrigées)
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "10", "Résultat — 7 vulnérabilités corrigées", "De la baseline vulnérable à la version sécurisée")
rows = [
    ["#", "Vulnérabilité", "Correction", "Détecté par"],
    ["01", "Injection SQL", "Requêtes paramétrées (Drizzle)", "Semgrep"],
    ["02", "IDOR réservations", "Vérif. propriétaire", "Revue code"],
    ["03", "Rôle manquant DELETE", "Vérif. rôle admin", "Revue code"],
    ["04", "XSS stocké", "Échappement React", "Semgrep"],
    ["05", "Secrets dans Git", "Rotation + Gitleaks CI", "Gitleaks"],
    ["06", "lodash CVE", "Mise à jour 4.18.1", "Trivy"],
    ["07", "CORS/en-têtes", "CSP + COOP/CORP/COEP", "ZAP + Trivy"],
]
tbl = s.shapes.add_table(len(rows), 4, Inches(0.5), Inches(1.5), Inches(12.3), Inches(0.42)*len(rows)).table
for i, w in enumerate([Inches(0.6), Inches(3.5), Inches(4.5), Inches(3.7)]):
    tbl.columns[i].width = w
for r_idx, row_data in enumerate(rows):
    for c_idx, cell_text in enumerate(row_data):
        cell = tbl.cell(r_idx, c_idx)
        cell.text = cell_text; cell.margin_left = Inches(0.1); cell.margin_top = Inches(0.03)
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(12); p.font.name = "Calibri"
            if r_idx == 0: p.font.bold = True; p.font.color.rgb = WHITE
            else: p.font.color.rgb = DARK
        if r_idx == 0: cell.fill.solid(); cell.fill.fore_color.rgb = NAVY
        elif r_idx % 2 == 0: cell.fill.solid(); cell.fill.fore_color.rgb = LIGHT
txt(s, "Détection multi-niveaux : SAST (code) + SCA (dépendances) + Secrets (Git) + DAST (runtime) + revue de code",
    Inches(0.5), Inches(6.0), Inches(12.3), Inches(0.5), sz=13, c=AMBER, b=True, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 20 — BILAN (chiffres clés)
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "11", "Bilan", "Le projet en chiffres")
stats = [
    ("7", "vulnérabilités\ncorrigées", NAVY),
    ("12", "pull requests\nfusionnées", AMBER_D),
    ("6", "jobs CI/CD\nautomatisés", NAVY),
    ("0", "FAIL au scan\nDAST final", GREEN),
    ("6", "NetworkPolicies\ndefault-deny", AMBER_D),
    ("4", "composants\nd'observabilité", NAVY),
]
for i, (num, label, color) in enumerate(stats):
    col = i % 3; row = i // 3
    x = Inches(0.5 + col * 4.2); y = Inches(1.6 + row * 2.6)
    rrect(s, x, y, Inches(3.9), Inches(2.3), color)
    txt(s, num, x, y+Inches(0.3), Inches(3.9), Inches(1.0), sz=54, c=WHITE, b=True, align=PP_ALIGN.CENTER)
    txt(s, label, x, y+Inches(1.4), Inches(3.9), Inches(0.8), sz=13, c=WHITE, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 21 — PERSPECTIVES
# ═══════════════════════════════════════════════════════════════════
s = slide_blank()
section_num(s, "11", "Perspectives d'évolution", "Ce qui vient ensuite")
rrect(s, Inches(0.5), Inches(1.5), Inches(6), Inches(5.3), LIGHT)
txt(s, "Sécurité", Inches(0.8), Inches(1.7), Inches(5.5), Inches(0.4), sz=18, c=NAVY, b=True)
bullets(s, [
    "CSP avec nonce (remplacer unsafe-inline)",
    "Bump des versions des actions GitHub",
    "Tests de charge et fuzzing",
    "Rotation automatique des secrets",
], Inches(0.8), Inches(2.2), Inches(5.4), Inches(4.5), sz=14)
rrect(s, Inches(6.8), Inches(1.5), Inches(6), Inches(5.3), LIGHT)
txt(s, "Ops & Observabilité", Inches(7.1), Inches(1.7), Inches(5.5), Inches(0.4), sz=18, c=NAVY, b=True)
bullets(s, [
    "PVC pour Loki (au lieu d'emptyDir éphémère)",
    "Migration Promtail → Grafana Alloy",
    "Alerting automatique + runbooks",
    "Job DAST déjà automatisé en CI ✓",
], Inches(7.1), Inches(2.2), Inches(5.4), Inches(4.5), sz=14)

# ═══════════════════════════════════════════════════════════════════
# SLIDE 22 — CONCLUSION
# ═══════════════════════════════════════════════════════════════════
s = slide_blank(NAVY)
rect(s, 0, Inches(2.8), SW, Inches(0.06), AMBER)
txt(s, "FleetBook", Inches(1), Inches(1.2), Inches(11.3), Inches(0.8), sz=40, c=WHITE, b=True, align=PP_ALIGN.CENTER)
txt(s, "Un projet DevSecOps complet, de la détection à l'observabilité",
    Inches(1), Inches(3.0), Inches(11.3), Inches(0.6), sz=18, c=AMBER, align=PP_ALIGN.CENTER)
txt(s,
    "7 vulnérabilités détectées et corrigées  ·  12 pull requests  ·  6 jobs CI/CD\n"
    "Déploiement Kubernetes sécurisé  ·  Observabilité complète\n"
    "Incident Loki diagnostiqué et résolu",
    Inches(2), Inches(3.8), Inches(9.3), Inches(1.5), sz=15, c=LGREY, align=PP_ALIGN.CENTER)
txt(s, "Merci", Inches(1), Inches(6.0), Inches(11.3), Inches(0.8), sz=32, c=AMBER, b=True, align=PP_ALIGN.CENTER)

# ─── save ───────────────────────────────────────────────
prs.save(OUT)
print(f"PPTX généré : {OUT}")
print(f"Slides : {len(prs.slides)}")
