// FleetBook — Rapport d'équipe (PDF technique simple et détaillé) — v3
// Fix : le footer ecrivait en bas de page -> doc.y depassait le bas ->
// page blanche auto-generee. Solution : reset doc.y apres chaque footer.
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "FleetBook-Rapport-Equipe.pdf");

const TOP = 54;
const BOTTOM = 800; // limite de contenu (footer en dessous)
const LEFT = 50;
const RIGHT = 545;
const WIDTH = RIGHT - LEFT; // 495

const NAVY = "#0b1e3a";
const AMBER = "#b45309";
const GREY = "#64748b";
const LIGHT = "#f1f5f9";
const GREEN = "#15803d";
const DARK = "#1e293b";
const CODEBG = "#1e293b";

// bottom=0 : pdfkit ne declenche JAMAIS de saut de page automatique.
// On gere TOUS les sauts manuellement via need() -> nextPage().
// Sans cela, le footer (y=815) depasse la marge du bas -> page blanche.
const doc = new PDFDocument({
  size: "A4",
  margins: { top: TOP, bottom: 0, left: LEFT, right: LEFT },
  autoFirstPage: false,
});
fs.mkdirSync(path.dirname(OUT), { recursive: true });
doc.pipe(fs.createWriteStream(OUT));

let pageNum = 0;

// ─── core page management ──────────────────────────────
function footer() {
  pageNum++;
  doc.fontSize(7.5).fillColor("#94a3b8");
  // ecrire a une position fixe SANS toucher doc.y (continued: true garde le curseur)
  doc.text(
    `FleetBook — Rapport d'équipe DevSecOps   page ${pageNum}`,
    LEFT,
    815,
    { align: "center", width: WIDTH, lineBreak: false }
  );
  // CRUCIAL : remettre le curseur en haut
  doc.y = TOP;
  doc.x = LEFT;
}
function startDoc() {
  doc.addPage();
  footer();
}
function nextPage() {
  doc.addPage();
  footer();
}
// s'assurer qu'il reste assez de place ; sinon nouvelle page
function need(h) {
  if (doc.y + h > BOTTOM) nextPage();
}

