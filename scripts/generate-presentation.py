#!/usr/bin/env python3
"""FleetBook — Presentation PPTX generator (DevSecOps project)."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os
from PIL import Image

CAP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "captures")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "FleetBook-Presentation.pptx")

# ─── Colors ─────────────────────────────────────────────
NAVY   = RGBColor(0x0b, 0x1e, 0x3a)
AMBER  = RGBColor(0xb4, 0x53, 0x09)
GREY   = RGBColor(0x64, 0x74, 0x8b)
DARK   = RGBColor(0x1e, 0x29, 0x3b)
LIGHT  = RGBColor(0xf1, 0xf5, 0xf9)
WHITE  = RGBColor(0xff, 0xff, 0xff)
GREEN  = RGBColor(0x15, 0x80, 0x3d)
RED    = RGBColor(0xb9, 0x1c, 0x1c)

prs = Presentation()
prs.slide_width  = Inches(13.333)  # 16:9
prs.slide_height = Inches(7.5)
SW = prs.slide_width
SH = prs.slide_height

# ─── helpers ────────────────────────────────────────────
def add_slide(bg=WHITE):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank
    bg_shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, SW, SH)
    bg_shape.fill.solid()
    bg_shape.fill.fore_color.rgb = bg
    bg_shape.line.fill.background()
    bg_shape.shadow.inherit = False
    # send to back
    spTree = bg_shape._element.getparent()
    spTree.remove(bg_shape._element)
    spTree.insert(2, bg_shape._element)
    return slide

def add_text(slide, text, left, top, width, height, font_size=18, color=DARK,
             bold=False, align=PP_ALIGN.LEFT, font_name="Calibri"):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = align
    return txBox

def add_image_fit(slide, img_path, left, top, max_w, max_h):
    """Add image scaled to fit within max_w x max_h, centered."""
    if not os.path.exists(img_path):
        return None
    img = Image.open(img_path)
    iw, ih = img.size
    # scale to fit
    ratio = min(max_w / iw, max_h / ih)
    w = int(iw * ratio)
    h = int(ih * ratio)
    # center within the box
    x = left + (max_w - w) // 2
    y = top + (max_h - h) // 2
    pic = slide.shapes.add_picture(img_path, x, y, width=w, height=h)
    return pic

def add_image_fill(slide, img_path, left, top, max_w, max_h):
    """Add image scaled to FILL the box (may crop slightly via container)."""
    if not os.path.exists(img_path):
        return None
    img = Image.open(img_path)
    iw, ih = img.size
    ratio = min(max_w / iw, max_h / ih)
    w = int(iw * ratio)
    h = int(ih * ratio)
    x = left + (max_w - w) // 2
    y = top + (max_h - h) // 2
    pic = slide.shapes.add_picture(img_path, x, y, width=w, height=h)
    return pic

def section_header(slide, number, title, subtitle=""):
    """Add a section header bar at top of content slide."""
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, SW, Inches(1.0))
    bar.fill.solid()
    bar.fill.fore_color.rgb = NAVY
    bar.line.fill.background()
    bar.shadow.inherit = False
    # amber accent line
    accent = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, Inches(1.0), SW, Inches(0.06))
    accent.fill.solid()
    accent.fill.fore_color.rgb = AMBER
    accent.line.fill.background()
    accent.shadow.inherit = False
    # text
    add_text(slide, title, Inches(0.6), Inches(0.15), Inches(12), Inches(0.5),
             font_size=24, color=WHITE, bold=True)
    if subtitle:
        add_text(slide, subtitle, Inches(0.6), Inches(0.62), Inches(12), Inches(0.35),
                 font_size=13, color=RGBColor(0xcb, 0xd5, 0xe1))

def add_bullets(slide, items, left, top, width, height, font_size=14, color=DARK):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.text = f"•  {item}"
        p.font.size = Pt(font_size)
        p.font.color.rgb = color
        p.space_after = Pt(6)
        p.font.name = "Calibri"
    return txBox

def img_path(name):
    return os.path.join(CAP, name)

# ═══════════════════════════════════════════════════════════
# SLIDE 1 — TITLE
# ═══════════════════════════════════════════════════════════
slide = add_slide(NAVY)
# amber bar
bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, Inches(3.2), SW, Inches(0.08))
bar.fill.solid(); bar.fill.fore_color.rgb = AMBER; bar.line.fill.background(); bar.shadow.inherit = False

add_text(slide, "FleetBook", Inches(1), Inches(1.8), Inches(11.3), Inches(1.2),
         font_size=54, color=WHITE, bold=True, align=PP_ALIGN.CENTER)
add_text(slide, "Projet DevSecOps — Application de location de véhicules",
         Inches(1), Inches(3.4), Inches(11.3), Inches(0.6),
         font_size=20, color=RGBColor(0xcb, 0xd5, 0xe1), align=PP_ALIGN.CENTER)
add_text(slide, "Next.js  •  PostgreSQL  •  Kubernetes (kind)  •  GitHub Actions  •  Observabilité",
         Inches(1), Inches(4.1), Inches(11.3), Inches(0.5),
         font_size=14, color=AMBER, align=PP_ALIGN.CENTER)
add_text(slide, "github.com/00hbc000/FleetBook", Inches(1), Inches(6.5), Inches(11.3), Inches(0.4),
         font_size=12, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 2 — INTRODUCTION
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "1", "Introduction — Contexte et objectifs")
add_text(slide, "Le projet", Inches(0.6), Inches(1.3), Inches(12), Inches(0.4),
         font_size=16, color=NAVY, bold=True)
add_text(slide,
    "FleetBook est une application web de location de véhicules (Next.js + TypeScript + PostgreSQL).\n"
    "Le projet est un exercice DevSecOps complet : partir d'une baseline volontairement vulnérable,\n"
    "détecter les failles avec des outils automatisés, les corriger via CI/CD, déployer sur Kubernetes\n"
    "et rendre le système observable. Tout est local (VM Ubuntu + kind).",
    Inches(0.6), Inches(1.75), Inches(12), Inches(1.2), font_size=14, color=DARK)

add_text(slide, "Objectifs DevSecOps", Inches(0.6), Inches(3.2), Inches(12), Inches(0.4),
         font_size=16, color=NAVY, bold=True)
add_bullets(slide, [
    "Détecter les vulnérabilités : SAST (Semgrep), secrets (Gitleaks), dépendances (Trivy), image Docker",
    "Corriger chaque faille via une pull request revue et fusionnée — traçabilité complète",
    "Déployer sur Kubernetes local avec segmentation réseau stricte (NetworkPolicies)",
    "Mettre en place l'observabilité : métriques, logs centralisés, dashboards (Grafana)",
    "Tester en dynamique : DAST OWASP ZAP automatisé dans le pipeline CI",
], Inches(0.6), Inches(3.65), Inches(12), Inches(2.5), font_size=14)

# zones badge
add_text(slide, "5 zones : Outils  →  CI/CD  →  Registre  →  Déploiement K8s  →  Observabilité",
         Inches(0.6), Inches(6.6), Inches(12), Inches(0.5),
         font_size=13, color=AMBER, bold=True, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 3 — ARCHITECTURE
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "2", "Architecture générale du projet", "Flux : Développeur → GitHub Actions → GHCR → kind → Grafana")
# try architecture image
arch = img_path("architecture devsecops.jpeg")
if not os.path.exists(arch):
    arch = img_path("DEVSECOPS.jpeg")
add_image_fit(slide, arch, Inches(0.5), Inches(1.3), Inches(12.3), Inches(5.8))

# ═══════════════════════════════════════════════════════════
# SLIDE 4 — CI/CD PIPELINE
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "3", "Zone 2 — Pipeline CI/CD GitHub Actions", "6 jobs : build, SAST, secrets, SCA, image, DAST")
add_image_fit(slide, img_path("z2-actions-vertes.png"), Inches(0.4), Inches(1.3), Inches(6.2), Inches(5.5))
add_image_fit(slide, img_path("z2-ci-5-jobs.png"), Inches(6.8), Inches(1.3), Inches(6.2), Inches(5.5))
add_text(slide, "Runs verts", Inches(0.4), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)
add_text(slide, "6 jobs verts (commit 66cd74a)", Inches(6.8), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 5 — DÉTECTION VULNÉRABLE
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "3", "Zone 2 — Preuve que les détecteurs s'activent", "Branche « vulnerable » : run CI rouge")
add_image_fit(slide, img_path("z2-ci-vulnerable-rouge.png"), Inches(0.4), Inches(1.3), Inches(6.2), Inches(5.5))
add_image_fit(slide, img_path("z2-ci-vulnerable-finding.png"), Inches(6.8), Inches(1.3), Inches(6.2), Inches(5.5))
add_text(slide, "Run rouge (commit cbc1d58)", Inches(0.4), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=RED, align=PP_ALIGN.CENTER)
add_text(slide, "Détail du finding (Semgrep/Gitleaks)", Inches(6.8), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 6 — PULL REQUESTS
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "3", "Zone 2 — 11 Pull Requests fusionnées", "Chaque correction = une PR revue et mergeée")
add_image_fit(slide, img_path("z2-prs-fusionnes.png"), Inches(2.5), Inches(1.3), Inches(8.3), Inches(5.5))
add_bullets(slide, [
    "#6 Fix volume postgres + ordre du script",
    "#7 Permissions volume postgres (initContainer)",
    "#8 runAsUser numérique (pod non-root)",
    "#9 Corrections DAST : X-Powered-By + COOP/CORP/COEP",
    "#10 Documentation DAST + script zap-scan.sh",
    "#11 Stack d'observabilité (Prometheus, Grafana, Loki)",
    "#12 Job DAST automatisé dans le pipeline CI",
], Inches(0.5), Inches(1.5), Inches(2.0), Inches(5.0), font_size=11)

# ═══════════════════════════════════════════════════════════
# SLIDE 7 — DAST DOC + EMAIL
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "3", "Zone 2 — DAST documenté & surveillance projet", "PR #9 (tri DAST) + notification email GitHub")
add_image_fit(slide, img_path("z2-pr9-dast.png"), Inches(0.4), Inches(1.3), Inches(6.2), Inches(5.5))
add_image_fit(slide, img_path("z2-email-notification.png"), Inches(6.8), Inches(1.3), Inches(6.2), Inches(5.5))
add_text(slide, "PR #9 : tri des alertes ZAP", Inches(0.4), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)
add_text(slide, "Email GitHub (échec CI)", Inches(6.8), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 8 — GHCR
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "4", "Zone 3 — Registre GHCR", "Image Docker taguée par SHA du commit (traçabilité)")
add_image_fit(slide, img_path("z3-ghcr-package.png"), Inches(2.5), Inches(1.3), Inches(8.3), Inches(5.5))
add_text(slide,
    "ghcr.io/00hbc000/fleetbook:<SHA>\n"
    "Package public — chaque image correspond à un commit validé par une pipeline verte",
    Inches(0.5), Inches(6.5), Inches(12.3), Inches(0.8),
    font_size=12, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 9 — DÉPLOIEMENT K8s
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "5", "Zone 4 — Déploiement Kubernetes (kind)", "Script k8s-deploy.sh : pipeline verte → secret → postgres → migration → app → observabilité")
add_image_fit(slide, img_path("global-redeploiement.png"), Inches(0.4), Inches(1.3), Inches(12.5), Inches(5.5))
add_text(slide, "Fin du script : {\"ok\":true} → rollouts → ligne Grafana",
         Inches(0.4), Inches(6.85), Inches(12.5), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 10 — NETWORK POLICIES
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "5", "Zone 4 — Segmentation réseau (NetworkPolicies)", "Principe default-deny : tout interdit par défaut, puis flux autorisés")
add_image_fit(slide, img_path("z4-networkpolicies.png"), Inches(0.4), Inches(1.5), Inches(6.5), Inches(4.5))
add_bullets(slide, [
    "default-deny-all : interdit tout par défaut",
    "allow-dns : résolution DNS",
    "app-ingress-web : trafic web vers l'app",
    "app-egress-postgres : app → postgres",
    "postgres-ingress : uniquement l'app → postgres",
    "migrate-egress : job de migration → postgres",
], Inches(7.2), Inches(1.8), Inches(5.5), Inches(4.5), font_size=13)

# ═══════════════════════════════════════════════════════════
# SLIDE 11 — SÉCURITÉ APPLICATIVE
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "5", "Zone 4 — Sécurité applicative", "En-têtes HTTP + contrôle de santé")
add_image_fit(slide, img_path("z4-en-tetes-securite.png"), Inches(0.4), Inches(1.3), Inches(7.5), Inches(5.5))
add_image_fit(slide, img_path("z4-sante-app.png"), Inches(8.2), Inches(1.3), Inches(4.7), Inches(2.5))
add_bullets(slide, [
    "X-Content-Type-Options: nosniff",
    "X-Frame-Options: DENY",
    "COOP / CORP / COEP (isolation)",
    "CSP complète (default-src 'self')",
    "X-Powered-By : ABSENT",
], Inches(8.2), Inches(4.1), Inches(4.7), Inches(2.8), font_size=12)

# ═══════════════════════════════════════════════════════════
# SLIDE 12 — DAST ZAP
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "5", "Zone 4 — DAST OWASP ZAP", "Scan baseline : 0 FAIL / 2 WARN / 66 PASS")
add_image_fit(slide, img_path("z4-zap-rescan.png"), Inches(0.4), Inches(1.3), Inches(7.5), Inches(5.5))
# results table
tbl_left = Inches(8.2)
tbl_top = Inches(2.0)
add_text(slide, "Résultats ZAP", tbl_left, Inches(1.5), Inches(4.7), Inches(0.4),
         font_size=16, color=NAVY, bold=True)
rows_data = [
    ("Scan 1 (avant)", "0", "4", "64"),
    ("Scan 2 (après)", "0", "2", "66"),
]
y = Inches(2.2)
add_text(slide, "Scan            FAIL  WARN  PASS", tbl_left, y, Inches(4.7), Inches(0.3),
         font_size=12, color=WHITE, bold=True)
for i, (name, f, w, p) in enumerate(rows_data):
    yy = y + Inches(0.4 + i * 0.35)
    color = GREEN if i == 1 else DARK
    add_text(slide, f"{name}     {f}      {w}      {p}", tbl_left, yy, Inches(4.7), Inches(0.3),
             font_size=12, color=color)
add_text(slide, "2 WARN acceptés : CSP unsafe-inline (Next.js) + Non-Storable Content",
         tbl_left, Inches(4.0), Inches(4.7), Inches(0.6), font_size=11, color=AMBER)

# ═══════════════════════════════════════════════════════════
# SLIDE 13 — APPLICATION
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "5", "Zone 4 — Application FleetBook", "Page d'accueil + console admin")
add_image_fit(slide, img_path("z4-app-accueil.png"), Inches(0.4), Inches(1.3), Inches(6.2), Inches(5.5))
add_image_fit(slide, img_path("z4-app-admin.png"), Inches(6.8), Inches(1.3), Inches(6.2), Inches(5.5))
add_text(slide, "Accueil + catalogue véhicules", Inches(0.4), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)
add_text(slide, "Console admin (8 véhicules, 4 users)", Inches(6.8), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 14 — OBSERVABILITÉ
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "6", "Zone 5 — Observabilité", "Pile : Prometheus (métriques) + Loki/Promtail (logs) + Grafana (dashboards)")
add_image_fit(slide, img_path("z5-pods-monitoring.png"), Inches(0.4), Inches(1.3), Inches(6.2), Inches(2.8))
add_image_fit(slide, img_path("z5-grafana-dashboard.png"), Inches(0.4), Inches(4.3), Inches(12.5), Inches(3.0))
add_text(slide, "4 pods 1/1 (Loki 0 restart)", Inches(0.4), Inches(4.1), Inches(6.2), Inches(0.25),
         font_size=11, color=GREEN, align=PP_ALIGN.CENTER)
add_text(slide, "Dashboard Grafana : CPU + mémoire par pod",
         Inches(6.8), Inches(1.5), Inches(6), Inches(2.5), font_size=14, color=DARK)
add_bullets(slide, [
    "Prometheus v3.16.0 : scrape les métriques",
    "Loki 3.7.9 : stockage des logs",
    "Promtail 3.6.11 : collecte (DaemonSet)",
    "Grafana 13.2.3 : visualisation",
], Inches(6.8), Inches(2.0), Inches(6), Inches(2.5), font_size=12)

# ═══════════════════════════════════════════════════════════
# SLIDE 15 — LOGS LOKI
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "6", "Zone 5 — Logs centralisés (Loki)", "Grafana Explore : requête {namespace=\"fleetbook\"}")
add_image_fit(slide, img_path("z5-grafana-logs.png"), Inches(0.4), Inches(1.3), Inches(6.2), Inches(5.5))
add_image_fit(slide, img_path("z5-grafana-logs-volumes.png"), Inches(6.8), Inches(1.3), Inches(6.2), Inches(5.5))
add_text(slide, "Lignes de logs (Next.js startup)", Inches(0.4), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)
add_text(slide, "Volume de logs par timestamp", Inches(6.8), Inches(6.85), Inches(6.2), Inches(0.3),
         font_size=11, color=GREY, align=PP_ALIGN.CENTER)

# ═══════════════════════════════════════════════════════════
# SLIDE 16 — INCIDENT LOKI
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "7", "Réponse à incident — CrashLoopBackOff Loki", "Détecter → Diagnostiquer → Cause racine → Corriger → Vérifier")
# Step boxes
steps = [
    ("1. Détection", "kubectl get pods\nLoki en CrashLoopBackOff\nRedémarrages qui s'accumulent\n(20, 8, 10, 11...)"),
    ("2. Diagnostic", "kubectl logs --previous\nArrêts PROPRES (SIGTERM)\nrunning_time ≈ 1m29s\nPas un crash mémoire"),
    ("3. Cause racine", "livenessProbe: /healthy\nendpoint INEXISTANT dans Loki\n→ 404 → kubelet tue le pod\ntoutes les ~90-120 secondes"),
    ("4. Correction", "/healthy → /ready\nCommit 440e076\nPipeline verte\nLoki 1/1, 0 restart, stable"),
]
for i, (title, desc) in enumerate(steps):
    x = Inches(0.4 + i * 3.2)
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.4), Inches(3.0), Inches(3.5))
    box.fill.solid()
    box.fill.fore_color.rgb = LIGHT if i < 3 else RGBColor(0xdc, 0xfc, 0xe7)
    box.line.color.rgb = AMBER if i < 3 else GREEN
    box.line.width = Pt(1.5)
    box.shadow.inherit = False
    add_text(slide, title, x + Inches(0.15), Inches(1.55), Inches(2.7), Inches(0.4),
             font_size=14, color=NAVY if i < 3 else GREEN, bold=True)
    add_text(slide, desc, x + Inches(0.15), Inches(2.1), Inches(2.7), Inches(2.7),
             font_size=11, color=DARK)

add_text(slide, "Leçon : un symptôme qui revient après un contournement = mauvaise cause racine. Les sondes K8s doivent cibler de vrais endpoints.",
         Inches(0.5), Inches(5.3), Inches(12.3), Inches(0.6), font_size=13, color=AMBER, bold=True)
add_text(slide, "Commit 440e076 : « fix(monitoring): sonde liveness Loki /healthy vers /ready »",
         Inches(0.5), Inches(6.0), Inches(12.3), Inches(0.4), font_size=12, color=GREY)

# ═══════════════════════════════════════════════════════════
# SLIDE 17 — VULNÉRABILITÉS
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "8", "Vulnérabilités : de la baseline à la correction", "7 failles détectées, corrigées et vérifiées")
# table
rows = [
    ["#", "Vulnérabilité", "Risque", "Correction", "Détection"],
    ["1", "Injection SQL", "Lecture/modif base", "Requêtes paramétrées", "Semgrep"],
    ["2", "IDOR réservations", "Accès données d'autrui", "Vérif. propriétaire", "Revue code"],
    ["3", "Rôle manquant (DELETE)", "Suppression non autorisée", "Vérif. du rôle", "Revue code"],
    ["4", "XSS stocké", "Exécution script", "Assainissement", "Semgrep"],
    ["5", "Secrets dans Git", "Fuite credentials", "Rotation + Gitleaks", "Gitleaks"],
    ["6", "lodash vulnérable (CVE)", "Exploitation librairie", "Mise à jour + Trivy", "Trivy"],
    ["7", "CORS/en-têtes manquants", "Attaques web diverses", "En-têtes complets", "ZAP + Trivy"],
]
tbl_left = Inches(0.4)
tbl_top = Inches(1.4)
tbl_w = Inches(12.5)
tbl_h = Inches(0.45) * len(rows)
table_shape = slide.shapes.add_table(len(rows), 5, tbl_left, tbl_top, tbl_w, tbl_h)
table = table_shape.table
col_widths = [Inches(0.6), Inches(2.8), Inches(2.8), Inches(3.2), Inches(3.1)]
for i, w in enumerate(col_widths):
    table.columns[i].width = w
for r_idx, row_data in enumerate(rows):
    for c_idx, cell_text in enumerate(row_data):
        cell = table.cell(r_idx, c_idx)
        cell.text = cell_text
        cell.margin_left = Inches(0.08)
        cell.margin_top = Inches(0.04)
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(11)
            p.font.name = "Calibri"
            if r_idx == 0:
                p.font.bold = True
                p.font.color.rgb = WHITE
            else:
                p.font.color.rgb = DARK
        if r_idx == 0:
            cell.fill.solid()
            cell.fill.fore_color.rgb = NAVY
        elif r_idx % 2 == 0:
            cell.fill.solid()
            cell.fill.fore_color.rgb = LIGHT

add_text(slide, "Détection multi-niveaux : SAST (code) + SCA (dépendances) + Secrets (Git) + DAST (runtime) + revue de code",
         Inches(0.4), Inches(6.2), Inches(12.5), Inches(0.5), font_size=12, color=AMBER, bold=True)

# ═══════════════════════════════════════════════════════════
# SLIDE 18 — BILAN
# ═══════════════════════════════════════════════════════════
slide = add_slide()
section_header(slide, "9", "Bilan et perspectives")
add_text(slide, "Accompli", Inches(0.6), Inches(1.3), Inches(6), Inches(0.4),
         font_size=16, color=GREEN, bold=True)
add_bullets(slide, [
    "Application web complète (location de véhicules)",
    "Pipeline CI/CD 6 jobs — 100% verte",
    "12 PR fusionnées avec revue",
    "Déploiement K8s sécurisé (NetworkPolicies, secrets)",
    "Observabilité complète (Prometheus, Loki, Grafana)",
    "DAST automatisé en CI (OWASP ZAP)",
    "7 vulnérabilités corrigées de bout en bout",
    "Incident Loki diagnostiqué et corrigé",
], Inches(0.6), Inches(1.75), Inches(6), Inches(5.0), font_size=13)

add_text(slide, "Perspectives", Inches(7.0), Inches(1.3), Inches(6), Inches(0.4),
         font_size=16, color=AMBER, bold=True)
add_bullets(slide, [
    "CSP avec nonce (remplacer unsafe-inline)",
    "Mise à jour des actions GitHub",
    "PVC pour Loki (au lieu d'emptyDir)",
    "Migration Promtail → Grafana Alloy",
    "Alerting automatique + runbooks",
    "Tests de charge et fuzzing",
], Inches(7.0), Inches(1.75), Inches(6), Inches(5.0), font_size=13)

# ═══════════════════════════════════════════════════════════
# SLIDE 19 — CONCLUSION
# ═══════════════════════════════════════════════════════════
slide = add_slide(NAVY)
bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, Inches(3.0), SW, Inches(0.08))
bar.fill.solid(); bar.fill.fore_color.rgb = AMBER; bar.line.fill.background(); bar.shadow.inherit = False

add_text(slide, "Conclusion", Inches(1), Inches(1.5), Inches(11.3), Inches(0.8),
         font_size=36, color=WHITE, bold=True, align=PP_ALIGN.CENTER)
add_text(slide,
    "FleetBook démontre une démarche DevSecOps complète et cohérente :\n"
    "de la détection automatisée des vulnérabilités jusqu'à l'observabilité en production.\n\n"
    "L'incident Loki illustre la capacité à diagnostiquer et corriger un problème réel.\n"
    "L'ensemble est reproductible, documenté et tracé par Git.",
    Inches(1.5), Inches(3.3), Inches(10.3), Inches(2.5),
    font_size=16, color=RGBColor(0xcb, 0xd5, 0xe1), align=PP_ALIGN.CENTER)
add_text(slide, "Merci", Inches(1), Inches(6.2), Inches(11.3), Inches(0.8),
         font_size=28, color=AMBER, bold=True, align=PP_ALIGN.CENTER)

# ─── save ───────────────────────────────────────────────
prs.save(OUT)
print(f"PPTX généré : {OUT}")
print(f"Slides : {len(prs.slides)}")
