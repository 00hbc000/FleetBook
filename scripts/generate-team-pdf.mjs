// FleetBook — Rapport d'équipe (PDF technique simple et détaillé)
// Génère un PDF expliquant l'ensemble du projet DevSecOps à une équipe.
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "FleetBook-Rapport-Equipe.pdf");

// Palette
const NAVY = "#0b1e3a";
const AMBER = "#b45309";
const GREY = "#475569";
const LIGHT = "#f1f5f9";
const GREEN = "#15803d";
const RED = "#b91c1c";
const DARK = "#1e293b";

const doc = new PDFDocument({
  size: "A4",
  margins: { top: 56, bottom: 56, left: 50, right: 50 },
  autoFirstPage: false,
});
fs.mkdirSync(path.dirname(OUT), { recursive: true });
doc.pipe(fs.createWriteStream(OUT));

let pageNum = 0;

// --- helpers ---
function footer() {
  pageNum++;
  doc
    .fontSize(8)
    .fillColor("#94a3b8")
    .text(`FleetBook — Rapport d'équipe DevSecOps  •  page ${pageNum}`, 50, 800, {
      align: "center",
      width: 495,
    });
}
function newPage() {
  doc.addPage();
  footer();
  return doc;
}
function spacer(h = 0.4) {
  doc.moveDown(h);
}
function h1(text) {
  if (doc.y > 690) newPage();
  doc.moveDown(0.7);
  doc.font("Helvetica-Bold").fontSize(15).fillColor(NAVY).text(text);
  doc.moveDown(0.1);
  doc.strokeColor(AMBER).lineWidth(2).moveTo(50, doc.y).lineTo(210, doc.y).stroke();
  doc.moveDown(0.5);
}
function h2(text) {
  if (doc.y > 720) newPage();
  doc.moveDown(0.35);
  doc.font("Helvetica-Bold").fontSize(11.5).fillColor("#1e3a5f").text(text);
  doc.moveDown(0.2);
}
function para(text, opts = {}) {
  if (doc.y > 745) newPage();
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(DARK)
    .text(text, { align: "justify", lineGap: 3, ...opts });
  doc.moveDown(0.3);
}
function bullets(items) {
  for (const it of items) {
    if (doc.y > 755) newPage();
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(DARK)
      .text(`•  ${it}`, { indent: 14, lineGap: 3 });
    doc.moveDown(0.12);
  }
  doc.moveDown(0.25);
}
function numbered(items) {
  let i = 1;
  for (const it of items) {
    if (doc.y > 755) newPage();
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(DARK)
      .text(`${i}.  ${it}`, { indent: 16, lineGap: 3 });
    doc.moveDown(0.12);
    i++;
  }
  doc.moveDown(0.25);
}
function code(text) {
  if (doc.y > 730) newPage();
  doc.moveDown(0.15);
  const lines = text.split("\n");
  const bgY = doc.y;
  const lineH = 13;
  const blockH = lines.length * lineH + 10;
  doc.rect(50, bgY, 495, blockH).fill("#0f172a");
  doc.fillColor("#e2e8f0");
  doc.font("Courier").fontSize(8.5);
  let y = bgY + 9;
  for (const ln of lines) {
    doc.text(ln, 58, y, { lineBreak: false });
    y += lineH;
  }
  doc.moveDown(0.2 + lines.length * 0.0);
  // reset y below the block
  doc.y = bgY + blockH + 6;
  doc.fillColor(DARK);
}
function table(headers, rows, colWidths) {
  if (doc.y > 700) newPage();
  const x = 50;
  const rowH = 16;
  const startY = doc.y;
  // header
  doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#ffffff");
  let cx = x;
  doc.rect(x, startY, colWidths.reduce((a, b) => a + b, 0), rowH).fill(NAVY);
  doc.fillColor("#ffffff");
  cx = x;
  for (let i = 0; i < headers.length; i++) {
    doc.text(headers[i], cx + 4, startY + 4, { width: colWidths[i] - 8, lineBreak: false });
    cx += colWidths[i];
  }
  // rows
  let ry = startY + rowH;
  doc.font("Helvetica").fontSize(8.5);
  for (const row of rows) {
    const isAlt = rows.indexOf(row) % 2 === 1;
    if (isAlt) {
      doc.rect(x, ry, colWidths.reduce((a, b) => a + b, 0), rowH).fill(LIGHT);
    }
    doc.fillColor(DARK);
    cx = x;
    for (let i = 0; i < row.length; i++) {
      doc.text(row[i], cx + 4, ry + 4, { width: colWidths[i] - 8, lineBreak: false });
      cx += colWidths[i];
    }
    ry += rowH;
  }
  doc.y = ry + 6;
  doc.fillColor(DARK);
}
function callout(text, color = AMBER) {
  if (doc.y > 730) newPage();
  doc.moveDown(0.2);
  const y = doc.y;
  doc.rect(50, y, 495, 28).fill(LIGHT);
  doc.rect(50, y, 4, 28).fill(color);
  doc.font("Helvetica-Oblique").fontSize(9).fillColor(color).text(text, 60, y + 9, { width: 475 });
  doc.y = y + 34;
  doc.fillColor(DARK);
}

