#!/usr/bin/env python3
"""Rebuild minberegner.dk when the rate year (or a title or holiday year) has to move on.

The pages are static and take "today" from the build date, so they only change when the
site is rebuilt. This runs from cron every hour and does nothing unless a switch date has
passed since the live build was made.

  minb-aarsskifte.py              rebuild if the live build is older than the last switch date
  minb-aarsskifte.py --toer       show what it would do, change nothing
  minb-aarsskifte.py --nu         rebuild now (trial run)
  minb-aarsskifte.py --test-varsel  send a test notice through the alert relay

Needs on the machine that runs it: the Dokploy URL and key in ~/.claude.json, the relay
token in ~/.config/mahope/relay-token and a `tea` login called "mahoje".
"""
import datetime as dt
import fcntl
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request
from zoneinfo import ZoneInfo

APP = "0PH2YouWq4kmxKitgM-eP"
REPO = "mahope/beregner-dk"
HEALTH = "https://minberegner.dk/api/health"
RELAY = "http://100.94.252.78:8099/relay/generic"
SOURCE = "web4-aarsskifte"
# CI jobs on the master head that must have passed before it is rebuilt.
REQUIRED = ("CI / build (push)",)
MAX_ATTEMPTS = 3
HOME = os.path.expanduser("~")
STATE_DIR = os.path.join(HOME, ".local", "state", "minb-aarsskifte")


def switch_dates(year):
    """1 January (tax, SU), first Monday in January (sickness and parental benefit),
    16 January (old year leaves the titles), 1 September (holiday year),
    1 December (next year is shown)."""
    first = dt.date(year, 1, 1)
    monday = first + dt.timedelta(days=(7 - first.weekday()) % 7)
    return sorted({first, monday, dt.date(year, 1, 16), dt.date(year, 9, 1), dt.date(year, 12, 1)})


def last_switch(today):
    return max(d for y in (today.year - 1, today.year) for d in switch_dates(y) if d <= today)


def danish_today():
    return dt.datetime.now(ZoneInfo("Europe/Copenhagen")).date()


def log(msg):
    os.makedirs(STATE_DIR, exist_ok=True)
    line = f"{dt.datetime.now(ZoneInfo('Europe/Copenhagen')).isoformat(timespec='seconds')} {msg}"
    print(line, flush=True)
    with open(os.path.join(STATE_DIR, "run.log"), "a", encoding="utf-8") as f:
        f.write(line + "\n")


def notice(title, text, level="error", urgent=True):
    try:
        with open(os.path.join(HOME, ".config", "mahope", "relay-token"), encoding="utf-8") as f:
            token = f.read().strip()
        body = {"title": title, "text": text, "level": level, "haster": urgent, "kilde": SOURCE}
        req = urllib.request.Request(RELAY, data=json.dumps(body).encode(), method="POST",
                                     headers={"Content-Type": "application/json", "X-Relay-Token": token})
        with urllib.request.urlopen(req, timeout=30) as r:
            log(f"notice sent, relay HTTP {r.status}")
            return True
    except Exception as e:
        log(f"notice FAILED: {type(e).__name__}")
        return False


def build_date(tries=1):
    for n in range(tries):
        try:
            return read_build_date()
        except Exception:
            if n == tries - 1:
                raise
            time.sleep(20)


