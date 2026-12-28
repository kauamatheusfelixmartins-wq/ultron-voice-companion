# ULTRON — status da IA generativa no dispositivo

> Este documento substitui o antigo tutorial de Ollama no Windows. O notebook é somente estação de desenvolvimento, compilação e transferência. Não instale nem mantenha Ollama/ponte no notebook como requisito do ULTRON.

## Arquitetura correta

O objetivo é executar o modelo generativo no próprio celular, tablet ou outro dispositivo compatível. Cada plataforma precisará de um runtime nativo validado. Para Android, a investigação inicial registrada em [ULTRON_MULTIPLATFORM_ARCHITECTURE.md](./ULTRON_MULTIPLATFORM_ARCHITECTURE.md) considera llama.cpp/GGUF integrado por módulo nativo Expo/React Native.

A documentação do llama.cpp apresenta integração Android e compilação com Android NDK, incluindo um exemplo com Android API 28. Isso é uma referência de compilação, não garantia de suporte para todo aparelho. O app atual declara minSdk 25; a compatibilidade entre o app e o runtime deverá ser resolvida sem quebrar o perfil básico de aparelhos antigos.

## O que existe hoje

- Respostas locais determinísticas e agentes de ferramentas.
- Memória explícita local, lembretes e pesquisa/clima opcionais pela internet.
- Cliente e ponte Ollama antigos permanecem no repositório por histórico/compatibilidade, mas não fazem parte do caminho recomendado nem da experiência principal.
- Não existe ainda um LLM nativo integrado, gerenciador de modelos ou inferência offline generativa comprovada.

## O que não fazer

- Não usar o notebook como servidor Ollama.
- Não exigir que o notebook fique ligado.
- Não publicar uma ponte HTTPS como etapa obrigatória.
- Não baixar modelo sem verificar memória, armazenamento, arquitetura, licença e compatibilidade do aparelho.
- Não prometer que Android 7.1.2/API 25 ou o LG K11+ executará um LLM moderno.

## Próxima implementação

1. Definir contrato TypeScript de runtime independente do motor.
2. Criar módulo nativo Android com llama.cpp/GGUF e testes de carregamento/geração/cancelamento.
3. Medir recursos do dispositivo com APIs nativas e selecionar modelos conservadoramente.
4. Manter fallback local se o modelo não puder ser carregado.
5. Validar em celulares e tablets reais antes de declarar compatibilidade.

Nenhuma instalação de modelo, build APK ou teste físico foi realizado por este documento.
