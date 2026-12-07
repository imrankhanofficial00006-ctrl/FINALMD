// cr: Abdul MD
// lib/railway-server.js — Abdul MD 3D Effects & Elements Multi-Server Pairing Portal (0-50 Slots) + ForceJoin + Owner Menu
'use strict'

const http = require('http')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const config = require('../config.js')
const referral = require('./referral.js')
const subbot = require('./subbot.js')
const pairverify = require('./pairverify.js')
const forcejoin = require('./forcejoin.js')
const botcustom = require('./botcustom.js')
const menuflow = require('./menuflow.js')

const OWNER_MENU_PASSWORD = process.env.OWNER_MENU_PASSWORD || ('AmD9!' + require('crypto').randomBytes(12).toString('base64url'))
if (!process.env.OWNER_MENU_PASSWORD) console.log(`[WEB] OWNER_MENU_PASSWORD set nahi hai. Temporary strong password: ${OWNER_MENU_PASSWORD}`)
global.__ownerMenuPassword = OWNER_MENU_PASSWORD
let started = false

function readBody(req, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve) => {
    const cl = Number(req.headers['content-length'] || 0)
    if (Number.isFinite(cl) && cl > maxBytes) {
      req.resume()
      return resolve({ __tooLarge: true })
    }
    const chunks = []
    let size = 0
    let done = false
    req.on('data', (c) => {
      if (done) return
      size += c.length
      if (size > maxBytes) {
        done = true
        req.resume()
        return resolve({ __tooLarge: true })
      }
      chunks.push(c)
    })
    req.on('end', () => {
      if (done) return
      done = true
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
        resolve(parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {})
      } catch {
        resolve({})
      }
    })
    req.on('error', () => { if (!done) { done = true; resolve({}) } })
  })
}

function safePwEq(a, b) {
  if (!a || !b) return false
  const ha = crypto.createHash('sha256').update(String(a)).digest()
  const hb = crypto.createHash('sha256').update(String(b)).digest()
  return crypto.timingSafeEqual(ha, hb)
}

function isAuthed(req, body) {
  try {
    const wa = require('./webadmin.js')
    if (typeof wa.getSession === 'function' && wa.getSession(req)) return true
    const pass = String(req.headers['x-admin-pass'] || body?.password || '').trim()
    if (!pass) return false
    return wa.checkPw(pass)
  } catch {
    const pass = String(req.headers['x-admin-pass'] || body?.password || '').trim()
    return safePwEq(pass, OWNER_MENU_PASSWORD)
  }
}

function escHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))
}

