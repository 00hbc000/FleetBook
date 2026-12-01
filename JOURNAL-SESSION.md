# FleetBook — Journal de session complet

> Document de transmission : tout ce qui a été fait dans cette session, avec chaque détail.
> Date : 2026-11-14 → 2026-12-01 (session Arena.ai Agent Mode)
> Branche : `arena/c5cd84fe-fleetbook` (base `main` @ `ff6d2ed`)

---

## 1. CONTEXTE GÉNÉRAL DU PROJET

### 1.1 Le projet FleetBook

FleetBook est une application web de location de véhicules (Next.js 16 + TypeScript + React 19 + PostgreSQL 16 + Drizzle ORM). C'est un projet DevSecOps pédagogique : on part d'une baseline **volontairement vulnérable** (7 failles OWASP), on les détecte avec des outils automatisés, on les corrige via CI/CD par pull requests, on déploie sur Kubernetes local et on rend le système observable.

### 1.2 Choix techniques (tous assumés)

- **Tout en local** : VM Ubuntu (VMware), cluster `kind`, aucune exposition Internet
- **Pas de cloud** : pas d'AWS/EKS, pas de GCP, pas de domaine, pas de TLS
- **CI/CD** : GitHub Actions (pas de GitLab — abandonné)
- **Registre** : GHCR (GitHub Container Registry)
- **Observabilité** : Prometheus + Loki + Promtail + Grafana
- **DAST** : OWASP ZAP (script manuel + job CI automatisé)

### 1.3 Environnement (Zone 1)

| Outil | Version |
|-------|---------|
| OS | Ubuntu (noyau 7.0.0-43-generic x86_64) |
| Docker | 29.1.3 |
| kind | v0.33.0 |
| kubectl | v1.37.2 |
| git | 2.53.0 |
| gh | 2.46.0 |
| Node.js | v22.22.1 |
| npm | 9.2.0 |

### 1.4 Architecture du cluster kind

- **Cluster** : `fleetbook` (kind, NodePort 30080→8081)
- **Namespace `fleetbook`** : pod app (Next.js), pod postgres (postgres:16-alpine, PVC), job drizzle-migrate (Completed), 6 NetworkPolicies, secret fleetbook-secrets (Opaque, 3 données)
- **Namespace `monitoring`** : Prometheus, Loki, Promtail (DaemonSet), Grafana
- **Stockage** : emptyDir partout (éphémère — choix labo, en production : PVC)

### 1.5 Comptes de test

