#!/usr/bin/env python3
"""Gera PDF organizado por campanha com criativos baixados e todas as metricas."""
import os, json
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer,
                                Image, Table, TableStyle, PageBreak, KeepTogether, HRFlowable)

OUT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(OUT, "assets")
d = json.load(open(os.path.join(OUT, "meta-dados.json"), encoding="utf-8"))

NAVY = colors.HexColor("#0f172a")
GREEN = colors.HexColor("#22c55e")
MUTED = colors.HexColor("#64748b")
LINE = colors.HexColor("#e2e8f0")
INK = colors.HexColor("#0b1016")

def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9, leading=12.5, textColor=INK, alignment=TA_LEFT)
    base.update(kw)
    return ParagraphStyle(name, **base)

S = {
 "title": st("title", fontName="Helvetica-Bold", fontSize=20, leading=24, textColor=colors.white),
 "subtitle": st("subtitle", fontSize=10.5, leading=14, textColor=colors.HexColor("#cbd5e1")),
 "h1": st("h1", fontName="Helvetica-Bold", fontSize=13, leading=16, textColor=NAVY, spaceAfter=4),
 "h2": st("h2", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=NAVY, spaceBefore=8, spaceAfter=3),
 "body": st("body", fontSize=9, leading=12.5),
 "cell": st("cell", fontSize=8, leading=10.5),
 "cellb": st("cellb", fontName="Helvetica-Bold", fontSize=8, leading=10.5),
 "cellw": st("cellw", fontName="Helvetica-Bold", fontSize=8, leading=10.5, textColor=colors.white),
 "meta": st("meta", fontSize=8.5, leading=11.5, textColor=MUTED),
 "note": st("note", fontSize=7.5, leading=10, textColor=MUTED),
}

def P(txt, style="body"): return Paragraph(txt, S[style])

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

def img_cell(path, w=44*mm):
    if not path or not os.path.exists(path):
        return P("sem imagem", "cell")
    try:
        im = Image(path, width=w, height=w * 0.56)
        return im
    except Exception:
        return P("sem imagem", "cell")

