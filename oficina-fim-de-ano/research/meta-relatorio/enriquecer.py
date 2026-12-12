#!/usr/bin/env python3
"""Enriquece meta-dados.json com ad sets, anuncios, criativos, imagens e insights,
respeitando o rate limit da conta com delay entre chamadas."""
import os, json, time, requests
from PIL import Image

TOKEN = os.environ.get("META_ACCESS_TOKEN")
if not TOKEN:
    for line in open("/etc/omp-meta.env"):
        if line.startswith("META_ACCESS_TOKEN="):
            TOKEN = line.split("=", 1).strip()
BASE = "https://graph.facebook.com/v21.0"
OUT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(OUT, "assets")
DELAY = 1.6  # segundos entre chamadas para respeitar rate limit

def get(url, params=None):
    params = dict(params or {}); params["access_token"] = TOKEN
    time.sleep(DELAY)
    r = requests.get(url, params=params, timeout=60)
    try:
        return r.status_code, r.json()
    except Exception:
        return r.status_code, {"raw": r.text[:300]}

def paginate(url, params=None):
    out = []
    while url:
        sc, data = get(url, params)
        if sc != 200:
            return out, data
        out += data.get("data", [])
        url = data.get("paging", {}).get("next"); params = None
    return out, data

def baixar(url, nome):
    if not url: return None
    try:
        r = requests.get(url, timeout=60)
        if r.status_code != 200 or not r.content: return None
        path = os.path.join(ASSETS, nome)
        open(path, "wb").write(r.content)
        try:
            im = Image.open(path); im.verify()
        except Exception:
            pass
        return path
    except Exception:
        return None

def main():
    d = json.load(open(os.path.join(OUT, "meta-dados.json"), encoding="utf-8"))
    for c in d["campanhas"]:
        cid = c["campanha"]["id"]
        print(f"== {c['campanha']['name']}")
        adsets, err = paginate(f"{BASE}/{cid}/adsets", {
            "fields": "id,name,status,billing_event,optimization_goal,daily_budget,lifetime_budget,start_time,stop_time,targeting"})
        if err and err.get("error"):
            print("   ERRO adsets:", err["error"].get("message")); continue
        c["adsets"] = []
        for a in adsets:
            aid = a["id"]
            print(f"   - {a['name']} ({aid})")
            ainfo = {"adset": a, "ads": []}
            # insights adset
            for preset in ["lifetime", "last_7d", "last_30d"]:
                d2, err2 = get(f"{BASE}/{aid}/insights", {"fields": INSIGHT_FIELDS} if False else {"fields": INSIGHT_FIELDS_AUX}, ) if False else (None, None)
            ainfo["insights"] = {}
            for preset in ["lifetime", "last_7d", "last_30d"]:
                sc, dat = get(f"{BASE}/{aid}/insights", {"fields": INSIGHT_FIELDS})
                if sc == 200 and dat.get("data"):
                    ainfo["insights"][preset] = dat["data"][0]
                else:
                    ainfo["insights"][preset] = {}
            # anuncios
            ads, err2 = paginate(f"{BASE}/{aid}/ads", {
                "fields": "id,name,status,created_time,updated_time,creative{id,name,body,link_url,image_url,thumbnail_url,object_story_spec,call_to_action_type,instagram_actor_id}"})
            if err2 and err2.get("error"):
                print("      ERRO ads:", err2["error"].get("message"))
            for ad in ads:
                adid = ad["id"]
                print(f"      * {ad['name']} ({adid})")
                adinfo = {"ad": ad, "creative": {}, "imagens": [], "insights": {}}
                cre = ad.get("creative", {}) or {}
                cid_ = cre.get("id")
                if cid_:
                    sc, cre_full = get(f"{BASE}/{cid_}", {"fields": "id,name,body,link_url,image_url,thumbnail_url,object_story_spec,call_to_action_type,instagram_actor_id,video_id"})
                    if sc == 200:
                        adinfo["creative"] = cre_full
                        for i, url in enumerate([cre_full.get("image_url"), cre_full.get("thumbnail_url")]):
                            if not url: continue
                            ext = ".jpg"
                            nome = f"creative_{cid_}_v{i}{ext}"
                            path = baixar(url, nome)
                            if path:
                                adinfo["imagens"].append({"tipo": "image_url" if i == 0 else "thumbnail_url", "url": url, "arquivo": path})
                # insights anuncio
                for preset in ["lifetime", "last_7d", "last_30d"]:
                    sc, dat = get(f"{BASE}/{adid}/insights", {"fields": INSIGHT_FIELDS})
                    if sc == 200 and dat.get("data"):
                        adinfo["insights"][preset] = dat["data"][0]
                    else:
                        adinfo["insights"][preset] = {}
                ainfo["ads"].append(adinfo)
            c["adsets"].append(ainfo)
    with open(os.path.join(OUT, "meta-dados.json"), "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
    print("JSON enriquecido salvo.")

INSIGHT_FIELDS_AUX = "spend,impressions,reach,frequency,cpm,clicks,ctr,cpc,outbound_clicks,cost_per_outbound_click,actions,action_values,cpp,cost_per_action_type"
INSIGHT_FIELDS = INSIGHT_FIELDS_AUX

if __name__ == "__main__":
    main()