- **App** (http://127.0.0.1:8081) : `admin@fleetbook.local` / `Admin123!` (console admin : 8 véhicules, 4 users, 1 réservation 285€) ; `client@fleetbook.local` / `Client123!`
- **Grafana** (localhost:3000 via port-forward) : `admin` / `GrafanaLab123!`

---

## 2. ÉTAT DU PROJET AVANT CETTE SESSION

- 5 zones DevSecOps terminées ✓
- PRs #1 à #11 fusionnées
- App local-only par design
- Pipeline CI/CD : 5 jobs (build, Semgrep, Gitleaks, Trivy, Image)
- Image GHCR : `ghcr.io/00hbc000/fleetbook:<SHA>`
- Branche `vulnerable` (commit cbc1d58) = baseline avec les 7 failles → run CI rouge
- Branche `secure` = corrections, fusionnée vers main
- main @ `66cd74a` puis `440e076` (fix Loki)
- 7 vulnérabilités documentées dans `docs/vulnerabilites.md` (VULN-01 à VULN-07)
- Analyse STRIDE dans `docs/stride.md`
- Documentation DAST dans `docs/dast-zap.md`
- Politique de blocage dans `docs/politique_blocage.md`
- Observabilité dans `docs/observabilite.md`

### 2.1 Les 7 vulnérabilités de la baseline

| ID | Vulnérabilité | OWASP | Correction | Commit |
|----|---------------|-------|------------|--------|
| VULN-01 | Injection SQL (login + recherche véhicules) | A03 | Requêtes paramétrées Drizzle (eq/ilike) | cb5766c |
| VULN-02 | IDOR sur réservations (GET par ID sans vérif userId) | A01 | Vérif. propriétaire (admin autorisé) | 88e8dd2 |
| VULN-03 | Contrôle de rôle manquant sur DELETE véhicule | A01 | Vérif. `session.role === 'admin'` | c396b22 |
| VULN-04 | XSS stocké (note dans `dangerouslySetInnerHTML`) | A03 | Affichage texte React (échappement) | b1173ca |
| VULN-05 | Secrets JWT + fausse clé API dans le code | A02/A05 | Lecture depuis env `JWT_SECRET` (32+ chars) | ab038b6 |
| VULN-06 | lodash@4.17.20 vulnérable (CVE-2021-23337) | A06 | Mise à jour lodash 4.18.1 | 5c3725d |
| VULN-07 | CORS `*`, piles d'erreurs exposées, pas de CSP, pas de rate-limit | A05 | Erreurs génériques + rate-limit (5/15min/IP) + en-têtes de sécurité + suppression CORS `*` | 208e59d + ae5165b |

### 2.2 Les 11 PRs fusionnées (avant cette session)

| PR | Titre |
|----|-------|
| #1-#5 | Corrections initiales (SQLi, IDOR, rôle, XSS, secrets, lodash, CORS) |
| #6 | Fix volume postgres + ordre du script de déploiement |
| #7 | Permissions volume postgres via initContainer |
| #8 | runAsUser numérique pour l'application |
| #9 | Corrections DAST (ZAP) : X-Powered-By et en-têtes cross-origin (COOP/CORP/COEP) |
| #10 | Documentation DAST (ZAP) et script de scan `zap-scan.sh` |
| #11 | Zone 5 : stack d'observabilité dans kind (Prometheus, Grafana, Loki, Promtail) |

---

## 3. TRAVAIL EFFECTUÉ DANS CETTE SESSION

### 3.1 Capture des preuves (screenshots)

L'utilisateur devait capturer 19 screenshots obligatoires + 4 optionnels. Le dossier `~/rapport-captures/` sur la VM contient les fichiers. Une vision AI (sur le Windows host) a vérifié chaque capture et décrit son contenu. Voici la liste finale :

**Captures obligatoires (19) :**

| Fichier | Contenu | Statut |
|---------|---------|--------|
| z1-outils.png | Versions uname/docker/kind/kubectl/git/gh/node/npm | ✅ |
| z2-actions-vertes.png | Liste des runs CI verts sur GitHub Actions | ✅ |
| z2-ci-5-jobs.png | Dernier run, 5 jobs verts (devenu 6 après PR #12) | ✅ (à refaire en 6 jobs) |
| z2-ci-vulnerable-rouge.png | Run rouge branche vulnerable (#3, commit cbc1d58) | ✅ |
| z2-ci-vulnerable-finding.png | Détail job échoué (Semgrep 3 findings blocking) | ✅ |
| z2-prs-fusionnes.png | Liste PRs fusionnées (compteur Closed 11→12) | ✅ |
| z3-ghcr-package.png | Package GHCR fleetbook (tagué par SHA) | ✅ |
| z4-pods-fleetbook.png | Pods ns fleetbook (app, drizzle-migrate, postgres) | ✅ |
| z4-networkpolicies.png | 6 NetworkPolicies | ✅ |
| z4-secrets.png | Secret fleetbook-secrets (Opaque, 3 data) | ✅ |
| z4-sante-app.png | `{"ok":true}` (curl health) | ✅ |
| z4-en-tetes-securite.png | En-têtes HTTP (CSP, COOP/CORP/COEP, X-Powered-By absent) | ✅ |
| z4-app-accueil.png | Page d'accueil + catalogue véhicules | ✅ |
| z4-app-admin.png | Console admin connectée | ✅ |
| z4-app-client.png | Espace client connecté | ✅ |
| z5-pods-monitoring.png | 4 pods monitoring 1/1 (Loki 0 restart après fix) | ✅ |
| z5-grafana-dashboard.png | Dashboard FleetBook — Observabilité (CPU/mémoire/logs) | ✅ |
| z5-grafana-logs.png | Explore Loki, query `{namespace="fleetbook"}` + lignes | ✅ |
| global-redeploiement.png | Fin du script k8s-deploy.sh ({"ok":true} → rollouts → Grafana) | ✅ |

**Captures optionnelles (4) :**

| Fichier | Contenu | Statut |
|---------|---------|--------|
| z4-zap-rescan.png | Résumé ZAP : 0 FAIL / 2 WARN / 66 PASS | ✅ |
| z5-incident-loki.png | Loki CrashLoopBackOff + logs + fix + pod sain | ✅ (texte) |
| z2-pr9-dast.png | PR #9 (tri DAST) | ✅ |
| z2-email-notification.png | Email GitHub d'échec CI | ✅ |

### 3.2 L'incident Loki — histoire complète

#### 3.2.1 Symptôme initial

Après un redémarrage de la VM (après 3 jours d'inactivité), Loki se mettait en **CrashLoopBackOff** avec des redémarrages qui s'accumulaient : 20, puis 8, puis 10, puis 11 selon les occurrences. Les autres pods (Grafana, Prometheus, Promtail) étaient sains.

```
kubectl -n monitoring get pods
NAME      READY   STATUS             RESTARTS
loki-...  0/1     CrashLoopBackOff   11
```

#### 3.2.2 Diagnostic

Logs du conteneur précédent (celui tué par le kubelet) :
```bash
kubectl -n monitoring logs deployment/loki --previous --tail=15
```
Résultat : des arrêts **PROPRES**. On voyait `module stopped`, `Loki stopped`, `running_time=1m29s` (ou `1m59s`). Pas de panic, pas d'erreur mémoire, pas de crash. Loki s'arrêtait proprement puis redémarrait en boucle.

#### 3.2.3 Hypothèse initiale (fausse)

Première hypothèse : le stockage `emptyDir` était corrompu après un arrêt brutal de la VM. Contournement essayé : `kubectl delete pod -l app=loki` (force un nouvel emptyDir propre). Résultat : Loki repartait… **mais le problème revenait** quelques minutes plus tard. Le problème s'est reproduit 3 fois (incidents #1, #2, #3).

#### 3.2.4 Cause racine (la vraie)

En relisant le manifeste Kubernetes `k8s/42-loki.yaml`, on a trouvé l'erreur :

```yaml
# AVANT (faux) :
livenessProbe:
  httpGet:
    path: /healthy    # ← endpoint INEXISTANT dans Loki (404)
```

La `livenessProbe` interrogeait `/healthy` — un endpoint qui **n'existe pas dans Loki**. Loki répondait 404. Le kubelet interprétait cela comme un échec. Après 3 échecs (`initialDelaySeconds: 30` + 3 × `periodSeconds: 30`), le kubelet tuait le conteneur. Soit environ toutes les **90 à 120 secondes**. C'est exactement le `running_time` vu dans les logs (1m29s, 1m59s).

#### 3.2.5 Correction

Remplacer `/healthy` par `/ready` (le vrai endpoint de santé de Loki) :

```yaml
# APRÈS (correct) :
livenessProbe:
  httpGet:
    path: /ready       # ← endpoint réel de Loki
  initialDelaySeconds: 60
  periodSeconds: 30
  failureThreshold: 5
```

Commit : `440e076` — `fix(monitoring): sonde liveness Loki /healthy vers /ready (endpoint inexistant)`

Pipeline verte, redéploiement complet via `./scripts/k8s-deploy.sh` → `deployment "loki" successfully rolled out` **pour la première fois** → Loki `1/1 Running, 0 restart`, stable dans la durée.

#### 3.2.6 Leçons retenues

1. Les sondes Kubernetes doivent cibler de **vrais endpoints** (tester la route avant de la mettre en probe)
2. Un symptôme qui revient après un contournement = la cause racine n'est pas la bonne
3. Les `logs --previous` sont l'outil n°1 pour diagnostiquer un CrashLoopBackOff
4. Méthode : **détecter → diagnostiquer → cause racine → corriger → vérifier**

#### 3.2.7 Détail technique du fix appliqué

Sur le cluster (avant le commit) :
```bash
kubectl -n monitoring patch deployment loki --patch '{"spec":{"template":{"spec":{"containers":[{"name":"loki","livenessProbe":{"httpGet":{"path":"/ready","port":3100},"initialDelaySeconds":60,"periodSeconds":30,"failureThreshold":5}}]}}}}'
kubectl -n monitoring rollout status deployment/loki --timeout=300s
```

Puis permanent dans le repo :
```bash
sed -i 's|path: /healthy|path: /ready|' k8s/42-loki.yaml
git add k8s/42-loki.yaml
git commit -m "fix(monitoring): sonde liveness Loki /healthy vers /ready (endpoint inexistant)"
git push origin main
```

---

### 3.3 Ajout du job DAST dans le pipeline CI (PR #12)

#### 3.3.1 Objectif

Le DAST (OWASP ZAP) était jusque-là un **script manuel** (`scripts/zap-scan.sh`) lancé contre l'app déployée sur le cluster kind local. L'utilisateur a demandé de l'automatiser dans le pipeline GitHub Actions.

#### 3.3.2 Le problème initial

Le premier design faisait dépendre le job `dast` du job `image` (qui construit, scanne et pousse l'image vers GHCR). Mais le job `image` échouait à cause d'une **CVE CRITICAL dans cross-spawn** (GHSA-ghv9-86vm-4v8m), une dépendance bundlée dans npm lui-même (npm est inclus dans l'image `node:22-alpine`).

#### 3.3.3 Les correctifs (3 itérations)

**Itération 1** — Job `dast` dépendant de `image` :
- Job créé, mais `image` échouait (Trivy image scan → cross-spawn CRITICAL)
- `dast` était `skipped` (dépendance non satisfaite)

**Itération 2** — `dast` indépendant de `image` :
- Changé `needs: [image]` → `needs: [build_test]`
- `dast` construit sa propre image localement (`docker build --target runner`)
- `dast` est passé **vert** ✅, mais `image` restait rouge

**Itération 3** — Fix de la CVE cross-spawn + `--pull` :
- Ajout de `--pull` sur le build d'image (force la dernière `node:22-alpine`)
- **Suppression de npm de l'image runner** : l'image finale lance `node server.js` et n'a pas besoin de npm
  ```dockerfile
  # Dans Dockerfile, stage runner :
  RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
  ```
- → élimine cross-spawn, réduit la surface d'attaque
- → **TOUS LES 6 JOBS VERTS** ✅

#### 3.3.4 Le job DAST final (dans `.github/workflows/security.yml`)

Le job `dast` s'exécute après `build_test` (en parallèle des autres scans). Étapes :

1. Construit l'image application (`docker build --target runner`)
2. Démarre un PostgreSQL éphémère (`postgres:16-alpine`, `--network host`)
3. Attend que PostgreSQL soit prêt (`pg_isready`, 30 tentatives)
4. Applique les migrations Drizzle (`drizzle-kit push` via l'image `tooling`)
5. Injecte les données de test (`scripts/seed.sql`)
6. Démarre l'application (image runner, port 3000)
7. Attend que `/api/health` réponde (`curl`, 30 tentatives)
8. Exécute `zap-baseline.py` contre `http://127.0.0.1:3000`
9. **Échoue** (exit 1) uniquement sur les alertes **FAIL** — les **WARN** sont acceptées (exit 2)
10. Upload le rapport JSON (`zap-report.json`) en artifact

#### 3.3.5 Résultat

PR #12 fusionnée (squash) → main @ `5834a62`. Pipeline CI sur main : **6 jobs verts**.

| Job | Statut |
|-----|--------|
| Build, tests et lint | ✅ success |
| Semgrep ERROR | ✅ success |
| Gitleaks - secrets masques | ✅ success |
| Trivy dependances CRITICAL | ✅ success |
| Image, scan CRITICAL, registre GHCR | ✅ success |
| DAST - OWASP ZAP | ✅ success |

#### 3.3.6 Fichiers modifiés par la PR #12

- `.github/workflows/security.yml` : ajout du job `dast` (81 lignes) + `--pull` sur le build image
- `Dockerfile` : suppression de npm dans le stage `runner` (3 lignes)

---

### 3.4 Génération du PDF de rapport d'équipe

Fichier : `scripts/generate-team-pdf.mjs` → génère `FleetBook-Rapport-Equipe.pdf`

**Problèmes rencontrés et corrigés (3 itérations) :**

1. **v1** : texte qui se chevauchait (alignement `justify` + blocs de code sombres qui cassaient le flux)
2. **v2** : formatage propre mais **pages blanches alternées** — cause : le footer écrivait à y=815 (sous la marge du bas à 792) → pdfkit déclenchait un saut de page automatique → page blanche
3. **v3 (finale)** : `margins.bottom = 0` (pdfkit ne saute plus jamais automatiquement) + gestion manuelle des sauts via `need()`/`nextPage()` → **13 pages, 0 page blanche, 0 chevauchement** (vérifié programmatically)

**Contenu du PDF (13 pages, 10 sections) :**
1. Introduction — contexte et objectifs
2. Architecture générale (schéma textuel + tableau composants)
3. Zone 1 — Environnement et outils
4. Zone 2 — CI/CD (6 jobs + détail DAST + preuve vulnerable rouge + PRs)
5. Zone 3 — Registre GHCR
6. Zone 4 — Déploiement K8s (NetworkPolicies + en-têtes + ZAP)
7. Zone 5 — Observabilité
8. Réponse à incident Loki (detect→diagnose→root cause→fix)
9. Vulnérabilités (tableau des 7)
10. Bilan, perspectives et conclusion

### 3.5 Génération de la présentation PPTX

Fichier : `scripts/generate-presentation.py` → génère `FleetBook-Presentation.pptx`

**2 itérations :**
1. **v1** : 19 slides, trop de texte, ressemblait à un document
2. **v2 (finale)** : 22 slides, **story-driven** (problem-first), visuel, minimal text

**Structure de la présentation (22 slides, 16:9, thème navy/amber) :**
1. Title — FleetBook + tech tags
2. Le problème (cahier des charges : besoin + contraintes)
3. La baseline vulnérable (7 failles en cartes rouges + "?")
4. L'approche DevSecOps (pipeline visuel 5 flèches + principe shift-left)
5. Architecture générale (schéma)
6. Zone 2 — CI/CD : 6 jobs verts
7. Zone 2 — Les détecteurs s'activent (branche vulnerable rouge)
8. Zone 2 — 12 PRs fusionnées
9. Zone 2 — DAST documenté & surveillance (PR #9 + email)
10. Zone 3 — Registre GHCR
11. Zone 4 — Déploiement Kubernetes
12. Zone 4 — Segmentation réseau (NetworkPolicies)
13. Zone 4 — En-têtes de sécurité
14. Zone 4 — DAST OWASP ZAP (avant/après)
15. Zone 4 — L'application FleetBook
16. Zone 5 — Observabilité
17. Zone 5 — Logs centralisés (Loki)
18. Réponse à incident — Loki CrashLoopBackOff (4 cartes story)
19. Résultat — 7 vulnérabilités corrigées (tableau)
20. Bilan (6 chiffres clés en cartes)
21. Perspectives d'évolution
22. Conclusion

---

### 3.6 Captures retouchées

Plusieurs captures ont dû être refaites :
- z5-pods-monitoring : la première montrait Loki avec des restarts → refaite après le fix (Loki 0 restart)
- z5-grafana-logs : la première ne montrait pas la query + les logs ensemble → refaite en zoomant out
- z2-ci-vulnerable-finding : la première ne montrait pas le détail du finding → refaite
- z4-app-accueil : la première ne montrait que le hero → refaite avec le catalogue
- z4-app-client : manquante → capturée
- z2-prs-fusionnes : la première ne montrait que 6 PRs → refaite zoom out

---

### 3.7 SSH tunnel Windows → VM

L'utilisateur accède à l'app et Grafana depuis son Windows host via un tunnel SSH :
```powershell
ssh -p 2222 -N -L 8081:127.0.0.1:8081 -L 3000:127.0.0.1:3000 ubuntu@127.0.0.1
```
- Port 8081 : app FleetBook (NodePort, toujours up)
- Port 3000 : Grafana (nécessite `kubectl port-forward` sur la VM au préalable)
- `-N` : tunnel silencieux (pas de shell), `-L` : local forwarding

**Problème rencontré** : "Connection refused" dans le tunnel → cause : le port-forward Grafana n'était pas lancé sur la VM. Solution : lancer `kubectl -n monitoring port-forward svc/grafana 3000:3000` sur la VM d'abord.

---

## 4. ÉTAT FINAL DU REPO

### 4.1 Branche `main`

```
main @ 5834a62 (après fusion PR #12)
```

### 4.2 Commits de cette session sur main

| Commit | Description |
|--------|-------------|
| `440e076` | fix(monitoring): sonde liveness Loki /healthy vers /ready |
| `5834a62` | (squash PR #12) feat(ci): job DAST automatisé + Dockerfile sans npm + --pull |

### 4.3 Branche `arena/c5cd84fe-fleetbook`

Contient les fichiers générés (PDF + PPTX + scripts de génération) :
- `FleetBook-Rapport-Equipe.pdf` (13 pages)
- `FleetBook-Presentation.pptx` (22 slides)
- `scripts/generate-team-pdf.mjs` (générateur PDF)
- `scripts/generate-presentation.py` (générateur PPTX)
- `captures/` (toutes les captures d'écran)

### 4.4 Pipeline CI/CD final (6 jobs)

```
security.yml — on: push [main, vulnerable, secure]
├── build_test     (Build, tests, lint, typecheck)
├── sast           (Semgrep ERROR — analyse statique du code src/)
├── secrets        (Gitleaks — détection de secrets, masqués)
├── dependencies   (Trivy fs — vulnérabilités CRITICAL dans npm)
├── image          (needs: [build_test, sast, secrets, dependencies])
│                  (docker build --pull + scan Trivy image + push GHCR)
└── dast           (needs: [build_test])
                   (docker build runner + postgres + migration + seed + app + zap-baseline)
```

### 4.5 Résultats DAST

| Scan | FAIL | WARN | PASS |
|------|------|------|------|
| Scan 1 (avant corrections PR #9) | 0 | 4 | 64 |
| Scan 2 (après corrections) | 0 | 2 | 66 |

2 WARN acceptés et documentés :
- `CSP: script-src unsafe-inline` (limitation Next.js sans nonce)
- `Non-Storable Content` (pages dynamiques non cachables)

### 4.6 En-têtes de sécurité HTTP (vérifiés via curl -sI)

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
X-Powered-By: (ABSENT)
```

### 4.7 Pile d'observabilité

| Composant | Version | Rôle |
|-----------|---------|------|
| Prometheus | v3.16.0 | Scrape les métriques (CPU, mémoire) |
| Loki | 3.7.9 | Stocke et interroge les logs centralisés |
| Promtail | 3.6.11 | DaemonSet : collecte les logs des pods vers Loki |
| Grafana | 13.2.3 | Dashboards : métriques + logs |

- Dashboard : "FleetBook — Observabilité" (CPU par pod, mémoire par pod, logs namespace fleetbook)
- Query Loki : `{namespace="fleetbook"}`
- Accès : `kubectl -n monitoring port-forward svc/grafana 3000:3000` → `http://localhost:3000`

---

## 5. CE QU'IL RESTE À FAIRE

### 5.1 Immédiat (demo live)

L'utilisateur est en train de faire une **démo live** de Loki + Grafana : il lance des commandes curl (logins normaux, tentatives d'attaque) et veut voir les logs apparaître en temps réel dans Grafana Explore (mode Live, query `{namespace="fleetbook"} |= "fleetbook-backend"`).

**Plan de demo (5 actes) :**
1. **Act 1 — Normal** : login admin + client → logs `login_success` apparaissent
2. **Act 2 — SQL injection** : `q=' OR 1=1 --` → bloqué (Drizzle ilike traite comme literal)
3. **Act 3 — Failed logins + rate limit** : 6 tentatives mauvais password → `login_failed` × 5 puis `429 Trop de tentatives`
4. **Act 4 — Accès non autorisé** : DELETE véhicule en client → `403 Réservé aux administrateurs`
5. **Act 5 — Burst trafic** : 40 requêtes → bump CPU/mémoire visible sur le dashboard

**Commandes de la demo (sur la VM, Terminal 2) :**
```bash
# Act 1
curl -s -c /tmp/admin.cookie -H 'Content-Type: application/json' \
  -d '{"email":"admin@fleetbook.local","password":"Admin123!"}' \
  http://127.0.0.1:8081/api/auth/login; echo
sleep 2
curl -s -c /tmp/client.cookie -H 'Content-Type: application/json' \
  -d '{"email":"client@fleetbook.local","password":"Client123!"}' \
  http://127.0.0.1:8081/api/auth/login; echo

# Act 2
sleep 2
curl -sG --data-urlencode "q=' OR 1=1 --" http://127.0.0.1:8081/api/vehicles | head -c 100; echo
curl -sG --data-urlencode "q=Peugeot" http://127.0.0.1:8081/api/vehicles | head -c 100; echo

# Act 3
sleep 2
for i in $(seq 1 6); do
  echo "--- attempt $i ---"
  curl -s -H 'Content-Type: application/json' \
    -d '{"email":"admin@fleetbook.local","password":"WRONGPASSWORD"}' \
    http://127.0.0.1:8081/api/auth/login; echo
  sleep 1
done

# Act 4
sleep 2
curl -s -b /tmp/client.cookie http://127.0.0.1:8081/api/reservations/1 | head -c 200; echo
curl -s -X DELETE -b /tmp/client.cookie http://127.0.0.1:8081/api/vehicles/1; echo

# Act 5
for i in $(seq 1 20); do
  curl -s http://127.0.0.1:8081/api/vehicles > /dev/null
  curl -s http://127.0.0.1:8081/api/health > /dev/null
done; echo "burst done"
```

### 5.2 Après la demo

- Refaire les captures `z2-ci-6-jobs.png` et `z2-actions-vertes.png` (le pipeline a maintenant 6 jobs, pas 5)
- Écrire le rapport final `RAPPORT-FleetBook.md` (rewrite complet en français)
- Optionnel : CSP nonce, bump actions GitHub, PVC Loki, migration Promtail → Grafana Alloy

### 5.3 Limitations du système

- L'assistant Arena.ai n'a **pas de vision** : il ne peut pas voir les screenshots. L'utilisateur doit copier-coller le texte (terminal ou description de l'image)
- L'utilisateur a un TDAH → réponses concises, une instruction à la fois
- L'app est **local-only** : jamais exposée à Internet, pas de domaine/TLS
- L'utilisateur pousse/fusionne les PRs lui-même (l'assistant ne modifie jamais l'état du repo sur GitHub directement, seulement prépare sur la branche Arena)

---

## 6. LOGS DE L'APPLICATION (pour la demo)

L'app génère des logs JSON structurés via `safeLog()` dans `src/lib/auth.ts` :

```typescript
console.log(JSON.stringify({ service: "fleetbook-backend", event, ...clean, ts: new Date().toISOString() }));
```

Événements loggés :
- `login_success` (userId, role)
- `login_failed` (email tronqué à 3 chars + "***")
- `vehicle_created` (adminId, vehicleId)
- `console.error` dans plusieurs routes (vehicles, reservations, login, register)

Ces logs vont stdout du pod app → Promtail les collecte → Loki les stocke → Grafana Explore les affiche.

Query Grafana pour la demo : `{namespace="fleetbook"} |= "fleetbook-backend"`

---

## 7. PERSPECTIVES DOCUMENTÉES (non réalisées)

1. **CSP avec nonce** : remplacer `unsafe-inline` par un nonce dynamique (évite l'alerte WARN ZAP)
2. **Bump des versions des actions GitHub** : `actions/checkout@v4`, `actions/setup-node@v4` → dernières versions
3. **PVC pour Loki** : au lieu d'emptyDir éphémère (les logs survivent aux redémarrages)
4. **Migration Promtail → Grafana Alloy** : Promtail en fin de vie depuis mars 2026
5. **Alerting automatique + runbooks** : la réponse à incident est aujourd'hui manuelle
6. **Tests de charge et fuzzing** : compléter le DAST

---

## 8. COMMANDES UTILES (rappel)

### Vérifier l'état du cluster
```bash
kubectl get pods -n fleetbook
kubectl get pods -n monitoring
curl -s http://127.0.0.1:8081/api/health; echo
```

### Déploiement complet
```bash
cd ~/projects/fleetbook
./scripts/k8s-deploy.sh
```

### Grafana
```bash
kubectl -n monitoring port-forward svc/grafana 3000:3000
# → http://localhost:3000 (admin / GrafanaLab123!)
```

### Scan ZAP manuel
```bash
cd ~/projects/fleetbook
./scripts/zap-scan.sh
```

### SSH tunnel Windows → VM
```powershell
ssh -p 2222 -N -L 8081:127.0.0.1:8081 -L 3000:127.0.0.1:3000 ubuntu@127.0.0.1
```

### Regénérer le PDF
```bash
cd ~/projects/fleetbook
node scripts/generate-team-pdf.mjs
```

### Regénérer la présentation
```bash
cd ~/projects/fleetbook
python3 scripts/generate-presentation.py
```

---

## 9. PROMPT POUR L'AGENT VISION (démo live Grafana)

```
CONTEXTE : Projet DevSecOps "FleetBook" — app Next.js + PostgreSQL sur cluster Kubernetes kind (local, VM Ubuntu). Pile d'observabilité : Prometheus (métriques) + Loki (logs) + Promtail (collecte) + Grafana (dashboards). L'app génère des logs JSON structurés via safeLog() : événements login_success, login_failed, vehicle_created, etc. (format : {"service":"fleetbook-backend","event":"...","ts":"..."}). Les logs vont stdout du pod app → Promtail → Loki → Grafana Explore.

Je fais une DÉMO LIVE : je lance des commandes curl sur l'app (logins normaux, tentatives d'attaque SQL injection, failed logins, rate limiting, accès non autorisé) et je veux voir les logs apparaître EN TEMPS RÉEL dans Grafana Explore (query Loki {namespace="fleetbook"} |= "fleetbook-backend", mode Live).

CE QUE JE T'ENVOIE : des captures d'écran de (1) Grafana Explore, (2) parfois mon terminal avec les commandes curl.

TA MISSION :
1. Regarde la capture de Grafana. Dis-moi si la configuration est bonne : bonne datasource (Loki) ? bonne query ? bon time range ? mode Live activé (bouton bleu) ?
2. Si je vois "No data" : dis-moi si c'est normal (pas encore de logs générés) ou s'il y a un problème de config.
3. Quand je te montre mon terminal après avoir lancé les curl : dis-moi si les réponses sont correctes (200, 401, 403, 429) et ce que je devrais voir apparaître dans Grafana.
4. Guide-moi étape par étape : je te dis ce que je vois, tu me dis la prochaine commande à lancer.

RÈGLES : français simple, très concis, une instruction à la fois. Si tout est bon dis juste "✅ OK, lance la prochaine commande". Si ya un problème dis-le clairement et comment le corriger.
```

---

*Document généré le 2026-12-01 par Arena.ai Agent Mode.*