// ─── text helpers (tout en flux, pas de positionnement absolu sauf rect) ──
function reset() {
  doc.font("Helvetica").fontSize(10).fillColor(DARK);
}
function h1(text) {
  need(50);
  doc.moveDown(0.6);
  doc.font("Helvetica-Bold").fontSize(15).fillColor(NAVY).text(text);
  doc.moveDown(0.1);
  doc
    .strokeColor(AMBER)
    .lineWidth(2)
    .moveTo(LEFT, doc.y)
    .lineTo(LEFT + 170, doc.y)
    .stroke();
  doc.moveDown(0.4);
  reset();
}
function h2(text) {
  need(30);
  doc.moveDown(0.35);
  doc.font("Helvetica-Bold").fontSize(11.5).fillColor("#1e3a5f").text(text);
  doc.moveDown(0.15);
  reset();
}
function para(text) {
  need(20);
  doc.font("Helvetica").fontSize(10).fillColor(DARK).text(text, {
    align: "left",
    lineGap: 2.5,
  });
  doc.moveDown(0.25);
  reset();
}
function bullets(items) {
  for (const it of items) {
    need(16);
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(DARK)
      .text(`•   ${it}`, { indent: 16, lineGap: 2 });
    doc.moveDown(0.05);
  }
  doc.moveDown(0.2);
  reset();
}
function numbered(items) {
  let i = 1;
  for (const it of items) {
    need(16);
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(DARK)
      .text(`${i}.   ${it}`, { indent: 18, lineGap: 2 });
    doc.moveDown(0.05);
    i++;
  }
  doc.moveDown(0.2);
  reset();
}
function code(text) {
  const lines = text.split("\n");
  const lineH = 11;
  const padV = 6;
  const blockH = lines.length * lineH + padV * 2;
  need(blockH + 8);
  doc.moveDown(0.2);
  const y = doc.y;
  // fond sombre
  doc.rect(LEFT, y, WIDTH, blockH).fill(CODEBG);
  // texte (position absolu dans le bloc, sans avancer doc.y apres)
  doc.fillColor("#e2e8f0").font("Courier").fontSize(8.5);
  let cy = y + padV;
  for (const ln of lines) {
    doc.text(ln, LEFT + 8, cy, { lineBreak: false, width: WIDTH - 16 });
    cy += lineH;
  }
  // remettre le curseur SOUS le bloc
  doc.y = y + blockH + 6;
  doc.x = LEFT;
  reset();
  doc.moveDown(0.1);
}
function table(headers, rows, colWidths) {
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  const rowH = 18;
  const totalH = (rows.length + 1) * rowH;
  need(totalH + 8);
  let x = LEFT;
  let ry = doc.y;

  // ligne d'en-tete
  doc.rect(x, ry, totalW, rowH).fill(NAVY);
  doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#ffffff");
  let cx = x;
  for (let i = 0; i < headers.length; i++) {
    doc.text(headers[i], cx + 4, ry + 5, {
      width: colWidths[i] - 8,
      lineBreak: false,
    });
    cx += colWidths[i];
  }
  ry += rowH;

  // lignes de donnees
  for (let r = 0; r < rows.length; r++) {
    if (r % 2 === 1) doc.rect(x, ry, totalW, rowH).fill(LIGHT);
    doc.font("Helvetica").fontSize(8.5).fillColor(DARK);
    cx = x;
    for (let i = 0; i < rows[r].length; i++) {
      doc.text(rows[r][i], cx + 4, ry + 5, {
        width: colWidths[i] - 8,
        lineBreak: false,
      });
      cx += colWidths[i];
    }
    ry += rowH;
  }
  doc.y = ry + 6;
  doc.x = LEFT;
  reset();
}
function callout(text, color = AMBER) {
  const charsPerLine = 88;
  const lines = Math.ceil(text.length / charsPerLine);
  const h = 14 + lines * 12;
  need(h + 8);
  doc.moveDown(0.15);
  const y = doc.y;
  doc.rect(LEFT, y, WIDTH, h).fill(LIGHT);
  doc.rect(LEFT, y, 4, h).fill(color);
  doc.font("Helvetica-Oblique").fontSize(9.5).fillColor(color).text(text, LEFT + 12, y + 6, {
    width: WIDTH - 20,
    lineGap: 2,
  });
  doc.y = y + h + 6;
  doc.x = LEFT;
  reset();
}

// ═══════════════════════════════════════════════════════
// PAGE DE GARDE
// ═══════════════════════════════════════════════════════
startDoc();
doc.moveDown(5);
doc.font("Helvetica-Bold").fontSize(36).fillColor(NAVY).text("FleetBook", { align: "center" });
doc.moveDown(0.4);
doc.font("Helvetica").fontSize(15).fillColor(GREY).text("Rapport de projet DevSecOps", { align: "center" });
doc.moveDown(0.3);
doc.font("Helvetica-Oblique").fontSize(11).fillColor(AMBER).text("Application web de location de véhicules", { align: "center" });
doc.moveDown(2.5);

const boxLines = [
  "Application Next.js + PostgreSQL (location de véhicules), sécurisée de bout en bout.",
  "Baseline volontairement vulnérable : 7 failles détectées et corrigées via 11 pull requests.",
  "Pipeline CI/CD GitHub Actions : 6 jobs (build, SAST, secrets, SCA, image, DAST).",
  "Déploiement Kubernetes local (kind) : NetworkPolicies, secrets, observabilité complète.",
  "Tout est local : aucune exposition Internet, pas de domaine ni TLS.",
];
const boxH = 40 + boxLines.length * 20;
const boxY = doc.y;
doc.rect(LEFT, boxY, WIDTH, boxH).fill(LIGHT);
doc.rect(LEFT, boxY, 4, boxH).fill(NAVY);
doc.font("Helvetica-Bold").fontSize(10.5).fillColor(NAVY).text("En résumé", LEFT + 12, boxY + 14);
doc.font("Helvetica").fontSize(9.5).fillColor(DARK);
let sy = boxY + 34;
for (const s of boxLines) {
  doc.text(`•   ${s}`, LEFT + 12, sy, { width: WIDTH - 24, lineGap: 2 });
  sy += 20;
}
doc.y = boxY + boxH + 20;

