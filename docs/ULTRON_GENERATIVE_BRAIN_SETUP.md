# Como usar o cérebro generativo do ULTRON PRO

## Estado real

O aplicativo já contém o cliente e a tela de configuração para um provedor generativo opcional. Isso **não significa que exista um modelo hospedado pelo projeto** ou que o app já venha com um modelo offline instalado.

Para obter respostas generativas, é necessário ter:
- um servidor que execute Ollama e tenha um modelo instalado (a configuração atual seleciona `qwen3:4b`);
- uma ponte HTTPS acessível pelo aparelho;
- um token Bearer que a ponte reconheça.

O endpoint HTTP padrão do Ollama não é suficiente por si só: o cliente ULTRON espera o contrato abaixo. Não exponha a porta do Ollama diretamente à internet.

## Contrato da ponte

O app envia um POST para `<endpoint>/api/chat` (ou usa o endpoint se já terminar em `/api/chat`), com:
- `Content-Type: application/json`;
- `Authorization: Bearer <token>`;
- JSON com `messages` (papéis `system`, `user` e `assistant`) e, opcionalmente, `model`.

A ponte deve encaminhar a conversa ao Ollama e devolver JSON neste formato:

```json
{
  "text": "Resposta gerada pelo modelo",
  "model": "qwen3:4b"
}
```

A resposta precisa conter `text` não vazio. A ponte deve validar o token, limitar tamanho e tempo das requisições e não registrar tokens ou conteúdo privado nos logs. Use TLS válido; não desative a autenticação.

## Configurar no aplicativo

1. Inicie o app ULTRON PRO.
2. Abra **Configurações** e localize **Modelo generativo opcional**.
3. Informe a URL HTTPS da ponte e o token Bearer.
4. Toque em **Testar e conectar nesta sessão**.
5. Aguarde a mensagem de conexão confirmada. Se falhar, o app continua no modo local.

O endpoint pode ser lembrado no aparelho. O token não é persistido: após reiniciar o app, informe-o novamente e teste a conexão. Para desconectar, use o botão de desconexão na mesma seção.

## O que funciona sem configurar servidor

O modo local oferece a interface, voz do sistema, comandos de lembretes, memória explícita local e pesquisa online quando há internet. A pesquisa e o clima dependem de conexão. Sem uma ponte configurada, conversas gerais usam respostas locais, não um LLM.

O LG K11+ com Android 7.1.2 não deve ser considerado capaz de executar localmente o modelo Qwen3:4b. A execução on-device exige uma integração nativa e avaliação de memória, armazenamento e desempenho que ainda não foram feitas.

## Limitações conhecidas

- A ponte e o Ollama precisam ser instalados e mantidos separadamente.
- A conexão generativa atual atende conversa geral, cálculo e comunicação; memória, lembretes e pesquisa continuam nos fluxos especializados.
- A primeira integração envia a mensagem atual, não o histórico completo nem as memórias locais.
- Não há APK validado nem confirmação de execução em aparelho nesta revisão.
