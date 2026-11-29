# Wdrożenie Tag Tracker na Hetzner VPS

Wdrożenie aplikacji [Tag Tracker](https://github.com/Shekh-Muhsen/tag-tracker)
(fork: `HibullaNetworkAutomation/tag-tracker`) na serwerze Hetzner VPS przy użyciu
Docker Compose. Panel WWW jest dostępny **wyłącznie przez WireGuard**.

## Architektura

```
Tag ──BLE──▶ telefony w sieci Find Hub ──▶ Google Find Hub (E2E)
                                              │  co TT_POLL_MINUTES (10 min)
                                              ▼
                        VPS: kontener `tag-tracker` (Docker Compose)
                        /opt/tag-tracker/data  →  /data w kontenerze
                        • tracker.db (SQLite, historia lokalizacji)
                        • google_secrets.json (tokeny Google)
                        • session_secret.txt (klucz sesji)
                                              │
                        http://10.200.200.1:8000  (tylko interfejs wg0)
                                              │
                                    klient WireGuard (np. 10.200.200.2)
```

- Kod źródłowy: repozytorium Git na VPS (`/opt/tag-tracker`), gałąź `deploy`.
- Obraz Docker: budowany lokalnie na VPS z `Dockerfile` (Python 3.11-slim +
  GoogleFindMyTools z pinowanym commitem i łatkami z `vendor-patches/`).
- Dane: bind mount `./data:/data` — przeżywa rebuild i recreate kontenera.
- Port: `10.200.200.1:8000:8000` — tylko interfejs WireGuard, nigdy publiczny.

## Wymagania systemowe

- Ubuntu/Debian z Docker >= 24 i Docker Compose v2 (`docker compose`).
- Skonfigurowany WireGuard na VPS (interfejs `wg0` z adresem serwera, np. `10.200.200.1`).
- Git, Python 3 (do backupu), cron.
- Na MacBooku (tylko do jednorazowej autoryzacji): Python 3.11+, Git, Google Chrome.

## Struktura katalogów

```
/opt/tag-tracker/
├── docker-compose.yml      # produkcyjna konfiguracja (port WG, healthcheck, logi)
├── Dockerfile              # obraz aplikacji
├── server/ web/            # kod źródłowy
├── data/                   # bind mount → /data (NIE jest w gicie)
│   ├── tracker.db          # baza SQLite (WAL)
│   ├── google_secrets.json # tokeny Google — TAJNE, chmod 600
│   ├── session_secret.txt  # klucz podpisu sesji
│   └── backups/            # snapshoty SQLite + kopie plików auth
└── deploy/backup.sh        # skrypt backupu (cron)
```

## Instalacja (pierwsze wdrożenie)

Na VPS (jako `admin`, z sudo):

```bash
sudo mkdir -p /opt/tag-tracker
sudo chown admin:admin /opt/tag-tracker
cd /opt/tag-tracker
git clone -b deploy https://github.com/HibullaNetworkAutomation/tag-tracker.git .
# jeśli katalog nie jest pusty: git clone ... tag-tracker && mv tag-tracker/* tag-tracker/.[!.]* .
mkdir -p data backups
chmod 700 data
```

Zbuduj i uruchom (na razie bez autoryzacji Google — panel działa, poller zgłosi
"Google account not connected"):

```bash
cd /opt/tag-tracker
docker compose up -d --build
docker compose ps
curl -s http://10.200.200.1:8000/health   # {"ok":true}
```

Utwórz użytkownika panelu (hasło min. 8 znaków, wpisz interaktywnie):

```bash
docker compose exec tracker python -m server.manage adduser <nazwa>
```

## Autoryzacja Google (jednorazowo, na MacBooku)

Na MacBooku:

```bash
mkdir -p ~/Applications/tag-tracker
cd ~/Applications/tag-tracker
git clone -b deploy https://github.com/HibullaNetworkAutomation/tag-tracker.git .
sh setup.sh                      # venv + zależności + vendor GoogleFindMyTools
.venv/bin/python -m server.manage google-login
```

Otworzy się Chrome:
1. Zaloguj się na konto Google używane w Find Hub.
2. Google poprosi o **PIN/wzór ekranu telefonu** — to odblokowuje klucze
   szyfrujące lokalizacje tagów (end-to-end encryption). To normalny mechanizm
   Find Hub, nie omijaj go.
3. Na koniec wypisze znalezione trackery i wynik testowego pobrania lokalizacji.

Wygenerowany plik `data/google_secrets.json` przenieś na VPS:

```bash
scp ~/Applications/tag-tracker/data/google_secrets.json sklep-vps:/tmp/
ssh sklep-vps 'sudo mv /tmp/google_secrets.json /opt/tag-tracker/data/ && \
  sudo chown admin:admin /opt/tag-tracker/data/google_secrets.json && \
  chmod 600 /opt/tag-tracker/data/google_secrets.json'
cd /opt/tag-tracker && docker compose restart tracker
```

Sprawdź, że poller działa:

```bash
docker compose exec tracker python -m server.manage poll   # jednorazowe pobranie
docker compose logs -f tracker                              # logi [poller]
```

Panel: `http://10.200.200.1:8000` — tylko gdy MacBook jest w sieci WireGuard.

## Konfiguracja

Zmienne w `docker-compose.yml` (wszystkie zweryfikowane w `server/config.py`):

| Zmienna | Domyślnie | Znaczenie |
|---|---|---|
| `TT_POLL_MINUTES` | `10` | Interwał odpytywania Find Hub (min. 1, zalecane ≥5) |
| `TT_PORT` | `8000` | Port WWW w kontenerze |
| `TT_DATA_DIR` | `/data` | Katalog danych (ustawiony w Dockerfile) |
| `TT_COOKIE_SECURE` | `0` | `1` tylko przy HTTPS — przy WireGuard zostaje `0` |
| `TT_SESSION_DAYS` | `30` | Czas trwania sesji logowania |
| `TT_POLLING` | `1` | `0` wyłącza poller (panel nadal działa) |
| `TT_RCLONE_REMOTE` | `""` | opcjonalny backup Google Drive przez rclone |
| `TT_BACKUP_MINUTES` | `60` | interwał backupu Drive |

Uwaga: odpytywanie co 10 min nie oznacza nowego pomiaru co 10 min — Google
zwraca ostatni znany raport tagu. Częstotliwość zależy od telefonów w sieci
Find Hub. Nie ustawiaj interwału poniżej 5–10 min (ryzyko rate-limitu Google).

## Backup

Skrypt `deploy/backup.sh` tworzy:
- `data/backups/tracker-<timestamp>.db` — spójny snapshot SQLite (API backup,
  działa przy żywej bazie),
- kopie `google_secrets.json`, `session_secret.txt`, `rclone.conf` (chmod 600),
- rotacja: zostaje 14 najnowszych snapshotów.

Włączenie codziennego backupu (cron, np. 03:30):

```bash
chmod +x /opt/tag-tracker/deploy/backup.sh
(crontab -l 2>/dev/null; echo "30 3 * * * /opt/tag-tracker/deploy/backup.sh >> /opt/tag-tracker/backups/backup.log 2>&1") | crontab -
```

Ręczny backup: `/opt/tag-tracker/deploy/backup.sh`

### Odtwarzanie

```bash
cd /opt/tag-tracker
docker compose stop tracker
# przywróć wybrany snapshot:
cp data/backups/tracker-YYYYMMDD-HHMMSS.db data/tracker.db
# jeśli brak google_secrets.json / session_secret.txt:
cp data/backups/google_secrets.json data/   # i chmod 600
rm -f data/tracker.db-wal data/tracker.db-shm
docker compose up -d
```

Alternatywa: `docker compose exec tracker python -m server.manage restore`
(odtwarza z backupu Google Drive, jeśli skonfigurowano `TT_RCLONE_REMOTE`).

## Aktualizacje

```bash
ssh sklep-vps
cd /opt/tag-tracker
./deploy/backup.sh                                  # 1. backup
git status                                          # 2. czyste drzewo
git fetch upstream && git log --oneline HEAD..upstream/deploy  # 3. co nowego
git pull                                            # 4. kod
docker compose up -d --build                        # 5. rebuild + restart
docker compose logs -f tracker                      # 6. weryfikacja
```

- Dane w `data/` nie są ruszane przez update.
- Schema DB jest tworzona `CREATE TABLE IF NOT EXISTS` — brak migracji;
  downgrade: `git checkout <stary-commit> && docker compose up -d --build`.
- Jeśli upstream doda migracje, sprawdź `git diff` przed `up -d --build`.

Aby zasilić forka aktualizacjami z oryginału:

```bash
git fetch upstream && git merge upstream/main   # lokalnie, potem push origin deploy
```

## Diagnostyka

```bash
docker compose ps                     # status + healthcheck
docker compose logs -f tracker        # logi aplikacji i pollera
docker compose exec tracker python -m server.manage users
docker compose exec tracker python -m server.manage poll
docker inspect tag-tracker --format '{{.State.Health.Status}}'
```

Typowe objawy:
- `[poller] Google account not connected` → brak/zepsuty `google_secrets.json`
  w `data/` lub wygasły token → powtórz autoryzację na MacBooku i przenieś plik.
- `Could not decrypt` / błąd klucza → reset E2E w Find Hub unieważnił klucze;
  usuń `data/google_secrets.json` i zaloguj ponownie.
- Timeout locate → opóźnienie FCM Google; spróbuj "Locate now" w panelu
  (połączenie już jest ciepłe).

## Zarządzanie kontenerem

```bash
docker compose up -d --build    # build + start
docker compose restart tracker  # restart
docker compose down             # stop (dane zostają)
docker compose logs -f tracker  # logi na żywo
docker compose exec tracker sh  # shell w kontenerze
```

## Komendy administracyjne

```bash
docker compose exec tracker python -m server.manage adduser <nazwa>   # dodaj/zresetuj hasło
docker compose exec tracker python -m server.manage users             # lista użytkowników
docker compose exec tracker python -m server.manage deluser <nazwa>
docker compose exec tracker python -m server.manage poll              # pobierz lokalizacje teraz
docker compose exec tracker python -m server.manage demo              # przykładowe dane
```

## Ponowna autoryzacja Google

Tokeny mogą wygasnąć lub zostać unieważnione (np. reset E2E encryption w Find Hub).
Wtedy: usuń `data/google_secrets.json` na VPS, powtórz "Autoryzacja Google"
na MacBooku i przenieś nowy plik przez SCP. Nic więcej nie trzeba zmieniać.

## Uwagi bezpieczeństwa

- `google_secrets.json` i `data/backups/` zawierają dane logowania do Find Hub —
  `chmod 600`, nie kopiuj do repozytorium ani poza VPS bez szyfrowania.
- Port 8000 jest związany tylko z `10.200.200.1` (wg0). Nie dodawaj reguł
  firewalla dla 8000 na interfejsie publicznym i nie wystawiaj przez reverse proxy.
- `docker-compose.yml` ustawia `no-new-privileges`, `tmpfs /tmp`,
  rotację logów (10 MB × 5) i healthcheck na `/health`.
  Kontener działa jako root — nie dodawaj `cap_drop: ALL`, bo uniemożliwi
  zapis do bind mountu `./data` (root bez CAP_DAC_OVERRIDE nie ominie
  uprawnień katalogu na hoście).
- Jeśli wg0 nie istnieje przy starcie Dockera, kontener nie wystartuje
  (bind do nieistniejącego adresu). `restart: unless-stopped` ponowi próbę;
  upewnij się, że WireGuard włącza się przed Dockerem (domyślnie tak jest).