doc.moveDown(2);
doc.font("Helvetica").fontSize(9).fillColor(GREY).text("Date : novembre 2026", { align: "center" });
doc.text("Dépôt : github.com/00hbc000/FleetBook", { align: "center" });
reset();

// ═══════════════════════════════════════════════════════
// SOMMAIRE
// ═══════════════════════════════════════════════════════
nextPage();
h1("Sommaire");
const toc = [
  "1.   Introduction — contexte et objectifs",
  "2.   Architecture générale du projet",
  "3.   Zone 1 — Environnement et outils",
  "4.   Zone 2 — CI/CD et détection automatisée",
  "5.   Zone 3 — Registre GHCR",
  "6.   Zone 4 — Déploiement Kubernetes et sécurité applicative",
  "7.   Zone 5 — Observabilité",
  "8.   Réponse à incident — l'incident Loki",
  "9.   Vulnérabilités : de la baseline à la correction",
  "10.  Bilan, perspectives et conclusion",
];
doc.moveDown(0.3);
for (const line of toc) {
  doc.font("Helvetica").fontSize(11).fillColor(DARK).text(line, { indent: 12, lineGap: 7 });
}
reset();

// ═══════════════════════════════════════════════════════
// 1. INTRODUCTION
// ═══════════════════════════════════════════════════════
nextPage();
h1("1. Introduction — contexte et objectifs");
h2("Le projet");
para("FleetBook est une application web de location de véhicules construite en Next.js (TypeScript), avec une base de données PostgreSQL et l'ORM Drizzle. Au-delà de l'application elle-même, le projet est un exercice DevSecOps complet : partir d'une version volontairement vulnérable (la « baseline »), détecter les failles avec des outils automatisés, les corriger via une démarche CI/CD par pull requests, déployer sur Kubernetes et rendre le système observable.");
h2("Objectifs DevSecOps");
bullets([
  "Détecter automatiquement les vulnérabilités dans le code (SAST), les secrets (Gitleaks), les dépendances (SCA) et l'image Docker (Trivy).",
  "Corriger chaque faille via une pull request revue et fusionnée — traçabilité complète.",
  "Déployer l'application sur un cluster Kubernetes local avec une segmentation réseau stricte.",
  "Mettre en place l'observabilité : métriques, logs centralisés et dashboards.",
  "Tester la sécurité en dynamique (DAST) avec OWASP ZAP, dans le pipeline et en manuel.",
]);
h2("Choix assumé : tout en local");
para("L'ensemble du projet tourne sur une machine virtuelle Ubuntu (VMware) en local. Le cluster Kubernetes utilise kind (Kubernetes in Docker). Aucune ressource n'est exposée à Internet : pas de domaine, pas de TLS, pas de cloud provider. L'image Docker est publiée sur GitHub Container Registry (GHCR) pour la traçabilité, mais le déploiement se fait depuis la VM. Ce choix isole le laboratoire et garde les coûts à zéro.");
callout("Le projet est organisé en 5 « zones » — outils, CI/CD, registre, déploiement K8s, observabilité. Chaque zone répond à un objectif DevSecOps précis.");

