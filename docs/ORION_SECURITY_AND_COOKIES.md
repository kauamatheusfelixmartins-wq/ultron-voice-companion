# ORION OS — segurança, privacidade e cookies

Este documento define requisitos para o protótipo. Ele não afirma que controles ainda não implementados já estejam ativos.

## Regras de segurança do sistema

- **Privilégio mínimo:** interface, avatar, agentes e serviços devem rodar sem root sempre que possível. Reservar root para operações administrativas explícitas.
- **Rede fechada por padrão:** serviços administrativos devem escutar em loopback; acesso pela rede local só depois de autenticação, autorização e TLS. Não expor painel, SSH ou API diretamente à internet.
- **Permissões explícitas:** microfone, câmera, localização e rede devem iniciar desligados quando não forem necessários. Mostrar indicador claro durante captura e oferecer parada imediata.
- **Segredos:** nunca salvar senhas, tokens, chaves privadas ou cookies no Git, logs, imagens de release ou arquivos de configuração públicos. Chaves privadas de atualização ficam fora do dispositivo.
- **Atualizações:** aceitar somente manifesto assinado por chave confiável; verificar hash e conteúdo antes de preparar. Não instalar automaticamente até existir boot verificado, partições A/B e rollback testado.
- **Integridade:** rejeitar arquivos de atualização com caminhos absolutos, travessia de diretório ou links; staging deve ocorrer em diretório temporário exclusivo.
- **Logs:** registrar eventos de segurança sem gravar áudio, conteúdo privado, tokens, senhas ou cabeçalhos de autenticação.
- **Recuperação:** antes de qualquer instalação em hardware real, exigir backup integral, método de recuperação testado e imagem específica para o dispositivo.
- **Agentes:** ferramentas devem ter permissões por função, limites de execução e confirmação humana para ações destrutivas, compras, envio de mensagens ou alteração de sistema.
- **Dependências:** fixar versões, preferir fontes oficiais e auditar dependências antes de incluí-las. Não executar scripts remotos diretamente como root.

## Política de cookies para componentes web futuros

O protótipo atual não inclui um navegador web nem um serviço de login web completo. Portanto, esta seção é uma especificação para quando esses componentes forem implementados; não significa que cookies já estejam sendo criados.

1. Usar cookies somente quando necessários para sessão, segurança ou preferência solicitada.
2. Não usar cookies de publicidade, rastreamento entre sites, fingerprinting ou analytics de terceiros por padrão.
3. Cookies de sessão devem conter apenas um identificador opaco e aleatório; nunca guardar senha, token de acesso ou dados pessoais diretamente no cookie.
4. Em produção, cookies de autenticação devem usar `Secure`, `HttpOnly` e `SameSite=Lax` (ou `Strict` quando compatível), com escopo `Path=/` e sem atributo `Domain` amplo. Servir somente por HTTPS.
5. Renovar o identificador após login ou mudança de privilégio; invalidar a sessão no servidor ao sair, expirar ou revogar acesso.
6. Proteger ações contra CSRF com token anti-CSRF e validação de origem; `SameSite` é defesa adicional, não substituto universal.
7. Cookies não essenciais só podem ser ativados após escolha clara do usuário. Recusar deve ser tão simples quanto aceitar.
8. Oferecer tela para visualizar categorias, revogar consentimento e apagar cookies/dados do site. A limpeza deve também invalidar sessões no servidor quando possível.
9. Definir prazo de validade curto e documentado para cookies de sessão; preferir cookies de sessão sem persistência quando não houver necessidade de lembrar login.
10. Não registrar valores de cookies em logs, relatórios de erro ou telemetria.

## Critérios antes de liberar um painel web

- [ ] HTTPS obrigatório e certificados verificados.
- [ ] Login com armazenamento seguro de credenciais e proteção contra tentativas repetidas.
- [ ] Autorização por função em cada operação administrativa.
- [ ] Proteções CSRF, XSS, clickjacking e validação de entrada.
- [ ] Cookies com atributos seguros testados no navegador.
- [ ] Consentimento e limpeza de cookies testados.
- [ ] Logs sem segredos e revisão de permissões.
- [ ] Testes de sessão expirada, logout, revogação e acesso não autorizado.

## Estado

Documento de requisitos. O ORION ainda não tem painel remoto de administração nem navegador próprio implementados; esses controles só poderão ser considerados ativos depois de implementação e testes.