// =========================================================
// PAGE DE GARDE
// =========================================================
doc.addPage();
footer();
doc.moveDown(4);
doc.font("Helvetica-Bold").fontSize(34).fillColor(NAVY).text("FleetBook", { align: "center" });
doc.moveDown(0.3);
doc.font("Helvetica").fontSize(14).fillColor(GREY).text("Rapport de projet DevSecOps", { align: "center" });
doc.moveDown(0.2);
doc.font("Helvetica-Oblique").fontSize(11).fillColor(AMBER).text("Application web de location de véhicules", { align: "center" });
doc.moveDown(3);

// bandeau résumé
const boxY = doc.y;
doc.rect(50, boxY, 495, 150).fill(LIGHT);
doc.rect(50, boxY, 4, 150).fill(NAVY);
doc.font("Helvetica-Bold").fontSize(10).fillColor(NAVY).text("En résumé", 62, boxY + 12);
doc.font("Helvetica").fontSize(9.5).fillColor(DARK);
const summary = [
  "Application Next.js + PostgreSQL (location de véhicules), sécurisée de bout en bout.",
  "Baseline volontairement vulnérable → 7 failles détectées et corrigées via 11 pull requests.",
  "Pipeline CI/CD GitHub Actions : 6 jobs (build, SAST, secrets, SCA, image, DAST).",
  "Déploiement Kubernetes local (kind) : NetworkPolicies, secrets, observabilité complète.",
  "Tout est local : aucune exposition Internet, pas de domaine ni TLS.",
];
let sy = boxY + 30;
for (const s of summary) {
  doc.text(`•  ${s}`, 62, sy, { width: 475, lineGap: 2 });
  sy += 22;
}
doc.y = boxY + 165;

doc.moveDown(2);
doc.font("Helvetica").fontSize(9).fillColor(GREY).text("Date : novembre 2026", { align: "center" });
doc.text("Dépôt : github.com/00hbc000/FleetBook", { align: "center" });

// =========================================================
// SOMMAIRE
// =========================================================
newPage();
h1("Sommaire");
const toc = [
  "1.  Introduction — contexte et objectifs",
  "2.  Architecture générale du projet",
  "3.  Zone 1 — Environnement et outils",
  "4.  Zone 2 — CI/CD et détection automatisée",
  "5.  Zone 3 — Registre GHCR",
  "6.  Zone 4 — Déploiement Kubernetes et sécurité applicative",
  "7.  Zone 5 — Observabilité",
  "8.  Réponse à incident — l'incident Loki",
  "9.  Vulnérabilités : de la baseline à la correction",
  "10. Bilan, perspectives et conclusion",
];
for (const line of toc) {
  doc.font("Helvetica").fontSize(10.5).fillColor(DARK).text(line, { indent: 10, lineGap: 5 });
  doc.moveDown(0.1);
}

// =========================================================
// 1. INTRODUCTION
// =========================================================
newPage();
h1("1. Introduction — contexte et objectifs");

