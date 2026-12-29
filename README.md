<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/orkyo-logo-dark.png">
    <img src=".github/orkyo-logo-light.png" alt="Orkyo" width="120">
  </picture>
</p>

<h3 align="center">Orkyo Community Edition</h3>
<p align="center">Self-hosted production scheduling for manufacturing teams.<br>One plan for the machines, people, and tools that run your jobs — so work gets scheduled, conflicts get caught, and capacity doesn't go to waste.</p>

<p align="center">
  <a href="https://orkyo.com/demo"><strong>Live demo</strong></a> ·
  <a href="https://orkyo.com">Website</a> ·
  <a href="https://github.com/Kymr10n/orkyo-community/issues">Issues</a> ·
  <a href="https://github.com/Kymr10n/orkyo-foundation/discussions">Discussions</a>
</p>

<p align="center">
  <a href="https://github.com/Kymr10n/orkyo-community/actions/workflows/release-ci.yml"><img src="https://github.com/Kymr10n/orkyo-community/actions/workflows/release-ci.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="https://github.com/Kymr10n/orkyo-community/releases/latest"><img src="https://img.shields.io/github/v/release/Kymr10n/orkyo-community?sort=semver" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/license-AGPL--3.0-blue" alt="AGPL-3.0">
  <img src="https://img.shields.io/badge/.NET-10-purple" alt=".NET 10">
  <img src="https://img.shields.io/badge/React-19-blue" alt="React 19">
</p>

<p align="center">
  <img src=".github/orkyo-teaser.jpg" alt="Orkyo — production scheduling you host yourself, with the calendar view" width="100%">
</p>

---

## What is Orkyo?

Shop floors that coordinate machines, workstations, people, and tools often run on spreadsheets, email, and meetings — which turns into scheduling conflicts, idle capacity, and avoidable delays as production grows.

Orkyo replaces that with a shared, visual plan: requests, assignments, conflicts, and utilisation in one place. **Community Edition** is the self-hosted, single-tenant build — one organisation, one database, full control of your data, no subscription.

