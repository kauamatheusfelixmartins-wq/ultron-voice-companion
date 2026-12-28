# Arquitetura multiplataforma do ULTRON

## Objetivo

O ULTRON deve funcionar como assistente independente em cada dispositivo compatível: celulares, tablets, computadores e, futuramente, um aparelho físico próprio. O notebook usado pela equipe serve somente para desenvolver, compilar, configurar e transferir instalações. Ele não é servidor, host de modelo, ponte de rede nem requisito para o funcionamento cotidiano.

## Princípios

- **Execução por dispositivo:** cada instalação executa a interface, os recursos locais, a memória e, quando suportado, o modelo generativo no próprio hardware.
- **Local-first e offline:** comandos, preferências e memória local continuam disponíveis sem internet; pesquisa, clima e integrações remotas são opcionais.
- **Adaptação real:** detectar sistema, arquitetura, versão, memória e armazenamento quando as APIs permitirem. Não inferir capacidade de LLM apenas pela versão do sistema ou pelo tamanho da tela.
- **Sem dependência paga:** priorizar runtimes e modelos open-weight/gratuitos. Provedores remotos são opcionais e nunca requisito do núcleo.
- **Integração segura:** descoberta não concede autorização. Toda ação em dispositivo externo exige vínculo explícito, permissões e validação do comando.

## IA no próprio dispositivo

### Android

A primeira linha de investigação técnica é integrar llama.cpp/GGUF por código nativo Android (Kotlin/JNI) exposto ao React Native/Expo por um módulo nativo e config plugin. A documentação atual do projeto demonstra integração Android e compilação cruzada com Android NDK; a configuração publicada usa Android API 28 como plataforma de compilação de referência. Isso não prova compatibilidade com todos os aparelhos nem define sozinho o minSdk do aplicativo.

- Manter o perfil básico atual em aparelhos antigos ou sem recursos medidos.
- Avaliar modelo, quantização, contexto e backend por arquitetura/recursos reais.
- Baixar/selecionar modelos somente após validação de espaço, memória e compatibilidade; informar tamanho e consentimento antes do download.
- Nunca iniciar inferência automaticamente em segundo plano nem bloquear o app se o runtime/modelo não estiver disponível.
- O LG K11+ Android 7.1.2/API 25 permanece aparelho de teste para recursos leves; não prometer LLM local moderno nesse aparelho.
- O runtime deve ser empacotado no app ou instalado como componente no próprio aparelho. Não chamar um servidor Ollama no notebook.

### iOS, desktop e web

Cada plataforma terá um adaptador de runtime próprio, escolhido após validar suporte, licenças, tamanho do pacote e aceleração de hardware. A interface e os agentes de ferramentas devem continuar funcionando quando não houver runtime generativo local. A web não deve alegar inferência local sem detectar um backend suportado.

### Compatibilidade Expo do módulo nativo

O app atualmente usa Expo SDK 58.1.4 e React Native 0.88.2. O módulo de hardware foi escrito com a API v1/ModuleDefinition (`expo-modules-core`), que é a linha compatível com módulos locais em SDK 56–58. A API 2.0 usa outra DSL e requer SDK 59 ou posterior; não foi usada nem houve atualização de SDK.

### Contrato de runtime

A camada TypeScript define o contrato de alto nível em `expo/lib/localInference.ts` (estado, carregar/descarregar modelo, gerar resposta e cancelar via AbortSignal). O adaptador de inferência continua indisponível; ele não simula geração. Foi adicionado um módulo local Expo Android em `expo/modules/ultron-device-info` usando a API de módulos v1/ModuleDefinition, compatível com a linha SDK 58. Ele coleta Android API, ABI primária, RAM total, RAM disponível no momento e armazenamento livre no diretório privado do app. `expo/lib/deviceHardware.ts` expõe esses dados à interface. CPU detalhada, GPU, temperatura e desempenho sustentado ainda não são medidos.\n\nA triagem do candidato Qwen3 0.6B Instruct GGUF Q4 exige preliminarmente Android API 28+, arm64-v8a, 4 GB de RAM total, 2 GB de RAM disponível no momento e 2 GB de armazenamento livre. São filtros heurísticos conservadores, não requisitos oficiais do modelo nem garantia de que ele rode bem. Nenhum modelo é baixado automaticamente. O LG K11+ API 25 é bloqueado para este primeiro candidato, embora o coletor de hardware tenha sido escrito para Android API 25+.