// ═══════════════════════════════════════════════════════
// 2. ARCHITECTURE
// ═══════════════════════════════════════════════════════
nextPage();
h1("2. Architecture générale du projet");
h2("Flux global");
para("Le parcours d'une modification de code, du développeur jusqu'à l'application déployée et surveillée :");
numbered([
  "Le développeur pousse son code avec git push vers GitHub.",
  "GitHub Actions déclenche le pipeline (6 jobs) : build, SAST, secrets, SCA, image, DAST.",
  "Si tout est vert, l'image Docker validée est publiée sur GHCR (taguée par le SHA du commit).",
  "Sur la VM, le script ./scripts/k8s-deploy.sh tire l'image de GHCR et déploie dans le cluster kind.",
  "Le cluster contient deux namespaces : fleetbook (l'application) et monitoring (l'observabilité).",
  "Prometheus scrape les métriques, Promtail collecte les logs vers Loki, Grafana affiche les dashboards.",
  "L'utilisateur accède à l'app sur http://127.0.0.1:8081 (NodePort) et à Grafana sur localhost:3000 (port-forward).",
]);
h2("Composants principaux");
table(["Composant", "Rôle", "Technologie"], [
  ["Application", "Location de véhicules (catalogue, réservations, auth)", "Next.js, TypeScript"],
  ["Base de données", "Stockage véhicules, utilisateurs, réservations", "PostgreSQL 16, Drizzle"],
  ["CI/CD", "Build, tests, scans de sécurité, publication image", "GitHub Actions"],
  ["Registre", "Stockage de l'image Docker validée", "GHCR"],
  ["Cluster", "Exécution de l'app et de l'observabilité", "kind"],
  ["Métriques", "Collecte des métriques des pods", "Prometheus"],
  ["Logs", "Centralisation des logs applicatives", "Loki + Promtail"],
  ["Dashboards", "Visualisation métriques + logs", "Grafana"],
], [110, 280, 105]);
h2("Schéma de l'architecture");
code(`[Développeur]
      |  git push
      v
[GitHub] -- Actions (6 jobs) --> [GHCR]
                                   |
                          k8s-deploy.sh (depuis la VM)
                                   v
    +----- Cluster kind (VM Ubuntu) -----+
    |                                      |
    |  ns "fleetbook"    ns "monitoring"   |
    |   [App Next.js]    [Prometheus]      |
    |       |  SQL        [Promtail>Loki]  |
    |   [PostgreSQL]      [Grafana]        |
    |   6 NetworkPolicies                   |
    |   + secrets                           |
    +--------------------------------------+
         ^                    ^
  127.0.0.1:8081       localhost:3000`);

// ═══════════════════════════════════════════════════════
// 3. ZONE 1
// ═══════════════════════════════════════════════════════
nextPage();
h1("3. Zone 1 — Environnement et outils");
para("L'environnement de développement et d'exploitation repose sur une machine virtuelle Ubuntu. Tous les outils sont en ligne de commande.");
h2("Versions installées");
table(["Outil", "Version", "Rôle"], [
  ["OS", "Ubuntu 7.0.0-43-generic x86_64", "Machine virtuelle VMware"],
  ["Docker", "29.1.3", "Construction et exécution des conteneurs"],
  ["kind", "v0.33.0", "Cluster Kubernetes local dans Docker"],
  ["kubectl", "v1.37.2", "Pilotage du cluster Kubernetes"],
  ["git", "2.53.0", "Gestion de versions"],
  ["gh", "2.46.0", "CLI GitHub (CI, PR, registre)"],
  ["Node.js", "v22.22.1", "Runtime JavaScript (app + build)"],
  ["npm", "9.2.0", "Gestionnaire de paquets"],
], [80, 200, 215]);