def read_build_date():
    req = urllib.request.Request(f"{HEALTH}?t={int(time.time())}", headers={"User-Agent": "minb-aarsskifte"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return dt.date.fromisoformat(json.load(r)["satser"]["byggedato"])


def dokploy(path, body=None):
    with open(os.path.join(HOME, ".claude.json"), encoding="utf-8") as f:
        env = json.load(f)["mcpServers"]["dokploy"]["env"]
    base = env["DOKPLOY_URL"].rstrip("/")
    base = base if base.endswith("/api") else base + "/api"
    req = urllib.request.Request(f"{base}/{path}", data=None if body is None else json.dumps(body).encode(),
                                 method="GET" if body is None else "POST",
                                 headers={"x-api-key": env["DOKPLOY_API_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        text = r.read().decode()
    return json.loads(text) if text else None


def ci_passed():
    tea = shutil.which("tea") or "/usr/local/bin/tea"
    run = subprocess.run([tea, "api", "--login", "mahoje", f"/repos/{REPO}/commits/master/status"],
                         capture_output=True, text=True, timeout=60, cwd="/")
    statuses = {s["context"]: s["status"] for s in json.loads(run.stdout)["statuses"]}
    return all(statuses.get(name) == "success" for name in REQUIRED)


def set_cache_bust(today):
    """Change only the build args: set CACHE_BUST and drop a pinned SATS_DATO."""
    app = dokploy(f"application.one?applicationId={APP}")
    keep = [line for line in (app.get("buildArgs") or "").split("\n")
            if line.strip() and line.split("=", 1)[0].strip() not in ("CACHE_BUST", "SATS_DATO")]
    new = "\n".join(keep + [f"CACHE_BUST={today.isoformat()}-{int(time.time())}"])
    dokploy("application.update", {"applicationId": APP, "buildArgs": new})
    after = dokploy(f"application.one?applicationId={APP}")
    if (after.get("buildArgs") or "") != new or after.get("env") != app.get("env"):
        raise RuntimeError("build args or env are not as expected after the update")


def rebuild(today):
    if not ci_passed():
        raise RuntimeError("CI on the master head has not passed, so it was not deployed")
    set_cache_bust(today)
    title = f"Rate switch rebuild {today.isoformat()} {int(time.time())}"
    dokploy("application.deploy", {"applicationId": APP, "title": title})
    log("deploy requested")
    # "Deploy done" is not proof: wait until the live site carries today's build date.
    for _ in range(50):
        time.sleep(30)
        try:
            mine = [d for d in dokploy(f"deployment.all?applicationId={APP}") if d.get("title") == title]
            if mine and mine[0].get("status") == "error":
                raise RuntimeError("the Dokploy deployment ended with an error")
            # Both: our own deployment is done, and the live site carries the date.
            if mine and mine[0].get("status") == "done" and build_date() >= today:
                return
        except RuntimeError:
            raise
        except Exception:
            pass
    raise RuntimeError(f"the live site does not show build date {today} after 25 minutes")


def may_try(due, today):
    """Three hourly attempts, then one a day until the live site has caught up."""
    path = os.path.join(STATE_DIR, "attempts.json")
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        data = {}
    entry = data.get(due.isoformat()) or {"n": 0, "day": ""}
    if entry["n"] >= MAX_ATTEMPTS and entry["day"] == today.isoformat():
        return False
    data[due.isoformat()] = {"n": entry["n"] + 1, "day": today.isoformat()}
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f)
    return True


def main(argv):
    if "--test-varsel" in argv:
        ok = notice("minberegner: prøve på varsel", "Prøve: årsskifte-automatikken på web-4 kan sende varsler.", "info", False)
        return 0 if ok else 1
    os.makedirs(STATE_DIR, exist_ok=True)
    lock = open(os.path.join(STATE_DIR, "lock"), "w")
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        return 0
    today = danish_today()
    due = last_switch(today)
    force = "--nu" in argv
    try:
        live = build_date(tries=3)
    except Exception as e:
        log(f"health check failed: {type(e).__name__}")
        # Only worth a notice on a switch date; otherwise nothing has to be rebuilt today.
        if today == due and may_try(due, today):
            notice("minberegner: kan ikke læse byggedatoen",
                   f"/api/health svarer ikke på skiftedatoen {due}. Se ~/.local/state/minb-aarsskifte/run.log på web-4.")
        return 1
    try:
        if "--toer" in argv:
            print(f"today {today}, last switch date {due}, live build {live}: "
                  + ("would rebuild" if force or live < due else "nothing to do"))
            print(f"CI on master passed: {ci_passed()}; Dokploy app readable: "
                  f"{bool(dokploy(f'application.one?applicationId={APP}').get('applicationId'))}")
            return 0
        if not force:
            if live >= due:
                return 0
            if not may_try(due, today):
                return 1
        log(f"rebuilding: switch date {due}, live build {live}")
        rebuild(today)
        log(f"live: build date {build_date(tries=3)}")
        return 0
    except Exception as e:
        reason = str(e) if isinstance(e, RuntimeError) else type(e).__name__
        log(f"FAILED: {reason}")
        if "--toer" not in argv:
            notice("minberegner: nyt byg ved satsskifte FEJLEDE",
                   f"Skiftedato {due}. {reason}. Sitet kan vise gamle satser. Kør ~/bin/minb-aarsskifte.py --nu "
                   f"på web-4; log i ~/.local/state/minb-aarsskifte/run.log.")
        return 1

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
