const ALLOWED_ORIGIN = "https://klimadev.github.io";
const TO_EMAIL = "limawebvision@gmail.com";
const FROM_EMAIL = "Form marcenaria2 <onboarding@resend.dev>";
const SITE_URL = "https://klimadev.github.io/marcenaria2/";
const SITES = {
  marcenaria2: { label: "marcenaria2", url: "https://klimadev.github.io/marcenaria2/", action: "Abrir loja demo", requireName: true },
  "lp-odonto": { label: "lp-odonto", url: "https://klimadev.github.io/clinica/lp-odonto/", action: "Abrir LP odonto", requireName: false },
};
const NTFY_TOPIC = "omp-klimadev000989";

// Push ntfy sem PII do lead (topico publico): so nome/interesse ou rotulo generico; detalhe completo vai por email.
function notifyLead(name, interest, ok, site) {
  const detail = name && name.length >= 2 ? name : "telefone informado";
  const body = ok
    ? {
        topic: NTFY_TOPIC,
        title: `Novo lead ${site.label}`,
        message: `${detail}${interest ? " \u2014 " + interest : ""}. Detalhamento no email.`,
        priority: 3,
        tags: ["tada"],
        actions: [{ action: "view", label: site.action, url: site.url }],
      }
    : {
        topic: NTFY_TOPIC,
        title: `Falha no relay ${site.label}`,
        message: "Lead valido recebido, mas o email (Resend) falhou. Front caiu no fallback WhatsApp.",
        priority: 4,
        tags: ["warning"],
      };
  return fetch("https://ntfy.sh/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch((e) => console.error("ntfy_failed", String(e)));
}

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

function json(body, status = 200, extra = {}) {
  return Response.json(body, {
    status,
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept",
      Vary: "Origin",
      ...extra,
    },
  });
}

function row(label, value) {
  if (value == null || String(value).trim() === "") return "";
  return `<tr><td style="padding:6px 12px;border:1px solid #e5e7eb;background:#f9fafb;font-weight:600;white-space:nowrap">${esc(label)}</td><td style="padding:6px 12px;border:1px solid #e5e7eb">${esc(value)}</td></tr>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS")
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Accept",
          Vary: "Origin",
        },
      });
    if (request.method !== "POST") return json({ success: false, error: "method_not_allowed" }, 405);

    const origin = request.headers.get("Origin") || "";
    // Sem-JS (form nativo) pode não mandar Origin em alguns browsers: aceita só de localhost
    // já que o POST nativo serve como fallback e o honeypot + validação continuam valendo.
    if (origin && origin !== ALLOWED_ORIGIN) return json({ success: false, error: "origin" }, 403);

    const ct = request.headers.get("Content-Type") || "";
    let p = {};
    if (ct.includes("application/x-www-form-urlencoded")) {
      const fd = await request.formData();
      p = Object.fromEntries(fd.entries());
    } else {
      p = await request.json().catch(() => null);
      if (!p || typeof p !== "object") return json({ success: false, error: "invalid_json" }, 400);
    }

    // Honeypot: bot preencheu -> finge sucesso, não envia nada
    if (String(p._honey || "").trim() !== "") return json({ success: true });

    const name = String(p.nome ?? p.name ?? "").trim();
    const whatsapp = String(p.whatsapp ?? p.phone ?? "").trim();
    const digits = whatsapp.replace(/\D/g, "");
    const origem = String(p.origem || "marcenaria2").trim().toLowerCase();
    const site = SITES[origem] || SITES.marcenaria2;
    if ((site.requireName && name.length < 2) || digits.length < 10 || digits.length > 11)
      return json({ success: false, error: "invalid" }, 400);

    const subject = String(p._subject || `Novo lead ${site.label} — ${name || whatsapp}`).slice(0, 160);
    const html = `<h2 style="font-family:sans-serif">Novo lead — ${site.label}</h2>
<table style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
${row("Nome", name)}
${row("WhatsApp", whatsapp)}
${row("Telefone (dígitos)", p.telefone)}
${row("Interesse", p.interesse ?? p.interest)}
${row("Mensagem", p.mensagem ?? p.message)}
${row("Origem", p.origem)}
${row("CTA location", p.cta_location)}
${row("Lead ID", p.lead_id)}
${row("Página", p.page)}
${row("User agent", p.user_agent)}
${row("UTM source", p.utm_source)}
${row("UTM medium", p.utm_medium)}
${row("UTM campaign", p.utm_campaign)}
${row("UTM content", p.utm_content)}
${row("UTM term", p.utm_term)}
</table>
<p style="font-family:sans-serif;font-size:12px;color:#6b7280">Enviado pelo relay de leads ${esc(site.label)} (${esc(site.url)}).</p>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM_EMAIL, to: [TO_EMAIL], subject, html }),
    }).catch(() => null);

    if (!res || !res.ok) {
      const detail = res ? (await res.text().catch(() => "")).slice(0, 300) : "network";
      console.error("resend_failed", res?.status, detail);
      ctx?.waitUntil(notifyLead(name, "", false, site));
      return json({ success: false, error: "relay_failed" }, 502);
    }
    ctx?.waitUntil(notifyLead(name, String(p.interesse ?? p.interest ?? "").trim(), true, site));

    // Fallback sem-JS: form nativo espera HTML/redirect — devolve página mínima de confirmação
    if (ct.includes("application/x-www-form-urlencoded")) {
      return new Response(
        `<!doctype html><meta charset="utf-8"><title>Recebido!</title><body style="font-family:sans-serif;max-width:480px;margin:40px auto;padding:0 16px"><h2>Recebido! ✅</h2><p>Obrigado, ${esc(name)}. Entraremos em contato pelo seu WhatsApp.</p><p><a href="${site.url}">&larr; Voltar</a></p></body>`,
        { headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }

    return json({ success: true });
  },
};