// ═══════════════════════════════════════════════════════
// 4. ZONE 2 — CI/CD
// ═══════════════════════════════════════════════════════
nextPage();
h1("4. Zone 2 — CI/CD et détection automatisée");
h2("Le pipeline GitHub Actions");
para("Le workflow security.yml s'exécute à chaque push sur les branches main, vulnerable et secure. Il contient 6 jobs. Si un job échoue, la pipeline devient rouge et l'image n'est pas publiée.");
h2("Les 6 jobs");
table(["Job", "Type", "Ce qu'il fait", "Outil"], [
  ["Build, tests, lint", "Qualité", "Compilation, tests, lint, typecheck", "npm"],
  ["Semgrep ERROR", "SAST", "Analyse statique du code source", "Semgrep"],
  ["Gitleaks", "Secrets", "Détection de secrets committés", "Gitleaks"],
  ["Trivy dependances", "SCA", "Vulnérabilités CRITICAL dans npm", "Trivy"],
  ["Image, scan, GHCR", "Image", "Build Docker + scan + push GHCR", "Docker"],
  ["DAST - OWASP ZAP", "DAST", "Scan dynamique de l'app en live", "ZAP"],
], [105, 55, 245, 90]);
h2("Détail du job DAST (nouveau)");
para("Le job DAST est le 6e job du pipeline. Il prouve que l'application déployée ne présente pas de failles détectables par un scanner dynamique. Étapes :");
numbered([
  "Construit l'image application (docker build --target runner).",
  "Démarre un PostgreSQL éphémère (postgres:16-alpine).",
  "Attend que PostgreSQL soit prêt (pg_isready, 30 tentatives).",
  "Applique les migrations Drizzle (drizzle-kit push).",
  "Injecte les données de test (scripts/seed.sql).",
  "Démarre l'application (image runner, port 3000).",
  "Attend que /api/health réponde (curl, 30 tentatives).",
  "Exécute zap-baseline.py contre http://127.0.0.1:3000.",
  "Échoue uniquement sur les alertes FAIL ; WARN acceptées.",
  "Upload le rapport JSON (zap-report.json) en artifact.",
]);
h2("Preuve que les détecteurs s'activent");
para("Une branche « vulnerable » (commit cbc1d58) conserve la baseline non corrigée. Son run CI est ROUGE : Semgrep échoue avec « Findings: 3 (3 blocking) » et Gitleaks échoue aussi. Cela prouve que les outils détectent bien les failles.");
h2("Les pull requests principales");
table(["PR", "Titre", "Apport"], [
  ["#6", "Fix volume postgres + ordre du script", "Correction du déploiement"],
  ["#7", "Permissions volume postgres (initContainer)", "Sécurité du pod postgres"],
  ["#8", "runAsUser numérique", "Durcissement du pod app"],
  ["#9", "Corrections DAST (ZAP)", "X-Powered-By + COOP/CORP/COEP"],
  ["#10", "Documentation DAST + script", "DAST manuel documenté"],
  ["#11", "Stack d'observabilité", "Prometheus, Grafana, Loki"],
], [30, 240, 225]);
callout("Dernier commit sur main : 440e076 « fix(monitoring): sonde liveness Loki /healthy vers /ready » — voir section 8.");

// ═══════════════════════════════════════════════════════
// 5. ZONE 3 — GHCR
// ═══════════════════════════════════════════════════════
nextPage();
h1("5. Zone 3 — Registre GHCR");
para("L'image Docker de l'application est publiée sur GitHub Container Registry (GHCR). Chaque image est taguée par le SHA complet du commit Git qui l'a produite. Cette traçabilité permet de retrouver exactement quel code tourne en production.");
h2("Comment ça marche");
numbered([
  "Le job « Image, scan, GHCR » construit l'image après que tous les scans sont verts.",
  "L'image est scannée par Trivy (vulnérabilités CRITICAL bloquantes).",
  "Si le scan est vert, l'image est poussée vers ghcr.io/00hbc000/fleetbook:<SHA>.",
  "Le script k8s-deploy.sh tire cette image exacte et la déploie dans le cluster.",
]);
h2("Commandes clés");
code(`# Dans la CI (apres scans verts) :
docker build --pull --target runner \
  --tag ghcr.io/00hbc000/fleetbook:$SHA .
docker push ghcr.io/00hbc000/fleetbook:$SHA

# Dans le script de deploiement :
IMAGE="ghcr.io/00hbc000/fleetbook:$(git rev-parse HEAD)"
sed "s|ghcr.io/.../fleetbook:placeholder|$IMAGE|" \
  k8s/20-app.yaml | kubectl apply -f -`);
callout("Le package GHCR est public et visible sur github.com/00hbc000?tab=packages.", GREEN);

