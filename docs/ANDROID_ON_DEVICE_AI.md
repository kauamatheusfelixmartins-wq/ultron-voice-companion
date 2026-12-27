# ULTRON PRO — IA gratuita no próprio LG K11+

## Regra principal
O aplicativo final deve funcionar no LG K11+ sem precisar deixar o notebook ligado. O notebook serve somente para desenvolver, compilar, baixar e transferir o APK. Não usar servidor do notebook como dependência do app.

## O que pode funcionar localmente
- Interface, avatar vetorial animado, relógio, configurações, notas e tarefas: no próprio app.
- Síntese de voz: primeiro testar a voz Android disponível no aparelho; como opção futura, avaliar sherpa-onnx com um modelo pequeno compatível.
- Reconhecimento de fala: testar primeiro o serviço de reconhecimento disponível no Android; para modo offline real, avaliar sherpa-onnx com modelo pequeno e português. Não prometer funcionamento offline antes do teste no aparelho.
- Cérebro: manter respostas locais e comandos simples. Avaliar um modelo quantizado muito pequeno somente depois de medir RAM livre, espaço e velocidade no LG K11+.
- Internet: pesquisa web opcional quando houver Wi-Fi/dados. Sem conexão, informar que a pesquisa online não está disponível.

## Projetos gratuitos encontrados para avaliação

### 1. sherpa-onnx — voz offline (candidato prioritário)
- Código: https://github.com/k2-fsa/sherpa-onnx
- O projeto documenta Android, Java/Kotlin, reconhecimento de fala local, TTS, detecção de atividade de voz e identificação de palavra-chave.
- Há exemplos e APKs de demonstração para Android.
- Avaliar modelos pequenos em português e consumo real de memória antes de integrar.
- Licença do código: Apache-2.0 (confirmar também a licença individual de cada modelo/voz).

### 2. llama.cpp — possível motor de modelo local
- Código: https://github.com/ggml-org/llama.cpp
- Motor C/C++ para inferência de modelos GGUF, com suporte de compilação para Android.
- Só testar modelos quantizados muito pequenos. Qwen3:4b não deve ser considerado compatível com o LG K11+ sem medição; pode exceder a memória disponível e ficar lento.
- Licença do código: MIT. A licença do modelo baixado é separada.

### 3. ExecuTorch — alternativa de inferência móvel
- Código: https://github.com/pytorch/executorch
- Runtime de IA para dispositivos móveis, incluindo Android.
- É uma opção de engenharia mais complexa; não é a primeira integração para este app.
- Licença do código: BSD.

### 4. MLC-LLM — alternativa para pesquisa
- Código: https://github.com/mlc-ai/mlc-llm
- Projeto de compilação e execução de LLMs em dispositivos, incluindo Android.
- Avaliar compatibilidade do chipset e memória antes de considerar uso no K11+.
- Não adicionar dependência até existir build e teste reproduzível no aparelho.

### 5. Piper — vozes neurais
- Código: https://github.com/rhasspy/piper
- Síntese neural local. Avaliar a licença do código e, principalmente, a licença de cada voz/modelo antes de distribuir.
- Para integração Android, comparar com os exemplos TTS já mantidos no sherpa-onnx.

## Agentes
Frameworks como LangGraph.js, CrewAI e Reactive Agents foram feitos principalmente para ambientes de execução com mais recursos. Não instalar esses frameworks no Android antigo sem necessidade. Para o K11+, começar com dois agentes leves implementados como módulos TypeScript no app:
1. Planejador: classifica o pedido e cria uma tarefa curta.
2. Executor: chama apenas ferramentas locais permitidas ou pesquisa online quando houver internet.
3. Validador: confere a resposta e junta o resultado.
Isso organiza o comportamento em agentes, mas não significa que três modelos de IA estejam rodando ao mesmo tempo. A primeira versão pode usar regras locais e um único modelo pequeno, se o hardware permitir.

## Limites e segurança
- Não assumir que o K11+ consegue executar Qwen3:4b. Medir modelo exato, RAM livre, armazenamento e tempo de resposta.
- Não baixar modelos grandes automaticamente nem ocupar o armazenamento sem avisar.
- Não ativar microfone contínuo nem palavra de ativação sem consentimento explícito.
- Notas e memória ficam no aparelho por padrão.
- Nunca incluir chaves, tokens ou senhas no APK ou no GitHub.
- Recursos online precisam de internet; não chamar APIs pagas ou exigir cartão.
- Cada modelo e voz pode ter licença própria, diferente da licença do motor.

## Próximas etapas técnicas
1. Confirmar versão Android, RAM e armazenamento livres do LG K11+.
2. Corrigir e testar o build Android atual no CI.
3. Medir o APK e validar compatibilidade com a versão Android do K11+.
4. Testar reconhecimento e síntese de voz em português.
5. Só então experimentar um modelo local pequeno e medir RAM, velocidade, aquecimento e bateria.
6. Implementar os dois agentes leves com testes unitários e permissões explícitas.
7. Gerar APK instalável e testar transferência/instalação pelo notebook.

Este documento é uma avaliação técnica. Nenhuma destas bibliotecas foi integrada ou testada no LG K11+ ainda.