h2("Le projet");
para(
  "FleetBook est une application web de location de véhicules construite en Next.js (TypeScript), avec une base de données PostgreSQL et l'ORM Drizzle. Au-delà de l'application elle-même, le projet est un exercice DevSecOps complet : partir d'une version volontairement vulnérable (la « baseline »), détecter les failles avec des outils automatisés, les corriger via une démarche CI/CD par pull requests, déployer sur Kubernetes et rendre le système observable."
);

h2("Objectifs DevSecOps");
bullets([
  "Détecter automatiquement les vulnérabilités dans le code (SAST), les secrets (Gitleaks), les dépendances (SCA) et l'image Docker (Trivy).",
  "Corriger chaque faille via une pull request revue et fusionnée — traçabilité complète.",
  "Déployer l'application sur un cluster Kubernetes local avec une segmentation réseau stricte.",
  "Mettre en place l'observabilité : métriques, logs centralisés et dashboards.",
  "Tester la sécurité en dynamique (DAST) avec OWASP ZAP, dans le pipeline et en manuel.",
]);

h2("Choix assumé : tout en local");
para(
  "L'ensemble du projet tourne sur une machine virtuelle Ubuntu (VMware) en local. Le cluster Kubernetes utilise kind (Kubernetes in Docker). Aucune ressource n'est exposée à Internet : pas de domaine, pas de TLS, pas de cloud provider. L'image Docker est publiée sur GitHub Container Registry (GHCR) pour la traçabilité, mais le déploiement se fait depuis la VM. Ce choix isole le laboratoire et garde les coûts à zéro."
);

callout("Lecture rapide : le projet est organisé en 5 « zones » — outils, CI/CD, registre, déploiement K8s, observabilité. Chaque zone répond à un objectif DevSecOps précis.");

// =========================================================
// 2. ARCHITECTURE
// =========================================================
newPage();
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
table(
  ["Composant", "Rôle", "Technologie"],
  [
    ["Application", "Location de véhicules (catalogue, réservations, auth)", "Next.js, TypeScript, React"],
    ["Base de données", "Stockage des véhicules, utilisateurs, réservations", "PostgreSQL 16, Drizzle ORM"],
    ["CI/CD", "Build, tests, scans de sécurité, publication d'image", "GitHub Actions (6 jobs)"],
    ["Registre", "Stockage de l'image Docker validée", "GHCR (GitHub Container Registry)"],
    ["Cluster", "Exécution de l'app et de l'observabilité", "kind (Kubernetes in Docker)"],
    ["Métriques", "Collecte des métriques des pods", "Prometheus"],
    ["Logs", "Centralisation des logs applicatives", "Loki + Promtail"],
    ["Dashboards", "Visualisation métriques + logs", "Grafana"],
  ],
  [120, 270, 105]
);

h2("Schéma textuel de l'architecture");
code(
`[Développeur]
     │  git push
     ▼
[GitHub] ── GitHub Actions (6 jobs) ──► [GHCR]  (image taguée SHA)
                                          │
                              k8s-deploy.sh │ (depuis la VM)
                                          ▼
          ┌────────── Cluster kind (VM Ubuntu) ──────────┐
          │                                               │
          │  namespace "fleetbook"     namespace "monitoring"
          │   ┌──────────┐              ┌──────────────┐  │
          │   │ App Next │◄──SQL──►     │ Prometheus   │  │
          │   │  .js     │              │  (métriques) │  │
          │   └────┬─────┘              ├──────────────┤  │
          │        │                    │ Promtail→Loki│  │
          │   ┌────▼─────┐              │  (logs)      │  │
          │   │PostgreSQL│              ├──────────────┤  │
          │   └──────────┘              │   Grafana    │  │
          │   6 NetworkPolicies          │ (dashboards) │  │
          │   + secrets                  └──────────────┘  │
          └───────────────────────────────────────────────┘
                    ▲                          ▲
        127.0.0.1:8081              localhost:3000 (port-forward)`
);

// =========================================================
// 3. ZONE 1
// =========================================================
newPage();
h1("3. Zone 1 — Environnement et outils");

