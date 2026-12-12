#!/usr/bin/env python3
"""Gera HTML responsivo e flexível do relatório de campanhas Meta,
com imagens dos criativos embutidas como base64. Sem estiramento/pixel."""
import os, json, base64
from html import escape

OUT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(OUT, "assets")
d = json.load(open(os.path.join(OUT, "meta-dados.json"), encoding="utf-8"))

NAVY = "#0f172a"
GREEN = "#22c55e"
INK = "#0b1016"
MUTED = "#64748b"
LINE = "#e2e8f0"

def b64(path):
    if not path or not os.path.exists(path):
        return ""
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode()

def money(x):
    try:
        v = float(x)
        return f"R$ {v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    except (TypeError, ValueError):
        return "—"

def pct(x):
    try:
        return f"{float(x):.2f}%"
    except (TypeError, ValueError):
        return "—"

def num(x, dec=0):
    try:
        v = float(x)
        s = f"{v:,.{dec}f}"
        return s.replace(",", "X").replace(".", ",").replace("X", ".")
    except (TypeError, ValueError):
        return "—"

def img_info(path):
    """Retorna (b64, mime, largura, altura) ou (None,None,None,None)."""
    if not path or not os.path.exists(path):
        return None, None, None, None
    b = b64(path)
    ext = os.path.splitext(path)[1].lower()
    mime = "image/jpeg" if ext in (".jpg", ".jpeg") else "image/png"
    try:
        from PIL import Image
        with Image.open(path) as im:
            w, h = im.size
    except Exception:
        w = h = None
    return b, mime, w, h

def img_html(path, max_w=170, max_h=None):
    """IMG com object-fit cover, sem estirar. Se for miniatura (64x64), mostra pequena."""
    b, mime, w, h = img_info(path)
    if not b:
        return '<div class="no-img">sem imagem disponível</div>'
    # Se for thumbnail miniatura (64x64), não esticar: mostrar em tamanho real
    if w and h and w <= 80 and h <= 80:
        return (f'<img src="data:{mime};base64,{b}" width="{w}" height="{h}" '
                f'style="display:block;margin:0 auto;border:1px solid #cbd5e1;border-radius:6px;" '
                f'alt="thumbnail">')
    # Imagem de qualidade: cobrir area controlada sem distorcer
    style = f'max-width:{max_w}px;'
    if max_h:
        style += f' max-height:{max_h}px; object-fit:cover;'
    style += ' display:block; margin:0 auto; border:1px solid #e2e8f0; border-radius:8px;'
    return f'<img src="data:{mime};base64,{b}" style="{style}" alt="criativo">'

def actions_list(actions):
    if not actions:
        return ""
    out = []
    for a in actions:
        at = a.get("action_type", "")
        val = a.get("value", "0")
        out.append(f'<span class="badge">{escape(at)}: {escape(val)}</span>')
    return " ".join(out)

CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
html { font-size: 14px; -webkit-text-size-adjust: 100%; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background: #f1f5f9;
  color: #0b1016;
  line-height: 1.5;
  padding: 12px;
}
@media print {
  body { background: #fff; padding: 0; }
  .no-print { display: none !important; }
  .page-break { break-before: page; }
}
/* Cabeçalho */
.topbar {
  background: #0f172a;
  color: #fff;
  padding: 16px 20px;
  border-radius: 12px 12px 0 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.topbar h1 { font-size: 1.25rem; font-weight: 700; }
.topbar .sub { font-size: 0.8rem; color: #94a3b8; }
/* Resumo */
.resumo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  padding: 16px 20px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}
.resumo .card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 14px;
}
.resumo .card .lbl { font-size: 0.72rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
.resumo .card .val { font-size: 1.25rem; font-weight: 700; margin-top: 4px; }
/* Campanha */
.campanha { background: #fff; margin: 16px 0; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; page-break-inside: auto; }
.campanha .camp-head {
  background: #0f172a;
  color: #fff;
  padding: 14px 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.campanha .camp-head h2 { font-size: 1.05rem; font-weight: 700; }
.campanha .camp-head .tag {
  font-size: 0.7rem; background: #22c55e; color: #022c22;
  padding: 2px 8px; border-radius: 6px; font-weight: 700; white-space: nowrap;
}
.campanha .camp-head .chip {
  font-size: 0.72rem; color: #94a3b8; border: 1px solid #334155;
  padding: 2px 8px; border-radius: 6px; white-space: nowrap;
}
.campanha .camp-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 8px;
  padding: 12px 20px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}
.campanha .camp-meta .cell .k { font-size: 0.72rem; color: #64748b; text-transform: uppercase; }
.campanha .camp-meta .cell .v { font-size: 0.9rem; font-weight: 600; margin-top: 2px; }
/* Métricas linha */
.metricas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
  padding: 12px 20px;
}
.metricas .m { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; }
.metricas .m .k { font-size: 0.7rem; color: #64748b; text-transform: uppercase; }
.metricas .m .v { font-size: 0.92rem; font-weight: 700; margin-top: 2px; }
/* Ad set */
.adset { margin: 14px 20px; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; page-break-inside: avoid; }
.adset .head {
  background: #f1f5f9; padding: 10px 14px; font-weight: 700; font-size: 0.9rem;
  display: flex; justify-content: space-between; align-items: center;
}
.adset .head .st { font-size: 0.72rem; padding: 2px 8px; border-radius: 6px; border: 1px solid #cbd5e1; }
.adset .head .st.active { color: #166534; background: #ecfdf5; border-color: #bbf7d0; }
.adset .head .st.paused { color: #9ca3af; background: #f9fafb; border-color: #e5e7eb; }
.adset .meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 6px;
  padding: 8px 14px;
  font-size: 0.82rem;
  border-bottom: 1px solid #f1f5f9;
}
.adset .meta .cell .k { color: #64748b; text-transform: uppercase; font-size: 0.68rem; }
.adset .meta .cell .v { margin-top: 1px; font-weight: 600; }
/* Anúncio */
.anuncio { border: 1px solid #e2e8f0; border-radius: 10px; margin: 12px 20px; overflow: hidden; page-break-inside: avoid; }
.anuncio .head {
  background: #0f172a; color: #fff; padding: 10px 14px;
  font-weight: 700; font-size: 0.88rem; display: flex; justify-content: space-between; align-items: center;
}
.anuncio .head .st { font-size: 0.68rem; padding: 2px 7px; border-radius: 6px; border: 1px solid #334155; }
.anuncio .head .st.active { color: #34d399; background: #064e3b; border-color: #10b981; }
.anuncio .head .st.paused { color: #94a3b8; background: #1e293b; border-color: #334155; }
.anuncio .body { padding: 12px 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 640px) {
  .anuncio .body { grid-template-columns: 1fr; }
}
.anuncio .col { display: flex; flex-direction: column; gap: 8px; }
.anuncio .row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; font-size: 0.82rem; }
@media (max-width: 640px) {
  .anuncio .row { grid-template-columns: 1fr; }
}
.anuncio .row .k { color: #64748b; text-transform: uppercase; font-size: 0.68rem; }
.anuncio .row .v { font-weight: 600; word-break: break-all; }
.anuncio .txt { grid-column: 1 / -1; font-size: 0.78rem; color: #334155; margin-top: 4px; }
.anuncio .imgs { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px; padding: 10px 14px; border-top: 1px solid #e2e8f0; background: #f8fafc; }
.anuncio .img-wrap { border-radius: 8px; overflow: hidden; background: #fff; border: 1px solid #e2e8f0; display: flex; flex-direction: column; align-items: center; }
.anuncio .img-wrap img { width: 100%; height: auto; display: block; }
.anuncio .img-wrap .leg { font-size: 0.66rem; color: #64748b; padding: 4px 6px; text-align: center; }
.no-img { background: #e2e8f0; color: #94a3b8; font-size: 0.7rem; padding: 10px; border-radius: 6px; text-align: center; border: 1px dashed #cbd5e1; }
.anuncio .met-mini { padding: 8px 14px; background: #fff; border-top: 1px solid #e2e8f0; font-size: 0.78rem; }
.anuncio .met-mini .row { display: flex; justify-content: space-between; padding: 2px 0; font-size: 0.78rem; }
.badge { display: inline-block; font-size: 0.68rem; padding: 1px 6px; border-radius: 4px; background: #e2e8f0; color: #334155; margin-right: 4px; }
.footer { padding: 16px 20px; font-size: 0.72rem; color: #64748b; border-top: 1px solid #e2e8f0; background: #fff; border-radius: 0 0 12px 12px; margin-top: 16px; }
.acoes { margin: 12px 20px 0 20px; font-size: 0.78rem; color: #64748b; }
.thumb-avisos { margin: 12px 20px; padding: 10px 14px; background: #fbfebd; border: 1px solid #fde047; border-radius: 8px; font-size: 0.78rem; color: #713f12; }
"""

# ---------- Agregado ----------
total_spend = 0; total_imp = 0; total_clicks = 0; total_leads = 0; total_reach = 0
n_camps = len(d["campanhas"])
for c in d["campanhas"]:
    ci = c["insights"].get("lifetime", {}) or {}
    total_spend += float(ci.get("spend") or 0)
    total_imp += int(ci.get("impressions") or 0)
    total_clicks += int(ci.get("clicks") or 0)
    total_reach += int(ci.get("reach") or 0)
    for act in (ci.get("actions") or []):
        if act.get("action_type") == "lead":
            total_leads += int(act.get("value") or 0)
cpl = (total_spend / total_leads) if total_leads else 0
ctr = (total_clicks / total_imp * 100) if total_imp else 0
cpm = (total_spend / total_imp * 1000) if total_imp else 0

html = []
html.append("<!DOCTYPE html><html lang='pt-BR'><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'>")
html.append(f"<title>Relatório de Campanhas Meta — Klimadev</title><style>{CSS}</style>")
html.append("</head><body>")

html.append("<div class='topbar'>")
html.append("<h1>Relatório de Campanhas Meta</h1>")
html.append(f"<div class='sub'>Fonte: Meta Graph API v21.0 (somente leitura) &nbsp;|&nbsp; Token: <code>META_ACCESS_TOKEN</code> &nbsp;|&nbsp; Conta: <b>act_432492766252093</b> — Kauã Lima (BRL, America/Sao_Paulo) &nbsp;|&nbsp; Gerado: {d.get('gerado','')}</div>")
html.append("</div>")

html.append("<div class='resumo'>")
html.append(f"<div class='card'><div class='lbl'>Campanhas na conta</div><div class='val'>{n_camps}</div></div>")
html.append(f"<div class='card'><div class='lbl'>Gasto total (lifetime)</div><div class='val'>{money(total_spend)}</div></div>")
html.append(f"<div class='card'><div class='lbl'>Impressões</div><div class='val'>{num(total_imp)}</div></div>")
html.append(f"<div class='card'><div class='lbl'>Alcance (soma)</div><div class='val'>{num(total_reach)}</div></div>")
html.append(f"<div class='card'><div class='lbl'>Cliques (todos)</div><div class='val'>{num(total_clicks)}</div></div>")
html.append(f"<div class='card'><div class='lbl'>Leads (action lead)</div><div class='val'>{total_leads}</div></div>")
html.append(f"<div class='card'><div class='lbl'>CPL aproximado</div><div class='val'>{money(cpl) if total_leads else '—'}</div></div>")
html.append(f"<div class='card'><div class='lbl'>CTR agregado</div><div class='val'>{pct(ctr)}</div></div>")
html.append(f"<div class='card'><div class='lbl'>CPM agregado</div><div class='val'>{money(cpm)}</div></div>")
html.append("</div>")

html.append("<div class='thumb-avisos'>")
html.append("<b>Atenção às imagens:</b> alguns anúncios só retornam <i>thumbnail</i> de 64×64 px via API (o token não tem autorização para ler o <i>image_url</i> completo). Essas miniaturas são exibidas no tamanho real (sem estirar) para não pixelar. Anúncios de vídeo mostram a imagem do próprio vídeo.")
html.append("</div>")

# ---------- Campanhas ----------
for c in d["campanhas"]:
    cp = c["campanha"]
    ci = c["insights"].get("lifetime", {}) or {}
    actions = ci.get("actions") or []
    lead_val = next((a for a in actions if a.get("action_type") == "lead"), None)
    leads = int(lead_val.get("value")) if lead_val else 0
    spend = float(ci.get("spend") or 0)
    imp = int(ci.get("impressions") or 0)
    clk = int(ci.get("clicks") or 0)
    reach = int(ci.get("reach") or 0)
    cpm_v = float(ci.get("cpm") or 0)
    cpc_v = float(ci.get("cpc") or 0)
    ctr_v = float(ci.get("ctr") or 0)
    freq = float(ci.get("frequency") or 0)

    html.append("<div class='campanha'>")
    html.append("<div class='camp-head'>")
    html.append(f"<h2>{escape(cp['name'])}</h2>")
    html.append(f"<span class='tag'>{cp['objective']}</span>")
    html.append(f"<span class='chip'>ID: {cp['id']}</span>")
    html.append(f"<span class='chip'>Status: {cp['status']}</span>")
    inicio = (cp.get("start_time") or "")[:10]
    fim = cp.get("stop_time") or "não definido"
    html.append(f"<span class='chip'>Início: {inicio}</span>")
    html.append(f"<span class='chip'>Fim: {fim}</span>")
    html.append("</div>")

    html.append("<div class='camp-meta'>")
    for k, v in [
        ("Spend (lifetime)", money(spend)),
        ("Impressões", num(imp)),
        ("Alcance", num(reach)),
        ("Frequência", f"{freq:.2f}"),
        ("CPM", money(cpm_v)),
        ("CTR", pct(ctr_v)),
    ]:
        html.append(f"<div class='cell'><div class='k'>{escape(k)}</div><div class='v'>{escape(v)}</div></div>")
    html.append(f"<div class='cell'><div class='k'>Cliques (todos)</div><div class='v'>{num(clk)}</div></div>")
    html.append(f"<div class='cell'><div class='k'>CPC</div><div class='v'>{money(cpc_v)}</div></div>")
    html.append(f"<div class='cell'><div class='k'>Leads (action lead)</div><div class='v'>{leads}</div></div>")
    html.append(f"<div class='cell'><div class='k'>CPL aproximado</div><div class='v'>{money(spend/leads) if leads else '—'}</div></div>")
    if actions:
        html.append(f"<div class='cell' style='grid-column: 1 / -1;'><div class='k'>Todas as ações</div><div class='v'>{actions_list(actions)}</div></div>")
    html.append("</div>")

    # Ad sets
    if c["adsets"]:
        for a in c["adsets"]:
            as_ = a["adset"]
            ai = a["insights"].get("lifetime", {}) or {}
            as_actions = ai.get("actions") or []
            as_leads = sum(int(act.get("value") or 0) for act in as_actions if act.get("action_type") == "lead")
            as_spend = float(ai.get("spend") or 0)
            as_imp = int(ai.get("impressions") or 0)
            as_clk = int(ai.get("clicks") or 0)
            as_ctr = float(ai.get("ctr") or 0)
            as_cpc = float(ai.get("cpc") or 0)
            as_cpm = float(ai.get("cpm") or 0)

            status_cls = "active" if as_.get("status") == "ACTIVE" else "paused"
            html.append("<div class='adset'>")
            html.append(f"<div class='head'><div>{escape(as_['name'])}</div><span class='st {status_cls}'>{as_['status']}</span></div>")
            html.append("<div class='meta'>")
            for k, v in [
                ("Otimização", as_.get("optimization_goal") or "—"),
                ("Cobrança", as_.get("billing_event") or "—"),
                ("Orçamento/dia", money(as_.get("daily_budget") or 0) if as_.get("daily_budget") else "—"),
                ("Spend (lifetime)", money(as_spend)),
                ("Impressões", num(as_imp)),
                ("Cliques", num(as_clk)),
                ("CTR", pct(as_ctr)),
                ("CPC", money(as_cpc)),
                ("CPM", money(as_cpm)),
                ("Leads", str(as_leads)),
                ("CPL aprox.", money(as_spend/as_leads) if as_leads else "—"),
            ]:
                html.append(f"<div class='cell'><div class='k'>{escape(k)}</div><div class='v'>{escape(v)}</div></div>")
            if as_actions:
                html.append(f"<div class='cell' style='grid-column: 1 / -1;'><div class='k'>Ações</div><div class='v'>{actions_list(as_actions)}</div></div>")
            html.append("</div>")

            # Anúncios
            for ad in a["ads"]:
                st_cls = "active" if ad["ad"]["status"] == "ACTIVE" else "paused"
                cr = ad["creative"]
                body = cr.get("body") or ""
                link = cr.get("link_url") or "—"
                cta = cr.get("call_to_action_type") or "—"
                adi = ad["insights"].get("lifetime", {}) or {}
                ad_spend = float(adi.get("spend") or 0)
                ad_imp = int(adi.get("impressions") or 0)
                ad_clk = int(adi.get("clicks") or 0)
                ad_ctr = float(adi.get("ctr") or 0)
                ad_cpc = float(adi.get("cpc") or 0)
                ad_actions = adi.get("actions") or []
                ad_leads = sum(int(act.get("value") or 0) for act in ad_actions if act.get("action_type") == "lead")

                html.append("<div class='anuncio'>")
                html.append(f"<div class='head'><div>{escape(ad['ad']['name'])}</div><span class='st {st_cls}'>{ad['ad']['status']}</span></div>")
                html.append("<div class='body'>")
                html.append("<div class='col'>")
                html.append("<div class='row'><div class='k'>Criativo ID</div><div class='v'>{}</div></div>".format(escape(str(cr.get("id") or "—"))))
                html.append("<div class='row'><div class='k'>CTA</div><div class='v'>{}</div></div>".format(escape(cta)))
                html.append("<div class='row'><div class='k'>Destino (link_url)</div><div class='v'>{}</div></div>".format(escape(link)))
                html.append("<div class='row'><div class='k'>Criado em</div><div class='v'>{}</div></div>".format((ad["ad"].get("created_time") or "")[:16]))
                html.append("<div class='row'><div class='k'>Atualizado em</div><div class='v'>{}</div></div>".format((ad["ad"].get("updated_time") or "")[:16]))
                html.append("</div>")
                html.append("<div class='col'>")
                html.append("<div class='row'><div class='k'>Spend (lifetime)</div><div class='v'>{}</div></div>".format(money(ad_spend)))
                html.append("<div class='row'><div class='k'>Impressões</div><div class='v'>{}</div></div>".format(num(ad_imp)))
                html.append("<div class='row'><div class='k'>Cliques</div><div class='v'>{}</div></div>".format(num(ad_clk)))
                html.append("<div class='row'><div class='k'>CTR</div><div class='v'>{}</div></div>".format(pct(ad_ctr)))
                html.append("<div class='row'><div class='k'>CPC</div><div class='v'>{}</div></div>".format(money(ad_cpc)))
                html.append("<div class='row'><div class='k'>Leads</div><div class='v'>{}</div></div>".format(str(ad_leads)))
                html.append("</div>")
                html.append("</div>")
                if body:
                    html.append(f"<div class='txt'>{escape(body)}</div>")
                # imagens
                if ad["imagens"]:
                    html.append("<div class='imgs'>")
                    for im in ad["imagens"]:
                        html.append("<div class='img-wrap'>")
                        html.append(img_html(im["arquivo"]))
                        tipo = im['tipo']
                        if '64' in str(im.get('arquivo','')) and ('v1' in im.get('arquivo','')):
                            leg_tipo = "thumbnail (64×64)"
                        else:
                            leg_tipo = tipo
                        html.append(f"<div class='leg'>{escape(leg_tipo)} · {escape(os.path.basename(im['arquivo']))}</div>")
                        html.append("</div>")
                    html.append("</div>")
                else:
                    html.append("<div class='imgs'><div class='no-img'>sem imagem de criativo disponível</div></div>")
                # métricas mini
                html.append("<div class='met-mini'>")
                if ad_actions:
                    html.append(f"<div class='row'><div class='k'>Ações</div><div class='v'>{actions_list(ad_actions)}</div></div>")
                html.append("</div>")
                html.append("</div>")
            html.append("</div>")  # adset
    else:
        html.append("<div style='padding:12px 20px; font-size:0.82rem; color:#64748b;'>Sem ad sets retornados pela API (conta atingiu limite de chamadas ou campanha sem ad sets ativos).</div>")

    html.append("</div>")  # campanha

html.append("<div class='footer'>")
html.append("<h3 style='font-size:0.8rem; margin-bottom:6px; color:#0f172a;'>Métricas — o que cada campo significa</h3>")
html.append("<div style='font-size:0.72rem; line-height:1.6;'>")
html.append("<b>Spend:</b> valor gasto (BRL). <b>Impressões:</b> vezes que o anúncio foi exibido. <b>Alcance:</b> pessoas únicas. <b>Frequência:</b> impressões ÷ alcance. <b>CPM:</b> custo por mil impressões. <b>Cliques:</b> total de cliques. <b>CTR:</b> cliques ÷ impressões. <b>CPC:</b> custo médio por clique. <b>Outbound clicks:</b> cliques para destino externo. <b>Leads (action lead):</b> evento de lead. <b>CPL aproximado:</b> spend ÷ leads (cálculo local). <b>whatsapp_click / sample_view / video_play / video_complete:</b> eventos customizados do site; não retornam na API quando valor é zero. <br><br>")
html.append("Conta <b>act_432492766252093</b> atingiu o limite de chamadas da API durante coleta de alguns ad sets/anúncios; blocos podem estar incompletos. Nenhuma alteração foi feita na conta — somente leitura.")
html.append("</div>")
html.append("</div>")

html.append("</body></html>")

path = os.path.join(OUT, "relatorio.html")
open(path, "w", encoding="utf-8").write("".join(html))
print("HTML gerado:", path, f"({len(''.join(html))} chars)")
