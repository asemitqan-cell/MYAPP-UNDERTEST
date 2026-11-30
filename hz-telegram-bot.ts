// Supabase Edge Function: hz-telegram   (deploy with --no-verify-jwt)
// بتعمل حاجتين: (1) تربط حساب المورد بتليجرام لما يدوس /start <رمز>  (2) تبعت للمورد رسالة أول ما طلب عرض سعر يتسجّل.
// Secrets: TG_BOT_TOKEN (من BotFather) | TG_WEBHOOK_SECRET (أي نص عشوائي طويل) | HZ_NOTIFY_SECRET (نص عشوائي تاني)
//          TG_OWNER_CHAT_ID (اختياري: رقم شاتك، اكتب /id للبوت يقولك عليه. رسائل العملاء للبوت بتتحوّل لك)
import { createClient } from "npm:@supabase/supabase-js@2";
const env = (k: string) => Deno.env.get(k) ?? "";
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
const api = (m: string, body: unknown) =>
  fetch(`https://api.telegram.org/bot${env("TG_BOT_TOKEN")}/${m}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
const say = (chat_id: number | string, text: string) => api("sendMessage", { chat_id, text, parse_mode: "HTML" });
const h = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const SEC: Record<string, string> = { upvc: "UPVC", furniture: "الموبيليا" };
const ok = (b = "ok") => new Response(b, { status: 200 });

async function onTelegram(u: any) {
  const m = u.message; if (!m || !m.chat) return;
  const chat = m.chat.id, txt = String(m.text ?? "").trim();
  if (txt === "/id") return say(chat, `رقم الشات: <code>${chat}</code>`);
  const st = txt.match(/^\/start\s+([a-f0-9]{24})$/i);
  if (st) {
    const { data } = await db.from("hz_tg_links").select("user_id,token_at").eq("token", st[1]).maybeSingle();
    if (!data || Date.now() - new Date(data.token_at).getTime() > 3600_000)
      return say(chat, "الرابط انتهى. ارجع للتطبيق وادوس «ربط تليجرام» تاني.");
    await db.from("hz_tg_links").update({ chat_id: chat, token: null, linked_at: new Date().toISOString() }).eq("user_id", data.user_id);
    return say(chat, "✅ اتربط حسابك على أفق. أي طلب جديد هيوصلك هنا فورًا.");
  }
  const { data: me } = await db.from("hz_tg_links").select("user_id").eq("chat_id", chat).maybeSingle();
  if (me) return say(chat, "الطلبات بتوصلك هنا. للرد على العميل افتح تطبيق أفق.");
  // عميل بيكلّم البوت: حوّل الرسالة لصاحب المنصة
  const owner = env("TG_OWNER_CHAT_ID");
  if (owner && txt) {
    const who = [m.from?.first_name, m.from?.username ? "@" + m.from.username : ""].filter(Boolean).join(" ");
    await say(owner, `📩 رسالة من عميل (${h(who)}):\n${h(txt)}`);
    return say(chat, "وصلتنا رسالتك وهنرد عليك قريب. اكتب رقم الطلب واسم المورد لو عندك.");
  }
  return say(chat, "أهلًا بك في أفق. للمورّدين: افتح التطبيق وادوس «ربط تليجرام».");
}

async function onRequest(rec: any) {
  const ids: string[] = rec.chosen_provider
    ? [rec.chosen_provider]
    : [...new Set<string>((Array.isArray(rec.quote) ? rec.quote : []).map((q: any) => q.provider_id).filter(Boolean))].slice(0, 20);
  if (!ids.length) return;
  const [links, provs] = await Promise.all([
    db.from("hz_tg_links").select("user_id,chat_id").in("user_id", ids).not("chat_id", "is", null),
    db.from("hz_providers").select("user_id,business_name,full_name").in("user_id", ids),
  ]);
  const name: Record<string, string> = {};
  (provs.data ?? []).forEach((p: any) => (name[p.user_id] = p.business_name || p.full_name || "مورد"));
  const items = (Array.isArray(rec.lines) ? rec.lines : []).slice(0, 8).map((l: any) => `• ${h(l.name)} × ${h(l.qty)}`).join("\n");
  for (const l of links.data ?? []) {
    // بيانات العميل (اسم/تليفون) مش بتتبعت: بتفضل مخفية لحد ما يقبل العرض
    const t = `🔔 <b>طلب جديد على أفق</b>\nرقم الطلب: <b>#${h(rec.req_no ?? String(rec.id).slice(0, 6))}</b>\nالقسم: ${h(SEC[rec.section] ?? rec.section)}\nالمطلوب منه: ${h(name[l.user_id])}\n${items}` +
      (rec.city ? `\nالمدينة: ${h(rec.city)}` : "") + (rec.budget ? `\nالميزانية: ${h(rec.budget)}` : "") + "\n\nافتح تطبيق أفق للرد.";
    await say(l.chat_id, t);
  }
}

Deno.serve(async (req) => {
  try {
    if (req.headers.get("x-telegram-bot-api-secret-token") && req.headers.get("x-telegram-bot-api-secret-token") === env("TG_WEBHOOK_SECRET")) {
      await onTelegram(await req.json()); return ok();
    }
    if (req.headers.get("x-hz-secret") && req.headers.get("x-hz-secret") === env("HZ_NOTIFY_SECRET")) {
      const b = await req.json(); if (b?.record) await onRequest(b.record); return ok();
    }
    return new Response("forbidden", { status: 403 });
  } catch (e) { console.error(e); return ok(); }
});
