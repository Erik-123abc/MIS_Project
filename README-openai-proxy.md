# Youth Career Bridge OpenAI Proxy

This local proxy keeps your OpenAI API key out of the browser HTML.

## Start the proxy

From the `outputs` folder:

```bash
OPENAI_API_KEY="your_openai_api_key_here" node ycb-openai-proxy.mjs
```

Optional model override:

```bash
OPENAI_MODEL="gpt-4o-mini" OPENAI_API_KEY="your_openai_api_key_here" node ycb-openai-proxy.mjs
```

The proxy allows up to 1,800 output tokens by default so the structured career analysis is not cut off. You can override it when needed:

```bash
MAX_OUTPUT_TOKENS=2200 OPENAI_API_KEY="your_openai_api_key_here" node ycb-openai-proxy.mjs
```

Then open:

```text
youth-career-bridge.html
```

The HTML calls:

```text
http://localhost:8787/api/ai
```

If the proxy is not running, the app falls back to its offline AI simulation so the demo still works.
