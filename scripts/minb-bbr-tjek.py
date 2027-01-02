#!/usr/bin/env python3
"""Alert when the address lookup on minberegner.dk stops answering.

The page hides a failed lookup on purpose (/api/bbr answers 200 with
{"tilgaengelig": false}), so a dead Datafordeler key is invisible to visitors and to
uptime checks. It was down unnoticed from 25 December 2026 to 2 January 2027. This looks
up one public building, Copenhagen City Hall, and needs both BBR (area, year) and MAT
(plot area) in the answer.

  minb-bbr-tjek.py                alert after two failed runs in a row, and once when it works again
  minb-bbr-tjek.py --toer         look up and print the result, no state and no notice
  minb-bbr-tjek.py --test-varsel  send a test notice through the alert relay

Runs from cron every hour. Needs the relay token in ~/.config/mahope/relay-token.
"""
import datetime as dt
import json
import os
import sys
import urllib.request

URL = os.environ.get("MINB_BBR_URL", "https://minberegner.dk/api/bbr")
BUILDING = "0a3f507a-ec01-32b8-e044-0003ba298018"
RELAY = "http://100.94.252.78:8099/relay/generic"
HOME = os.path.expanduser("~")
STATE = os.path.join(HOME, ".local", "state", "minb-bbr-tjek", "state.json")
FAILURES_BEFORE_NOTICE = 2
HOURS_BETWEEN_NOTICES = 24


def problem():
    """None when BBR and MAT both answer, otherwise what is missing."""
    req = urllib.request.Request(URL, data=json.dumps({"husnummerId": BUILDING}).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": "minb-bbr-tjek"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            svar = json.load(r)
    except Exception as e:
        return f"/api/bbr svarer ikke ({type(e).__name__})"
    if not svar.get("tilgaengelig"):
        return "BBR-opslaget fejler. Oftest er nøglen DATAFORDELER_API_KEY afvist (401)"
    if not svar.get("fundet"):
        return "BBR finder ikke længere prøveadressen"
    if not svar.get("grundareal"):
        return "BBR virker, men matriklen (MAT) giver ikke grundareal"
    return None


def notice(title, text, level):
    with open(os.path.join(HOME, ".config", "mahope", "relay-token"), encoding="utf-8") as f:
        token = f.read().strip()
    body = {"title": title, "text": text, "level": level, "haster": False, "kilde": "web4-minb-bbr"}
    req = urllib.request.Request(RELAY, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "X-Relay-Token": token})
    with urllib.request.urlopen(req, timeout=30) as r:
        print(f"notice sent, relay HTTP {r.status}")


def main(argv):
    if "--test-varsel" in argv:
        notice("Prøve: minberegner.dk adresseopslag", "Dette er kun en prøve af alarmen.", "info")
        return 0
    fejl = problem()
    now = dt.datetime.now(dt.timezone.utc)
    print(f"{now.isoformat(timespec='seconds')} {fejl or 'ok'}")
    if "--toer" in argv:
        return 1 if fejl else 0

    state = {"failures": 0, "notified": None}
    if os.path.exists(STATE):
        with open(STATE, encoding="utf-8") as f:
            state = json.load(f)
    if fejl:
        state["failures"] += 1
        last = state["notified"] and dt.datetime.fromisoformat(state["notified"])
        due = not last or now - last >= dt.timedelta(hours=HOURS_BETWEEN_NOTICES)
        if state["failures"] >= FAILURES_BEFORE_NOTICE and due:
            notice("minberegner.dk: adresseopslaget er nede",
                   f"{fejl}. Siden virker, men udfylder ikke areal og byggeår selv. Se README, \"Adresseopslag\".", "error")
            state["notified"] = now.isoformat()
    else:
        if state["notified"]:
            notice("minberegner.dk: adresseopslaget virker igen", "BBR og matrikel svarer igen.", "info")
        state = {"failures": 0, "notified": None}
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    with open(STATE + ".ny", "w", encoding="utf-8") as f:
        json.dump(state, f)
    os.replace(STATE + ".ny", STATE)
    return 1 if fejl else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
