// Statistik SKORIN: akun baru, pengguna aktif dan omzet, dibaca dari Supabase saat tombol Muat diketuk.
// execute_sql dapat mengubah data, jadi ia hanya dipanggil dari tombol, tidak di load().
const M = Modifier, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
// The SKORIN palette (src/index.css): canvas ground, navy ink, light blue band, SKORIN blue accent, yellow button. Dark: charcoal.
const K = { ground: ColorProvider("#F6F7FA", "#1A1A19"), ink: ColorProvider("#0B1B45", "#EEEDE9"), soft: ColorProvider("#46506B", "#CFCDC6"), muted: ColorProvider("#59627A", "#ABA9A2"), box: ColorProvider("#FFFFFF", "#2F2F2C"), line: ColorProvider("#AAB3C5", "#5F5D58"), accent: ColorProvider("#2259BD", "#8DB4F7"), onAccent: ColorProvider("#FFFFFF", "#0B1B45"), track: ColorProvider("#DCE6FA", "#42413D"), band: ColorProvider("#DCE6FA", "#2F2F2C"), onBand: ColorProvider("#0B1B45", "#EEEDE9"), softOnBand: ColorProvider("#3A4566", "#CFCDC6"), markOnBand: ColorProvider("#2259BD", "#8DB4F7"), kuning: ColorProvider("#FFC93C", "#FFC93C"), onKuning: ColorProvider("#0B1B45", "#0B1B45") };
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '\u2E7F' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
// DATES AND COUNTS, from start.js
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const ZONE = "Asia/Jakarta", LOCALE = "id-ID", PROJECT = "aehnismvyxgihmsftane";
// The data's days are WIB days (UTC+7, no summer time): "hari ini" also changes at WIB midnight.
const wibMidnights = (now, n = 3) => Array.from({ length: n }, (_, i) => ({ at: (dayOf(now, ZONE) + i + 1) * DAY - 7 * 3600000 + 1000, state: {} }));
// 7 hari terakhir per hari WIB, tanpa 2 akun pemilik. Hanya angka, tanpa nama atau email.
const SQL = [
  "with o(id) as (values('35d0a61c-1c78-4f34-b558-fb82817a9b7b'::uuid),('07eaf78f-cdaa-4c68-83bf-123ffd4e04d3'::uuid)),",
  "t as (select (now() at time zone 'Asia/Jakarta')::date t),",
  "u as (select id,(created_at at time zone 'Asia/Jakarta')::date d from auth.users where id not in(select id from o)),",
  "a as (select x.user_id,x.d from (select user_id,(coalesce(refreshed_at,updated_at,created_at) at time zone 'Asia/Jakarta')::date d from auth.sessions",
  " union select user_id,(updated_at at time zone 'Asia/Jakarta')::date from user_data",
  " union select user_id,(updated_at at time zone 'Asia/Jakarta')::date from sync_rows",
  " union select user_id,(at at time zone 'Asia/Jakarta')::date from ai_usage",
  " union select id,(last_sign_in_at at time zone 'Asia/Jakarta')::date from auth.users) x join u on u.id=x.user_id),",
  "f as (select (to_timestamp((data->>'finishedAt')::bigint/1000.0) at time zone 'Asia/Jakarta')::date d from user_data where kind='attempts' and not deleted and data ? 'finishedAt' and user_id not in(select id from o)),",
  "p as (select (received_at at time zone 'Asia/Jakarta')::date d,amount from lynk_orders where amount>0 and (user_id is null or user_id not in(select id from o)))",
  "select to_char(g.d,'YYYY-MM-DD') tanggal,(select count(*) from u where u.d=g.d) akun_baru,(select count(distinct user_id) from a where a.d=g.d) aktif,(select count(*) from f where f.d=g.d) tryout_selesai,(select count(*) from p where p.d=g.d) pembelian,(select coalesce(sum(amount),0) from p where p.d=g.d) pendapatan,(select count(*) from u) total_akun,(select count(distinct user_id) from a where a.d>t.t-7) aktif_7_hari",
  "from t,generate_series(t.t-6,t.t,interval '1 day') g(d) order by 1",
].join("\n");

