#!/usr/bin/env python3
"""Coleta campanhas, ad sets, anúncios, criativos e insights da Meta Graph API,
baixa as imagens dos criativos e gera um PDF organizado por campanha/anúncio."""
import os, sys, json, re, time, requests, shutil
from PIL import Image
from io import BytesIO

TOKEN = os.environ.get("META_ACCESS_TOKEN")
if not TOKEN:
    p = "/etc/omp-meta.env"
    if os.path.exists(p):
        for line in open(p):
            if line.startswith("META_ACCESS_TOKEN="):
                TOKEN = line.split("=", 1)[1].strip()
if not TOKEN:
    sys.exit("META_ACCESS_TOKEN nao encontrado")

BASE = "https://graph.facebook.com/v21.0"
OUT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(OUT, "assets")
os.makedirs(ASSETS, exist_ok=True)

def get(url, params=None):
    params = dict(params or {})
    params["access_token"] = TOKEN
    time.sleep(0.6)
    r = requests.get(url, params=params, timeout=60)
    try:
        return r.status_code, r.json()
    except Exception:
        return r.status_code, {"raw": r.text[:500]}

def paginate(url, params=None):
    out = []
    while url:
        sc, data = get(url, params)
        if sc != 200:
            return out, data
        out += data.get("data", [])
        url = data.get("paging", {}).get("next")
        params = None  # next url already has params
    return out, data

# ---------- entidades ----------
def campanhas():
    return paginate(f"{BASE}/act_432492766252093/campaigns", {
        "fields": "id,name,status,objective,budget_remaining,daily_budget,lifetime_budget,start_time,stop_time,created_time,updated_time"})[0]

def adsets(cid):
    return paginate(f"{BASE}/{cid}/adsets", {
        "fields": "id,name,status,billing_event,optimization_goal,daily_budget,lifetime_budget,start_time,stop_time,targeting"})[0]

def ads(asid):
    return paginate(f"{BASE}/{asid}/ads", {
        "fields": "id,name,status,created_time,updated_time,creative{id,name,body,link_url,image_url,thumbnail_url,object_story_spec,call_to_action_type,instagram_actor_id}"})[0]

def creative(cid):
    sc, data = get(f"{BASE}/{cid}", {
        "fields": "id,name,body,link_url,image_url,thumbnail_url,object_story_spec,call_to_action_type,instagram_actor_id,video_id"})
    return data if sc == 200 else {}

# ---------- insights ----------
INSIGHT_FIELDS = ("spend,impressions,reach,frequency,cpm,clicks,ctr,cpc,"
                  "outbound_clicks,cost_per_outbound_click,actions,action_values,cpp,cost_per_action_type")

def insights(entity_id, preset=None, since=None, until=None):
    params = {"fields": INSIGHT_FIELDS}
    if preset: params["date_preset"] = preset
    if since: params["time_since"] = since
    if until: params["time_until"] = until
    sc, data = get(f"{BASE}/{entity_id}/insights", params)
    if sc != 200:
        return []
    return data.get("data", [])

def actions_map(data):
    m = {}
    for a in data:
        for act in a.get("actions", []) or []:
            m[act.get("action_type")] = act.get("value")
    return m

def safe_num(x, default=0):
    try:
        return float(x)
    except (TypeError, ValueError):
        return default

# ---------- download criativo ----------
def baixar_imagem(url, nome):
    if not url:
        return None
    try:
        r = requests.get(url, timeout=60)
        if r.status_code != 200 or not r.content:
            return None
        path = os.path.join(ASSETS, nome)
        open(path, "wb").write(r.content)
        try:
            im = Image.open(path); im.verify()
            Image.open(path).convert("RGB").save(path.replace(".png", ".jpg") if path.lower().endswith(".png") else path)
        except Exception:
            pass
        return path
    except Exception:
        return None

# ---------- montar relatorio ----------
def main():
    camps = campanhas()
    relatorio = {"campanhas": [], "gerado": "2026-12-08"}

    for c in camps:
        cid = c["id"]
        cnome = c["name"]
        print(f"== Campanha: {cnome} ({cid})")
        cinfo = {"campanha": c, "adsets": []}

        # insights campanha
        c_ins = {}
        for preset in ["lifetime", "last_7d", "last_30d"]:
            if preset == "lifetime":
                d = insights(cid)
            else:
                d = insights(cid, preset=preset)
            c_ins[preset] = d[0] if d else {}
        cinfo["insights"] = c_ins

        asets = adsets(cid)
        for a in asets:
            aid = a["id"]
            anome = a["name"]
            print(f"   - Ad set: {anome} ({aid})")
            ainfo = {"adset": a, "ads": []}
            a_ins = {}
            for preset in ["lifetime", "last_7d", "last_30d"]:
                d = insights(aid, preset=preset) if preset != "lifetime" else insights(aid)
                a_ins[preset] = d[0] if d else {}
            ainfo["insights"] = a_ins

            anuncios = ads(aid)
            for ad in anuncios:
                adid = ad["id"]
                adnome = ad["name"]
                print(f"      * Anuncio: {adnome} ({adid})")
                adinfo = {"ad": ad, "creative": {}, "imagens": [], "insights": {}}

                cre = ad.get("creative", {}) or {}
                cid_ = cre.get("id")
                if cid_:
                    cre_full = creative(cid_)
                    adinfo["creative"] = cre_full
                    # baixar imagem
                    img_url = cre_full.get("image_url") or cre.get("image_url")
                    thumb_url = cre_full.get("thumbnail_url") or cre.get("thumbnail_url")
                    for i, url in enumerate([img_url, thumb_url]):
                        if not url:
                            continue
                        ext = ".jpg"
                        nome = f"creative_{cid_}_v{i}{ext}"
                        path = baixar_imagem(url, nome)
                        if path:
                            adinfo["imagens"].append({"tipo": "image_url" if i == 0 else "thumbnail_url", "url": url, "arquivo": path})

                # insights anuncio
                ad_ins = {}
                for preset in ["lifetime", "last_7d", "last_30d"]:
                    d = insights(adid, preset=preset) if preset != "lifetime" else insights(adid)
                    ad_ins[preset] = d[0] if d else {}
                adinfo["insights"] = ad_ins

                ainfo["ads"].append(adinfo)
            cinfo["adsets"].append(ainfo)
        relatorio["campanhas"].append(cinfo)

    # salvar json bruto
    with open(os.path.join(OUT, "meta-dados.json"), "w", encoding="utf-8") as f:
        json.dump(relatorio, f, ensure_ascii=False, indent=2)
    print("\nJSON salvo:", os.path.join(OUT, "meta-dados.json"))
    print("Imagens baixadas:", len([1 for c in relatorio["campanhas"] for a in c["adsets"] for ad in a["ads"] for _ in ad["imagens"]]))

if __name__ == "__main__":
    main()
