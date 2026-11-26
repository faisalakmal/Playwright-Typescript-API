<div align="center">

# 🐾 Swagger Petstore API Automation

**Pet · Store · User**  
REST API testing dengan Playwright, TypeScript, Zod, dan Allure.

[![API Tests](https://github.com/faisalakmal/Playwright-Typescript-API/actions/workflows/api-tests.yml/badge.svg)](https://github.com/faisalakmal/Playwright-Typescript-API/actions/workflows/api-tests.yml)
![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-API%20Only-2EAD33)
![Zod](https://img.shields.io/badge/Zod-Contract%20Validation-3E67B1?logo=zod&logoColor=white)
![Allure](https://img.shields.io/badge/Allure-Reports-E84D31)

[Overview](#overview) · [Install](#install) · [Run Tests](#run-tests) · [Environment](#environment) · [Allure Reports](#reports) · [CI/CD](#ci-cd)

</div>

---

<a id="overview"></a>

## 🎯 Overview

Framework REST API untuk **Swagger Petstore v2**, meliputi domain **pet**, **store**,
dan **user**. Menggunakan Playwright `APIRequestContext`, TypeScript strict, custom
fixtures, payload Faker, dan kontrak respons Zod. Test berjalan tanpa browser binaries;
laporan utama menggunakan Allure dengan output HTML di `allure-reports/`.

Target: `https://petstore.swagger.io/v2/`. Referensi kontrak:
[Swagger UI](https://petstore.swagger.io/) dan
[Swagger JSON resmi](https://petstore.swagger.io/v2/swagger.json).
URL dengan `#/` adalah halaman dokumentasi, bukan base URL request API.

### ✨ Highlights

| Fitur                     | Manfaat                                                               |
| ------------------------- | --------------------------------------------------------------------- |
| 🧩 Service Object Pattern | Endpoint dan HTTP request terpusat pada client per domain             |
| 📐 Zod contracts          | Mendeteksi field hilang, tipe salah, serta struktur respons berubah   |
| 🧪 Custom fixtures        | Client injection, payload unik, dan cleanup otomatis                  |
| 🌍 Multi-environment      | Dev, staging, production melalui satu `.env`                          |
| ⚡ API-only execution     | Tidak membutuhkan browser binaries                                    |
| 📊 Allure diagnostics     | Status, durasi, metadata environment, dan attachment request/response |
| 🔁 CI/CD                  | Quality checks, test terjadwal, dan artifact laporan                  |

> **Membaca hasil test:** suite berisi **22 test**: **16 test dengan assertion yang terpenuhi**
> dan **6 expected failures** untuk perilaku demo publik yang berbeda dari Swagger.
> Playwright/Allure menghitung expected failures sebagai passed; lihat bagian
> [known contract gaps](#contract-gaps) sebelum menyimpulkan semua kontrak terpenuhi.
> Angka ini berasal dari verifikasi migrasi Petstore, bukan status live setiap saat.

### 🛠️ Tech stack

| Area                | Tools                                    |
| ------------------- | ---------------------------------------- |
| Runner & HTTP       | `@playwright/test` / `APIRequestContext` |
| Language            | TypeScript strict                        |
| Contract validation | Zod                                      |
| Test data           | `@faker-js/faker`                        |
| Configuration       | dotenv + validasi Zod                    |
| Code quality        | ESLint + Prettier                        |
| Reporting           | `allure-playwright` + Allure CLI         |
| CI/CD               | GitHub Actions                           |

## 🗂️ Struktur proyek

```text
.github/workflows/api-tests.yml
src/
├── clients/
│   ├── base.client.ts           # HTTP wrapper, durasi, diagnostics
│   ├── pet.client.ts
│   ├── store.client.ts
│   └── user.client.ts
├── fixtures/api.fixture.ts      # Client injection, payload, cleanup
├── schemas/
│   ├── common.schema.ts
│   ├── pet.schema.ts
│   ├── store.schema.ts
│   └── user.schema.ts
├── test-data/payload.factory.ts
└── utils/
    ├── env.config.ts
    └── diagnostics.ts
tests/
├── smoke/health-auth.spec.ts
├── functional/
│   ├── pet-crud.spec.ts
│   ├── store-order.spec.ts
│   └── user-crud.spec.ts
├── schema/domain-contract.spec.ts
├── negative/
│   ├── not-found.spec.ts
│   └── known-contract-gaps.spec.ts
└── support/assertions.ts
.env.example
playwright.config.ts
tsconfig.json
package.json
package-lock.json
AGENTS.md
```

Client hanya membentuk request dan mengembalikan response wrapper; semua assertion
berada di `tests/`. Fixture membuat payload unik dan mendaftarkan cleanup sebelum
request dikirim. Kontrak memvalidasi struktur entity milik test, bukan seluruh data
pengguna lain pada server demo. ESLint, Prettier, dan TypeScript strict menjaga kualitas kode.

<a id="install"></a>

## 📦 How to install

### Prasyarat

| Tool    | Versi          | Digunakan untuk                              |
| ------- | -------------- | -------------------------------------------- |
| Node.js | 24+            | Menjalankan Playwright dan tooling           |
| npm     | Bawaan Node.js | Menginstal dependency dan menjalankan script |
| Java    | 17+            | Menghasilkan dan membuka Allure HTML         |

Periksa instalasi:

```bash
node --version
npm --version
java -version
```

### Quick start

Buka terminal di root proyek, kemudian jalankan:

```bash
# 1. Install dependency
npm install

# 2. Buat konfigurasi lokal (sekali saja; lewati jika .env sudah ada)
cp .env.example .env

# 3. Jalankan test; template default memakai dev
npm test

# 4. Buat laporan Allure HTML
npm run allure:generate

# 5. Buka laporan
npm run report
```

Untuk Windows PowerShell, gunakan `Copy-Item .env.example .env` sebagai pengganti `cp`.
Gunakan `npm ci` untuk instalasi sesuai lockfile, termasuk CI. Tidak perlu menjalankan
instalasi browser Playwright. Suite melakukan write/delete pada server yang dipilih,
sehingga gunakan deployment testing.

<a id="run-tests"></a>

## 🚀 How to run

### Pilih suite

| Kebutuhan                              | Perintah                |
| -------------------------------------- | ----------------------- |
| Seluruh test                           | `npm test`              |
| Smoke: health dan alur dasar           | `npm run test:smoke`    |
| Functional: lifecycle CRUD             | `npm run test:crud`     |
| Schema: kontrak respons                | `npm run test:schema`   |
| Negative & known contract gaps         | `npm run test:negative` |
| Daftar test tanpa mengirim request API | `npm run test:list`     |

### Pilih environment atau satu test

```bash
npm run test:dev
npm run test:staging
npm run test:production

# Gabungkan environment dan suite
npm run test:staging -- --project=smoke

# Jalankan satu file
npx playwright test tests/functional/pet-crud.spec.ts --project=functional

# Pilih test berdasarkan judul
npm test -- --grep "nonexistent"
```

### Quality checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm run format                         # memperbaiki formatting
```

<a id="environment"></a>

## 🌍 Satu file environment untuk semua profil

`.env.example` berisi seluruh konfigurasi **dev/staging/production**. Salin sekali ke
`.env`, lalu isi nilai profil yang dibutuhkan. `TEST_ENV=dev` adalah default.
Tidak perlu menghapus atau mengomentari profil lain.

```dotenv
TEST_ENV=dev
SLA_MS=2000
DEV_BASE_URL=https://petstore.swagger.io/v2/
DEV_API_KEY=special-key
DEV_AUTH_USERNAME=qa_petstore_dev
DEV_AUTH_PASSWORD=petstore-demo-password
STAGING_BASE_URL=https://petstore.swagger.io/v2/
PRODUCTION_BASE_URL=https://petstore.swagger.io/v2/
```

```bash
npm test                               # profil TEST_ENV, default dev
npm run test:dev                        # selalu dev
npm run test:staging
npm run test:production
npm run test:staging -- --project=smoke
npx cross-env TEST_ENV=production playwright test --project=negative
```

Ketiga profil memakai server demo yang sama sampai URL diganti. Nama profil bukan
isolasi backend dan tidak memerlukan header environment khusus.

| Setting                  | Default                                         | Fungsi                                                 |
| ------------------------ | ----------------------------------------------- | ------------------------------------------------------ |
| `TEST_ENV`               | `dev`                                           | Selector dev/staging/production                        |
| `BASE_URL`               | `https://petstore.swagger.io/v2/`               | API root, trailing slash dinormalisasi                 |
| `API_KEY`                | kosong pada schema; `special-key` pada template | Header demo opsional `api_key`                         |
| `AUTH_USERNAME`          | `qa_petstore`                                   | Prefix username unik yang dibuat test                  |
| `AUTH_PASSWORD`          | `petstore-demo-password`                        | Password dummy untuk user milik test                   |
| `SLA_MS`                 | `2000`                                          | Batas durasi setiap respons, termasuk latensi jaringan |
| `REQUEST_TIMEOUT_MS`     | `15000`                                         | Timeout HTTP                                           |
| `CONSISTENCY_TIMEOUT_MS` | `10000`                                         | Batas polling read-after-write                         |
| `WORKERS`                | `1`                                             | Worker default untuk server publik                     |

Setiap setting kecuali selector `TEST_ENV` mendukung prefix `DEV_`, `STAGING_`, dan
`PRODUCTION_`. Prioritas setting: shell/CI tanpa prefix → shell/CI profil terpilih →
`.env` profil terpilih → `.env` bersama → default schema. Nilai kosong tetap terisi;
key kosong tidak mengambil key dari profil lain. `TEST_ENV` shell/CLI mengalahkan
selector di `.env`. Nilai profil yang tidak dipilih diabaikan.

Loader hanya membaca satu `.env` dari root proyek. File `.env.dev`, `.env.staging`,
dan `.env.production` tidak digunakan. Real secret dan hasil laporan diabaikan Git.
Konfigurasi lama `AUTH_EMAIL`, `REQRES_ENV`, `RUN_PERSISTENT_TESTS`, dan
`COLLECTION_SLUG` sudah tidak digunakan.

## 🔑 Credential dan batasan autentikasi

Template menggunakan **credential demo**, bukan akun yang harus didaftarkan manual.
Test membuat username unik dari `AUTH_USERNAME` dan memakai `AUTH_PASSWORD` sebagai
password dummy. Header opsional Petstore adalah **`api_key`**, bukan `x-api-key`.
Public demo tidak menegakkan autentikasi produksi: login dengan credential yang tidak
ada pun mengembalikan 200. Hasil login/logout hanya membuktikan acknowledgement demo,
bukan validasi keamanan atau isolasi session.

Login Petstore mengirim username/password sebagai query parameters. Jangan memakai
password sungguhan pada server publik. Diagnostics custom menyamarkan password,
token/key, serta query password. Assertion data user menghindari nilai password
pada failure diffs. Allure menyertakan metadata profil dan BASE_URL tanpa credential.

<a id="coverage"></a>

## 🧪 Cakupan positif dan negatif

| Domain | Positif                                                                                          | Negatif                                                                                         |
| ------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Pet    | Create/read/update/delete; persistensi perubahan; category, tags, photoUrls; tiga status         | ID tidak ditemukan → 404; malformed ID dan invalid tipe payload sebagai contract gaps           |
| Store  | Inventory; order untuk pet milik test; GET, DELETE, verifikasi 404; quantity, complete, shipDate | GET/DELETE order tidak ditemukan → 404; malformed ID dan payload sebagai contract gaps          |
| User   | Create/read/update/delete; login/logout; email, phone, status                                    | Username tidak ditemukan → 404; invalid tipe payload dan credential login sebagai contract gaps |

Total **22 test**: 4 smoke, 3 functional, 5 schema, 4 negative not-found, dan
**6 known contract gaps**. Setiap respons positif memeriksa status, Content-Type,
kontrak Zod, integritas data, dan SLA. Petstore mengembalikan 200 untuk create/delete,
bukan 201/204; tidak ada endpoint update order pada kontrak v2.

<a id="contract-gaps"></a>

### 🔎 Known contract gaps pada demo publik

Ekspektasi tetap mengikuti Swagger, bukan menganggap 500 sebagai hasil valid:

| Input                                            | Swagger | Perilaku live yang diamati       |
| ------------------------------------------------ | ------- | -------------------------------- |
| ID path pet/order nonnumerik                     | 400     | 404 dengan NumberFormatException |
| Tipe ID salah pada PUT pet, POST order, PUT user | 400     | 500                              |
| Login menggunakan credential yang tidak ada      | 400     | 200                              |

Kasus tersebut memakai `test.fail` **hanya untuk host demo publik**. Sebelum annotation
dipasang, test memeriksa bahwa status/body memang sesuai gap yang diketahui; network
error atau respons lain tetap merupakan kegagalan biasa. Jika upstream memperbaiki
kontrak dan test menjadi lulus, runner menganggapnya **unexpected pass** sehingga
annotation harus ditinjau. Custom host menggunakan assertion 400 tanpa expected failure.
Playwright dan Allure menghitung expected failures sebagai **passed**; nama test
`contract gap`, annotation `fail`, serta detail assertion/diagnostics menandai
kontrak yang belum terpenuhi. Exit code sukses tidak berarti semua
kontrak upstream terpenuhi.

### 🧹 Isolasi dan stabilitas

ID numerik acak berada dalam rentang aman JavaScript; username memakai UUID. Test
mendaftarkan ID sebelum write dan membersihkan hanya resource yang dialokasikan
untuk test tersebut, termasuk saat assertion gagal. Order dibersihkan sebelum pet;
cleanup tambahan menerima 200 atau 404. Jangan memakai ID contoh 1–10 untuk write.

Swagger mendeskripsikan GET order untuk ID 1–10, tetapi demo live menerima ID unik
di luar rentang itu. Suite memakai ID besar agar tidak menimpa order contoh bersama.
Timestamp order menerima format Java seperti `+0000` dan dibandingkan sebagai waktu.

`fullyParallel: true` didukung, default worker satu. Read-after-write menggunakan
`expect.poll` dengan timeout eksplisit; tidak ada static delay. Retry test nol.
Server publik tetap dapat mengalami reset data, outage, atau perubahan perilaku;
fixture dan polling tidak menjamin server pihak ketiga bebas flakiness.

<a id="reports"></a>

## 📊 How to generate & open Allure reports

```bash
npm test
npm run allure:generate                # HTML ke allure-reports/
npm run report                         # membuka allure-reports/
```

`npm run allure:open` adalah alternatif langsung untuk `npm run report`.
Laporan tidak dibuat otomatis oleh `npm test` lokal; jalankan generator setelah test.
Di CI, langkah generate sudah disediakan.

| Lokasi            | Isi                                                  |
| ----------------- | ---------------------------------------------------- |
| `allure-results/` | Raw result, metadata, serta attachment dari reporter |
| `allure-reports/` | Laporan HTML hasil generator, termasuk `index.html`  |
| `test-results/`   | Artifact pendukung eksekusi Playwright               |

**Apa yang diperiksa di laporan:** status dan durasi test, pemisahan suite,
metadata environment, detail assertion, serta attachment `api-failure-diagnostics`.
Untuk test berjudul `contract gap`, baca annotation dan assertion meskipun status
utama dihitung passed sebagai expected failure.

Raw results tersimpan di `allure-results/`. Generator memakai `--clean` untuk output
HTML, tetapi raw results antar-run dapat terakumulasi. Kosongkan `allure-results/`
sebelum run jika hanya menginginkan laporan terbaru, terutama setelah migrasi API.
Attachment `api-failure-diagnostics` mencatat metode, URL tersamarkan, payload,
status, body, dan durasi untuk kegagalan biasa maupun known contract gaps.

<a id="ci-cd"></a>

## 🤖 CI/CD — GitHub Actions

GitHub Actions menjalankan install, typecheck, lint, format, test API, dan generator
Allure. Trigger: push `main`, PR, manual, serta harian 02:17 UTC / 09:17 WIB.
Push/PR/schedule default dev; **Run workflow → env_type** memilih staging/production.
Job menggunakan GitHub Environment dengan nama profil untuk variables/secrets.

- Variables: `BASE_URL`, `AUTH_USERNAME`, `SLA_MS`, `CONSISTENCY_TIMEOUT_MS`.
- Secrets opsional: `PETSTORE_API_KEY`, `PETSTORE_AUTH_PASSWORD`. Secret kosong memakai
  default demo untuk password; API key boleh tidak diisi pada server publik.
- Artifact `allure-reports` berisi HTML dan diagnostics; `allure-results` berisi raw results.
  Upload menggunakan `if: always()` dan retensi 14 hari; laporan dibuat juga saat test gagal.

Node menjalankan test tanpa browser; Java 17 hanya untuk generator Allure.
Fork PR biasanya tidak mendapat secrets dan masih dapat menggunakan demo publik.
Workflow perlu dijalankan di GitHub untuk memverifikasi integrasi CI sebenarnya.
Sesuaikan username/repository pada badge jika nama repository berubah.

<a id="troubleshooting"></a>

## 🧰 Troubleshooting

<details>
<summary><strong>☕ Allure gagal karena Java belum tersedia</strong></summary>

Pastikan Java 17+ terinstal dan `java -version` berhasil di terminal yang sama.
Periksa `JAVA_HOME` jika instalasi Java tidak terdeteksi. Test API tetap dapat
dijalankan tanpa Java; generator/server laporan memerlukannya.

</details>

<details>
<summary><strong>📁 Laporan kosong atau berisi hasil run sebelumnya</strong></summary>

Jalankan test sebelum `npm run allure:generate`. Untuk laporan satu run saja,
kosongkan folder generated `allure-results/`, jalankan ulang suite yang dibutuhkan,
kemudian generate kembali. Opsi `--clean` membersihkan HTML output, bukan raw results.

</details>

<details>
<summary><strong>🌍 Test memakai environment yang tidak diharapkan</strong></summary>

Periksa `TEST_ENV` di shell/CI dan `.env`; variabel shell memiliki prioritas lebih tinggi.
Gunakan `npm run test:dev` untuk memilih dev secara eksplisit. Periksa metadata
Environment di Allure dan nilai `BASE_URL` profil terkait.

</details>

<details>
<summary><strong>🔎 Test ditandai ✘, tetapi ringkasan runner menyatakan passed</strong></summary>

Test berjudul `contract gap` memakai `test.fail` untuk defect upstream yang sudah
diverifikasi. Baca bagian [known contract gaps](#contract-gaps). Ini berbeda dari
kegagalan baru karena network, perubahan respons, atau assertion lain.

</details>

<details>
<summary><strong>⏱️ Request timeout, resource hilang, atau SLA gagal</strong></summary>

Periksa attachment `api-failure-diagnostics`, ketersediaan Petstore publik, dan target
URL. Server demo berbagi state dengan pengguna lain. Bedakan timeout HTTP, batas
polling konsistensi, dan assertion SLA; jangan menaikkan semuanya untuk menutupi
regresi. Jika memerlukan lingkungan terkontrol, arahkan profil ke deployment testing sendiri.

</details>

## 📚 Referensi proyek

- [Template environment](.env.example) — seluruh profil dalam satu file.
- [Playwright config](playwright.config.ts) — suite, runner, dan reporter.
- [API fixtures](src/fixtures/api.fixture.ts) — client injection dan cleanup.
- [Workflow CI](.github/workflows/api-tests.yml) — trigger, quality checks, artifact.
- [Panduan pengembangan](AGENTS.md) — aturan arsitektur dan pemeliharaan framework.