## Casa inteligente: ULTRON Smart Home

### Protocolos e integrações por prioridade

1. **Matter:** caminho prioritário para interoperabilidade entre fabricantes, com comunicação IP local e comissionamento seguro conforme os recursos do dispositivo.
2. **Wi-Fi / Ethernet:** comunicação local com dispositivos e hubs que exponham protocolos documentados.
3. **Bluetooth LE:** descoberta e configuração/pareamento quando suportados; não presumir que Bluetooth seja o canal de controle contínuo.
4. **MQTT:** integração opcional para sensores, microcontroladores e automações que disponibilizem broker autorizado.
5. **Home Assistant:** integração local opcional para reunir dispositivos e protocolos existentes, sem tornar o notebook do usuário o host obrigatório. Um hub dedicado ou equipamento já existente na residência poderá ser necessário conforme a integração.

Zigbee e Z-Wave exigem rádio/hub ou ponte compatível; não são habilitados apenas por Wi-Fi/Bluetooth do celular.

### Experiência planejada

- Tela para adicionar, identificar, renomear, agrupar e remover dispositivos.
- Exibir fabricante, protocolo, capacidades, estado de conexão e permissões.
- Comandos de voz e rotinas somente para ações suportadas pelo dispositivo.
- Controle local sem internet quando o protocolo e a topologia permitirem.
- Acesso remoto, se desejado, somente por solução segura explicitamente configurada; nunca expor portas domésticas diretamente.

### Segurança obrigatória

- Pareamento iniciado pelo usuário e credenciais armazenadas de forma segura no dispositivo.
- Lista de dispositivos autorizados e opção de revogar acesso.
- Não registrar tokens, códigos Matter, senhas Wi-Fi ou conteúdo privado em logs.
- Confirmação adicional para destrancar portas, abrir portões, desativar alarmes ou outras ações sensíveis.
- Não executar comandos recebidos de descoberta, anúncios de rede ou mensagens MQTT sem autenticação e autorização.
- Permissões mínimas para Bluetooth, rede local, localização quando o sistema exigir, câmera apenas para leitura voluntária de QR code.

## Estado real nesta revisão

Já existe um app Expo multiplataforma com interface, roteamento determinístico de agentes, recursos locais, memória explícita e pesquisa/clima opcionais pela internet. A tela Configurações agora apresenta o estado do runtime, tenta ler RAM/ABI/armazenamento via módulo Android e mostra separadamente o que ainda não é medido, além dos adaptadores Smart Home. `expo/lib/smartHome.ts` define os contratos de descoberta, pareamento e execução, valida autorização/capacidade e exige confirmação para ações sensíveis. Os adaptadores Matter/MQTT/Home Assistant atuais são stubs indisponíveis; não descobrem nem controlam aparelhos. O roteador também encaminha intenções domésticas ao agente Casa Inteligente, marcado como limitado.

Ainda não estão implementados: runtime LLM nativo, gerenciador/baixador de modelos, medição de CPU/GPU/temperatura, controlador Matter, cliente MQTT, integração Home Assistant, descoberta/pareamento real, sincronização entre instalações ou controle remoto seguro. O módulo nativo de leitura de hardware foi adicionado ao código, mas ainda precisa de prebuild/compilação e teste em Android real. Não há APK validado nesta revisão.

## Próximas etapas técnicas

1. Criar contrato TypeScript de runtime e testes sem motor, mantendo fallback local.
2. Criar módulo Expo nativo Android e protótipo llama.cpp em arm64-v8a; validar build e consumo em aparelhos reais.
3. Separar perfis de compatibilidade por plataforma e arquitetura, sem prometer suporte a hardware não testado.
4. Prototipar integração Matter em módulo nativo e confirmar requisitos Android/iOS antes de adicionar dependências.
5. Implementar cadastro/autorizações e só então conectar MQTT/Home Assistant.
6. Validar cada protocolo com dispositivos reais e documentar limites de funcionamento offline.