// ═══════════════════════════════════════════════════════
// 6. ZONE 4 — KUBERNETES
// ═══════════════════════════════════════════════════════
nextPage();
h1("6. Zone 4 — Déploiement Kubernetes et sécurité applicative");
h2("Le cluster kind");
para("Le cluster s'appelle « fleetbook », créé par kind sur la VM Ubuntu. L'application est exposée en NodePort : le port 30080 du cluster est mappé vers 8081 sur la machine hôte (http://127.0.0.1:8081).");
h2("Namespace fleetbook");
table(["Ressource", "Description"], [
  ["Pod app", "Application Next.js (image GHCR, runAsUser non-root)"],
  ["Pod postgres", "PostgreSQL 16-alpine (PVC, permissions via initContainer)"],
  ["Job drizzle-migrate", "Création des tables (Completed)"],
  ["6 NetworkPolicies", "Segmentation réseau (default-deny + règles)"],
  ["Secret fleetbook-secrets", "Opaque, 3 données (DB pwd, JWT, DATABASE_URL)"],
], [140, 355]);
h2("Les 6 NetworkPolicies");
para("La segmentation suit le principe « default-deny » : tout est interdit par défaut, puis chaque flux nécessaire est autorisé.");
table(["NetworkPolicy", "Rôle"], [
  ["default-deny-all", "Interdit tout le trafic par défaut"],
  ["allow-dns", "Autorise la résolution DNS"],
  ["app-ingress-web", "Autorise le trafic web entrant vers l'app"],
  ["app-egress-postgres", "Autorise l'app à joindre postgres"],
  ["postgres-ingress", "Autorise uniquement l'app à joindre postgres"],
  ["migrate-egress", "Autorise le job de migration à joindre postgres"],
], [160, 335]);
h2("Le script de déploiement");
para("Le script ./scripts/k8s-deploy.sh automatise tout. Il refuse de s'exécuter si la pipeline CI du commit n'est pas verte :");
code(`STATUT=$(gh api "repos/.../actions/runs?head_sha=$(git rev-parse HEAD)" \\
         --jq '.workflow_runs[0].conclusion')
if [ "$STATUT" != "success" ]; then
  echo "Refus : la pipeline n'est pas verte."
  exit 1
fi
# Puis : secret > postgres > migration > seed > image GHCR >
#         NetworkPolicies > sante > observabilite > rollouts`);
h2("En-têtes de sécurité HTTP");
para("Vérifiés avec curl -sI sur l'application déployée :");
table(["En-tête", "Valeur", "Protection"], [
  ["X-Content-Type-Options", "nosniff", "Anti-MIME sniffing"],
  ["X-Frame-Options", "DENY", "Anti-clickjacking"],
  ["Referrer-Policy", "strict-origin-when-cross-origin", "Contrôle du Referer"],
  ["Permissions-Policy", "camera=(), microphone=(), geolocation=()", "Restriction API"],
  ["Cross-Origin-Opener-Policy", "same-origin", "Isolation COOP"],
  ["Cross-Origin-Resource-Policy", "same-origin", "Isolation CORP"],
  ["Cross-Origin-Embedder-Policy", "require-corp", "Isolation COEP"],
  ["Content-Security-Policy", "default-src 'self' ...", "Anti-XSS/injection"],
  ["X-Powered-By", "ABSENT", "Masquage de la techno"],
], [150, 180, 165]);
callout("Le CSP contient 'unsafe-inline' pour script-src : limitation Next.js sans nonce. Accepté et documenté (alerte WARN ZAP, non bloquante).");
h2("DAST — OWASP ZAP (résultats)");
para("Deux scans ZAP baseline (24 URLs) ont été effectués. Entre les deux, les en-têtes X-Powered-By, COOP/CORP/COEP ont été ajoutés (PR #9).");
table(["Scan", "FAIL", "WARN", "PASS"], [
  ["Scan 1 (avant corrections)", "0", "4", "64"],
  ["Scan 2 (après corrections)", "0", "2", "66"],
], [180, 90, 90, 135]);
para("Les 2 WARN restants sont acceptés et documentés : CSP unsafe-inline et Non-Storable Content.");

// ═══════════════════════════════════════════════════════
// 7. ZONE 5 — OBSERVABILITÉ
// ═══════════════════════════════════════════════════════
nextPage();
h1("7. Zone 5 — Observabilité");
para("L'observabilité permet de savoir ce qui se passe dans le cluster en temps réel : CPU/mémoire des pods, logs qu'ils produisent. Trois composants forment la pile, dans le namespace « monitoring ».");
h2("Les composants");
table(["Composant", "Version", "Rôle"], [
  ["Prometheus", "v3.16.0", "Scrape les métriques (CPU, mémoire)"],
  ["Loki", "3.7.9", "Stocke et interroge les logs centralisés"],
  ["Promtail", "3.6.11", "DaemonSet : collecte les logs vers Loki"],
  ["Grafana", "13.2.3", "Dashboards : métriques + logs"],
], [100, 90, 305]);
callout("Promtail 3.6.11 est la dernière version avant sa fin de vie (EOL mars 2026). Successeur : Grafana Alloy. Le stockage Loki utilise emptyDir (éphémère) — en production : PVC.");
h2("Le dashboard Grafana");
para("Le dashboard « FleetBook — Observabilité » affiche trois panneaux :");
bullets([
  "CPU par pod (en cœurs) — sur la dernière heure.",
  "Mémoire par pod (en MiB) — sur la dernière heure.",
  "Logs — namespace fleetbook (lignes en temps réel).",
]);
h2("Requête Loki");
para("Dans Grafana Explore, on interroge Loki avec le langage LogQL :");
code(`{namespace="fleetbook"}`);
para("Cette requête retourne toutes les lignes de logs des pods du namespace fleetbook.");
h2("Accès à Grafana");
code(`# Port-forward (depuis la VM) :
kubectl -n monitoring port-forward svc/grafana 3000:3000

# Navigateur :
http://localhost:3000

# Identifiants : admin / GrafanaLab123!`);

