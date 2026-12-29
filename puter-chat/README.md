# ULTRON Chat — Puter.js

Standalone web chat companion for the ULTRON project.

## Run locally

Serve this directory over HTTP (do not open `index.html` as a `file://` URL):

```bash
cd puter-chat
python -m http.server 8080
```

Then open http://localhost:8080 in a browser, sign in with Puter, choose a model, and chat.

## Included

- Responsive Portuguese (Brazil) chat interface.
- Puter.js AI chat with streamed output.
- Model selector (Muse Spark, GPT and Claude options).
- Stop generation and clear the current conversation.
- ULTRON system prompt.

## Important limits

- This is an online web companion, not the native Android app and not offline inference.
- Puter account sign-in and applicable Puter quotas/usage rules are required. Model availability can change; change the model selector if one is unavailable.
- No API key is embedded in the source.
- Conversation history currently lives in page memory only and is cleared when the page reloads.
- Footer links to https://developer.puter.com as required by Puter.js.