> **Prefer managed hosting?** [Orkyo Cloud](https://orkyo.com) handles updates, backups, and support.

**Who it's for:** production planners, operations managers, and workshop leads who self-host — job shops and high-mix manufacturers first. The model generalises to any resource a job has to book, so teams outside manufacturing use it too.

**What it's _not_:** Orkyo is focused on operational scheduling — it is **not** an ERP, MES, or CMMS, and doesn't try to be. It complements those systems rather than replacing them.

## Features

- **Visual planning** — drag-and-drop layout editor with real-time allocation status
- **People & equipment scheduling** — capability matching, absence handling, conflict detection
- **Multi-site** — manage layouts and resources across every location
- **Conflict detection** — catch double-bookings and overloads before they're committed
- **Utilisation tracking** — see where capacity goes, and where it's wasted
- **Request workflow** — teams submit requests; Orkyo matches them to available resources
- **Calendar feeds** — subscribe to schedules from external calendars via iCal
- **QR codes on resources** — stick a code on a machine, scan it from your phone to see its
  status; works with any label roll (needs HTTPS for the camera)
- **Mobile ready** — the same app on the phone, tablet and desktop from the browser; add it to
  the home screen and it opens like an app, with the same login and permissions
- **AI assistant** — bring your own Anthropic API key to ask about your schedule and get
  guided help with conflicts; every change it suggests is applied only when you confirm it

## Screenshots

|  |  |
|---|---|
| **Calendar scheduling** — plan jobs across the week, colour-coded by status and conflict.<br><img src=".github/screenshot-calendar.png" alt="Calendar scheduling view"> | **Stations & floorplan** — schedule work onto machines and workstations straight from the backlog.<br><img src=".github/screenshot-stations.png" alt="Stations timeline and floorplan"> |
| **Assets** — booked against available capacity for people and tools, across sites.<br><img src=".github/screenshot-assets.png" alt="Asset utilisation grid"> | **Insights** — request, scheduling, and utilisation trends at a glance.<br><img src=".github/screenshot-insights.png" alt="Insights analytics dashboard"> |
| **Bottlenecks & critical path** — what constrains the plan, and which chain of work decides the finish date.<br><img src=".github/screenshot-bottlenecks.png" alt="Bottlenecks and critical path"> | **Conflict detection** — overbooking, capability mismatches, and availability clashes surfaced before commit.<br><img src=".github/screenshot-conflicts.png" alt="Conflict detection view"> |

## Self-host

> **Want to look first?** The [live demo](https://orkyo.com/demo) is the same
> application, already seeded with a manufacturing workspace — no install, no signup.

**Requirements:** Docker Engine 24+ with Compose v2, plus `bash` and `openssl` for the setup script.

```bash
# Download and extract the latest release bundle (also available as .zip)
curl -fsSL https://github.com/Kymr10n/orkyo-community/releases/latest/download/orkyo-community.tar.gz | tar xz
cd orkyo-community-v*/

# Write .env — asks for your public URL, generates the six secrets
./generate-env.sh

docker compose up -d
open http://localhost          # port 80 by default; the generator asks if a proxy owns it
```

You supply one value, `APP_BASE_URL`. The script generates the six secrets, and everything else derives from the URL or has a default. Add `--tls` to terminate HTTPS in the stack with Caddy, or `--frontend-port 8091` (any free port) when a reverse proxy of your own already owns port 80. Add `--starter manufacturing` (or `office`) to begin with sample rooms, people and machines. The default is an empty workspace. Mail is optional: without SMTP the app writes messages, invitation links included, to the API log.

Default login `admin@example.com` / `ChangeMe-Admin-1` — Keycloak forces a password change at first login, and self-registration is disabled by default (invite users from Settings → Users). Images are published to GitHub Container Registry (`ghcr.io/kymr10n/orkyo-community-*`).

- **Portainer:** paste [`release/compose.yml`](release/compose.yml) into the stack editor, load the generated `.env` with "Load variables from .env file", deploy.
- **Upgrade:** `bash scripts/upgrade.sh <new-version>` takes a backup, sets `ORKYO_VERSION` in `.env`, pulls and restarts (migrations run on startup).

Full variable reference: [release/docs/QUICKSTART.md](release/docs/QUICKSTART.md) · backup, upgrade, rollback: [release/docs/OPERATIONS.md](release/docs/OPERATIONS.md).

## Development

**Requirements:** Docker, .NET 10 SDK, Node.js 24, and [`orkyo-foundation`](https://github.com/Kymr10n/orkyo-foundation) cloned as a sibling directory.

```bash
git clone https://github.com/Kymr10n/orkyo-community.git
git clone https://github.com/Kymr10n/orkyo-foundation.git   # sibling directory
cd orkyo-community
cp .env.template .env
```

**Simplest — full stack in containers, one command:**

```bash
./dev.sh rebuild     # build images and start everything
./dev.sh seed --profile manufacturing --scale medium --mode reset  # optional demo data
```

**Active development — host processes with hot-reload:**

```bash
./dev.sh infra       # Postgres, Valkey, Keycloak, MailHog (Docker)
./dev.sh migrator    # apply DB migrations
./dev.sh api         # API (dotnet run, hot-reload)
./dev.sh frontend    # Vite dev server
```

| Service  | URL |
|---|---|
| Frontend | http://localhost:5174 |
| API      | http://localhost:5002 |
| Keycloak | http://localhost:8082 |
| MailHog  | http://localhost:8026 |

```bash
./dev.sh check          # what CI runs: restore, format, build, migration lint, dead registrations, every test
./dev.sh check --fast   # architecture tests only, no database (the pre-push hook)
cd frontend && npm test -- --run    # frontend unit tests
```

The full check keeps one Postgres container (`orkyo-test-postgres-community`, port 5442) running between
runs and points the fixture at it through its `CI=true` + `ConnectionStrings__Postgres` switch.
Nothing else starts Testcontainers, which cannot map ports under rootless Docker.

## Architecture

```
orkyo-community/
  backend/api/         — ASP.NET Core 10 API host (single-tenant adapters)
  backend/src/         — Community services and context wiring
  backend/migrations/  — DB migration module (runs after foundation migrations)
  backend/migrator/    — CLI migrator entry point
  frontend/            — Vite + React 19 frontend
  compose.local.yml    — local dev stack
  release/             — production bundle (Compose, env template, docs)
```

Shared domain logic — endpoints, repositories, scheduling, UI components — lives in [`orkyo-foundation`](https://github.com/Kymr10n/orkyo-foundation). Community supplies single-tenant adapters so foundation code runs without multi-tenant machinery.

## Roadmap

In active development, released under [Semantic Versioning](https://semver.org/). Near-term: notifications & reminders. See [ROADMAP.md](ROADMAP.md) — and [open an issue](https://github.com/Kymr10n/orkyo-community/issues) or [discussion](https://github.com/Kymr10n/orkyo-foundation/discussions) with requests.

## Support

Community-supported, best-effort. File bugs on [Issues](https://github.com/Kymr10n/orkyo-community/issues); ask questions and get setup help in
[Discussions](https://github.com/Kymr10n/orkyo-foundation/discussions), which live on
[orkyo-foundation](https://github.com/Kymr10n/orkyo-foundation) — the shared core behind both this
edition and Orkyo Cloud, and the one place to talk to everyone using either. No SLA or
installation support — for managed support see [Orkyo Cloud](https://orkyo.com/support).

## Contributing

See [CONTRIBUTING.md](.github/CONTRIBUTING.md). Bug reports and well-scoped pull requests are welcome; feature requests are weighed against the roadmap.

## License

[GNU Affero General Public License v3.0](LICENSE) — use, modify, and self-host freely, but if you offer it as a network service you must publish your modifications under the same licence. For commercial or OEM licensing, contact [contact@orkyo.com](mailto:contact@orkyo.com).