def build():
    doc = BaseDocTemplate(os.path.join(OUT, "Relatorio_Campanhas_Meta.pdf"),
                          pagesize=A4,
                          leftMargin=14*mm, rightMargin=14*mm,
                          topMargin=14*mm, bottomMargin=14*mm,
                          title="Relatorio de Campanhas Meta",
                          author="Klimadev")

    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f")

    def header(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(NAVY)
        canvas.rect(0, A4[1]-26*mm, A4[0], 26*mm, stroke=0, fill=1)
        canvas.setFillColor(colors.white)
        canvas.setFont("Helvetica-Bold", 13)
        canvas.drawString(14*mm, A4[1]-14*mm, "Relatorio de Campanhas Meta — Ads Manager")
        canvas.setFont("Helvetica", 8.5)
        canvas.drawString(14*mm, A4[1]-20*mm, "Fonte: Meta Graph API v21.0 (somente leitura)  |  Token: META_ACCESS_TOKEN  |  Conta: act_432492766252093 (Kauã Lima, BRL)")
        canvas.drawRightString(A4[0]-14*mm, A4[1]-14*mm, "Klimadev · " + d.get("gerado",""))
        canvas.setStrokeColor(LINE); canvas.setLineWidth(0.5)
        canvas.line(14*mm, 12*mm, A4[0]-14*mm, 12*mm)
        canvas.setFillColor(MUTED); canvas.setFont("Helvetica", 7)
        canvas.drawString(14*mm, 8*mm, "Todas as métricas são valores lidos diretamente da Meta Graph API. Métricas derivadas (CPL, custo/LPV) são cálculos locais.")
        canvas.restoreState()

    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=header)])
    story = []

    # ---------- Resumo ----------
    story.append(P("Resumo executivo", "h1"))
    story.append(HRFlowable(width="100%", thickness=0.7, color=LINE, spaceAfter=6))
    total_spend = 0; total_imp = 0; total_clicks = 0; total_leads = 0; n_camps = 0
    for c in d["campanhas"]:
        ci = c["insights"].get("lifetime", {}) or {}
        total_spend += float(ci.get("spend") or 0)
        total_imp += int(ci.get("impressions") or 0)
        total_clicks += int(ci.get("clicks") or 0)
        for act in (ci.get("actions") or []):
            if act.get("action_type") == "lead":
                total_leads += int(act.get("value") or 0)
        n_camps += 1

    resumo = [
        [P("Campanhas na conta", "cellw"), P(str(n_camps), "cellw"),
         P("Gasto total (lifetime)", "cellw"), P(money(total_spend), "cellw")],
        [P("Impressões", "cellw"), P(num(total_imp), "cellw"),
         P("Cliques (todos)", "cellw"), P(num(total_clicks), "cellw")],
        [P("Alcance aproximado (soma)", "cellw"), P("—", "cellw"),
         P("Leads (action lead)", "cellw"), P(str(total_leads), "cellw")],
    ]
    t = Table(resumo, colWidths=[42*mm, 26*mm, 46*mm, 26*mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), NAVY),
        ("TEXTCOLOR", (0,0), (-1,-1), colors.white),
        ("GRID", (0,0), (-1,-1), 0.4, colors.HexColor("#1e293b")),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 4), ("BOTTOMPADDING", (0,0), (-1,-1), 4),
    ]))
    story.append(t)
    story.append(Spacer(1, 6))

    cpl = (total_spend / total_leads) if total_leads else 0
    cpl_txt = money(cpl) if total_leads else "sem leads"
    story.append(P(f"CPL agregado aproximado (gasto ÷ leads): <b>{cpl_txt}</b>. "
                   f"CTR agregado aproximado: <b>{pct((total_clicks/total_imp*100) if total_imp else 0)}</b>. "
                   f"CPM agregado aproximado: <b>{money((total_spend/total_imp*1000) if total_imp else 0)}</b>.", "body"))
    story.append(Spacer(1, 8))

    # ---------- Campanhas ----------
    story.append(P("Detalhamento por campanha", "h1"))
    story.append(HRFlowable(width="100%", thickness=0.7, color=LINE, spaceAfter=6))

    for c in d["campanhas"]:
        cp = c["campanha"]
        ci = (c["insights"].get("lifetime") or {})
        actions = ci.get("actions") or []
        lead_val = next((a for a in actions if a.get("action_type") == "lead"), None)
        leads = int(lead_val.get("value")) if lead_val else 0
        spend = float(ci.get("spend") or 0)
        imp = int(ci.get("impressions") or 0)
        clk = int(ci.get("clicks") or 0)
        reach = int(ci.get("reach") or 0)
        cpm = float(ci.get("cpm") or 0)
        cpc = float(ci.get("cpc") or 0)
        ctr = float(ci.get("ctr") or 0)
        freq = float(ci.get("frequency") or 0)

        block = []
        block.append(P(f"{cp['name']}  <font size='8' color='#64748b'>({cp['id']})</font>", "h1"))
        block.append(HRFlowable(width="100%", thickness=0.6, color=LINE, spaceAfter=4))

        meta_tab = [
            [P("ID", "cellb"), P(cp["id"], "cell"),
             P("Status", "cellb"), P(cp["status"], "cell")],
            [P("Objetivo", "cellb"), P(cp["objective"], "cell"),
             P("Orçamento campanha", "cellb"), P(cp.get("budget_remaining") or "—", "cell")],
            [P("Início", "cellb"), P((cp.get("start_time") or "")[:10], "cell"),
             P("Fim", "cellb"), P(cp.get("stop_time") or "não definido", "cell")],
            [P("Criado em", "cellb"), P((cp.get("created_time") or "")[:16], "cell"),
             P("Atualizado em", "cellb"), P((cp.get("updated_time") or "")[:16], "cell")],
        ]
        mt = Table(meta_tab, colWidths=[26*mm, 52*mm, 26*mm, 36*mm])
        mt.setStyle(TableStyle([
            ("GRID", (0,0), (-1,-1), 0.4, LINE),
            ("BACKGROUND", (0,0), (0,-1), colors.HexColor("#f1f5f9")),
            ("BACKGROUND", (2,0), (2,-1), colors.HexColor("#f1f5f9")),
            ("VALIGN", (0,0), (-1,-1), "TOP"),
            ("TOPPADDING", (0,0), (-1,-1), 2.5), ("BOTTOMPADDING", (0,0), (-1,-1), 2.5),
            ("LEFTPADDING", (0,0), (-1,-1), 4), ("RIGHTPADDING", (0,0), (-1,-1), 4),
        ]))
        block.append(mt)
        block.append(Spacer(1, 5))

        # métricas campanha
        met_row = [
            [P("Métrica", "cellw"), P("Valor", "cellw"), P("Métrica", "cellw"), P("Valor", "cellw")],
            [P("Spend (lifetime)", "cell"), P(money(spend), "cell"),
             P("Impressões", "cell"), P(num(imp), "cell")],
            [P("Alcance", "cell"), P(num(reach), "cell"),
             P("Frequência", "cell"), P(f"{freq:.2f}", "cell")],
            [P("CPM", "cell"), P(money(cpm), "cell"),
             P("CTR", "cell"), P(pct(ctr), "cell")],
            [P("Cliques (todos)", "cell"), P(num(clk), "cell"),
             P("CPC", "cell"), P(money(cpc), "cell")],
            [P("Leads (action lead)", "cell"), P(str(leads), "cell"),
             P("CPL aproximado", "cell"), P(money(spend/leads) if leads else "—", "cell")],
        ]
        mt2 = Table(met_row, colWidths=[34*mm, 30*mm, 34*mm, 30*mm])
        mt2.setStyle(TableStyle([
            ("GRID", (0,0), (-1,-1), 0.4, LINE),
            ("BACKGROUND", (0,0), (-1,0), NAVY),
            ("TEXTCOLOR", (0,0), (-1,0), colors.white),
            ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, colors.HexColor("#f8fafc")]),
            ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
            ("TOPPADDING", (0,0), (-1,-1), 2.5), ("BOTTOMPADDING", (0,0), (-1,-1), 2.5),
            ("LEFTPADDING", (0,0), (-1,-1), 4), ("RIGHTPADDING", (0,0), (-1,-1), 4),
        ]))
        block.append(mt2)
        block.append(Spacer(1, 7))

        # ad sets e anuncios (se houver)
        if c["adsets"]:
            block.append(P("Ad sets e anúncios", "h2"))
            for a in c["adsets"]:
                as_ = a["adset"]
                as_spend = 0; as_imp = 0; as_clk = 0; as_leads = 0
                ai = (a["insights"].get("lifetime") or {})
                try: as_spend = float(ai.get("spend") or 0)
                except: pass
                try: as_imp = int(ai.get("impressions") or 0)
                except: pass
                try: as_clk = int(ai.get("clicks") or 0)
                except: pass
                for act in (ai.get("actions") or []):
                    if act.get("action_type") == "lead": as_leads += int(act.get("value") or 0)

                asb = []
                asb.append(P(f"Ad set: {as_['name']}  <font size='8' color='#64748b'>({as_['id']})</font>", "h2"))
                asmeta = [
                    [P("Status", "cellb"), P(as_["status"], "cell"),
                     P("Otimização", "cellb"), P(as_.get("optimization_goal") or "—", "cell")],
                    [P("Evento de cobrança", "cellb"), P(as_.get("billing_event") or "—", "cell"),
                     P("Orçamento/dia", "cell"), P(money(as_.get("daily_budget") or 0) if as_.get("daily_budget") else "—", "cell")],
                    [P("Spend (lifetime)", "cellb"), P(money(as_spend), "cell"),
                     P("Impressões", "cell"), P(num(as_imp), "cell")],
                ]
                amt = Table(asmeta, colWidths=[30*mm, 46*mm, 26*mm, 36*mm])
                amt.setStyle(TableStyle([
                    ("GRID", (0,0), (-1,-1), 0.4, LINE),
                    ("BACKGROUND", (0,0), (0,-1), colors.HexColor("#f1f5f9")),
                    ("BACKGROUND", (2,0), (2,-1), colors.HexColor("#f1f5f9")),
                    ("VALIGN", (0,0), (-1,-1), "TOP"),
                    ("TOPPADDING", (0,0), (-1,-1), 2.5), ("BOTTOMPADDING", (0,0), (-1,-1), 2.5),
                    ("LEFTPADDING", (0,0), (-1,-1), 4), ("RIGHTPADDING", (0,0), (-1,-1), 4),
                ]))
                asb.append(amt)
                asb.append(Spacer(1, 4))

                for ad in a["ads"]:
                    adb = []
                    adb.append(P(f"Anúncio: {ad['ad']['name']}  <font size='8' color='#64748b'>({ad['ad']['id']})</font>", "h2"))
                    cr = ad["creative"]
                    body = cr.get("body") or ""
                    link = cr.get("link_url") or "—"
                    cta = cr.get("call_to_action_type") or "—"
                    admeta = [
                        [P("Status", "cellb"), P(ad["ad"]["status"], "cell"),
                         P("CTA", "cellb"), P(cta, "cell")],
                        [P("Criativo ID", "cellb"), P(cr.get("id") or "—", "cell"),
                         P("Destino (link_url)", "cell"), P(link, "cell")],
                        [P("Texto do anúncio (body)", "cellb"), P("", "cell")],
                    ]
                    adt = Table(admeta, colWidths=[30*mm, 46*mm, 26*mm, 36*mm])
                    adt.setStyle(TableStyle([
                        ("GRID", (0,0), (-1,-1), 0.4, LINE),
                        ("BACKGROUND", (0,0), (0,-1), colors.HexColor("#f1f5f9")),
                        ("BACKGROUND", (2,0), (2,-1), colors.HexColor("#f1f5f9")),
                        ("VALIGN", (0,0), (-1,-1), "TOP"),
                        ("TOPPADDING", (0,0), (-1,-1), 2.5), ("BOTTOMPADDING", (0,0), (-1,-1), 2.5),
                        ("LEFTPADDING", (0,0), (-1,-1), 4), ("RIGHTPADDING", (0,0), (-1,-1), 4),
                    ]))
                    adb.append(adt)
                    adb.append(P(f"<font size='7.5' color='#334155'>{body}</font>", "body"))
                    adb.append(Spacer(1, 3))

                    # imagens do criativo (lado a lado)
                    imgs = ad["imagens"]
                    if imgs:
                        row = []
                        for im in imgs:
                            row.append(img_cell(im["arquivo"], w=42*mm))
                            row.append(P(f"<font size='6.5' color='#64748b'>{im['tipo']}<br/>{os.path.basename(im['arquivo'])}</font>", "cell"))
                        it = Table([row], colWidths=[44*mm, 22*mm] * (len(imgs)//2 if len(imgs)%2==0 else len(imgs)))
                        # ajuste simples: uma coluna por imagem+legenda
                        it = Table([[img_cell(im["arquivo"], w=40*mm),
                                     P(f"<font size='6.5' color='#64748b'>{im['tipo']}<br/>{os.path.basename(im['arquivo'])}</font>", "cell")] for im in imgs],
                                   colWidths=[44*mm, 94*mm])
                        it.setStyle(TableStyle([
                            ("VALIGN", (0,0), (-1,-1), "TOP"),
                            ("TOPPADDING", (0,0), (-1,-1), 2), ("BOTTOMPADDING", (0,0), (-1,-1), 2),
                        ]))
                        adb.append(it)
                    else:
                        adb.append(P("sem imagem de criativo disponível (sem image_url/thumbnail_url ou erro de autorização)", "note"))

                    # insights do anúncio
                    adi = (ad["insights"].get("lifetime") or {})
                    if any(k in adi for k in ("spend","impressions","clicks")):
                        adb.append(P("Métricas do anúncio (lifetime)", "cellb"))
                        amrow = [
                            [P("Spend", "cell"), P(money(float(adi.get("spend") or 0)), "cell"),
                             P("Impressões", "cell"), P(num(int(adi.get("impressions") or 0)), "cell")],
                            [P("Cliques", "cell"), P(num(int(adi.get("clicks") or 0)), "cell"),
                             P("CTR", "cell"), P(pct(float(adi.get("ctr") or 0)), "cell")],
                            [P("CPC", "cell"), P(money(float(adi.get("cpc") or 0)), "cell")],
                        ]
                        amt2 = Table(amrow, colWidths=[24*mm, 30*mm, 24*mm, 60*mm])
                        amt2.setStyle(TableStyle([
                            ("GRID", (0,0), (-1,-1), 0.4, LINE),
                            ("BACKGROUND", (0,0), (0,-1), colors.HexColor("#eef2f7")),
                            ("BACKGROUND", (2,0), (2,-1), colors.HexColor("#eef2f7")),
                            ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
                            ("TOPPADDING", (0,0), (-1,-1), 2), ("BOTTOMPADDING", (0,0), (-1,-1), 2),
                            ("LEFTPADDING", (0,0), (-1,-1), 4), ("RIGHTPADDING", (0,0), (-1,-1), 4),
                        ]))
                        adb.append(amt2)
                        adb.append(Spacer(1, 4))

                    asb.append(KeepTogether(adb))
                    asb.append(Spacer(1, 5))
                block.append(KeepTogether(asb))
                block.append(Spacer(1, 6))
        else:
            block.append(P("Sem ad sets retornados pela API (conta atingiu limite de chamadas ou campanha sem ad sets ativos).", "note"))

        story.append(KeepTogether(block))
        story.append(PageBreak())

    # ---------- Metricas documentadas ----------
    story.append(P("Metrica por metrica — o que cada campo significa", "h1"))
    story.append(HRFlowable(width="100%", thickness=0.7, color=LINE, spaceAfter=6))
    metrica_rows = [
        [P("Métrica", "cellw"), P("Significado", "cellw")],
        [P("Spend", "cell"), P("Valor total gasto na campanha/anúncio no período (BRL).", "cell")],
        [P("Impressões", "cell"), P("Número de vezes que o anúncio foi exibido.", "cell")],
        [P("Alcance (reach)", "cell"), P("Número de pessoas únicas que viram o anúncio.", "cell")],
        [P("Frequência", "cell"), P("Número médio de vezes que cada pessoa viu o anúncio (impressões ÷ alcance).", "cell")],
        [P("CPM", "cell"), P("Custo por mil impressões = spend ÷ impressões × 1000.", "cell")],
        [P("Cliques (todos)", "cell"), P("Total de cliques no anúncio (inclui reações, comentários, compartilhamentos e cliques de saída).", "cell")],
        [P("CTR", "cell"), P("Taxa de cliques = cliques ÷ impressões.", "cell")],
        [P("CPC", "cell"), P("Custo médio por clique = spend ÷ cliques.", "cell")],
        [P("Outbound clicks", "cell"), P("Cliques que saem do Facebook/Instagram para um destino externo (site, WhatsApp).", "cell")],
        [P("Leads (action lead)", "cell"), P("Evento de lead capturado via pixel/CAPI ou formulário instantâneo.", "cell")],
        [P("CPL aproximado", "cell"), P("Custo por lead aproximado = spend ÷ leads. Cálculo local, não campo da API.", "cell")],
        [P("Landing Page View", "cell"), P("Visualização de página de destino após clique. Campo não direto na v21.0; lido via actions (action_type landing_page_view).", "cell")],
        [P("whatsapp_click / sample_view / video_play / video_complete", "cell"), P("Eventos customizados rastreados no site via fbq('trackCustom', …). Não retornam na API quando o valor é zero (omitidos).", "cell")],
    ]
    mt3 = Table(metrica_rows, colWidths=[44*mm, 96*mm], repeatRows=1)
    mt3.setStyle(TableStyle([
        ("GRID", (0,0), (-1,-1), 0.4, LINE),
        ("BACKGROUND", (0,0), (-1,0), NAVY),
        ("TEXTCOLOR", (0,0), (-1,0), colors.white),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, colors.HexColor("#f8fafc")]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 3), ("BOTTOMPADDING", (0,0), (-1,-1), 3),
        ("LEFTPADDING", (0,0), (-1,-1), 4), ("RIGHTPADDING", (0,0), (-1,-1), 4),
    ]))
    story.append(mt3)
    story.append(Spacer(1, 8))
    story.append(P("Observações: a conta act_432492766252093 atingiu o limite de chamadas da API durante a coleta de ad sets/anúncios; "
                   "alguns blocos podem estar incompletos. Nenhuma alteração foi feita na conta — somente leitura. "
                   "Imagens dos criativos baixadas diretamente das URLs image_url/thumbnail_url da Graph API.", "note"))

    doc.build(story)
    print("PDF gerado:", os.path.join(OUT, "Relatorio_Campanhas_Meta.pdf"))

if __name__ == "__main__":
    build()