para("L'environnement de développement et d'exploitation repose sur une machine virtuelle Ubuntu. Tous les outils sont en ligne de commande.");
h2("Versions installées");
table(
  ["Outil", "Version", "Rôle"],
  [
    ["OS", "Ubuntu (noyau 7.0.0-43-generic x86_64)", "Machine virtuelle VMware"],
    ["Docker", "29.1.3", "Construction et exécution des conteneurs"],
    ["kind", "v0.33.0", "Cluster Kubernetes local dans Docker"],
    ["kubectl", "v1.37.2", "Pilotage du cluster Kubernetes"],
    ["git", "2.53.0", "Gestion de versions"],
    ["gh", "2.46.0", "CLI GitHub (CI, PR, registre)"],
    ["Node.js", "v22.22.1", "Runtime JavaScript (app + build)"],
    ["npm", "9.2.0", "Gestionnaire de paquets"],
  ],
  [90, 180, 225]
);
callout("Ces versions sont prouvées par la capture d'écran z1-outils (commandes uname -a, docker/kind/kubectl/git/gh/node/npm).", GREEN);

// =========================================================
// 4. ZONE 2 — CI/CD
// =========================================================
newPage();
h1("4. Zone 2 — CI/CD et détection automatisée");

h2("Le pipeline GitHub Actions");
para(
  "Le workflow security.yml s'exécute à chaque push sur les branches main, vulnerable et secure. Il contient 6 jobs qui s'enchaînent et se terminent par un scan dynamique (DAST). Si un job échoue, la pipeline devient rouge et l'image n'est pas publiée."
);

h2("Les 6 jobs");
table(
  ["Job", "Type", "Ce qu'il fait", "Outil"],
  [
    ["Build, tests et lint", "Qualité", "Compilation, tests unitaires, lint, typecheck", "npm"],
    ["Semgrep ERROR", "SAST", "Analyse statique du code source (src/)", "Semgrep"],
    ["Gitleaks", "Secrets", "Détection de secrets committés (masqués)", "Gitleaks"],
    ["Trivy dependances", "SCA", "Vulnérabilités CRITICAL dans les paquets npm", "Trivy"],
    ["Image, scan, GHCR", "Image", "Build Docker + scan Trivy image + push GHCR", "Docker, Trivy"],
    ["DAST - OWASP ZAP", "DAST", "Scan dynamique de l'app en cours d'exécution", "ZAP"],
  ],
  [110, 60, 250, 75]
);

h2("Détail du job DAST (nouveau)");
para(
  "Le job DAST est le 6e job du pipeline. Il prouve que l'application déployée ne présente pas de failles détectables par un scanner dynamique. Voici comment il fonctionne, étape par étape :"
);
numbered([
  "Construit l'image application (docker build --target runner).",
  "Démarre un PostgreSQL éphémère (postgres:16-alpine, --network host).",
  "Attend que PostgreSQL soit prêt (pg_isready, 30 tentatives).",
  "Applique les migrations Drizzle (drizzle-kit push via l'image tooling).",
  "Injecte les données de test (scripts/seed.sql).",
  "Démarre l'application (image runner, port 3000).",
  "Attend que /api/health réponde (curl, 30 tentatives).",
  "Exécute zap-baseline.py contre http://127.0.0.1:3000.",
  "Échoue (exit 1) uniquement sur les alertes FAIL ; les WARN sont acceptées et documentées.",
  "Upload le rapport JSON (zap-report.json) en artifact.",
]);

h2("Preuve que les détecteurs s'activent");
para(
  "Une branche « vulnerable » (commit cbc1d58) conserve la baseline non corrigée. Son run CI est ROUGE : Semgrep échoue avec « Findings: 3 (3 blocking) » et Gitleaks échoue aussi. Cela prouve que les outils détectent bien les failles — sans cette preuve, un pipeline vert ne signifierait rien."
);

h2("Les 11 pull requests");
para("Chaque correction de vulnérabilité ou amélioration a été fusionnée via une pull request revue. Voici les principales :");
table(
  ["PR", "Titre", "Apport"],
  [
    ["#6", "Fix volume postgres + ordre du script", "Correction du déploiement"],
    ["#7", "Permissions volume postgres (initContainer)", "Sécurité du pod postgres"],
    ["#8", "runAsUser numérique", "Durcissement du pod app"],
    ["#9", "Corrections DAST (ZAP)", "Suppression X-Powered-By + COOP/CORP/COEP"],
    ["#10", "Documentation DAST + script zap-scan.sh", "DAST manuel documenté"],
    ["#11", "Stack d'observabilité", "Prometheus, Grafana, Loki, Promtail"],
  ],
  [35, 230, 230]
);
callout("Le dernier commit sur main : 440e076 « fix(monitoring): sonde liveness Loki /healthy vers /ready » — voir section 8 (incident Loki).");

