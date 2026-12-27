# ULTRON OS — interface gráfica e avatar

## Direção visual
A interface principal deve ser uma central de comando em tela cheia, com identidade própria:
- Fundo escuro e alto contraste, sem excesso de animações.
- Avatar 3D central como elemento de presença, com estados idle, ouvindo, pensando, falando e erro.
- Painel lateral de agentes com estado real: parado, na fila, executando, bloqueado ou concluído.
- Área de conversa com texto e transcrição; microfone sempre com indicador visível.
- Barra de status com bateria, temperatura, rede, armazenamento e memória quando o hardware fornecer esses dados.
- Acessibilidade: fonte escalável, navegação por toque/teclado, contraste e modo de baixo consumo.

## Stack proposta por etapas
1. **Primeira GUI 2D:** SDL2 + C/C++ em framebuffer/DRM quando disponível. Não exigir compositor pesado no primeiro boot.
2. **Renderização:** SDL2 para janelas, entrada e desenho 2D; OpenGL ES 2/3 apenas quando o driver gráfico real estiver disponível.
3. **Avatar:** carregar um modelo glTF otimizado, com malha low-poly, texturas pequenas e animações limitadas. O avatar não deve bloquear a interface nem consumir CPU continuamente.
4. **Voz:** serviço separado de ASR/TTS offline. Interface só solicita captura depois de consentimento explícito e mostra quando o microfone está ativo.
5. **Agentes:** UI conversa com o orquestrador por IPC local (socket Unix), nunca chama ferramentas privilegiadas diretamente.

## Modos de desempenho
- **Eco:** 2D estático, avatar oculto, animação mínima.
- **Normal:** avatar low-poly com animação limitada e interface 2D.
- **Demonstração:** animações extras apenas em hardware com folga térmica e de memória.

O modo deve ser escolhido automaticamente por medições e poder ser alterado pelo usuário.

## Contrato de estado para a interface
A GUI não inventa estados. O serviço do orquestrador publica eventos estruturados:
- `system.status`
- `agent.state`
- `task.progress`
- `voice.permission`
- `voice.activity`
- `resource.metrics`

Cada evento inclui timestamp, origem e versão do esquema. Dados inválidos são ignorados e registrados.

## Segurança e privacidade
- Microfone, wake word, câmera e rede ficam desativados até configuração e consentimento.
- A UI não armazena transcrições por padrão.
- Memória persistente é opt-in e pode ser revisada e apagada pelo usuário.
- Ações destrutivas e operações externas exigem confirmação humana.
- O avatar não simula estar ouvindo/pensando quando os serviços estão desligados.

## Critérios antes de integrar
- Testar interface 2D no QEMU com dispositivo gráfico virtual.
- Medir RAM, CPU e latência com o notebook de 4 GB.
- Testar navegação por toque e escala em resoluções diferentes.
- Validar drivers DRM/KMS e OpenGL ES na placa-alvo antes de habilitar avatar 3D.
- Manter fallback de terminal se a GUI falhar.

## Estado atual
Especificação de design e arquitetura. Nenhuma GUI SDL2, renderizador 3D, avatar, ASR ou TTS foi compilado ou integrado ainda. O QEMU atual usa console serial, portanto o primeiro teste de boot continua sendo terminal.
