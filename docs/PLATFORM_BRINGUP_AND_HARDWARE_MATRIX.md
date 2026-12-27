# ULTRON OS — matriz de hardware e lições de bring-up

## Objetivo desta etapa
Separar o que já foi demonstrado em outro equipamento MediaTek do que ainda precisa ser provado no hardware do ULTRON. Este documento é uma análise de engenharia; não é uma imagem instalável nem uma instrução de flash.

## Referência técnica: linux-mt6750-tablet
Projeto estudado: https://github.com/pminervini/linux-mt6750-tablet

O projeto demonstra Debian nativo com kernel Linux mainline adaptado em um tablet específico da família MT6750/MT6755. Ele não é um port genérico para qualquer aparelho MT6750.

Características identificadas no tablet de referência:
- SoC MT6755 da família MT6750, placa k50v1 e PMIC MT6353.
- Painel MIPI-DSI JD9365D de 800x1280.
- Conectividade MT6625L.
- Inicialização pelo bootloader original (lk), usando a partição recovery.
- Device tree, patches de kernel, módulos externos e firmware específicos.
- O Android original permanece instalado e há um mecanismo de retorno; isso depende do bootloader e da organização de partições daquele tablet.

O próprio projeto documenta limitações mesmo após o bring-up: áudio analógico/microfone, autofocus, suspensão completa e estabilidade prolongada não estão totalmente aceitos. Portanto, “Linux iniciou” não significa que todos os componentes funcionam.

## Matriz de compatibilidade — LG K11+
| Item | Situação conhecida | O que falta provar |
|---|---|---|
| SoC | Variantes associadas ao MT6750 | Identificar código exato e revisão da placa |
| CPU | ARM Cortex-A53 em variantes publicadas | Confirmar arquitetura e configuração real |
| RAM/armazenamento | Variantes publicadas de 2–3 GB e 16–32 GB | Medir no aparelho específico |
| GPU | Mali-T860 MP2 citada em fichas técnicas | Driver gráfico Linux e aceleração |
| Bootloader | Caminho alternativo não confirmado | Descobrir boot chain e método reversível |
| Kernel/device tree | Há fontes MT6750 de outros aparelhos | Device tree e drivers da placa K11+ |
| Tela/toque | Não há port K11+ validado nesta pesquisa | Controlador, painel, firmware, GPIO e energia |
| Wi-Fi/Bluetooth | Pode depender de módulos/firmware do fabricante | Chip exato, firmware e drivers |
| Áudio/câmeras/modem | Não validados para Linux no K11+ | Drivers, DSP, roteamento e firmware |
| Recuperação | Não há procedimento validado aqui | Backup integral e restauração testada |

**Conclusão:** semelhança de SoC ajuda na pesquisa, mas não comprova compatibilidade. A placa, PMIC, painel, touch, memória, bootloader e firmware precisam coincidir ou receber adaptação específica.

## Requisitos para escolher uma placa própria
Se o hardware final for uma placa-mãe escolhida para o ULTRON, priorizar nesta ordem:
1. Suporte Linux mainline documentado para o modelo exato da placa.
2. Boot aberto e documentado (UEFI, U-Boot ou fluxo equivalente), com recuperação acessível.
3. Device tree e fontes disponíveis; documentação de pinagem, energia e interfaces.
4. Tela com interface e controlador suportados no Linux; touch com driver upstream.
5. Wi-Fi/Bluetooth com firmware redistribuível e drivers mantidos.
6. Áudio, microfone, câmera e gerenciamento de energia documentados.
7. RAM suficiente para interface 3D e inferência local medida; não escolher com base em promessa de IA.
8. Armazenamento substituível ou recuperável e possibilidade de inicializar por USB/microSD durante testes.

Não comprar uma placa apenas porque usa ARM64 ou porque alguém diz que “roda Linux”. Exigir suporte para o modelo e revisão exatos.

## Arquitetura proposta do ULTRON OS
- **Boot e kernel:** Linux compatível com a placa; device tree e drivers específicos.
- **Base do sistema:** root filesystem mínimo, inicialmente Debian ou Buildroot conforme suporte e tamanho.
- **Serviços:** init/systemd (se Debian), rede, áudio, energia, logs, atualização e recuperação.
- **Interface:** aplicação em tela cheia com avatar 3D, modo econômico e navegação por toque/voz.
- **Voz:** pipeline independente para detecção consentida, reconhecimento e síntese PT-BR; modelos e licenças verificados separadamente.
- **IA:** um orquestrador central com agentes especializados; ferramenta/modelo é compartilhado quando recursos forem limitados.
- **Segurança:** permissões por ferramenta, memória local opt-in, logs e confirmação para ações destrutivas.

## Equipe multiagente — desenho inicial
1. Comandante: recebe o pedido, divide e acompanha tarefas.
2. Planejador: cria etapas e dependências.
3. Pesquisador: busca documentação, projetos e licenças.
4. Programador: propõe e implementa alterações.
5. Executor: roda somente tarefas autorizadas e reversíveis.
6. Analista: compara resultados e identifica falhas.
7. Memória: guarda contexto aprovado pelo usuário.
8. Verificador: testa, revisa segurança e exige evidências.
9. Comunicador: explica status e pede decisões necessárias.

Os papéis não exigem nove modelos de linguagem rodando ao mesmo tempo. Em hardware limitado, devem ser processos lógicos leves, com fila de tarefas e um motor de inferência compartilhado, se couber. Só aumentar paralelismo após medir RAM, CPU, temperatura e latência.

## Próximos marcos verificáveis
- [ ] Confirmar o hardware final (K11+ exato ou placa própria).
- [ ] Criar inventário de componentes e cadeia de boot do hardware escolhido.
- [ ] Montar ambiente de build reproduzível no notebook.
- [ ] Iniciar protótipo ARM64 em QEMU, sem tocar no telefone.
- [ ] Implementar primeiro boot, logs, interface simples e recuperação no ambiente virtual.
- [ ] Medir consumo dos agentes e do modelo de IA.
- [ ] Só então planejar bring-up físico com backup e recuperação comprovados.

## Fontes técnicas
- Projeto de referência e README: https://github.com/pminervini/linux-mt6750-tablet
- Notas de GPU e display do projeto: https://github.com/pminervini/linux-mt6750-tablet/blob/main/GPU-LCD.md
- Interfaces de áudio/câmera e limites: https://github.com/pminervini/linux-mt6750-tablet/blob/main/STANDARD-INTERFACES.md
- Notas do touchscreen do tablet de referência: https://github.com/pminervini/linux-mt6750-tablet/blob/main/tools/touch-notes.md

## Aviso de segurança
Nenhum comando de gravação/flash é fornecido nesta etapa. Não desbloquear bootloader, apagar Android, alterar partições nem gravar kernel enquanto não houver identificação exata, backup integral verificado e recuperação testada para o mesmo hardware.