// =========================================================
// 5. ZONE 3 — GHCR
// =========================================================
newPage();
h1("5. Zone 3 — Registre GHCR");

para(
  "L'image Docker de l'application est publiée sur GitHub Container Registry (GHCR). Chaque image est taguée par le SHA complet du commit Git qui l'a produite. Cette traçabilité permet de retrouver exactement quel code tourne en production : un SHA d'image = un commit = un état du code."
);

h2("Comment ça marche");
numbered([
  "Le job « Image, scan, GHCR » construit l'image après que tous les scans précédents sont verts.",
  "L'image est scannée par Trivy (vulnérabilités CRITICAL bloquantes).",
  "Si le scan est vert, l'image est poussée vers ghcr.io/00hbc000/fleetbook:<SHA>.",
  "Le script k8s-deploy.sh tire cette image exacte et la déploie dans le cluster.",
]);

h2("Commandes clés");
code(
`# Dans la CI (après scans verts) :
docker build --pull --target runner --tag ghcr.io/00hbc000/fleetbook:$SHA .
docker push ghcr.io/00hbc000/fleetbook:$SHA

# Dans le script de déploiement (k8s-deploy.sh) :
IMAGE="ghcr.io/00hbc000/fleetbook:$(git rev-parse HEAD)"
sed "s|ghcr.io/00hbc000/fleetbook:placeholder|\${IMAGE}|" k8s/20-app.yaml | kubectl apply -f -`
);

callout("Le package GHCR est public et visible sur github.com/00hbc000?tab=packages. Preuve : capture z3-ghcr-package.", GREEN);

// =========================================================
// 6. ZONE 4 — KUBERNETES
// =========================================================
newPage();
h1("6. Zone 4 — Déploiement Kubernetes et sécurité applicative");

h2("Le cluster kind");
para(
  "Le cluster s'appelle « fleetbook ». Il est créé par kind (Kubernetes in Docker) sur la VM Ubuntu. L'application est exposée en NodePort : le port 30080 du cluster est mappé vers 8081 sur la machine hôte, accessible via http://127.0.0.1:8081."
);

h2("Namespace fleetbook");
table(
  ["Ressource", "Description"],
  [
    ["Pod app", "Application Next.js (image GHCR, runAsUser numérique non-root)"],
    ["Pod postgres", "PostgreSQL 16-alpine (PVC postgres-data, permissions via initContainer)"],
    ["Job drizzle-migrate", "Création des tables (Completed)"],
    ["6 NetworkPolicies", "Segmentation réseau (default-deny + règles précises)"],
    ["Secret fleetbook-secrets", "Opaque, 3 données (mot de passe DB, JWT, DATABASE_URL)"],
  ],
  [140, 355]
);

h2("Les 6 NetworkPolicies");
para("La segmentation réseau suit le principe du « default-deny » : tout est interdit par défaut, puis chaque flux nécessaire est explicitement autorisé.");
table(
  ["NetworkPolicy", "Rôle"],
  [
    ["default-deny-all", "Interdit tout le trafic par défaut"],
    ["allow-dns", "Autorise la résolution DNS"],
    ["app-ingress-web", "Autorise le trafic web entrant vers l'app"],
    ["app-egress-postgres", "Autorise l'app à joindre postgres"],
    ["postgres-ingress", "Autorise uniquement l'app à joindre postgres"],
    ["migrate-egress", "Autorise le job de migration à joindre postgres"],
  ],
  [160, 335]
);

