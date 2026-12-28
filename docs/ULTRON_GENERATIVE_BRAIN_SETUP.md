# ULTRON PRO — instalar o modelo gratuito no Windows

## Modelo recomendado para começar

Use `qwen3:0.6b` neste computador se ele tiver somente 4 GB de RAM. O arquivo do modelo tem aproximadamente 523 MB, mas o Windows, o Ollama e o próprio modelo também consomem memória durante a execução. O modelo 4B exige muito mais recursos e não é a escolha inicial recomendada para esse hardware.

A página oficial do modelo: https://ollama.com/library/qwen3:0.6b

## Passo 1 — instalar Ollama

1. Abra https://ollama.com/download/windows
2. Clique para baixar o instalador do Windows.
3. Abra o arquivo baixado (OllamaSetup.exe).
4. Siga a instalação padrão.
5. Abra o Ollama pelo menu Iniciar. Ele fica disponível em segundo plano.

## Passo 2 — baixar o modelo

1. Abra o menu Iniciar do Windows.
2. Digite `PowerShell` e abra o Windows PowerShell.
3. Copie e execute:

```powershell
ollama pull qwen3:0.6b
```

4. Aguarde o download terminar. É necessário estar conectado à internet.

## Passo 3 — conversar com o modelo

No mesmo PowerShell, execute:

```powershell
ollama run qwen3:0.6b
```

Digite:

```text
Responda em português: diga que você está conectado ao ULTRON.
```

Para sair da conversa, digite `/bye`.

## Passo 4 — confirmar que o modelo foi instalado

Execute:

```powershell
ollama list
```

A lista deve mostrar `qwen3:0.6b`.

Para testar a API local do Ollama:

```powershell
$body = @{
  model = "qwen3:0.6b"
  messages = @(@{ role = "user"; content = "Responda apenas: ULTRON funcionando." })
  stream = $false
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri "http://localhost:11434/api/chat" -Method Post -ContentType "application/json" -Body $body
```

A resposta deve conter o texto gerado pelo modelo.

## Próxima etapa: ligar o modelo ao aplicativo ULTRON

O Ollama instalado no computador ainda não conecta diretamente ao app: o aplicativo exige uma ponte HTTPS autenticada. Este repositório contém essa ponte em `bridge/server.mjs`. O próximo passo é instalar Node.js 20+, iniciar a ponte com o mesmo modelo `qwen3:0.6b` e publicar a rota através de HTTPS seguro. Não exponha a porta 11434 diretamente à internet.

O endpoint do app deve ser HTTPS. `http://localhost:11434` funciona apenas como teste local do Ollama e não deve ser colocado no campo HTTPS do app.

## Se der erro

- Se aparecer “ollama não é reconhecido”: feche e abra novamente o PowerShell; se persistir, reinicie o Windows e confirme que o Ollama foi instalado.
- Se não conectar: abra o aplicativo Ollama pelo menu Iniciar e tente novamente.
- Se o download falhar: confira a internet e repita `ollama pull qwen3:0.6b`.
- Se o computador ficar muito lento ou faltar memória: feche programas pesados. Não tente o modelo 4B nesse computador.

## O que não foi feito automaticamente

A instalação precisa ser executada no seu Windows, pois não tenho acesso remoto ao seu computador. Nenhum modelo foi baixado no seu PC por esta alteração. Este guia e o código da ponte estão no repositório; o funcionamento real depende de seguir os passos e testar no computador.
