# ULTRON PRO — ponte Ollama

Serviço Node.js 20+ que adapta o aplicativo ULTRON ao endpoint local do Ollama. Modelo padrão: `qwen3:0.6b`, uma opção mais leve para computadores com pouca memória. O serviço não hospeda o modelo e não substitui a instalação do Ollama.

## Instalar o Ollama no Windows

1. Baixe e instale em https://ollama.com/download/windows.
2. Abra o PowerShell e execute:

```powershell
ollama pull qwen3:0.6b
ollama run qwen3:0.6b
```

3. Digite uma mensagem para confirmar que respondeu; use `/bye` para sair.
4. Confira a instalação com `ollama list`.

## Preparar a ponte

Instale Node.js 20 ou mais recente em https://nodejs.org/.

No PowerShell, entre na pasta `bridge` do repositório e configure as variáveis desta sessão:

```powershell
$env:ULTRON_BRIDGE_TOKEN = [guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()
$env:OLLAMA_URL = "http://127.0.0.1:11434"
$env:OLLAMA_MODEL = "qwen3:0.6b"
$env:HOST = "127.0.0.1"
$env:PORT = "8787"
node server.mjs
```

Guarde o token gerado no PowerShell para inserir no app. Não o publique nem o envie em capturas de tela. Mantenha essa janela aberta enquanto usar a ponte.

Em outro PowerShell, teste localmente:

```powershell
$token = $env:ULTRON_BRIDGE_TOKEN
```

Como variáveis de ambiente são específicas de cada janela, copie o token da primeira janela e use:

```powershell
$headers = @{ Authorization = "Bearer COLE_AQUI_O_TOKEN" }
$body = @{
  model = "qwen3:0.6b"
  messages = @(@{ role = "user"; content = "Responda apenas: ULTRON conectado." })
} | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri "http://127.0.0.1:8787/api/chat" -Method Post -Headers $headers -ContentType "application/json" -Body $body
```

A resposta deve conter `text` e `model`.

## Conectar o celular

O app exige HTTPS válido e token Bearer. O endereço local HTTP acima serve somente para testar a ponte no computador. Para conectar o celular, publique a porta 8787 por um proxy/túnel HTTPS confiável, com autenticação e limites de tráfego, e informe no ULTRON o endereço HTTPS resultante e o token. Nunca exponha a porta 11434 do Ollama à internet.

## Segurança

- A ponte escuta em `127.0.0.1` por padrão.
- Exige token com pelo menos 32 caracteres.
- Aceita somente o modelo configurado, limita o corpo e as mensagens, e aplica timeout de 90 segundos.
- Não registra prompts nem tokens.
- Configure TLS, firewall, allowlist CORS para builds web e rate limit no proxy antes de permitir acesso externo.
- O token do aplicativo fica apenas na memória da sessão.

## Limites

A ponte depende do computador ligado e conectado enquanto o ULTRON usa o modelo remoto. Isso não instala um modelo dentro do celular nem oferece IA generativa offline. A instalação do Ollama e do modelo deve ser feita no Windows do usuário; não foi executada remotamente.
