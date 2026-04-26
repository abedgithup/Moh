const USER_ID = "3d75d07e-a861-43be-8007-3f8b180995e5";

// Generate VLESS link
function vlessLink(uuid, hostname) {
  return `vless://${uuid}@${hostname}:443?encryption=none&security=tls&sni=${hostname}&fp=chrome&type=ws&host=${hostname}&path=/ws&ed=4096#${hostname}`;
}

// UTF-8 safe Base64 encoder (fixes 1101)
function toBase64(str) {
  return btoa(unescape(encodeURIComponent(str)));
}

export default {
  async fetch(request) {
    try {
      const url = new URL(request.url);

      // Plain VLESS link
      if (url.pathname === `/${USER_ID}`) {
        return new Response(vlessLink(USER_ID, url.hostname), {
          headers: { "Content-Type": "text/plain" }
        });
      }

      // Base64 subscription
      if (url.pathname === "/sub/v2ray") {
        const base64 = toBase64(vlessLink(USER_ID, url.hostname) + "\n");
        return new Response(base64, {
          headers: { "Content-Type": "text/plain" }
        });
      }

      // JSON config
      if (url.pathname === "/config") {
        const cfg = {
          protocol: "vless",
          uuid: USER_ID,
          server: url.hostname,
          port: 443,
          encryption: "none",
          security: "tls",
          sni: url.hostname,
          fingerprint: "chrome",
          transport: "ws",
          host: url.hostname,
          path: "/ws",
          ed: 4096
        };
        return new Response(JSON.stringify(cfg, null, 2), {
          headers: { "Content-Type": "application/json" }
        });
      }

      // Control panel HTML
      const html = `<!DOCTYPE html>
<html>
<head>
  <title>FoxCloud Test</title>
  <meta charset="UTF-8">
</head>
<body>
  <h1>FoxCloud Test Panel</h1>

  <button onclick="fetch('/${USER_ID}')
    .then(r=>r.text())
    .then(t=>document.getElementById('out').value=t)">
    VLESS Link
  </button>

  <button onclick="fetch('/sub/v2ray')
    .then(r=>r.text())
    .then(t=>document.getElementById('out').value=t)">
    Base64 Sub
  </button>

  <button onclick="fetch('/config')
    .then(r=>r.json())
    .then(j=>document.getElementById('out').value=JSON.stringify(j,null,2))">
    JSON Config
  </button>

  <br><br>

  <textarea id="out" rows="6" cols="80" placeholder="Click a button"></textarea>
  <br>

  <button onclick="navigator.clipboard.writeText(document.getElementById('out').value)">
    Copy
  </button>

  <p>Subscription URL: <code>${url.origin}/sub/v2ray</code></p>
</body>
</html>`;

      return new Response(html, {
        headers: { "Content-Type": "text/html" }
      });

    } catch (e) {
      return new Response("Worker Error: " + e.message, { status: 500 });
    }
  }
};