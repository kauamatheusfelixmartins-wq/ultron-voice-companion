# ULTRON OS — plano de sistema operacional próprio

## Direção oficial do projeto
O objetivo final não é um aplicativo Android. É um sistema operacional próprio chamado **ULTRON OS**, com inicialização direta, interface própria e equipe multiagente integrada. O notebook é apenas a estação temporária de desenvolvimento, compilação e transferência.

## Distinção importante
"Sistema próprio" não significa necessariamente escrever um kernel inteiro do zero. Para um projeto realizável, a primeira versão deve usar um kernel Linux compatível e construir o ambiente ULTRON por cima dele: inicialização, serviços, interface gráfica, áudio, rede, armazenamento, permissões e agentes. Isso permite concentrar o trabalho no sistema e na IA, sem reimplementar drivers.

## Hardware-alvo em avaliação: LG K11+
Fontes públicas indicam variantes do K11+ com MediaTek MT6750, Cortex-A53, GPU Mali-T860 MP2, 2–3 GB RAM e 16–32 GB de armazenamento. As variantes diferem; identificar o código exato do aparelho antes de compilar qualquer imagem.
- Ficha técnica: https://www.oficinadanet.com.br/smartphones/lg-k11-plus
- Variantes e diferenças: https://www.maiscelular.com.br/fichas-tecnicas/lg/k11-plus/x410bcw/
- Exemplo de fontes de kernel MT6750: https://github.com/Dawn-Blossoms/android_kernel_collection_mt6750

## Viabilidade: risco alto, ainda não comprovada
- Há kernels e device trees públicos para outros aparelhos MT6750, mas isso não prova compatibilidade com o K11+.
- Não foi confirmado um port Linux/postmarketOS funcional para o LG K11+.
- Não foi confirmado desbloqueio de bootloader, modo de boot alternativo nem recuperação funcional específica para a variante do usuário.
- A pesquisa comunitária sobre o K11+ relata ausência de recovery custom pronto; é um relato, não uma validação técnica definitiva: https://www.reddit.com/r/CustomROMsGuide/comments/1d5nleh
- O suporte Linux em outros dispositivos MT6750 exige trabalho de bring-up e drivers específicos; não basta reutilizar um kernel de outro celular: https://github.com/pminervini/linux-mt6750-tablet
- Não apagar partições, desbloquear bootloader, gravar kernel ou substituir Android antes de ter backup integral, método de recuperação testado e imagem de teste que inicialize sem danificar o aparelho.

## Estratégia de desenvolvimento segura

### Fase 0 — identificar e preservar
1. Confirmar o código exato impresso no aparelho (ex.: LM-X410FC, X410BCW ou outro), RAM e armazenamento.
2. Registrar versão de bootloader, Android, kernel, partições e arquitetura.
3. Obter fontes oficiais e firmware original exato da variante.
4. Pesquisar método real de recuperação e fazer backup verificável antes de qualquer gravação.
5. Não pedir ao usuário para formatar ou apagar o Android nesta fase.

### Fase 1 — protótipo de sistema no notebook
1. Criar root filesystem Linux ARM64 mínimo em ambiente de emulação.
2. Construir boot de teste para QEMU ARM64 (não para o telefone ainda).
3. Criar compositor/interface ULTRON em tela cheia, inicialização automática e serviços básicos.
4. Adicionar logs, recuperação e atualização segura.
5. Testar a equipe de agentes com limites de memória e execução.

### Fase 2 — bring-up específico do K11+
1. Identificar SoC, placa, display, touch, armazenamento, áudio, Wi-Fi, Bluetooth, modem, bateria e sensores.
2. Verificar boot chain e suporte do bootloader sem alterar partições.
3. Adaptar kernel/device tree e drivers específicos, caso exista caminho tecnicamente seguro.
4. Testar primeiro por mecanismo temporário e reversível, se suportado.
5. Só considerar instalação permanente depois de boot, display, toque, energia, áudio, rede e recuperação estarem comprovados.

### Fase 3 — ULTRON OS
- Interface própria e avatar 3D com modo de baixo consumo.
- Orquestrador multiagente e agentes especializados.
- Memória local controlada pelo usuário.
- Voz e reconhecimento em português, preferencialmente offline quando houver modelos leves compatíveis.
- Ferramentas do sistema com permissões explícitas.
- Pesquisa online opcional; sem internet, modo local funcional.
- Atualizações assinadas, logs e recuperação.

## Equipe multiagente
Os agentes serão módulos leves coordenados por um orquestrador. Não carregar muitos modelos grandes simultaneamente num aparelho com pouca RAM. Um único motor de IA, se couber e for medido, pode ser compartilhado por agentes especializados. Caso não caiba, manter agentes de regras/ferramentas e oferecer inferência online gratuita opcional sem dependência obrigatória.

Papéis iniciais: Comandante, Planejador, Pesquisador, Programador, Executor, Analista, Especialista de memória, Verificador e Comunicador. Ações destrutivas ou que alterem dados exigem confirmação.

## Critério de pronto
Não chamar o ULTRON OS de instalável no LG K11+ até existir:
- imagem reproduzível e identificada para a variante exata;
- evidência de boot real no hardware;
- tela e toque funcionais;
- armazenamento, áudio e energia validados;
- conectividade avaliada;
- backup e procedimento de restauração comprovados.

## Estado atual
Este repositório ainda contém um protótipo Expo/Android de interface e funcionalidades locais. Ele **não é o ULTRON OS** e não substitui Android. O protótipo pode servir como referência visual/funcional, mas a linha de trabalho do sistema operacional deve ser separada e não pode assumir que o APK existente seja o produto final.

## Regras do projeto
- Somente ferramentas e dependências gratuitas/open-source sempre que possível.
- Sem Lovable, Base44 ou APIs pagas como dependência.
- Não alegar que o OS já inicia no K11+.
- Não realizar flash destrutivo sem backup e recuperação verificados.
- Notebook apenas para construir e transferir; sistema final deve funcionar sem notebook.
