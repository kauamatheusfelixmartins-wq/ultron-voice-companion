# ORION OS — múltiplos dispositivos e controle pelo computador

## Objetivo
O ORION OS deve ser desenvolvido para mais de uma classe de equipamento e permitir administração por um PC ou notebook. Isso não significa que uma única imagem funcione em todo aparelho: cada família de hardware precisa de kernel, boot, drivers e imagem próprios.

## Modos de uso planejados

### 1. ORION OS rodando diretamente no dispositivo
O dispositivo compatível inicia seu próprio sistema e executa os serviços locais. Pode ser uma placa ARM64, um computador x86_64 ou outro alvo que tenha suporte Linux comprovado.

### 2. Painel de administração no PC/notebook
Um navegador no PC/notebook acessa o painel do ORION pela rede local. O painel deverá mostrar:
- dispositivos cadastrados e estado online/offline;
- versão do sistema e atualizações disponíveis;
- CPU, RAM, armazenamento e temperatura, quando o hardware expuser esses dados;
- estado dos serviços, agentes e tarefas;
- configurações, logs e pedidos de reinicialização.

O PC/notebook é uma estação de controle e desenvolvimento; não precisa ser o computador que hospeda a IA ou que inicia o ORION OS.

### 3. Modo de desenvolvimento no computador
QEMU permite testar imagens virtuais. Um build para computador x86_64 e outro para ARM64 devem ser produzidos separadamente. Uma VM não comprova suporte a uma placa física.

## Alvos de hardware

| Alvo | Estratégia | Estado |
|---|---|---|
| ARM64 QEMU virt | Buildroot e kernel de referência | protótipo planejado; boot real ainda não comprovado |
| PC/notebook x86_64 | imagem específica para UEFI/PC, com drivers e instalador próprios | não implementado |
| Placas ARM64 | build por modelo/revisão, device tree e drivers correspondentes | depende da placa escolhida |
| Tablet/dispositivo portátil | suporte exato a painel, toque, áudio, Wi-Fi e energia | não validado |
| Outros dispositivos | avaliar arquitetura, bootloader, drivers e recursos | análise caso a caso |

## Regras de compatibilidade
1. Nunca prometer compatibilidade só porque dois aparelhos usam ARM ou x86.
2. Identificar modelo e revisão da placa, SoC, GPU, RAM, armazenamento, tela, toque, rede, áudio e boot.
3. Manter configuração de build separada por alvo: arm64-qemu, x86_64-uefi e board-model-revision.
4. Manter drivers e firmware em camadas específicas; não misturar firmware proprietário sem verificar licença.
5. Testar inicialização, rede, armazenamento, áudio, vídeo, suspensão, temperatura e recuperação em cada alvo.
6. Publicar uma imagem apenas quando houver build reproduzível e testes documentados naquele alvo.

## Segurança do painel remoto
- Começar apenas na rede local e exigir autenticação individual.
- Usar HTTPS/TLS quando houver comunicação por rede; nunca expor um painel administrativo aberto à internet.
- Não usar senha padrão, token fixo no código ou credenciais compartilhadas entre dispositivos.
- Parear dispositivo com código temporário e confirmação física/local.
- Permissões por função: leitura por padrão; comandos de alteração separados.
- Atualização, desligamento, reinicialização e operações de armazenamento exigem confirmação explícita.
- Registrar ações administrativas em log local.
- Não habilitar acesso remoto antes de existir autenticação, atualização segura e mecanismo de recuperação.

## Atualizações multiplataforma
Cada pacote deverá declarar: versão, arquitetura, modelo/revisão compatível, hash, assinatura do publicador, notas de versão e instruções de recuperação. O dispositivo só deve aceitar pacotes destinados ao seu alvo. Atualização de kernel/bootloader exige procedimento de recuperação específico.

O verificador atual em os/overlay/usr/sbin/orion-update só confere metadados/hash e prepara uma pasta. Ainda não baixa, autentica por assinatura, instala ou reverte versões. A assinatura digital e o esquema de partições A/B continuam requisitos antes de ativação real.

## Sequência de implementação
1. Fechar primeiro o boot ARM64 em QEMU.
2. Separar configurações de build por arquitetura e alvo.
3. Criar build de teste x86_64 para QEMU/UEFI, sem instalar em disco físico.
4. Definir o protocolo local de status e pareamento.
5. Criar serviço de administração somente leitura.
6. Criar painel web responsivo para PC, notebook e tablet.
7. Adicionar comandos administrativos com autenticação, confirmação e auditoria.
8. Validar cada dispositivo físico individualmente, com backup e recuperação testada.

## O que ainda não existe
Neste momento não há painel remoto funcional, pareamento, API de administração, imagem x86_64 pronta nem compatibilidade física multi-dispositivo comprovada. Este documento define a arquitetura e os critérios; não afirma que esses recursos já estão implementados.