const NF = new Map(), nf = d => { if (!NF.has(d)) NF.set(d, new Intl.NumberFormat(LOCALE, { maximumFractionDigits: d })); return NF.get(d); };
const big = v => (v >= 1e4 ? nf(1).format(v / 1e3) + " rb" : nf(0).format(v));
const rp = v => "Rp" + (v >= 1e9 ? nf(1).format(v / 1e9) + " M" : v >= 1e6 ? nf(1).format(v / 1e6) + " jt" : v >= 1e3 ? nf(v >= 1e5 ? 0 : 1).format(v / 1e3) + " rb" : nf(0).format(v));
const num = v => (typeof v === "number" && isFinite(v) ? v : typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v.trim()) ? +v : null);
// The tool sends {result: "...<untrusted-data-…>[rows]</untrusted-data-…>..."}. Another shape is a failure, never "0".
const textOf = r => { if (typeof r?.data?.result === "string") return r.data.result; if (typeof r?.text !== "string" || !r.text) return null;
  try { const o = JSON.parse(r.text); if (typeof o?.result === "string") return o.result; if (Array.isArray(o)) return r.text; } catch (e) {} return r.text; };
const rowsOf = r => {
  let list = Array.isArray(r?.data) ? r.data : null;
  if (!list) { const t = textOf(r), m = t && t.match(/<untrusted-data-[^>]+>\s*(\[[\s\S]*\])\s*<\/untrusted-data-/); try { list = JSON.parse(m ? m[1] : t); } catch (e) { list = null; } }
  if (!Array.isArray(list)) throw new Error("execute_sql gave another shape");
  const days = list.map(x => ({ d: dayOf(String(x?.tanggal ?? ""), ZONE), baru: num(x?.akun_baru), aktif: num(x?.aktif), selesai: num(x?.tryout_selesai) ?? 0, beli: num(x?.pembelian) ?? 0, rp: num(x?.pendapatan), total: num(x?.total_akun), aktif7: num(x?.aktif_7_hari) }));
  if (!days.length || days.some(x => isNaN(x.d) || x.baru == null || x.aktif == null || x.rp == null)) throw new Error("execute_sql gave rows of another shape");
  return days.sort((a, b) => a.d - b.d).slice(-7);
};

const TONES = [{ bg: K.ground, ink: K.ink, soft: K.soft }, { bg: K.band, ink: K.onBand, soft: K.softOnBand }, { bg: K.accent, ink: K.onAccent, soft: K.onAccent }];
// The SKORIN button: yellow with navy words, in light and dark.
const press = (text, says, onClick, m, size, pad = 12) => Button(m.height(36), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: K.kuning, contentColor: K.onKuning }), contentPadding: PaddingValues({ horizontal: pad }) }, say(text, size, SemiBold, K.onKuning, M.semantics({ contentDescription: says })));