h2("Le script de déploiement");
para("Le script ./scripts/k8s-deploy.sh automatise tout le déploiement. Il refuse de s'exécuter si la pipeline CI du commit n'est pas verte :");
code(
`#!/usr/bin/env bash
# Vérifie la pipeline verte du commit courant
STATUT=$(gh api "repos/.../actions/runs?head_sha=$(git rev-parse HEAD)" \
         --jq '.workflow_runs[0].conclusion')
if [ "$STATUT" != "success" ]; then
  echo "Refus : la pipeline n'est pas verte."
  exit 1
fi
# Ensuite : secret → postgres → migration → seed → image GHCR →
#           NetworkPolicies → contrôle de santé → observabilité → rollouts`
);

h2("Sécurité applicative — en-têtes HTTP");
para("Les en-têtes de sécurité sont vérifiés avec curl -sI. Voici ce qui est en place :");
table(
  ["En-tête", "Valeur", "Protection"],
  [
    ["X-Content-Type-Options", "nosniff", "Anti-MIME sniffing"],
    ["X-Frame-Options", "DENY", "Anti-clickjacking"],
    ["Referrer-Policy", "strict-origin-when-cross-origin", "Contrôle du Referer"],
    ["Permissions-Policy", "camera=(), microphone=(), geolocation=()", "Restriction des API"],
    ["Cross-Origin-Opener-Policy", "same-origin", "Isolation COOP"],
    ["Cross-Origin-Resource-Policy", "same-origin", "Isolation CORP"],
    ["Cross-Origin-Embedder-Policy", "require-corp", "Isolation COEP"],
    ["Content-Security-Policy", "default-src 'self' ...", "Anti-XSS / injection"],
    ["X-Powered-By", "ABSENT", "Masquage de la techno"],
  ],
  [150, 170, 175]
);
callout("Le CSP contient 'unsafe-inline' pour script-src : limitation Next.js sans nonce. Accepté et documenté (alerte WARN ZAP, non bloquante).");

h2("DAST — OWASP ZAP (résultats)");
para("Deux scans ZAP baseline (24 URLs) ont été effectués. Entre les deux, les en-têtes X-Powered-By, COOP/CORP/COEP ont été ajoutés (PR #9).");
table(
  ["Scan", "Échecs (FAIL)", "Avertissements (WARN)", "Réussites (PASS)"],
  [
    ["Scan 1 (avant corrections)", "0", "4", "64"],
    ["Scan 2 (après corrections)", "0", "2", "66"],
  ],
  [150, 100, 145, 100]
);
para("Les 2 WARN restants sont acceptés et documentés : CSP unsafe-inline (limitation Next.js) et Non-Storable Content (pages dynamiques non cachables).");

// =========================================================
// 7. ZONE 5 — OBSERVABILITÉ
// =========================================================
newPage();
h1("7. Zone 5 — Observabilité");

para(
  "L'observabilité permet de savoir ce qui se passe dans le cluster en temps réel : combien de CPU/mémoire consomment les pods, quels logs ils produisent. Trois composants forment la pile, dans le namespace « monitoring »."
);

h2("Les composants");
table(
  ["Composant", "Version", "Rôle"],
  [
    ["Prometheus", "v3.16.0", "Scrape les métriques des pods (CPU, mémoire, requêtes)"],
    ["Loki", "3.7.9", "Stocke et interroge les logs centralisés"],
    ["Promtail", "3.6.11", "DaemonSet : collecte les logs des pods et les envoie à Loki"],
    ["Grafana", "13.2.3", "Dashboards : visualise les métriques et les logs"],
  ],
  [110, 95, 290]
);

callout("Promtail 3.6.11 est la dernière version avant sa fin de vie (EOL mars 2026). Le successeur est Grafana Alloy. Le stockage Loki utilise emptyDir (éphémère) — choix de laboratoire ; en production : PVC.", AMBER);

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
para("Cette requête retourne toutes les lignes de logs produites par les pods du namespace fleetbook (Next.js, migrations, etc.).");

h2("Accès à Grafana");
code(
`# Port-forward (depuis la VM) :
kubectl -n monitoring port-forward svc/grafana 3000:3000
# Puis dans le navigateur :
http://localhost:3000
# Identifiants : admin / GrafanaLab123!`
);

// =========================================================
// 8. INCIDENT LOKI
// =========================================================
newPage();
h1("8. Réponse à incident — l'incident Loki");

