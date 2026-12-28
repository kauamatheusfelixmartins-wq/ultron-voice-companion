# ULTRON PRO — Ollama HTTPS bridge

This small Node.js 20+ service adapts the ULTRON app contract to Ollama's `/api/chat`. It is an optional bridge, not a hosted service and not an on-device model. Keep Ollama bound to localhost and expose this bridge only through a TLS reverse proxy (for example, Caddy). Never expose Ollama's port 11434 publicly.

## 1. Install a model on the host

Install Ollama from its official distribution, then run:

```sh
ollama pull qwen3:4b
ollama list
```

The host must have enough RAM for the model. If it cannot load Qwen3:4b, choose a smaller model and change `OLLAMA_MODEL` and the app's configured model together.

## 2. Start the bridge

Requires Node.js 20 or newer. From this directory:

```sh
cp .env.example .env
` `` `sh
openssl rand -hex 32
` `` `
```

Put the generated secret in `ULTRON_BRIDGE_TOKEN` in your service environment; do not commit `.env`. Set `OLLAMA_URL`, `OLLAMA_MODEL`, `HOST=127.0.0.1`, and `PORT=8787`, then start:

```sh
node server.mjs
```

The process intentionally binds to loopback by default. Run it under a service manager and place a TLS reverse proxy in front of it. The public HTTPS URL must forward `/api/chat` to `http://127.0.0.1:8787/api/chat`. Configure the app with that HTTPS URL and the same bearer token.

For a browser build, set `ALLOWED_ORIGINS` to the exact app origin(s), separated by commas. Do not use wildcard CORS with bearer credentials.

## 3. Test

```sh
curl --fail-with-body https://YOUR-DOMAIN/api/chat \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen3:4b","messages":[{"role":"user","content":"Responda apenas: ULTRON conectado."}]}'
```

Expected shape:

```json
{"text":"ULTRON conectado.","model":"qwen3:4b"}
```

## Security notes

- Use a long random bearer token (32+ characters) and valid HTTPS/TLS.
- Keep port 11434 private; only the bridge should reach Ollama.
- The bridge accepts only the configured model, caps request bodies and message sizes, applies a 90-second upstream timeout, and does not log request bodies or credentials.
- Use a firewall and rate limiting at the reverse proxy. Do not expose this service directly to the public internet without TLS, rate limiting and operational monitoring.
- The bearer token is a shared secret. Rotate it if exposed.
- The mobile app keeps the token in session memory; the user must enter it again after restarting the app.

## Current limitations

The app currently sends the current user request only (not a full conversation transcript or local memory). The bridge does not provide remote hosting, user accounts, model downloads, or an offline mobile runtime. A PC/server is needed while using this remote provider. The basic app features remain local.