// ═══════════════════════════════════════════════════════
// 8. INCIDENT LOKI
// ═══════════════════════════════════════════════════════
nextPage();
h1("8. Réponse à incident — l'incident Loki");
para("Cette section montre une vraie démarche de réponse à incident (detect → diagnose → root cause → fix → verify). C'est ce qu'on attend d'un ingénieur DevSecOps face à un problème en production.");
h2("1. Détection");
para("Après un redémarrage de la VM, kubectl get pods montrait Loki en CrashLoopBackOff avec des redémarrages qui s'accumulaient (20, puis 8, 10, 11). Les autres pods étaient sains.");
code(`kubectl -n monitoring get pods
NAME      READY   STATUS             RESTARTS
loki-...  0/1     CrashLoopBackOff   11`);
h2("2. Diagnostic");
para("On a regardé les logs du conteneur précédent (celui tué par le kubelet) :");
code(`kubectl -n monitoring logs deployment/loki --previous --tail=15`);
para("Résultat : des arrêts PROPRES. On voyait « module stopped », « Loki stopped », running_time ≈ 1 min 29 s. Pas de panic, pas d'erreur mémoire. Loki s'arrêtait proprement puis redémarrait en boucle.");
h2("3. Hypothèse initiale (fausse)");
para("Première hypothèse : le stockage emptyDir était corrompu après un arrêt brutal de la VM. Contournement : supprimer le pod pour forcer un nouvel emptyDir (kubectl delete pod -l app=loki). Résultat : Loki repartait, mais le problème REVENAIT quelques minutes plus tard.");
h2("4. Cause racine (la vraie)");
para("En relisant le manifeste Kubernetes (k8s/42-loki.yaml), on a trouvé l'erreur :");
code(`# AVANT (faux) :
livenessProbe:
  httpGet:
    path: /healthy   <-- endpoint INEXISTANT dans Loki (404)`);
para("La livenessProbe interrogeait /healthy — un endpoint qui n'existe pas dans Loki. Loki répondait 404, le kubelet interprétait cela comme un échec. Après 3 échecs (30s + 3x30s), le kubelet tuait le conteneur. Soit environ toutes les 90 à 120 secondes — exactement le running_time vu dans les logs.");
h2("5. Correction");
para("Remplacer /healthy par /ready (le vrai endpoint de santé de Loki) :");
code(`# APRÈS (correct) :
livenessProbe:
  httpGet:
    path: /ready      <-- endpoint réel de Loki
  initialDelaySeconds: 60
  periodSeconds: 30
  failureThreshold: 5`);
para("Commit 440e076, pipeline verte, redéploiement complet via k8s-deploy.sh → « deployment \"loki\" successfully rolled out » pour la première fois. Loki est devenu 1/1 Running, 0 restart, stable.");
h2("6. Leçons retenues");
bullets([
  "Les sondes Kubernetes doivent cibler de vrais endpoints (tester la route avant).",
  "Un symptôme qui revient après un contournement = la cause racine est mauvaise.",
  "Les logs --previous sont l'outil n°1 pour diagnostiquer un CrashLoopBackOff.",
  "Méthode : détecter → diagnostiquer → cause racine → corriger → vérifier.",
]);