para(
  "Cette section est importante : elle montre une vraie démarche de réponse à incident (detect → diagnose → root cause → fix → verify). C'est exactement ce qu'on attend d'un ingénieur DevSecOps face à un problème en production."
);

h2("1. Détection");
para(
  "Après un redémarrage de la VM, la commande kubectl get pods -n monitoring montrait Loki en CrashLoopBackOff avec des redémarrages qui s'accumulaient (20, puis 8, 10, 11 selon les occurrences). Les autres pods (Grafana, Prometheus, Promtail) étaient sains."
);
code(
`kubectl -n monitoring get pods
NAME      READY   STATUS             RESTARTS
loki-...  0/1     CrashLoopBackOff   11`
);

h2("2. Diagnostic");
para("On a regardé les logs du conteneur précédent (celui tué par le kubelet) :");
code(`kubectl -n monitoring logs deployment/loki --previous --tail=15`);
para(
  "Résultat : des arrêts PROPRES. On voyait « module stopped », « Loki stopped », running_time ≈ 1 min 29 s. Pas de panic, pas d'erreur mémoire. Loki s'arrêtait proprement… puis redémarrait… puis s'arrêtait encore. Boucle."
);

h2("3. Hypothèse initiale (fausse)");
para(
  "Première hypothèse : le stockage emptyDir était corrompu après un arrêt brutal de la VM. Contournement essayé : supprimer le pod pour forcer un nouvel emptyDir propre (kubectl delete pod -l app=loki). Résultat : Loki repartait… mais le problème REVENAIT quelques minutes plus tard."
);

h2("4. Cause racine (la vraie)");
para("En relisant le manifeste Kubernetes (k8s/42-loki.yaml), on a trouvé l'erreur :");
code(
`# AVANT (faux) :
livenessProbe:
  httpGet:
    path: /healthy   ← endpoint INEXISTANT dans Loki (404)`
);
para(
  "La livenessProbe interrogeait /healthy — un endpoint qui n'existe pas dans Loki. Loki répondait 404. Le kubelet interprétait cela comme un échec. Après 3 échecs (initialDelay 30 s + 3 × 30 s de période), le kubelet tuait le conteneur. Soit environ toutes les 90 à 120 secondes. C'est exactement le running_time vu dans les logs (1 min 29 s)."
);

h2("5. Correction");
para("La correction : remplacer /healthy par /ready (le vrai endpoint de santé de Loki) :");
code(
`# APRÈS (correct) :
livenessProbe:
  httpGet:
    path: /ready      ← endpoint réel de Loki
  initialDelaySeconds: 60
  periodSeconds: 30
  failureThreshold: 5`
);
para("Commit 440e076, pipeline verte, redéploiement complet via k8s-deploy.sh → « deployment \"loki\" successfully rolled out » pour la première fois. Loki est devenu 1/1 Running avec 0 restart, stable dans la durée.");

h2("6. Leçons retenues");
bullets([
  "Les sondes Kubernetes doivent cibler de vrais endpoints (tester la route avant de la mettre en probe).",
  "Un symptôme qui revient après un contournement = la cause racine n'est pas la bonne.",
  "Les logs --previous sont l'outil n°1 pour diagnostiquer un CrashLoopBackOff.",
  "Méthode : détecter → diagnostiquer → cause racine → corriger → vérifier.",
]);

callout("Cet incident est documenté dans le rapport avec la capture z5-incident-loki (Loki en CrashLoopBackOff + logs + fix + pod sain après).", GREEN);

// =========================================================
// 9. VULNÉRABILITÉS
// =========================================================
newPage();
h1("9. Vulnérabilités : de la baseline à la correction");

para(
  "Le projet a démarré avec une baseline volontairement vulnérable (branche « vulnerable »). 7 vulnérabilités ont été identifiées, corrigées et vérifiées. Chaque correction a fait l'objet d'une pull request. Le tableau ci-dessous récapitule l'ensemble."
);