## Referências técnicas

- llama.cpp Android: https://github.com/ggml-org/llama.cpp/blob/master/docs/android.md
- Arm AI Chat (alternativa de runtime Android baseada em llama.cpp, Apache-2.0, publicada como `com.arm:ai-chat:0.1.0` no Maven Central): https://github.com/arm/ai-chat — o tutorial de app de exemplo pede minSdk 33, então não foi escolhida como runtime universal para o minSdk 25 do ULTRON.
- llama.cpp build / Android NDK: https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md
- Expo config plugins: https://docs.expo.dev/config-plugins/introduction/
- Expo native module + config plugin: https://docs.expo.dev/modules/config-plugin-and-native-module-tutorial/
- Matter FAQ (CSA): https://csa-iot.org/all-solutions/matter/matter-faq/
- Matter no Home Assistant: https://www.home-assistant.io/connectivity/matter/


## Gerenciador de modelos locais — primeira etapa

`expo/lib/modelManager.ts` mantém somente metadados locais de modelos cadastrados: nome, candidato do catálogo, URI local, tamanho informado, formato, licença, origem e data de cadastro. Os metadados são persistidos em AsyncStorage. O registro rejeita URLs remotas, caminhos com segmentos `..`, formato fora do candidato e cadastros sem URLs HTTPS de licença e origem.

**Limitação intencional:** esta etapa não importa/copia o arquivo, não verifica se o arquivo existe, não calcula hash, não baixa pesos, não carrega o modelo e não chama o runtime. O estado `registered` significa apenas que os metadados foram cadastrados. A tela Configurações exibe os cadastros locais sem revelar caminhos privados. A validação de integridade, importação por seletor de documentos e carregamento nativo são etapas futuras.

## Integrações de casa inteligente — decisões técnicas antes dos adaptadores reais

- **Matter no Android:** a rota preferida a investigar é Google Home APIs / Commissioning API, mas não é uma implementação Matter independente. A documentação exige Android 10+ para desenvolvimento/teste das Home APIs e um hub Google compatível; Thread requer hub com Thread Border Router. A API pode iniciar commissioning no próprio app, mediante UX e permissões. Por isso não será habilitada em Android antigo nem apresentada como descoberta/controle local genérico sem os requisitos.
- **MQTT:** o adaptador futuro deve usar TLS, validar certificado/hostname, autenticação, ACL do broker, allowlist de tópicos e comandos, reconexão com limites e armazenamento seguro de credenciais. Não aceitar `tcp://`/porta sem TLS como padrão nem registrar tokens/senhas em logs.
- **Home Assistant:** integração futura via REST para ações pontuais e WebSocket para eventos/estado em tempo real. Requer URL informada pelo usuário, validação de HTTPS ou rede local explicitamente autorizada, token guardado em armazenamento seguro do sistema e lista de entidades autorizadas. Nunca embutir token no app nem usar notebook como host.
- **Teste real Matter:** exige Android 10+, conta/projeto Google Home Developer, hub compatível, rede Wi-Fi e dispositivo Matter; para Thread também TBR. Sem esses itens, só é possível testar contratos e UI, não commissioning ou controle físico.
- **Testes de hardware:** nenhum aparelho real foi conectado nesta etapa. A compilação do módulo nativo, instalação, inferência e testes de protocolos permanecem pendentes.

Referências oficiais:
- llama.cpp Android: https://github.com/ggml-org/llama.cpp/blob/master/docs/android.md
- llama.cpp Android NDK build: https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md
- Expo local modules/autolinking: https://docs.expo.dev/modules/autolinking/
- Google Home APIs Android prerequisites: https://developers.home.google.com/apis/android/sdk
- Google Home Commissioning API: https://developers.home.google.com/apis/android/commissioning
- Home Assistant REST API: https://developers.home-assistant.io/docs/api/rest/
- Eclipse Paho Android MQTT: https://eclipse.dev/paho/clients/android/