widget = {
  initialState: { days: [], total: null, aktif7: null, at: 0, armed: null }, refreshMinutes: 720,
  actions: {
    // The app can want a second tap (e.confirm) or ask first. Then, and after a no, nothing changes and nothing failed.
    async muat(ctx) {
      const s = ctx.state;
      let r;
      try { r = await connector.call("execute_sql", { project_id: PROJECT, query: SQL }); }
      catch (e) { if (!e.declined) throw e; s.armed = e.confirm ? { until: ctx.now + 20000 } : null; return; }
      if (!r || (!r.text && r.data == null)) return;   // the phone's own check sends nothing back
      const days = rowsOf(r), last = days[days.length - 1];
      s.days = days.map(x => ({ d: x.d, baru: x.baru, aktif: x.aktif, selesai: x.selesai, beli: x.beli, rp: x.rp }));
      s.total = last.total; s.aktif7 = last.aktif7; s.at = ctx.now; s.armed = null;
    },
  },
  // "hari ini" turns into a date after midnight; "Ketuk lagi" goes back after 20 s.
  timeline(ctx) { const a = ctx.state.armed;
    return [a && a.until > ctx.now ? { at: a.until, state: { armed: null } } : null, ...midnights(ctx.now), ...wibMidnights(ctx.now)].filter(Boolean).sort((x, y) => x.at - y.at); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), s = ctx.state, days = Array.isArray(s.days) ? s.days : [], last = days[days.length - 1];
    const small = ctx.size === "small", narrow = W < 250, flat = H < 160, large = ctx.size === "large";
    const armed = !!s.armed && s.armed.until > ctx.now, today = dayOf(ctx.now, ZONE);
    const when = !last ? "" : last.d === today ? "hari ini" : last.d === today - 1 ? "kemarin" : sayDay(last.d, LOCALE, { day: "numeric", month: "short" });
    const sum = k => days.reduce((n, x) => n + (x[k] ?? 0), 0);
    const parts = last ? [
      { name: "Akun baru " + when, short: "Baru " + when, value: big(last.baru), week: "7 hari: " + big(sum("baru")) },
      { name: "Pengguna aktif " + when, short: "Aktif " + when, value: big(last.aktif), week: "7 hari: " + (s.aktif7 == null ? "belum ada" : big(s.aktif7)) },
      { name: "Pendapatan 7 hari", short: "Omzet 7 hari", value: rp(sum("rp")), week: count(sum("beli"), "pembelian", "pembelian") },
    ] : [];
    const clock = s.at ? (dayOf(s.at, ctx.timeZone) === dayOf(ctx.now, ctx.timeZone) ? "" : sayDay(dayOf(s.at, ctx.timeZone), LOCALE, { day: "numeric", month: "short" }) + " ") + formatOf(LOCALE, { hour: "2-digit", minute: "2-digit", timeZone: ctx.timeZone }).format(new Date(s.at)) : "";
    const word = armed ? "Ketuk lagi" : s.at ? "Muat ulang" : "Muat";
    const says = armed ? "Ketuk lagi untuk memuat statistik" : "Muat statistik SKORIN";
    const go = action("muat"), side = !narrow && !large;   // wide: the head beside the 2 other bands
    // The head is band 1, on the ground: the label 20 from the top, the hero under it.
    const label = last ? (narrow ? parts[0].short : parts[0].name) : narrow || side || flat ? "SKORIN" : "Statistik SKORIN";
    const heroText = last ? parts[0].value : ctx.loadError ? "Gagal dimuat" : "Belum dimuat";
    const headRoom = side ? W / 2 - E - 12 : flat ? W - 2 * E - 132 : W - 2 * E;
    const hs = last ? heroSize(heroText, headRoom, flat || H < 180 ? 28 : 34) : flat || H < 200 ? 20 : 28;
    const lines = (text, size, per) => Math.min(2, Math.max(1, Math.ceil(String(text).length * size * per / (headRoom * 0.99))));
    const headH = E + lines(label, 15, 0.55) * 18 + 4 + lines(heroText, hs, last ? 0.6 : 0.55) * Math.ceil(hs * 1.2) + 8;
    const head = m => Column(m, { verticalArrangement: Arrangement.spacedBy(4) },
      say(label, 15, Normal, K.soft, M, { maxLines: 2 }),
      say(heroText, hs, Bold, K.ink, M, { maxLines: last ? 1 : 2, fontFeatureSettings: "tnum" }));
    // ONE row where low: the hero and the button.
    if (flat) return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      head(M.weight(1)), press(word, says, go, M.width(120), 15)));
    // Bands 2 and 3: the band tone and the accent. With no data yet they keep their names, and wait.
    const rest = (last ? parts.slice(1) : [{ name: "Pengguna aktif", short: "Aktif", value: "–" }, { name: "Pendapatan 7 hari", short: "Omzet 7 hari", value: "–" }]).map((p, i) => ({ ...p, i: i + 1 }));
    // stack: name over value (narrow); row: name and week, value at the end.
    const band = (p, room, stack) => { const tone = TONES[p.i], vs = room >= 64 ? 28 : 20;
      if (stack) return Column(M.fillMaxWidth().weight(1).background(tone.bg).padding({ horizontal: E }), { verticalArrangement: Arrangement.spacedBy(2, middle) },
        say(p.short, 13, Normal, tone.soft, M, { maxLines: 2 }), say(p.value, vs, Bold, tone.ink, M, { fontFeatureSettings: "tnum", autoSize: TextAutoSize.StepBased({ minFontSize: 13, maxFontSize: vs }) }),
        p.week && room >= 15 + vs * 1.2 + 17 + 12 ? say(p.week, 13, Normal, tone.soft) : null);
      const full = large && W >= 330, week = p.week && large && room >= 44;
      return Row(M.fillMaxWidth().weight(1).background(tone.bg).padding({ horizontal: E }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, say(full ? p.name : p.short, large ? 15 : 13, Normal, tone.soft), week ? say(p.week, 13, Normal, tone.soft) : null),
        say(p.value, full && room >= 44 ? 28 : 20, Bold, tone.ink, M, { fontFeatureSettings: "tnum" })); };
    // Large: new accounts on each of 7 days, bars on 1 base line; a day with none is a dot. Before the first load: the 7 days, today lit.
    const week = last ? days : Array.from({ length: 7 }, (_, i) => ({ d: today - 6 + i, baru: 0 }));
    const history = h => { const most = Math.max(1, ...week.map(x => x.baru)), bw = Math.min(22, Math.floor((W - 2 * E - 48) / 7)), end = week[week.length - 1].d;
      return Column(M.fillMaxWidth().padding({ horizontal: E, top: 8 }), { verticalArrangement: Arrangement.spacedBy(6) },
        say("Akun baru per hari", 13, Normal, K.soft),
        Row(M.fillMaxWidth().semantics({ contentDescription: last ? "Akun baru per hari: " + week.map(x => sayDay(x.d, LOCALE, { weekday: "long" }) + " " + x.baru).join(", ") : "Belum dimuat" }), { horizontalArrangement: Arrangement.SpaceBetween, verticalAlignment: Alignment.Bottom },
          week.map(x => Column({ horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.spacedBy(4) },
            last ? say(x.baru, 13, SemiBold, K.ink, M, { fontFeatureSettings: "tnum" }) : null,
            Box(M.size(bw, Math.max(bw, x.baru / most * h)).background(x.baru > 0 || (!last && x.d === end) ? K.accent : K.track, CircleShape)),
            say(sayDay(x.d, LOCALE, { weekday: "short" }), 13, Normal, x.d === end ? K.ink : K.muted))))); };
    const meta = say(ctx.loadError && !last ? "Gagal dimuat" : s.at ? "Dimuat " + clock : "Dari Supabase", 13, Normal, K.muted, M.weight(1), { maxLines: 2 });
    let root;
    if (side) {   // wide: head and button on the left, the 2 bands on the right
      const room = H / 2;
      root = Row(M.fillMaxSize(),
        Column(M.weight(1).fillMaxHeight().padding({ start: E, top: E, end: 12, bottom: 8 }), { verticalArrangement: Arrangement.spacedBy(4) },
          head(M), Spacer(M.weight(1)), press(word, says, go, M.fillMaxWidth(), W < 300 ? 13 : 15, 8)),
        Column(M.weight(1).fillMaxHeight(), rest.map(p => band(p, room, true))));
    } else if (large) {   // large: head, 2 bands with their week, the 7 days, then time and button
      const free = H - headH - 52, histH = free - 2 * 56 >= 112 ? 112 : 91, room = (free - histH) / 2;
      root = Column(M.fillMaxSize(), head(M.fillMaxWidth().padding({ horizontal: E, top: E, bottom: 8 })),
        rest.map(p => band(p, room, false)), history(histH > 100 ? 44 : 24),
        Row(M.fillMaxWidth().height(52).padding({ horizontal: E }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, meta, press(word, says, go, M.width(124), 15)));
    } else {   // small: head, aktif where it fits, button. tall: head, the bands that fit, button
      const free = H - 52 - headH, shown = small ? (free >= 40 ? rest.slice(0, 1) : []) : free >= 2 * 56 ? rest : rest.slice(0, 1), room = free / Math.max(1, shown.length);
      root = Column(M.fillMaxSize(), head(M.fillMaxWidth().padding({ horizontal: E, top: E, bottom: 8 })),
        shown.length ? shown.map(p => band(p, room, !small)) : Spacer(M.weight(1)),
        Box(M.fillMaxWidth().height(52).padding({ horizontal: E }), { contentAlignment: Alignment.Center }, press(word, says, go, M.fillMaxWidth(), 13, 8)));
    }
    return Surface({ color: K.ground, contentColor: K.ink }, root);
  },
};