h2("Tableau des 7 vulnérabilités");
table(
  ["#", "Vulnérabilité", "Risque", "Correction", "Détection"],
  [
    ["1", "Injection SQL", "Lecture/modification de la base", "Requêtes paramétrées", "Semgrep (SAST)"],
    ["2", "IDOR sur réservations", "Accès aux données d'autrui", "Vérification du propriétaire", "Revue de code"],
    ["3", "Contrôle de rôle manquant (DELETE)", "Suppression non autorisée", "Vérification du rôle", "Revue de code"],
    ["4", "XSS stocké", "Exécution de script chez l'utilisateur", "Assainissement des entrées", "Semgrep (SAST)"],
    ["5", "Secrets committés dans Git", "Fuite de credentials", "Rotation + Gitleaks en CI", "Gitleaks"],
    ["6", "Dépendance lodash vulnérable (CVE)", "Exploitation via la librairie", "Mise à jour + Trivy en CI", "Trivy (SCA)"],
    ["7", "CORS / en-têtes / rate-limiting manquants", "Attaques web diverses", "En-têtes de sécurité complets", "ZAP (DAST) + Trivy image"],
  ],
  [18, 120, 110, 130, 117]
);

h2("Détail des types de détection");
bullets([
  "SAST (Semgrep) : analyse le code source sans l'exécuter. Trouve les patterns vulnérables (SQLi, XSS).",
  "SCA (Trivy) : analyse les dépendances (package-lock.json) et l'image Docker pour les CVE connues.",
  "Secrets (Gitleaks) : scanne l'historique Git pour les mots de passe, clés API, tokens.",
  "DAST (OWASP ZAP) : attaque l'application en cours d'exécution pour trouver les failles runtime.",
  "Revue de code : les failles logiques (IDOR, contrôle de rôle) sont trouvées à la lecture du code.",
]);

// =========================================================
// 10. BILAN
// =========================================================
newPage();
h1("10. Bilan, perspectives et conclusion");

h2("Ce qui a été accompli");
bullets([
  "Application web complète (location de véhicules) avec authentification, rôles admin/client, catalogue, réservations.",
  "Pipeline CI/CD à 6 jobs : build, SAST, secrets, SCA, image+scan, DAST — 100% verte.",
  "11 pull requests fusionnées, chacune avec revue et checks CI.",
  "Déploiement Kubernetes sécurisé : 6 NetworkPolicies, secrets, pods non-root, readOnlyRootFilesystem.",
  "Observabilité complète : métriques (Prometheus), logs centralisés (Loki + Promtail), dashboards (Grafana).",
  "DAST automatisé en CI (OWASP ZAP) + DAST manuel (script local) : 0 FAIL, 2 WARN acceptés.",
  "7 vulnérabilités corrigées de bout en bout.",
  "Réponse à incident Loki documentée (cause racine trouvée et corrigée).",
]);

h2("Perspectives d'évolution");
bullets([
  "CSP avec nonce (remplacer 'unsafe-inline' par un nonce dynamique — évite l'alerte WARN ZAP).",
  "Mise à jour des versions des actions GitHub (actions/checkout, actions/setup-node → dernières versions).",
  "PVC pour Loki en production (au lieu d'emptyDir éphémère — les logs survivent aux redémarrages).",
  "Migration de Promtail vers Grafana Alloy (Promtail est en fin de vie depuis mars 2026).",
  "Alerting automatique + runbooks (la réponse à incident est aujourd'hui manuelle).",
  "Tests de charge et fuzzing pour compléter le DAST.",
]);

h2("Conclusion");
para(
  "FleetBook démontre une démarche DevSecOps complète et cohérente : de la détection automatisée des vulnérabilités jusqu'à l'observabilité en production, en passant par un déploiement Kubernetes sécurisé. L'incident Loki illustre concrètement la capacité à diagnostiquer et corriger un problème en environnement réel. L'ensemble est reproductible, documenté et tracé par Git — chaque image déployée correspond à un commit validé par une pipeline verte."
);

para("Le projet est local par choix : il isole le laboratoire, garde les coûts à zéro et permet d'expérimenter sans risque. Les perspectives d'évolution (CSP nonce, alerting, PVC) sont des pistes concrètes pour passer d'un laboratoire à un environnement de production.");

doc.moveDown(1);
doc.font("Helvetica-Oblique").fontSize(9).fillColor(GREY).text("— Fin du rapport —", { align: "center" });

doc.end();
console.log(`PDF généré : ${OUT}`);