function startRailwayServer() {
  if (started) return
  started = true
  const port = parseInt(process.env.PORT || '3000', 10)

  const server = http.createServer(async (req, res) => {
    try {
    let urlObj
    try { urlObj = new URL(req.url, `http://localhost:${port}`) } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ ok: false, error: 'Malformed URL' }))
    }
    const pathname = urlObj.pathname
    pairverify.rememberOriginFromReq(req)
    try { if (await require('./webadmin.js').handle(req, res, urlObj)) return } catch (e) { console.log('[WEBADMIN]', e.message) }

    // ---- ENHANCED SHORT VERIFICATION REDIRECT LINK (/v, /v/<phone>, /verify, /s<OWNER_NUMBER>) ----
    const ownerSlug = 's' + pairverify.getOwnerVerifyNumber()
    if (
      pathname === '/v' ||
      pathname === '/verify' ||
      pathname === '/' + ownerSlug ||
      pathname.startsWith('/v/') ||
      pathname.startsWith('/verify/') ||
      pathname.startsWith('/' + ownerSlug + '/')
    ) {
      const parts = pathname.split('/').filter(Boolean)
      const pathPhone = parts.length >= 2 ? parts[1] : ''
      const qPhone = urlObj.searchParams.get('phone') || urlObj.searchParams.get('u') || ''
      const targetPhone = config.toDigits(pathPhone || qPhone)
      const waTarget = pairverify.getWaRedirectUrl(targetPhone)
      const waDeep = pairverify.getWaDeepLink(targetPhone)
      const prefillMsg = pairverify.buildPrefillText(targetPhone)
      const ownerNumDisp = pairverify.getOwnerVerifyNumber()
      const botLabel = escHtml(botcustom.st.data.botname || config.botName || 'Abdul MD')

      // Direct HTTP 302 if explicitly requested (?raw=1)
      if (urlObj.searchParams.get('raw') === '1') {
        res.writeHead(302, { Location: waTarget, 'Cache-Control': 'no-store' })
        return res.end()
      }

      // Smart OG Preview + Ultra-Fast Mobile/Desktop Auto-Redirect Page
      const ua = String(req.headers['user-agent'] || '')
      const isPreviewBot = /WhatsApp|TelegramBot|facebookexternalhit|Twitterbot|Slackbot|Discordbot/i.test(ua)
      const redirectHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>${botLabel} — Instant WhatsApp Verification</title>
      <meta property="og:title" content="🔐 ${botLabel} — Verify Your WhatsApp Number">
      <meta property="og:description" content="Click to open Owner WhatsApp (+${escHtml(ownerNumDisp)}) with pre-filled VERIFY message and unlock your bot automatically.">
      <meta property="og:type" content="website">
      ${isPreviewBot ? '' : `<meta http-equiv="refresh" content="1;url=${escHtml(waTarget)}">`}
      <style>
        *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
        body{margin:0;min-height:100vh;background:radial-gradient(circle at top,#0d2a3d,#040814 70%);color:#f8fafc;display:flex;align-items:center;justify-content:center;padding:20px;}
        .box{max-width:430px;width:100%;background:rgba(10,18,36,0.88);border:1px solid rgba(16,185,129,0.42);border-radius:24px;padding:28px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.7),0 0 36px rgba(26,111,232,0.12);}
        .pill{display:inline-block;padding:5px 12px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:1px;background:rgba(26,111,232,0.08);color:#1a6fe8;border:1px solid rgba(16,185,129,0.4);}
        h1{margin:14px 0 8px;font-size:23px;font-weight:900;background:linear-gradient(90deg,#34d399,#fbbf24);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
        p{margin:0 0 16px;font-size:13px;color:#0d1b3e;line-height:1.5;}
        .msg{background:rgba(2,6,23,0.85);border:1px dashed rgba(26,111,232,0.4);border-radius:12px;padding:12px;font-family:monospace;font-size:15px;font-weight:800;color:#1a6fe8;margin-bottom:16px;user-select:all;}
        .btn{display:block;width:100%;padding:14px;border-radius:14px;text-decoration:none;font-weight:900;font-size:15px;color:#020617;background:linear-gradient(135deg,#10b981,#fbbf24);box-shadow:0 10px 26px rgba(26,111,232,0.3);margin-bottom:10px;}
        .btn2{display:block;width:100%;padding:11px;border-radius:12px;text-decoration:none;font-weight:700;font-size:13px;color:#0d1b3e;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);}
        .small{margin-top:12px;font-size:11px;color:#4a6fa5;}
  
    /* ===== Animated Cursor (dot + ring + ripple + sparkle trail) ===== */
    @media (pointer:fine){
      html.has-cursor, html.has-cursor body, html.has-cursor a, html.has-cursor button, html.has-cursor label, html.has-cursor .tab, html.has-cursor .srv-btn{cursor:none;}
      html.has-cursor input, html.has-cursor textarea{cursor:text;}
    }
    #cur-dot,#cur-ring{position:fixed;left:0;top:0;pointer-events:none;z-index:99999;border-radius:50%;will-change:transform;opacity:0;}
    #cur-dot{width:8px;height:8px;margin:-4px 0 0 -4px;background:#34d399;box-shadow:0 0 12px #34d399,0 0 24px rgba(52,211,153,.5);transition:opacity .25s,background .2s;}
    #cur-ring{width:34px;height:34px;margin:-17px 0 0 -17px;border:1.5px solid rgba(52,211,153,.75);transition:opacity .25s,width .2s,height .2s,margin .2s,border-color .2s,background .2s;}
    html.cur-on #cur-dot,html.cur-on #cur-ring{opacity:1;}
    #cur-ring.hov{width:54px;height:54px;margin:-27px 0 0 -27px;border-color:#d97706;background:rgba(251,191,36,.08);}
    #cur-ring.txt{width:4px;height:26px;margin:-13px 0 0 -2px;border-radius:3px;border-color:#38bdf8;background:rgba(56,189,248,.5);}
    #cur-ring.down{width:24px;height:24px;margin:-12px 0 0 -12px;border-color:#38bdf8;}
    #cur-dot.hov{background:#fbbf24;box-shadow:0 0 14px #fbbf24;}
    .cur-ripple{position:fixed;pointer-events:none;z-index:99998;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;border:2px solid #38bdf8;animation:curRip .6s ease-out forwards;}
    @keyframes curRip{to{transform:scale(5);opacity:0;}}
    .cur-spark{position:fixed;left:0;top:0;pointer-events:none;z-index:99997;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#34d399;opacity:0;}
    .cur-spark.go{animation:curSpark .65s ease-out forwards;}
    @keyframes curSpark{0%{opacity:.85;transform:translate(var(--x),var(--y)) scale(1);}100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 14px)) scale(.1);}}
    @media (prefers-reduced-motion:reduce){.cube3d,.orb,.card-shell{animation:none!important;}.cur-spark{display:none;}}
    </style></head><body>
      <div class="box">
        <div class="pill">⚡ AUTO-VERIFICATION REDIRECT</div>
        <h1>${botLabel}</h1>
        <p>Owner WhatsApp (<b>+${escHtml(ownerNumDisp)}</b>) open ho raha hai.<br>Neeche likha message bas <b>Send</b> kar dein — bot foran unlock ho jayega!</p>
        <div class="msg">${escHtml(prefillMsg)}</div>
        <a class="btn" id="openWa" href="${escHtml(waTarget)}">💬 Open Owner WhatsApp &amp; Send</a>
        <a class="btn2" href="${escHtml(waDeep)}">📱 Direct WhatsApp App Link</a>
        <div class="small">Auto-redirecting in 1 second...</div>
      </div>
      ${isPreviewBot ? '' : `<script>setTimeout(function(){ window.location.replace(${JSON.stringify(waTarget)}); }, 350);</script>`}
      </body></html>`

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
      return res.end(redirectHtml)
    }

    // ---- HEALTH CHECK ----
    if (pathname === '/health' || pathname === '/api/health') {
      const fj = forcejoin.getData()
      const servers = subbot.getServerList()
      const totalUsed = servers.reduce((a, s) => a + s.used, 0)
      const totalCap = subbot.getTotalCapacity()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        status: 'ok',
        bot: botcustom.st.data.botname || config.botName,
        mainBot: (global.__mainPairState || {}).status || 'starting',
        uptime: Math.floor(process.uptime()),
        activeSubBots: subbot.activeCount(),
        totalServers: servers.length,
        totalSlotsUsed: totalUsed,
        totalCapacity: totalCap,
        servers,
        forceJoinEnabled: !!fj.enabled,
        channels: fj.channels.length,
        groups: fj.groups.length
      }))
    }

    // ---- LIVE DYNAMIC SERVER SLOT & HEALTH LIST (Synced with Telegram Bot) ----
    if (pathname === '/api/servers') {
      const servers = subbot.getServerList()
      const totalUsed = servers.reduce((a, s) => a + s.used, 0)
      const totalCap = subbot.getTotalCapacity()
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify({
        ok: true,
        totalServers: servers.length,
        minSlots: subbot.MIN_SLOTS,
        maxSlots: subbot.MAX_SLOTS,
        totalCapacity: totalCap,
        totalUsed,
        servers
      }))
    }

    // ---- OWNER MENU: DYNAMIC SERVER CRUD API (Create / Edit / Delete, 0-50 Slots) ----
    if (pathname === '/api/admin/servers' && req.method === 'POST') {
      const body = await readBody(req, 8192)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      }
      const action = String(body.action || '').toLowerCase()
      try {
        let data = null
        if (action === 'create') {
          data = subbot.createServer({
            name: body.name,
            maxSlots: body.maxSlots ?? 50,
            region: body.region || 'Global',
            enabled: body.enabled !== false
          })
        } else if (action === 'edit') {
          const patch = {}
          if (body.name !== undefined) patch.name = body.name
          if (body.region !== undefined) patch.region = body.region
          if (body.maxSlots !== undefined) patch.maxSlots = body.maxSlots
          if (body.enabled !== undefined) patch.enabled = !!body.enabled
          data = subbot.editServer(body.id, patch)
        } else if (action === 'delete') {
          data = await subbot.deleteServer(body.id)
        } else if (action === 'reset_health') {
          data = subbot.resetServerHealth(body.id)
        } else {
          throw new Error('Invalid server action')
        }
        res.writeHead(200, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: true, data, servers: subbot.getServerList(), totalCapacity: subbot.getTotalCapacity() }))
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: e.message || 'Server action failed' }))
      }
    }

    // ---- FORCE-JOIN PUBLIC GATE DATA ----
    if (pathname === '/api/forcejoin') {
      const fj = forcejoin.getData()
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify({
        ok: true,
        enabled: !!fj.enabled,
        channels: (fj.channels || []).map((c) => ({ url: c.url, jid: c.jid || null })),
        groups: (fj.groups || []).map((g) => ({ url: g.url }))
      }))
    }

    // ---- LIVE MENU BANNER ----
    if (pathname === '/api/banner') {
      const volBanner = typeof botcustom.volumeBannerPath === 'function' ? botcustom.volumeBannerPath() : ''
      const candidates = [
        ...(volBanner ? [volBanner] : []),
        path.join(__dirname, 'media', 'menu_banner.jpg'),
        path.join(__dirname, '..', 'media', 'thumbnail.jpg')
      ]
      for (const imgPath of candidates) {
        try {
          if (fs.existsSync(imgPath)) {
            const buf = fs.readFileSync(imgPath)
            res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' })
            return res.end(buf)
          }
        } catch {}
      }
      res.writeHead(404)
      return res.end('No banner')
    }

    // ---- LIVE PAIRING STATUS POLLING ----
    if (pathname === '/api/status') {
      const target = String(urlObj.searchParams.get('target') || 'sub').toLowerCase()
      if (target === 'main') {
        const ms = global.__mainPairState || { status: 'starting' }
        const authed = isAuthed(req)
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
        return res.end(JSON.stringify(authed ? {
          status: ms.status,
          phone: ms.phone || null,
          pairingCode: ms.code || null,
          qrDataUrl: ms.qrDataUrl || null,
          lastError: ms.lastError || null
        } : {
          status: ms.status
        }))
      }
      const rawKey = String(urlObj.searchParams.get('phone') || '').trim()
      const lookupKey = rawKey.startsWith('qr_') ? rawKey : config.toJid(config.toDigits(rawKey))
      const st = subbot.getStatus(lookupKey)
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify(st))
    }

    if (pathname === '/api/main-status') {
      const ms = global.__mainPairState || { status: 'starting' }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify(isAuthed(req) ? ms : { status: ms.status }))
    }

    // ---- OWNER MENU AUTH ----
    if (pathname === '/api/admin/auth' && req.method === 'POST') {
      const body = await readBody(req, 4096)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Ghalat password! Access denied.' }))
      }
      const fj = forcejoin.getData()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ok: true,
        mainBot: global.__mainPairState || { status: 'starting' },
        servers: subbot.getServerList(),
        settings: {
          botname: botcustom.st.data.botname || config.botName,
          ownername: botcustom.st.data.ownername || config.ownerName,
          botdesc: botcustom.st.data.botdesc || '',
          bio: botcustom.st.data.bio || '',
          footer: botcustom.st.data.footer || global.footer || '',
          menuPromo: botcustom.st.data.menuPromo || global.menuPromo || '',
          menuAudio: botcustom.st.data.menuAudio || global.menuAudio || global.music || '',
          menuWithAudio: botcustom.st.data.menuWithAudio !== null ? !!botcustom.st.data.menuWithAudio : (global.menuWithAudio !== false),
          forceJoinEnabled: !!fj.enabled,
          channels: fj.channels.map((c) => c.url),
          groups: fj.groups.map((g) => g.url)
        }
      }))
    }

    // ---- OWNER MENU: MAIN BOT PAIRING ----
    if (pathname === '/api/admin/main/pair' && req.method === 'POST') {
      const body = await readBody(req, 4096)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      }
      const mode = body.mode === 'qr' ? 'qr' : 'code'
      const phone = config.toDigits(body.phone || config.OWNER_NUMBER)
      if (typeof global.__pairMainViaWeb !== 'function') {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Main bot pair handler unavailable' }))
      }
      try {
        const result = await global.__pairMainViaWeb(phone, mode)
        res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify(result))
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: e.message || 'Main bot pairing failed' }))
      }
    }

    // ---- OWNER MENU: FORCEJOIN MANAGEMENT ----
    if (pathname === '/api/admin/forcejoin' && req.method === 'POST') {
      const body = await readBody(req, 8192)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      }
      const action = String(body.action || '').toLowerCase()
      let result = { ok: false, error: 'Invalid action' }
      if (action === 'add_channel') {
        result = forcejoin.addChannel(body.url)
        if (result.ok && global.sock) {
          const arr = forcejoin.getData().channels
          const last = arr[arr.length - 1]
          forcejoin.resolveChannelJid(global.sock, last).catch(() => {})
        }
      }
      else if (action === 'del_channel') result = forcejoin.delChannel(body.index)
      else if (action === 'add_group') result = forcejoin.addGroup(body.url)
      else if (action === 'del_group') result = forcejoin.delGroup(body.index)
      else if (action === 'toggle') {
        const en = forcejoin.setEnabled(!!body.enabled)
        result = { ok: true, enabled: en }
      }
      const fj = forcejoin.getData()
      res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ...result,
        forceJoinEnabled: !!fj.enabled,
        channels: fj.channels.map((c) => c.url),
        groups: fj.groups.map((g) => g.url)
      }))
    }

    // ---- OWNER MENU SAVE ----
    if (pathname === '/api/admin/save' && req.method === 'POST') {
      const body = await readBody(req, 12 * 1024 * 1024)
      if (body.__tooLarge) {
        res.writeHead(413, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Image size 8MB se kam rakhein.' }))
      }
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized: Ghalat password.' }))
      }

      const applied = []
      const patch = {}
      if (typeof body.botname === 'string' && body.botname.trim()) patch.botname = body.botname.trim()
      if (typeof body.ownername === 'string' && body.ownername.trim()) patch.ownername = body.ownername.trim()
      if (typeof body.botdesc === 'string') patch.botdesc = body.botdesc.trim()
      if (typeof body.bio === 'string') patch.bio = body.bio.trim()
      if (typeof body.footer === 'string') patch.footer = body.footer.trim()
      if (typeof body.menuPromo === 'string') patch.menuPromo = body.menuPromo.trim()

      const prevAudio = botcustom.st.data.menuAudio || ''
      if (typeof body.menuAudio === 'string') {
        const cleanUrl = menuflow.normalizeAudioUrl(body.menuAudio)
        patch.menuAudio = cleanUrl
        if (cleanUrl && /^https?:\/\//i.test(cleanUrl)) {
          try {
            const dl = await menuflow.downloadAudioBuffer(cleanUrl, true)
            applied.push(`Menu Audio Cached (${(dl.buffer.length / 1024).toFixed(0)} KB)`)
          } catch (e) {
            applied.push(`Audio URL warning: ${e.message}`)
          }
        }
      }

      if (typeof body.menuWithAudio === 'boolean') {
        patch.menuWithAudio = body.menuWithAudio
        if (patch.menuAudio && patch.menuAudio !== prevAudio && !body.menuWithAudio) {
          patch.menuWithAudio = true
          applied.push('Menu Audio Auto-ON')
        }
      }

      botcustom.savePatch(patch)

      if (typeof body.bannerBase64 === 'string' && body.bannerBase64.includes('base64,')) {
        try {
          const buf = Buffer.from(body.bannerBase64.split('base64,')[1], 'base64')
          if (buf.length > 500) {
            botcustom.saveBannerBuffer(buf)
            applied.push('Banner updated')
          }
        } catch {}
      }

      const sock = global.mainSock || global.sock
      if (sock) {
        if (patch.botname && typeof sock.updateProfileName === 'function') {
          await sock.updateProfileName(patch.botname).then(() => applied.push('WA Name')).catch(() => {})
        }
        const bioToSet = patch.bio || patch.botdesc
        if (bioToSet && typeof sock.updateProfileStatus === 'function') {
          await sock.updateProfileStatus(bioToSet).then(() => applied.push('WA Bio')).catch(() => {})
        }
        if (typeof body.dpBase64 === 'string' && body.dpBase64.includes('base64,') && sock.user?.id && typeof sock.updateProfilePicture === 'function') {
          try {
            const dpBuf = Buffer.from(body.dpBase64.split('base64,')[1], 'base64')
            if (dpBuf.length > 500) {
              const meJid = config.toJid(sock.user.id)
              await sock.updateProfilePicture(meJid, dpBuf).then(() => applied.push('WA DP')).catch(() => {})
            }
          } catch {}
        }
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ok: true,
        message: 'Bot settings save ho gayin!' + (applied.length ? ' (' + applied.join(', ') + ')' : '')
      }))
    }

    // ---- USER PAIRING ENDPOINT (DYNAMIC SERVERS 0-50 SLOTS + FORCEJOIN GATE) ----
    if (pathname === '/api/pair' && req.method === 'POST') {
      const body = await readBody(req, 16384)
      const mode = body.mode === 'qr' ? 'qr' : 'code'
      const refCode = String(body.refCode || '').trim().toUpperCase()
      const serverId = parseInt(body.serverId, 10) || 0
      try {
        if (!require('./webadmin.js').isPublicPairingEnabled()) {
          res.writeHead(403, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({
            ok: false,
            code: 'PUBLIC_PAIRING_OFF',
            error: 'Public pairing abhi owner ki taraf se temporarily band hai. Thori der baad dobara try karein.'
          }))
        }
      } catch {}

      let cleanPhone = ''
      if (mode === 'code') {
        const v = config.validatePhone(body.phone)
        if (!v.ok) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ ok: false, code: v.code, error: v.error }))
        }
        cleanPhone = v.digits
      } else {
        cleanPhone = config.toDigits(body.phone || '')
      }

      const userJid = cleanPhone ? config.toJid(cleanPhone) : `qr_${Date.now()}@s.whatsapp.net`
      if (refCode && cleanPhone) referral.redeem(userJid, refCode)

      try {
        const result = await subbot.startConnect(userJid, cleanPhone, null, { mode, serverId })
        const status = result.ok ? 200 : (result.code === 'SERVER_BUSY' || result.code === 'NO_SERVERS' ? 503 : result.code === 'TIMEOUT' ? 504 : 400)
        res.writeHead(status, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify(result))
      } catch (e) {
        console.log(`[API:/api/pair] server=S${serverId} target=${config.maskPhone(cleanPhone)} error=${e?.message || e}`)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        const raw = String(e?.message || 'Pairing failed')
        const sharpIssue = /sharp|libvips|ERR_DLOPEN/i.test(raw)
        return res.end(JSON.stringify({
          ok: false,
          code: sharpIssue ? 'ENGINE_STARTING' : 'INTERNAL_ERROR',
          error: sharpIssue ? 'Server ka image engine abhi tayyar ho raha hai. 30 second baad dobara try karein.' : raw.slice(0, 300)
        }))
      }
    }

    // ---- RENDER ABDUL MD 3D EFFECTS & ELEMENTS PAIRING PORTAL ----
    const botname = escHtml(botcustom.st.data.botname || config.botName || 'Abdul MD')
    const ownerNum = escHtml(config.OWNER_NUMBER)
    const upMin = Math.floor(process.uptime() / 60)
    const c = referral.cfg()
    const fj = forcejoin.getData()
    const mainConnected = (global.__mainPairState || {}).status === 'connected'
    const servers = subbot.getServerList()
    const totalUsed = servers.reduce((a, s) => a + s.used, 0)
    const totalCap = subbot.getTotalCapacity()
    const top = referral.leaderboard(5)
    const topHtml = top.length
      ? top.map((u, i) => `<div class="lb-row"><span>#${i + 1} +${escHtml(config.maskPhone(u.id))}</span><b>${u.valid} valid</b></div>`).join('')
      : '<div class="sub">Abhi koi valid referral nahi hua</div>'

    const hasChannelGate = !!(fj.enabled && fj.channels.length > 0)
    const gateChannelsHtml = fj.channels.map((ch, i) => {
      const href = /^https?:\/\//i.test(ch.url) ? escHtml(ch.url) : ''
      return `<div class="gate-ch"><span>📢 Channel ${i + 1}</span>${href ? `<a href="${href}" target="_blank" rel="noopener">Open & Follow ↗</a>` : `<code>${escHtml(ch.url)}</code>`}</div>`
    }).join('')

    const html = `<!DOCTYPE html><html lang="ur"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${botname} — 3D Multi-Server Pairing Portal</title>
    <style>
    /* ===== MODERN BLUE & WHITE — Abdul MD Pairing Portal ===== */
    :root{
      --bg:#f0f6ff; --card:#ffffff; --b:#c7dcf7;
      --t:#0d1b3e; --m:#4a6fa5; --a:#1a6fe8; --a2:#0a4db8;
      --ok:#16a34a; --warn:#d97706; --bad:#dc2626;
      --shadow:0 4px 24px rgba(26,111,232,0.13);
      --glow:0 0 32px rgba(26,111,232,0.22);
    }
    @keyframes fadeInUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
    @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.55}}
    @keyframes borderAnim{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
    @keyframes floatOrb{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(18px,-22px,0) scale(1.08)}}
    @keyframes spinSlow{to{transform:rotate(360deg)}}
    @keyframes dotPing{0%{transform:scale(1);opacity:1}75%,100%{transform:scale(2.2);opacity:0}}
    @keyframes countUp{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:scale(1)}}
    @keyframes starFloat{0%{transform:translateY(0)}50%{transform:translateY(-6px)}100%{transform:translateY(0)}}
    *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
    html,body{
      margin:0;min-height:100vh;
      background:#f0f6ff;
      background-image:
        radial-gradient(circle at 10% 8%,rgba(26,111,232,0.12) 0%,transparent 50%),
        radial-gradient(circle at 88% 90%,rgba(10,77,184,0.09) 0%,transparent 50%),
        radial-gradient(circle at 50% 50%,rgba(255,255,255,0.8) 0%,transparent 100%);
      color:#0d1b3e;
      display:flex;align-items:flex-start;justify-content:center;
      padding:28px 14px 56px;overflow-x:hidden;position:relative;
    }
    /* Animated background canvas */
    #abdul3d{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0.4;}
    /* Floating orbs — blue tinted */
    .fx-layer{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;}
    .orb{position:absolute;border-radius:50%;filter:blur(70px);opacity:0.15;animation:floatOrb 24s ease-in-out infinite;}
    .orb1{width:380px;height:380px;background:#1a6fe8;top:-100px;left:-100px;}
    .orb2{width:320px;height:320px;background:#0a4db8;bottom:-80px;right:-80px;animation-delay:-7s;}
    .orb3{width:260px;height:260px;background:#60a5fa;top:42%;left:58%;animation-delay:-11s;opacity:0.1;}
    /* Rotating ring decoration */
    .deco-ring{
      position:fixed;top:-80px;right:-80px;width:300px;height:300px;border-radius:50%;
      border:1.5px dashed rgba(26,111,232,0.18);animation:spinSlow 60s linear infinite;z-index:0;pointer-events:none;
    }
    .deco-ring2{
      position:fixed;bottom:-60px;left:-60px;width:220px;height:220px;border-radius:50%;
      border:1.5px dashed rgba(26,111,232,0.14);animation:spinSlow 45s linear infinite reverse;z-index:0;pointer-events:none;
    }

    .stage{perspective:1400px;width:100%;max-width:540px;position:relative;z-index:2;margin:auto;}

    /* Animated gradient border card */
    .card-shell{
      position:relative;border-radius:28px;padding:2px;
      background:linear-gradient(130deg,#1a6fe8,#60a5fa,#0a4db8,#1a6fe8);
      background-size:260% 260%;animation:borderAnim 12s ease infinite;
      box-shadow:var(--shadow),var(--glow);
      transition:transform .22s ease-out;
    }
    .card-shell:hover{transform:translateY(-2px);}
    .card{
      width:100%;background:#fff;
      border-radius:26px;padding:26px 24px;position:relative;
    }

    /* Header pill badge */
    .hero-pill{
      display:inline-flex;align-items:center;gap:7px;padding:5px 13px;border-radius:999px;
      font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;
      background:linear-gradient(135deg,rgba(26,111,232,.12),rgba(10,77,184,.08));
      border:1.5px solid rgba(26,111,232,.3);color:#1a6fe8;margin-bottom:12px;
      box-shadow:0 4px 14px rgba(26,111,232,.12);
    }
    .hero-pill::before{content:'';width:7px;height:7px;border-radius:50%;background:#1a6fe8;animation:pulse 1.6s ease-in-out infinite;}

    .top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:16px;}
    .title{
      font-size:26px;font-weight:900;letter-spacing:0.4px;
      background:linear-gradient(90deg,#1a6fe8,#0a4db8,#60a5fa);
      -webkit-background-clip:text;-webkit-text-fill-color:transparent;
      background-size:200% auto;animation:shimmer 4s linear infinite;
    }
    .top-right{display:flex;align-items:center;gap:8px;}
    .badge{
      padding:5px 11px;border-radius:99px;font-size:10.5px;font-weight:800;letter-spacing:0.4px;
      border:1.5px solid;
    }
    .badge-online{background:rgba(22,163,74,.1);color:#16a34a;border-color:rgba(22,163,74,.3);}
    .badge-offline{background:rgba(217,119,6,.1);color:#d97706;border-color:rgba(217,119,6,.3);}
    .menu-btn{
      padding:6px 13px;border-radius:11px;border:1.5px solid rgba(26,111,232,.3);
      background:rgba(26,111,232,.08);color:#1a6fe8;font-size:11px;font-weight:800;cursor:pointer;
      transition:all .18s;
    }
    .menu-btn:hover{background:rgba(26,111,232,.14);border-color:rgba(26,111,232,.5);transform:translateY(-1px);}

    /* Stats grid */
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px;}
    .box{
      background:linear-gradient(135deg,#f0f6ff,#e8f1ff);
      border:1.5px solid #c7dcf7;border-radius:14px;padding:12px 10px;text-align:center;
      transition:all .2s;
    }
    .box:hover{border-color:#1a6fe8;box-shadow:0 4px 16px rgba(26,111,232,.12);transform:translateY(-2px);}
    .box small{display:block;font-size:9.5px;color:#4a6fa5;margin-bottom:3px;font-weight:600;text-transform:uppercase;letter-spacing:.4px;}
    .box b{font-size:15px;color:#1a6fe8;font-weight:800;animation:countUp .5s ease;}

    /* Server selection grid */
    .srv-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-bottom:14px;}
    .srv-btn{
      padding:11px 12px;border-radius:14px;border:1.5px solid #c7dcf7;
      background:#fff;color:#0d1b3e;text-align:left;cursor:pointer;
      box-shadow:0 2px 10px rgba(26,111,232,.07);
      transition:all .18s ease;
    }
    .srv-btn:hover:not(.full){
      transform:translateY(-3px) scale(1.015);
      border-color:#1a6fe8;box-shadow:0 8px 22px rgba(26,111,232,.18);
    }
    .srv-btn.active{
      border-color:#1a6fe8;
      background:linear-gradient(135deg,rgba(26,111,232,.1),rgba(10,77,184,.06));
      box-shadow:0 0 0 3px rgba(26,111,232,.12),0 6px 20px rgba(26,111,232,.15);
    }
    .srv-btn.full{opacity:.5;border-color:rgba(220,38,38,.4);cursor:not-allowed;}
    .srv-top{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:12px;font-weight:800;}
    .srv-sub{font-size:10.5px;margin-top:4px;display:flex;justify-content:space-between;color:#4a6fa5;}
    .bar{height:5px;border-radius:99px;background:#e0eaf8;margin-top:7px;overflow:hidden;}
    .bar > i{display:block;height:100%;border-radius:99px;transition:width .4s ease;}

    /* ForceJoin gate */
    .gate{margin:10px 0 14px;padding:14px;border-radius:15px;background:rgba(26,111,232,.06);border:1.5px solid rgba(26,111,232,.2);}
    .gate-title{font-size:12px;font-weight:800;color:#1a6fe8;margin-bottom:8px;}
    .gate-ch{
      display:flex;justify-content:space-between;align-items:center;
      padding:7px 10px;background:#f0f6ff;border-radius:10px;margin-top:6px;font-size:12px;
      border:1px solid #c7dcf7;
    }
    .gate-ch a{
      color:#fff;font-weight:800;text-decoration:none;padding:4px 11px;
      border-radius:8px;background:linear-gradient(135deg,#1a6fe8,#0a4db8);
      font-size:11px;transition:opacity .15s;
    }
    .gate-ch a:hover{opacity:.88;}

    /* Mode tabs */
    .tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;}
    .tab{
      padding:11px;border-radius:13px;border:1.5px solid #c7dcf7;
      background:#f8fbff;color:#4a6fa5;font-weight:800;font-size:13px;cursor:pointer;
      transition:all .18s;
    }
    .tab.active{
      background:linear-gradient(135deg,#1a6fe8,#0a4db8);color:#fff;border-color:transparent;
      box-shadow:0 6px 20px rgba(26,111,232,.3);transform:translateY(-1px);
    }
    .tab:not(.active):hover{border-color:#1a6fe8;color:#1a6fe8;}

    /* Form inputs */
    label{display:block;font-size:11.5px;color:#4a6fa5;margin:12px 0 5px;font-weight:700;letter-spacing:.3px;}
    input,textarea,select{
      width:100%;padding:11px 14px;border-radius:12px;border:1.5px solid #c7dcf7;
      background:#f8fbff;color:#0d1b3e;font-size:13.5px;outline:none;
      transition:border-color .18s,box-shadow .18s;
    }
    input:focus,textarea:focus,select:focus{
      border-color:#1a6fe8;
      box-shadow:0 0 0 3px rgba(26,111,232,.14);
    }
    textarea{min-height:60px;resize:vertical;}

    /* Main CTA button */
    .btn{
      width:100%;margin-top:14px;padding:14px;border:none;border-radius:14px;
      background:linear-gradient(135deg,#1a6fe8,#0a4db8);background-size:200% 200%;
      color:#fff;font-weight:900;font-size:14.5px;letter-spacing:.3px;cursor:pointer;
      box-shadow:0 8px 26px rgba(26,111,232,.35);
      transition:transform .18s,box-shadow .18s;
      animation:borderAnim 6s ease infinite;
    }
    .btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 14px 36px rgba(26,111,232,.45);}
    .btn:active:not(:disabled){transform:translateY(0);}
    .btn:disabled{opacity:.55;cursor:not-allowed;transform:none;}
    .btn-blue{background:linear-gradient(135deg,#1a6fe8,#0a4db8);}
    .btn-gold{background:linear-gradient(135deg,#d97706,#f59e0b);box-shadow:0 8px 26px rgba(217,119,6,.3);}
    .btn-sm{
      padding:8px 12px;border:none;border-radius:9px;
      background:linear-gradient(135deg,#1a6fe8,#0a4db8);
      color:#fff;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;
      transition:all .15s;
    }
    .btn-sm:hover{transform:translateY(-1px);box-shadow:0 4px 14px rgba(26,111,232,.3);}

    /* Utility */
    .flex-row{display:flex;gap:7px;align-items:center;}
    .fj-item{
      display:flex;justify-content:space-between;align-items:center;gap:7px;
      font-size:11px;padding:7px 10px;background:#f0f6ff;border-radius:10px;
      margin-top:6px;word-break:break-all;border:1px solid #c7dcf7;
    }
    .fj-del{
      background:rgba(220,38,38,.1);color:#dc2626;
      border:1.5px solid rgba(220,38,38,.3);border-radius:7px;
      padding:4px 9px;cursor:pointer;font-size:10px;font-weight:800;
      transition:all .15s;
    }
    .fj-del:hover{background:rgba(220,38,38,.2);}
    .fj-edit{
      background:rgba(26,111,232,.1);color:#1a6fe8;
      border:1.5px solid rgba(26,111,232,.3);border-radius:7px;
      padding:4px 9px;cursor:pointer;font-size:10px;font-weight:800;
      transition:all .15s;
    }
    .fj-edit:hover{background:rgba(26,111,232,.2);}

    /* Result output box */
    .out{
      margin-top:16px;padding:18px;border-radius:18px;
      background:linear-gradient(135deg,#f0f6ff,#e8f1ff);
      border:2px solid #1a6fe8;text-align:center;display:none;
      box-shadow:0 0 32px rgba(26,111,232,.18);
      animation:fadeInUp .4s ease;
    }
    .out b{
      font-size:34px;letter-spacing:5px;color:#1a6fe8;display:block;
      user-select:all;-webkit-user-select:all;margin:8px 0;
      font-weight:900;
      text-shadow:0 2px 12px rgba(26,111,232,.2);
    }
    .out img{
      max-width:230px;border-radius:16px;background:#fff;padding:8px;
      margin:10px auto;display:none;box-shadow:var(--shadow);
    }

    /* Leaderboard */
    .lb{
      margin-top:16px;background:#f8fbff;border:1.5px solid #c7dcf7;
      border-radius:16px;padding:14px;
    }
    .lb h4{margin:0 0 10px;font-size:12.5px;color:#1a6fe8;font-weight:800;}
    .lb-row{
      display:flex;justify-content:space-between;font-size:12px;
      padding:6px 0;border-bottom:1px solid #e0eaf8;
      transition:background .15s;
    }
    .lb-row:last-child{border-bottom:none;}

    /* Sub / hint text */
    .sub{font-size:12px;color:#4a6fa5;text-align:center;margin-top:8px;line-height:1.5;}

    /* Owner panel */
    .panel{
      display:none;margin-bottom:14px;padding:16px;border-radius:18px;
      background:#f8fbff;border:1.5px solid #c7dcf7;
      animation:fadeInUp .3s ease;
    }
    .preview{
      width:100%;max-height:140px;object-fit:cover;border-radius:12px;
      border:1.5px solid #c7dcf7;margin-top:8px;background:#e8f1ff;
    }
    .row-chk{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:#0d1b3e;cursor:pointer;}
    .row-chk input{width:auto;margin:0;}
    .divider{border-top:1.5px solid #c7dcf7;margin:16px 0 10px;padding-top:12px;}
    .owner-foot{
      margin-top:18px;padding-top:14px;border-top:1.5px solid #c7dcf7;
      text-align:center;font-size:11px;color:#4a6fa5;
    }
    .owner-foot a{color:#1a6fe8;text-decoration:none;font-weight:800;}
    .owner-foot a:hover{text-decoration:underline;}
    .adm-out{
      margin-top:10px;padding:12px;border-radius:12px;
      background:#f0f6ff;border:1.5px solid #c7dcf7;text-align:center;display:none;
      animation:fadeInUp .3s ease;
    }
    .adm-out b{font-size:24px;color:#1a6fe8;letter-spacing:3px;display:block;user-select:all;font-weight:900;}
    .adm-out img{max-width:190px;background:#fff;padding:6px;border-radius:12px;margin:8px auto;display:none;box-shadow:var(--shadow);}

    /* Verify button */
    #vbtn{
      display:none;margin-top:12px;padding:12px 16px;border-radius:12px;
      background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;font-weight:800;
      font-size:13px;text-decoration:none;text-align:center;
      box-shadow:0 6px 20px rgba(22,163,74,.3);transition:all .18s;
    }
    #vbtn:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(22,163,74,.4);}

    /* Sever message */
    .sub.srvmsg{margin-top:6px;}

    @media(max-width:440px){.srv-grid{grid-template-columns:1fr;}.grid{grid-template-columns:repeat(2,1fr);}}
    </style></head><body>
    <canvas id="abdul3d"></canvas>
    <div id="cur-dot"></div><div id="cur-ring"></div>
    <div class="fx-layer">
      <div class="orb orb1"></div><div class="orb orb2"></div><div class="orb orb3"></div>
      <div class="cube3d c1"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    </div>

    <div class="stage">
      <div class="card-shell" id="tiltShell">
        <div class="card">
          <div class="hero-pill">⚡ ABDUL MD • 3D PAIRING PORTAL</div>
          <div class="top">
            <div class="title">✦ ${botname}</div>
            <div class="top-right">
              <div class="badge">${mainConnected ? '● ONLINE' : '🟡 PORTAL LIVE'}</div>
              <button class="menu-btn" onclick="toggleAdminGate()">⚙️ Owner</button>
            </div>
          </div>

          <!-- PASSWORD-LOCKED OWNER CONTROL PANEL -->
          <div class="panel" id="adminGate">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <div style="font-size:13px;font-weight:800;color:#1a6fe8;">👑 Owner Control Panel</div>
              <button onclick="toggleAdminGate()" style="background:none;border:none;color:#4a6fa5;font-size:15px;cursor:pointer;">✕</button>
            </div>
            <div id="passBox">
              <label>Owner Menu Password</label>
              <input type="password" id="adminPass" placeholder="Password likhein..." onkeydown="if(event.key==='Enter')unlockAdmin()">
              <button class="btn btn-gold" onclick="unlockAdmin()">🔓 Unlock Owner Menu</button>
              <div class="sub" id="authErr" style="color:#dc2626;"></div>
            </div>
            <div id="adminForm" style="display:none;">
              <!-- Main Bot Owner Login -->
              <div style="padding:10px;border-radius:12px;background:rgba(26,111,232,0.07);border:1px solid rgba(26,111,232,0.3);margin-bottom:10px;">
                <div style="font-size:12px;font-weight:800;color:#1a6fe8;">🤖 Main Bot Session (Owner: +${ownerNum})</div>
                <div class="sub" id="mainStat" style="text-align:left;margin:4px 0 8px;">Status: ${mainConnected ? '🟢 Connected' : '🟡 Not paired'}</div>
                <div class="flex-row">
                  <button class="btn-sm" style="flex:1;" onclick="pairMain('code')">🔐 Pair Main Code</button>
                  <button class="btn-sm" style="background:#0a4db8;flex:1;" onclick="pairMain('qr')">📱 Main QR</button>
                </div>
                <div class="adm-out" id="mainOut">
                  <b id="mainCode" style="cursor:pointer;" onclick="copyCodeText(this)" title="Tap to copy"></b>
                  <img id="mainQr" alt="Main QR">
                  <div class="sub" id="mainMsg"></div>
                </div>
              </div>

              <!-- Dynamic Server Manager (Synced with Telegram Bot, 0-50 Slots) -->
              <div class="divider">
                <div style="font-size:12px;font-weight:800;color:#1a6fe8;">🖥 Manage Servers (Min 0 – Max 50 Slots)</div>
                <div class="flex-row" style="margin-top:6px;">
                  <input id="nsName" placeholder="Server Name (e.g. VIP Node)" style="flex:2;">
                  <input id="nsSlots" type="number" min="0" max="50" value="50" placeholder="0-50" style="flex:1;">
                </div>
                <div class="flex-row" style="margin-top:6px;">
                  <input id="nsRegion" placeholder="Region (Global)" value="Global" style="flex:2;">
                  <button class="btn-sm" onclick="srvCreate()">➕ Add Server</button>
                </div>
                <div id="admSrvList" style="margin-top:8px;"></div>
                <div class="sub" id="srvMsg"></div>
              </div>

              <div class="divider">
                <img id="curBanner" class="preview" src="/api/banner" alt="Bot Banner">
                <label>🖼️ Upload Bot Menu Banner (JPG/PNG)</label>
                <input type="file" id="fBanner" accept="image/*">
                <label>👤 Upload Bot Profile DP (Optional)</label>
                <input type="file" id="fDp" accept="image/*">
                <label>🤖 Bot Name</label>
                <input id="sBotName" placeholder="Abdul MD">
                <label>👑 Owner Name</label>
                <input id="sOwnerName" placeholder="Abdul MD">
                <label>📝 Bot Description</label>
                <textarea id="sDesc" placeholder="Bot ki description likhein..."></textarea>
                <label>💬 Bot WhatsApp Bio / About</label>
                <input id="sBio" placeholder="Bot bio / status...">
                <label>🔖 Menu Footer</label>
                <input id="sFooter" placeholder="© Abdul MD">
                <label>📢 Menu Promo Line</label>
                <input id="sPromo" placeholder="Promo text...">
                <label>🎵 Menu Music URL (Direct MP3)</label>
                <input id="sMusic" placeholder="https://qu.ax/xxxxxx.mp3">
                <label class="row-chk"><input type="checkbox" id="sAudioOn"> 🎵 Menu ke sath MP3 Song bhejein</label>
                <button class="btn btn-gold" id="saveBtn" onclick="saveSettings()">💾 Save & Apply Bot Settings</button>
                <div class="sub" id="saveMsg"></div>
              </div>

              <div class="divider">
                <div style="font-size:12px;font-weight:800;color:#1a6fe8;">📢 ForceJoin Channels & Groups</div>
                <label class="row-chk"><input type="checkbox" id="fjEnChk" onchange="fjAction('toggle', this.checked)"> Enable ForceJoin Gate & Auto-Follow</label>
                <label>Channel Link ya @newsletter JID Add Karein</label>
                <div class="flex-row">
                  <input id="fjChIn" placeholder="https://whatsapp.com/channel/...">
                  <button class="btn-sm" onclick="fjAction('add_channel', document.getElementById('fjChIn').value)">+ Add</button>
                </div>
                <div id="fjChList"></div>

                <label>Group Invite Link Add Karein</label>
                <div class="flex-row">
                  <input id="fjGcIn" placeholder="https://chat.whatsapp.com/...">
                  <button class="btn-sm" onclick="fjAction('add_group', document.getElementById('fjGcIn').value)">+ Add</button>
                </div>
                <div id="fjGcList"></div>
                <div class="sub" id="fjMsg"></div>
              </div>
            </div>
          </div>

          <div class="grid">
            <div class="box"><small>⏱️ Uptime</small><b>${upMin}m</b></div>
            <div class="box"><small>🖥️ Connected</small><b id="totSlots">${totalUsed}/${totalCap}</b></div>
            <div class="box"><small>🤖 Main Bot</small><b style="color:${mainConnected ? '#16a34a' : '#d97706'}">${mainConnected ? 'ONLINE' : 'OFFLINE'}</b></div>
          </div>

          <label id="srvHeading">🖥️ Live Pairing Servers (${servers.length} Nodes • 0–50 Slots Each)</label>
          <div class="srv-grid" id="srvGrid"></div>



          <div class="tabs">
            <button class="tab active" id="t-code" onclick="setMode('code')">🔐 Link with Code</button>
            <button class="tab" id="t-qr" onclick="setMode('qr')">📱 Scan QR Code</button>
          </div>
          <label id="phLbl">WhatsApp Number (Country Code ke sath — spaces/+ auto-clean ho jate hain)</label>
          <input id="ph" placeholder="923XXXXXXXXX" inputmode="tel" autocomplete="tel">
          <label>Referral Code (Optional — e.g. ABDUL-1A2B3C)</label>
          <input id="rf" placeholder="ABDUL-XXXXXX">
          <button class="btn" id="go" onclick="pair()">⚡ GENERATE 8-DIGIT PAIR CODE</button>

          <div class="out" id="out">
            <div id="olbl" style="font-size:11px;color:#1a6fe8;font-weight:700;letter-spacing:1px;margin-bottom:4px;">AAP KA PAIRING CODE</div>
            <b id="code" style="cursor:pointer;" onclick="copyCodeText(this)" title="Tap to copy"></b>
            <img id="qrimg" alt="QR Code">
            <div class="sub" id="msg"></div>
            <a id="vbtn" href="/s${ownerNum}" target="_blank" rel="noopener" style="display:none;margin-top:10px;padding:11px 14px;border-radius:11px;background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;font-weight:800;font-size:13px;text-decoration:none;text-align:center;">✅ Verify Your Number (+${ownerNum})</a>
          </div>

          <div class="lb"><h4>🏆 Top Valid Referrers (${c.minRefs} Valid = Premium)</h4>${topHtml}</div>
          <div class="owner-foot">
            ✦ <b>${botname}</b> 3D Edition • Owner: <a href="https://wa.me/${ownerNum}" target="_blank" rel="noopener">+${ownerNum} (WhatsApp)</a>
          </div>
        </div>
      </div>
    </div>

    <script>
    // ======== 1. Light 2D Starfield (Three.js hata diya gaya — halka & fast) ========
    (function initStars(){
      var cv=document.getElementById('abdul3d'); if(!cv||!cv.getContext) return;
      var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var ctx=cv.getContext('2d'), W=0,H=0, stars=[], N=70, raf=0;
      function size(){ W=cv.width=window.innerWidth; H=cv.height=window.innerHeight; }
      function seed(){ stars=[]; for(var i=0;i<N;i++) stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+0.3,v:Math.random()*0.18+0.04,c:i%3===0?'26,111,232':(i%3===1?'96,165,250':'10,77,184'),a:Math.random()*0.5+0.25}); }
      function draw(){
        ctx.clearRect(0,0,W,H);
        for(var i=0;i<stars.length;i++){ var s=stars[i]; s.y+=s.v; if(s.y>H+2){ s.y=-2; s.x=Math.random()*W; }
          ctx.beginPath(); ctx.fillStyle='rgba('+s.c+','+s.a+')'; ctx.arc(s.x,s.y,s.r,0,6.2832); ctx.fill(); }
        raf=requestAnimationFrame(draw);
      }
      size(); seed();
      if(reduce){ draw(); cancelAnimationFrame(raf); return; }
      draw();
      window.addEventListener('resize',function(){ size(); seed(); });
      document.addEventListener('visibilitychange',function(){ if(document.hidden) cancelAnimationFrame(raf); else draw(); });
    })();

    // ======== 1b. Animated Cursor ========
    (function initCursor(){
      if(!window.matchMedia||!window.matchMedia('(pointer: fine)').matches) return;
      var root=document.documentElement, dot=document.getElementById('cur-dot'), ring=document.getElementById('cur-ring');
      if(!dot||!ring) return;
      root.classList.add('has-cursor');
      var mx=-100,my=-100,rx=-100,ry=-100,shown=false,lastSpark=0,pool=[],pi=0;
      for(var i=0;i<12;i++){ var sp=document.createElement('div'); sp.className='cur-spark'; document.body.appendChild(sp); pool.push(sp); }
      function spark(x,y){
        var el=pool[pi++%pool.length]; el.classList.remove('go'); void el.offsetWidth;
        el.style.left=x+'px'; el.style.top=y+'px';
        el.style.setProperty('--x',((Math.random()-0.5)*18).toFixed(1)+'px'); el.style.setProperty('--y',((Math.random()-0.5)*10).toFixed(1)+'px');
        el.style.background=Math.random()>0.5?'#1a6fe8':'#60a5fa'; el.classList.add('go');
      }
      document.addEventListener('mousemove',function(e){
        mx=e.clientX; my=e.clientY;
        if(!shown){ shown=true; rx=mx; ry=my; root.classList.add('cur-on'); }
        dot.style.transform='translate3d('+mx+'px,'+my+'px,0)';
        var now=Date.now(); if(now-lastSpark>55){ lastSpark=now; spark(mx,my); }
        var t=e.target&&e.target.closest?e.target.closest('a,button,label,.tab,.srv-btn,input,textarea,select,[onclick]'):null;
        var isTxt=!!(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'));
        var isHov=!!t&&!isTxt;
        ring.classList.toggle('hov',isHov); dot.classList.toggle('hov',isHov); ring.classList.toggle('txt',isTxt);
      },{passive:true});
      document.addEventListener('mousedown',function(e){
        ring.classList.add('down');
        var r=document.createElement('div'); r.className='cur-ripple'; r.style.left=e.clientX+'px'; r.style.top=e.clientY+'px';
        document.body.appendChild(r); setTimeout(function(){ r.remove(); },650);
      });
      document.addEventListener('mouseup',function(){ ring.classList.remove('down'); });
      document.addEventListener('mouseleave',function(){ root.classList.remove('cur-on'); shown=false; });
      document.addEventListener('mouseenter',function(){ root.classList.add('cur-on'); });
      (function follow(){
        rx+=(mx-rx)*0.2; ry+=(my-ry)*0.2;
        ring.style.transform='translate3d('+rx.toFixed(1)+'px,'+ry.toFixed(1)+'px,0)';
        requestAnimationFrame(follow);
      })();
    })();

    // ======== 2. Interactive 3D Card Tilt ========
    (function initTilt(){
      const shell = document.getElementById('tiltShell');
      if(!shell || window.matchMedia('(pointer: coarse)').matches) return;
      shell.addEventListener('mousemove', (e)=>{
        const r = shell.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 3;
        const y = ((e.clientY - r.top) / r.height - 0.5) * -3;
        shell.style.transform = 'perspective(1400px) rotateX(' + y.toFixed(2) + 'deg) rotateY(' + x.toFixed(2) + 'deg)';
      });
      shell.addEventListener('mouseleave', ()=>{ shell.style.transform = 'none'; });
    })();

    // ======== 3. Live Dynamic Server Sync & Pairing Logic ========
    let mode='code', pollTimer=null, savedPass='', selectedServer=0, cachedServers=[];
    const hasChannelGate = ${hasChannelGate ? 'true' : 'false'};

    function escH(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

    async function loadServers(){
      try{
        const r=await fetch('/api/servers');
        const d=await r.json();
        if(!d.ok) return;
        cachedServers = d.servers || [];
        const tot=document.getElementById('totSlots');
        if(tot) tot.textContent=d.totalUsed+'/'+d.totalCapacity;
        const hd=document.getElementById('srvHeading');
        if(hd) hd.textContent='🖥️ Live Pairing Servers ('+cachedServers.length+' Nodes • 0–50 Slots Each)';

        const cur=cachedServers.find(s=>s.id===selectedServer);
        if(!cur || cur.full || !cur.enabled || cur.max===0 || !cur.healthy){
          const open=cachedServers.find(s=>s.enabled && s.max>0 && !s.full && s.healthy) || cachedServers.find(s=>s.enabled && s.max>0 && !s.full);
          selectedServer = open ? open.id : (cachedServers[0]?.id || 0);
        }

        const g=document.getElementById('srvGrid');
        if(!cachedServers.length){
          g.innerHTML='<div style="grid-column:1/-1;text-align:center;color:#dc2626;padding:12px;">Abhi koi server mojood nahi hai. Owner Telegram se server banayein.</div>';
        } else {
          g.innerHTML=cachedServers.map(s=>{
            const act=s.id===selectedServer;
            const pct = s.max > 0 ? Math.min(100, Math.round((s.used / s.max) * 100)) : 100;
            const isMaint = !s.enabled;
            const isLocked = s.max === 0;
            const isFull = s.full || isMaint || isLocked;
            const clr = isMaint ? '#94a3b8' : isLocked ? '#d97706' : s.full ? '#dc2626' : !s.healthy ? '#d97706' : (pct >= 80 ? '#d97706' : '#16a34a');
            const stText = isMaint ? 'MAINT' : isLocked ? 'LOCKED' : s.full ? 'FULL' : !s.healthy ? 'BUSY' : (pct >= 80 ? 'HIGH' : 'OPEN');
            return '<button type="button" class="srv-btn'+(act?' active':'')+(isFull?' full':'')+'" onclick="pickServer('+s.id+')">'+
              '<div class="srv-top"><span>🖥️ '+escH(s.name)+(act?' ✓':'')+'</span><span style="color:'+clr+';font-size:10px;">● '+stText+'</span></div>'+
              '<div class="srv-sub"><span>'+escH(s.region||'Global')+'</span><b style="color:'+clr+'">'+s.used+' / '+s.max+'</b></div>'+
              '<div class="bar"><i style="width:'+pct+'%;background:'+clr+';"></i></div>'+
            '</button>';
          }).join('');
        }
        if(savedPass) renderAdminServers(cachedServers);
        updatePairBtn();
      }catch{}
    }

    function pickServer(id){ selectedServer=id; loadServers(); }
    function updatePairBtn(){
      const b=document.getElementById('go');
      const cur=cachedServers.find(s=>s.id===selectedServer);
      const label=cur ? cur.name : ('Server '+selectedServer);
      if(!b.disabled){
        b.textContent=mode==='code'
          ? '⚡ Pairing Code Banayein ('+label+')'
          : '📱 QR Code Banayein ('+label+')';
      }
    }
    loadServers();
    setInterval(loadServers, 8000);

    // ======== 4. Owner Web Server Manager (Synced Live with Telegram) ========
    function renderAdminServers(list){
      const el=document.getElementById('admSrvList');
      if(!el) return;
      el.innerHTML=(list||[]).length
        ? list.map(s=>'<div class="fj-item"><span><b>#'+s.id+' '+escH(s.name)+'</b> ('+escH(s.region||'Global')+') — '+s.used+'/'+s.max+(s.enabled?'':' [MAINT]')+'</span>'+
            '<div style="display:flex;gap:4px;">'+
            '<button class="fj-edit" onclick="srvQuickEdit('+s.id+','+s.max+')">Slots</button>'+
            '<button class="fj-edit" onclick="srvToggle('+s.id+','+(!s.enabled)+')">'+(s.enabled?'Off':'On')+'</button>'+
            '<button class="fj-del" onclick="srvDelete('+s.id+')">Del</button>'+
            '</div></div>').join('')
        : '<div class="sub">Koi server nahi hai.</div>';
    }
    async function srvApi(payload){
      const m=document.getElementById('srvMsg');
      m.textContent='⏳ Syncing...';
      try{
        const r=await fetch('/api/admin/servers',{
          method:'POST',
          headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},
          body:JSON.stringify({ password:savedPass, ...payload })
        });
        const d=await r.json();
        m.style.color=d.ok?'#16a34a':'#dc2626';
        m.textContent=d.ok?'✅ Server updated & synced with Telegram!':('❌ '+(d.error||'Failed'));
        if(d.servers){ cachedServers=d.servers; renderAdminServers(d.servers); loadServers(); }
      }catch(e){ m.style.color='#dc2626'; m.textContent='❌ '+e.message; }
    }
    function srvCreate(){
      const name=document.getElementById('nsName').value.trim();
      const maxSlots=parseInt(document.getElementById('nsSlots').value,10);
      const region=document.getElementById('nsRegion').value.trim()||'Global';
      if(!name) return alert('Server name likhein');
      if(isNaN(maxSlots) || maxSlots<0 || maxSlots>50) return alert('Slots 0 se 50 ke darmiyan hon ge');
      srvApi({ action:'create', name, maxSlots, region });
      document.getElementById('nsName').value='';
    }
    function srvQuickEdit(id, curMax){
      const val=prompt('Server #'+id+' ke naye slots likhein (0 se 50):', String(curMax));
      if(val===null) return;
      const n=parseInt(val,10);
      if(isNaN(n) || n<0 || n>50) return alert('Sirf 0 se 50 tak number dein.');
      srvApi({ action:'edit', id, maxSlots:n });
    }
    function srvToggle(id, enabled){ srvApi({ action:'edit', id, enabled }); }
    function srvDelete(id){
      if(!confirm('Server #'+id+' delete karein? Active sessions disconnect ho jayein ge.')) return;
      srvApi({ action:'delete', id });
    }

    function toggleAdminGate(){
      const p=document.getElementById('adminGate');
      p.style.display = p.style.display==='block' ? 'none' : 'block';
    }
    function renderFjLists(channels, groups){
      const chEl=document.getElementById('fjChList');
      const gcEl=document.getElementById('fjGcList');
      chEl.innerHTML=(channels||[]).length
        ? channels.map((u,i)=>'<div class="fj-item"><span>'+(i+1)+'. '+escH(u)+'</span><button class="fj-del" onclick="fjAction(\\'del_channel\\','+(i+1)+')">Del</button></div>').join('')
        : '<div class="sub" style="margin:4px 0;">Koi channel add nahi hai</div>';
      gcEl.innerHTML=(groups||[]).length
        ? groups.map((u,i)=>'<div class="fj-item"><span>'+(i+1)+'. '+escH(u)+'</span><button class="fj-del" onclick="fjAction(\\'del_group\\','+(i+1)+')">Del</button></div>').join('')
        : '<div class="sub" style="margin:4px 0;">Koi group add nahi hai</div>';
    }
    async function fjAction(action, val){
      const m=document.getElementById('fjMsg'); m.textContent='⏳ Updating...';
      try{
        const body={ password:savedPass, action };
        if(action==='toggle') body.enabled=!!val;
        else if(action.startsWith('add_')) body.url=val;
        else body.index=val;
        const r=await fetch('/api/admin/forcejoin',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},body:JSON.stringify(body)});
        const d=await r.json();
        m.style.color=d.ok?'#16a34a':'#dc2626';
        m.textContent=d.ok?'✅ Updated!':('❌ '+(d.error||'Failed'));
        if(d.channels) renderFjLists(d.channels, d.groups);
        if(d.ok && action==='add_channel') document.getElementById('fjChIn').value='';
        if(d.ok && action==='add_group') document.getElementById('fjGcIn').value='';
      }catch(e){ m.style.color='#dc2626'; m.textContent='❌ '+e.message; }
    }
    async function unlockAdmin(){
      const pass=document.getElementById('adminPass').value.trim();
      const err=document.getElementById('authErr'); err.textContent='';
      try{
        const r=await fetch('/api/admin/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pass})});
        const d=await r.json();
        if(!d.ok){ err.textContent=d.error||'Ghalat password!'; return; }
        savedPass=pass;
        document.getElementById('passBox').style.display='none';
        document.getElementById('adminForm').style.display='block';
        const s=d.settings||{};
        document.getElementById('sBotName').value=s.botname||'';
        document.getElementById('sOwnerName').value=s.ownername||'';
        document.getElementById('sDesc').value=s.botdesc||'';
        document.getElementById('sBio').value=s.bio||'';
        document.getElementById('sFooter').value=s.footer||'';
        document.getElementById('sPromo').value=s.menuPromo||'';
        document.getElementById('sMusic').value=s.menuAudio||'';
        document.getElementById('sAudioOn').checked=!!s.menuWithAudio;
        document.getElementById('fjEnChk').checked=!!s.forceJoinEnabled;
        renderFjLists(s.channels, s.groups);
        renderAdminServers(d.servers || cachedServers);
      }catch(e){ err.textContent='Error: '+e.message; }
    }
    let mainPollTimer=null;
    function copyCodeText(el){
      const txt=(el.textContent||'').replace(/[^A-Za-z0-9]/g,'');
      if(txt.length===8 && navigator.clipboard){
        navigator.clipboard.writeText(txt).then(()=>{
          const prev=el.textContent; el.textContent='✅ COPIED!';
          setTimeout(()=>{ el.textContent=prev; }, 1200);
        }).catch(()=>{});
      }
    }
    async function pollMainStatus(m){
      clearTimeout(mainPollTimer);
      try{
        const r=await fetch('/api/status?target=main',{headers:{'X-Admin-Pass':savedPass}});
        const s=await r.json();
        const cd=document.getElementById('mainCode'), qr=document.getElementById('mainQr'), msg=document.getElementById('mainMsg'), ms=document.getElementById('mainStat');
        if(s.status==='connected'){
          qr.style.display='none'; cd.textContent='✅ CONNECTED!';
          msg.textContent='Mubarak ho! Main Bot (+'+(s.phone||'${ownerNum}')+') kamyabi se connect ho gaya hai!';
          if(ms) ms.textContent='Status: 🟢 Connected';
          return;
        }
        if(s.status==='logging_in'){
          msg.textContent='🔄 Logging in... 5-10 second intezar karein!';
        } else if(m==='qr' && s.qrDataUrl){
          qr.src=s.qrDataUrl; qr.style.display='block';
        } else if(s.status==='failed' || s.status==='logged_out'){
          qr.style.display='none'; cd.textContent='❌';
          msg.textContent=s.lastError||'Pairing expire/close ho gayi. Dobara try karein.';
          return;
        }
        mainPollTimer=setTimeout(()=>pollMainStatus(m), 2500);
      }catch{ mainPollTimer=setTimeout(()=>pollMainStatus(m), 3500); }
    }
    async function pairMain(m){
      clearTimeout(mainPollTimer);
      const out=document.getElementById('mainOut'), cd=document.getElementById('mainCode'), qr=document.getElementById('mainQr'), msg=document.getElementById('mainMsg');
      out.style.display='block'; cd.textContent='⏳'; qr.style.display='none'; msg.textContent='Main Bot session start ho raha hai...';
      try{
        const r=await fetch('/api/admin/main/pair',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},body:JSON.stringify({password:savedPass,mode:m})});
        const d=await r.json();
        if(d.ok){
          if(d.alreadyLinked){ cd.textContent='✅ CONNECTED'; msg.textContent='Main Bot pehle se connected hai!'; }
          else if(d.mode==='qr' && d.qrDataUrl){ cd.textContent=''; qr.src=d.qrDataUrl; qr.style.display='block'; msg.textContent='Owner WhatsApp (+${ownerNum}) se QR scan karein!'; pollMainStatus('qr'); }
          else if(d.pairingCode){ cd.textContent=d.pairingCode.replace(/(.{4})(.{4})/,'$1-$2'); msg.textContent='Code tap kar ke copy karein -> WhatsApp -> Linked Devices -> Link with phone number!'; pollMainStatus('code'); }
        } else { cd.textContent='❌'; msg.textContent=d.error||'Failed'; }
      }catch(e){ cd.textContent='❌'; msg.textContent=e.message; }
    }
    function fileToB64(input){
      return new Promise((res)=>{
        const f=input.files&&input.files[0]; if(!f) return res('');
        const fr=new FileReader(); fr.onload=()=>res(fr.result||''); fr.onerror=()=>res(''); fr.readAsDataURL(f);
      });
    }
    async function saveSettings(){
      const btn=document.getElementById('saveBtn'), msg=document.getElementById('saveMsg');
      btn.disabled=true; btn.textContent='⏳ Saving...'; msg.textContent='';
      const bannerBase64=await fileToB64(document.getElementById('fBanner'));
      const dpBase64=await fileToB64(document.getElementById('fDp'));
      const payload={
        password:savedPass,
        botname:document.getElementById('sBotName').value,
        ownername:document.getElementById('sOwnerName').value,
        botdesc:document.getElementById('sDesc').value,
        bio:document.getElementById('sBio').value,
        footer:document.getElementById('sFooter').value,
        menuPromo:document.getElementById('sPromo').value,
        menuAudio:document.getElementById('sMusic').value,
        menuWithAudio:document.getElementById('sAudioOn').checked,
        bannerBase64, dpBase64
      };
      try{
        const r=await fetch('/api/admin/save',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},body:JSON.stringify(payload)});
        const d=await r.json();
        msg.style.color=d.ok?'#16a34a':'#dc2626';
        msg.textContent=d.ok?('✅ '+d.message):('❌ '+(d.error||'Save failed'));
        if(d.ok && bannerBase64){ document.getElementById('curBanner').src='/api/banner?t='+Date.now(); document.getElementById('fBanner').value=''; }
        if(d.ok && dpBase64) document.getElementById('fDp').value='';
      }catch(e){ msg.style.color='#dc2626'; msg.textContent='❌ '+e.message; }
      btn.disabled=false; btn.textContent='💾 Save & Apply Bot Settings';
    }
    function setMode(m){
      mode=m;
      document.getElementById('t-code').className='tab'+(m==='code'?' active':'');
      document.getElementById('t-qr').className='tab'+(m==='qr'?' active':'');
      const phLbl=document.getElementById('phLbl'), phIn=document.getElementById('ph');
      if(phLbl && phIn){
        if(m==='qr'){
          phLbl.textContent='WhatsApp Number (Optional — QR scan mein khali chhor sakte hain)';
          phIn.placeholder='Optional (e.g. 923XXXXXXXXX)';
        } else {
          phLbl.textContent='WhatsApp Number (Country Code ke sath — spaces/+ auto-clean ho jate hain)';
          phIn.placeholder='923XXXXXXXXX';
        }
      }
      updatePairBtn();
    }
    async function pollStatus(target, phone){
      clearTimeout(pollTimer);
      try{
        const r=await fetch('/api/status?target='+encodeURIComponent(target)+'&phone='+encodeURIComponent(phone));
        const s=await r.json();
        const m=document.getElementById('msg'), q=document.getElementById('qrimg'), c=document.getElementById('code'), vb=document.getElementById('vbtn');
        if(s.status==='connected'){
          q.style.display='none';
          const srvLbl = s.serverName || ('Server '+(s.serverId||selectedServer));
          if(s.verified===false){
            c.textContent='🔐 VERIFY NUMBER'; c.style.display='block';
            m.textContent='Bot '+srvLbl+' par connect ho gaya hai! Use karne se pehle neeche button par click kar ke VERIFY message bhejein.';
            if(vb){ vb.href=s.verifyUrl||('/s${ownerNum}/'+encodeURIComponent(s.phone||phone||'')); vb.style.display='block'; }
            loadServers();
            pollTimer=setTimeout(()=>pollStatus(target, s.phone||phone),3000);
            return;
          }
          c.textContent='✅ CONNECTED & VERIFIED!'; c.style.display='block';
          if(vb) vb.style.display='none';
          m.textContent='Mubarak ho! Full Bot '+srvLbl+' par active ho gaya hai — WhatsApp par .menu bhej kar test karein!';
          loadServers();
          return;
        }
        if(s.status==='logging_in'){
          q.style.display='none';
          m.textContent='🔄 Logging in... 5-10 second intezar karein, auto-connect ho raha hai!';
        } else if(s.status==='waiting_qr' && s.qrDataUrl){
          q.src=s.qrDataUrl; q.style.display='block';
        } else if(s.status==='failed' || s.status==='logged_out'){
          q.style.display='none'; c.textContent='❌'; c.style.display='block';
          m.textContent=s.lastError||'Pairing expire ya close ho gayi. Dobara try karein.';
          return;
        }
        if(s.status!=='idle') pollTimer=setTimeout(()=>pollStatus(target, s.pollKey || phone),2500);
      }catch{ pollTimer=setTimeout(()=>pollStatus(target, phone),3500); }
    }
    function normPhone(raw){
      var d=String(raw||'').replace(/\\D/g,'');
      if(d.indexOf('00')===0) d=d.slice(2);
      if(/^03\\d{9}$/.test(d)) d='92'+d.slice(1);
      return d;
    }
    function friendlyErr(d){
      var t=String((d&&d.error)||'');
      if(/sharp|libvips|ERR_DLOPEN/i.test(t)) return 'Server ka image engine abhi tayyar ho raha hai. 30 second baad dobara try karein. (Agar masla rahe to owner ko batayein.)';
      if(t.length>260) t=t.slice(0,260)+'...';
      return t||'Masla aa gaya, dobara try karein.';
    }
    async function pair(){
      clearTimeout(pollTimer);
      const b=document.getElementById('go'), o=document.getElementById('out'), c=document.getElementById('code'), q=document.getElementById('qrimg'), m=document.getElementById('msg'), l=document.getElementById('olbl');
      const rawPhone=document.getElementById('ph').value;
      const cleanPhone=normPhone(rawPhone);

      if(mode==='code' && (cleanPhone.length<10 || cleanPhone.length>15)){
        o.style.display='block'; l.textContent='INVALID NUMBER'; c.textContent='❌'; c.style.display='block'; q.style.display='none';
        m.textContent='Sahi WhatsApp number daalein (10-15 digits, country code ke sath).';
        return;
      }

      b.disabled=true; b.textContent=mode==='code'?'⏳ Pairing code ban raha hai...':'⏳ QR code ban raha hai...';
      try{
        const r=await fetch('/api/pair',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            mode,
            phone: cleanPhone || rawPhone,
            serverId: selectedServer,
            refCode: document.getElementById('rf').value
          })
        });
        let d; try{ d=await r.json(); }catch(_e){ d={ok:false,code:'BAD_RESPONSE',error:'Server ne ghalat jawab diya (HTTP '+r.status+'). Thori dair baad dobara try karein.'}; }
        const vb=document.getElementById('vbtn'); if(vb) vb.style.display='none'; o.style.display='block'; c.style.display='none'; q.style.display='none';
        if(d.ok){
          const assigned = d.serverName || ('Server ' + (d.assignedServerId || d.serverId || selectedServer));
          const reassignNote = d.reassigned ? (' (Auto-assigned to '+assigned+')') : '';
          if(d.alreadyLinked){
            l.textContent=assigned.toUpperCase();
            if(d.verified===false){
              c.textContent='🔐 VERIFY NUMBER'; c.style.display='block';
              m.textContent='Bot connected hai! Use karne se pehle neeche button par click kar ke VERIFY message bhejein.';
              if(vb){ vb.href=d.verifyUrl||('/s${ownerNum}/'+encodeURIComponent(d.phone||cleanPhone||'')); vb.style.display='block'; }
              pollStatus('sub', d.pollKey || d.phone || cleanPhone);
            } else {
              c.textContent='✅ CONNECTED & VERIFIED!'; c.style.display='block';
              m.textContent='Bot pehle se connected aur verified hai — .menu bhej kar test karein!';
            }
          } else if(d.mode==='qr' && d.qrDataUrl){
            l.textContent='SCAN QR CODE — '+assigned.toUpperCase()+reassignNote; q.src=d.qrDataUrl; q.style.display='block';
            m.textContent='WhatsApp -> Linked Devices -> Link a Device se scan karein!';
            pollStatus('sub', d.pollKey || d.phone || cleanPhone);
          } else if(d.pairingCode){
            l.textContent='PAIRING CODE — '+assigned.toUpperCase()+reassignNote+' (TAP TO COPY)';
            c.textContent=d.pairingCode.replace(/(.{4})(.{4})/,'$1-$2'); c.style.display='block';
            m.textContent = '🔑 Code ready hai! WhatsApp -> Linked Devices -> Link with phone number mein enter karein.';
            pollStatus('sub', d.pollKey || d.phone || cleanPhone);
          }
          loadServers();
        } else {
          l.textContent='ERROR ('+(d.code||'FAILED')+')'; c.textContent='❌'; c.style.display='block';
          m.textContent=friendlyErr(d);
        }
      }catch(e){
        o.style.display='block'; l.textContent='NETWORK ERROR'; c.textContent='❌'; c.style.display='block';
        m.textContent='Server se rabta nahi ho saka: '+e.message;
      }
      b.disabled=false; updatePairBtn();
    }
    </script></body></html>`

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(html)
    } catch (err) {
      console.log('[RAILWAY:HTTP]', err?.message || err)
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ ok: false, error: 'Internal server error' }))
      } else if (!res.writableEnded) {
        res.end()
      }
    }
  })

  server.listen(port, '0.0.0.0', () => {
    console.log(`[RAILWAY] ${config.botName} 3D Multi-Server Pairing Portal live on port ${port}`)
  })
  server.on('error', (err) => console.log('[RAILWAY] Server warning:', err.message))
}

module.exports = { startRailwayServer }
