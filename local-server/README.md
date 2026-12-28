# ULTRON Local Bridge

Ponte HTTPS entre o app Android e o Ollama no computador. Requer Node.js 20+, Ollama e um certificado TLS válido para o nome DNS usado no campo de URL do app.

## Requisitos de IA

```bash
ollama pull qwen3:4b
```

## TLS obrigatório

A ponte **não inicia em HTTP**. Obtenha um certificado emitido por uma autoridade certificadora confiável pelo Android e que inclua o hostname usado pelo telefone no SAN. Use o certificado completo (incluindo intermediários) e a chave privada correspondente. Não use certificado autoassinado em produção, não desative validação TLS e não instale CA desconhecida no telefone.

Defina os caminhos para os arquivos PEM no computador que executa a ponte:

Linux/macOS:
```bash
export ULTRON_TOKEN="gere-um-token-longo-e-aleatorio"
export ULTRON_TLS_CERT_FILE="/caminho/privado/fullchain.pem"
export ULTRON_TLS_KEY_FILE="/caminho/privado/privkey.pem"
export ULTRON_MODEL="qwen3:4b"
node local-server/server.mjs
```

PowerShell:
```powershell
$env:ULTRON_TOKEN="gere-um-token-longo-e-aleatorio"
$env:ULTRON_TLS_CERT_FILE="C:\caminho\privado\fullchain.pem"
$env:ULTRON_TLS_KEY_FILE="C:\caminho\privado\privkey.pem"
$env:OLLAMA_MODEL="qwen3:4b"
node local-server/server.mjs
```

O padrão é escutar somente em `127.0.0.1:8787`. Para aceitar conexões do telefone na rede local, configure explicitamente `ULTRON_HOST=0.0.0.0` e permita a porta 8787 apenas na firewall para a rede Wi-Fi privada. Não configure encaminhamento de porta no roteador nem exponha a ponte diretamente à internet. A URL no app deve ser `https://SEU_HOST:8787/api/chat`, e o certificado precisa ser válido para `SEU_HOST` e confiável pelo Android.

## Endpoints

- `GET /health`: verifica se a ponte está ativa.
- `POST /api/chat`: recebe `{"messages":[{"role":"user","content":"Olá"}]}` e devolve `{"text":"...","model":"qwen3:4b","done":true}`.

Envie `Authorization: Bearer SEU_TOKEN`. A ponte encaminha a conversa ao Ollama em `http://127.0.0.1:11434/api/chat`; esse tráfego permanece local no computador.

## Variáveis

| Variável | Padrão | Uso |
|---|---|---|
| `ULTRON_TOKEN` | obrigatório | Token da ponte |
| `ULTRON_TLS_CERT_FILE` | obrigatório | Certificado TLS PEM |
| `ULTRON_TLS_KEY_FILE` | obrigatório | Chave privada TLS PEM |
| `ULTRON_HOST` | `127.0.0.1` | Interface de escuta |
| `ULTRON_PORT` | `8787` | Porta HTTPS |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Ollama local |
| `OLLAMA_MODEL` | `qwen3:4b` | Modelo padrão |

O servidor exige TLS 1.2 ou superior, token e certificado/chave presentes. A validação normal de certificado e hostname do Android não é desativada. Não há fallback HTTP.

## Compatibilidade Android 7.1.2/API 25

O app usa HTTPS com a validação TLS padrão do sistema. Android 7/API 24+ não confia por padrão em CAs instaladas pelo usuário em apps que miram API 24+, então use uma cadeia emitida por CA presente no armazenamento de sistema do aparelho. Certificados locais/autoassinados não são aceitos automaticamente.

## Limites

A ponte só conecta o app ao Ollama. Não implementa pesquisa web, memória sincronizada ou agentes cooperativos. O app ainda exige que o usuário configure URL HTTPS e token; não armazene o token no repositório.
