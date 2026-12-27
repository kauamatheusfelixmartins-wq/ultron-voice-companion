# ULTRON Local Bridge

Ponte local entre o app Android e o Ollama no computador. Usa somente APIs nativas do Node.js; não exige conta, chave de API paga ou cartão.

## Requisitos

- Node.js 20 ou superior.
- Ollama instalado e iniciado no computador.
- Modelo disponível no Ollama (padrão: `qwen3:4b`).

Baixe o modelo uma vez:

```bash
ollama pull qwen3:4b
```

## Iniciar

Linux/macOS:

```bash
export ULTRON_TOKEN="troque-por-um-token-longo-e-aleatorio"
export OLLAMA_MODEL="qwen3:4b"
node local-server/server.mjs
```

PowerShell:

```powershell
$env:ULTRON_TOKEN="troque-por-um-token-longo-e-aleatorio"
$env:OLLAMA_MODEL="qwen3:4b"
node local-server/server.mjs
```

O servidor escuta na rede local na porta 8787. Libere essa porta somente na rede privada do computador e não configure encaminhamento de porta no roteador.

## Endpoints

- `GET /health`: verifica se a ponte está ativa.
- `POST /api/chat`: recebe `{ "messages": [{ "role": "user", "content": "Olá" }] }`.

Envie o cabeçalho `Authorization: Bearer SEU_TOKEN`. A ponte encaminha a conversa para `http://127.0.0.1:11434/api/chat` e devolve `{ "text": "...", "model": "qwen3:4b", "done": true }`.

## Variáveis

| Variável | Padrão | Uso |
|---|---|---|
| `ULTRON_TOKEN` | obrigatório | Token de acesso compartilhado com o app |
| `ULTRON_HOST` | `0.0.0.0` | Interface de rede |
| `ULTRON_PORT` | `8787` | Porta da ponte |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Endereço local do Ollama |
| `OLLAMA_MODEL` | `qwen3:4b` | Modelo padrão |

## Segurança e limites desta etapa

- A ponte exige token e não publica a porta do Ollama.
- Use apenas em Wi-Fi confiável; não exponha a porta à internet.
- O token não deve ser colocado no GitHub nem compartilhado publicamente.
- Esta é a primeira etapa do backend. O app ainda precisa de uma tela segura para configurar endereço e token e chamar `/api/chat`.
- Não há pesquisa web, memória sincronizada ou agentes cooperativos nesta versão.
- Se o computador ou Ollama estiver desligado, a IA avançada fica indisponível; as funções locais do app continuam separadas.
