#!/usr/bin/env python3
"""
Build Instagram/Facebook captions from the Master List.

One post per business per day, which is how Matt posts: two rooms at the
same venue on the same day share a post and a carousel.

  python3 tools/captions.py            # every room from 626 on
  python3 tools/captions.py 664        # only 664 and later
"""
import json, os, re, sys, urllib.request
from collections import OrderedDict

SHEET = "10iKJWSILOwRHidV_YIuMl2b_ovQsZANcRxsUBHpaS0U"
KEY = "AIzaSyBVewWmBpnJqLrONPTl3Pjm8Lj0S5M_8jY"   # public, read-only, same key the site uses
TAB = "Master List"
TOGETHER_COL = 12                                  # column M

ABBR = {
 "Alabama":"AL","Alaska":"AK","Arizona":"AZ","Arkansas":"AR","California":"CA","Colorado":"CO",
 "Connecticut":"CT","Delaware":"DE","Florida":"FL","Georgia":"GA","Hawaii":"HI","Idaho":"ID",
 "Illinois":"IL","Indiana":"IN","Iowa":"IA","Kansas":"KS","Kentucky":"KY","Louisiana":"LA",
 "Maine":"ME","Maryland":"MD","Massachusetts":"MA","Michigan":"MI","Minnesota":"MN",
 "Mississippi":"MS","Missouri":"MO","Montana":"MT","Nebraska":"NE","Nevada":"NV",
 "New Hampshire":"NH","New Jersey":"NJ","New Mexico":"NM","New York":"NY",
 "North Carolina":"NC","North Dakota":"ND","Ohio":"OH","Oklahoma":"OK","Oregon":"OR",
 "Pennsylvania":"PA","Rhode Island":"RI","South Carolina":"SC","South Dakota":"SD",
 "Tennessee":"TN","Texas":"TX","Utah":"UT","Vermont":"VT","Virginia":"VA","Washington":"WA",
 "West Virginia":"WV","Wisconsin":"WI","Wyoming":"WY","District of Columbia":"DC",
 "Alberta":"AB","British Columbia":"BC","Manitoba":"MB","New Brunswick":"NB",
 "Newfoundland and Labrador":"NL","Nova Scotia":"NS","Ontario":"ON",
 "Prince Edward Island":"PE","Quebec":"QC","Saskatchewan":"SK",
}

def slug(t):
    t = t.lower()
    t = re.sub(r"[^A-Za-z0-9_\s-]", "", t)
    t = re.sub(r"[\s_-]+", "-", t)
    return re.sub(r"^-+|-+$", "", t)

def rating(avg):
    """Never round a real value away: .25 and .75 are genuine half-step averages."""
    try:
        a = float(avg)
    except (TypeError, ValueError):
        return None
    return "%.1f" % a if abs(a*10 - round(a*10)) < 1e-9 else "%.2f" % a

def fetch():
    url = ("https://sheets.googleapis.com/v4/spreadsheets/%s/values/%s!A:Z?key=%s"
           % (SHEET, urllib.parse.quote(TAB), KEY))
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)

def main():
    low = int(sys.argv[1]) if len(sys.argv) > 1 else 626
    rows = fetch()["values"]
    h = rows[0]
    I = {n: h.index(n) for n in ("Room Name","Company","Location","State/Region","Date",
                                 "Time Left","Average Rating","Mike Rating","Matt Rating")}
    recs = []
    for r in rows[1:]:
        def c(n):
            i = I[n]
            return r[i].strip() if i < len(r) and r[i] else ""
        t = r[TOGETHER_COL].strip() if TOGETHER_COL < len(r) and r[TOGETHER_COL] else ""
        if not t.isdigit() or not c("Room Name") or int(t) < low:
            continue
        recs.append(dict(num=int(t), name=c("Room Name"), company=c("Company"),
                         loc=c("Location"), state=c("State/Region"), date=c("Date"),
                         time=c("Time Left"), avg=c("Average Rating"),
                         mike=c("Mike Rating"), matt=c("Matt Rating")))

    groups = OrderedDict()
    for x in sorted(recs, key=lambda z: z["num"]):
        groups.setdefault((x["date"], x["company"]), []).append(x)

    def room_line(x):
        bits = ["#%d" % x["num"], "🧩 %s" % x["name"]]
        v = rating(x["avg"]) if (x["mike"] and x["matt"]) else None
        bits.append("⭐  %s / 5.0" % v if v else "⭐  NA")
        bits.append("⏱️ %s" % (x["time"] or "NA"))
        return " | ".join(bits)

    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "photos")
    for n, ((date, co), rms) in enumerate(groups.items(), 1):
        st = ABBR.get(rms[0]["state"], rms[0]["state"])
        place = ", ".join(p for p in (rms[0]["loc"], st) if p)
        print("=" * 64)
        print("POST %d of %d   —   %d room%s" % (n, len(groups), len(rms),
                                                 "" if len(rms) == 1 else "s"))
        for x in rms:
            fn = "%04d-%s.jpg" % (x["num"], slug(x["name"]))
            print("  attach: %-52s %s" % (fn, "OK" if os.path.exists(os.path.join(here, fn)) else "MISSING"))
        print("-" * 64)
        print("📅 %s" % (date or "?"))
        print("🏢 %s" % (co or "?"))
        print("📍 %s" % place)
        print()
        for x in rms:
            print(room_line(x))
        print()

if __name__ == "__main__":
    import urllib.parse
    main()