// ═══════════════════════════════════════════════════════
// 9. VULNÉRABILITÉS
// ═══════════════════════════════════════════════════════
nextPage();
h1("9. Vulnérabilités : de la baseline à la correction");
para("Le projet a démarré avec une baseline volontairement vulnérable (branche « vulnerable »). 7 vulnérabilités ont été identifiées, corrigées et vérifiées. Chaque correction a fait l'objet d'une pull request.");
h2("Tableau des 7 vulnérabilités");
table(["#", "Vulnérabilité", "Risque", "Correction", "Détection"], [
  ["1", "Injection SQL", "Lecture/modif de la base", "Requêtes paramétrées", "Semgrep"],
  ["2", "IDOR réservations", "Accès aux données d'autrui", "Vérif. propriétaire", "Revue code"],
  ["3", "Rôle manquant (DELETE)", "Suppression non autorisée", "Vérif. du rôle", "Revue code"],
  ["4", "XSS stocké", "Exécution de script", "Assainissement", "Semgrep"],
  ["5", "Secrets dans Git", "Fuite de credentials", "Rotation + Gitleaks", "Gitleaks"],
  ["6", "lodash vulnérable (CVE)", "Exploitation librairie", "Mise à jour + Trivy", "Trivy"],
  ["7", "CORS/en-têtes manquants", "Attaques web diverses", "En-têtes complets", "ZAP + Trivy"],
], [15, 120, 115, 130, 115]);
h2("Types de détection");
bullets([
  "SAST (Semgrep) : analyse le code source sans l'exécuter — trouve SQLi, XSS.",
  "SCA (Trivy) : analyse les dépendances et l'image Docker pour les CVE connues.",
  "Secrets (Gitleaks) : scanne l'historique Git pour les mots de passe et tokens.",
  "DAST (OWASP ZAP) : attaque l'app en cours d'exécution pour les failles runtime.",
  "Revue de code : les failles logiques (IDOR, rôle) trouvées à la lecture.",
]);

// ═══════════════════════════════════════════════════════
// 10. BILAN
// ═══════════════════════════════════════════════════════
nextPage();
h1("10. Bilan, perspectives et conclusion");
h2("Ce qui a été accompli");
bullets([
  "Application web complète (location de véhicules) avec authentification et rôles.",
  "Pipeline CI/CD à 6 jobs : build, SAST, secrets, SCA, image, DAST — 100% verte.",
  "11 pull requests fusionnées, chacune avec revue et checks CI.",
  "Déploiement Kubernetes sécurisé : 6 NetworkPolicies, secrets, pods non-root.",
  "Observabilité complète : Prometheus, Loki, Promtail, Grafana.",
  "DAST automatisé en CI + DAST manuel : 0 FAIL, 2 WARN acceptés.",
  "7 vulnérabilités corrigées de bout en bout.",
  "Réponse à incident Loki documentée (cause racine trouvée et corrigée).",
]);
h2("Perspectives d'évolution");
bullets([
  "CSP avec nonce (remplacer 'unsafe-inline' par un nonce dynamique).",
  "Mise à jour des versions des actions GitHub (checkout, setup-node).",
  "PVC pour Loki en production (au lieu d'emptyDir éphémère).",
  "Migration de Promtail vers Grafana Alloy (Promtail en fin de vie).",
  "Alerting automatique + runbooks (réponse à incident aujourd'hui manuelle).",
  "Tests de charge et fuzzing pour compléter le DAST.",
]);
h2("Conclusion");
para("FleetBook démontre une démarche DevSecOps complète : de la détection automatisée des vulnérabilités jusqu'à l'observabilité en production, en passant par un déploiement Kubernetes sécurisé. L'incident Loki illustre concrètement la capacité à diagnostiquer et corriger un problème en environnement réel. L'ensemble est reproductible, documenté et tracé par Git — chaque image déployée correspond à un commit validé par une pipeline verte.");
para("Le projet est local par choix : il isole le laboratoire, garde les coûts à zéro et permet d'expérimenter sans risque. Les perspectives d'évolution (CSP nonce, alerting, PVC) sont des pistes concrètes pour passer d'un laboratoire à un environnement de production.");
doc.moveDown(1);
doc.font("Helvetica-Oblique").fontSize(9).fillColor(GREY).text("— Fin du rapport —", { align: "center" });
reset();

doc.end();
console.log(`PDF généré : ${OUT}`);
