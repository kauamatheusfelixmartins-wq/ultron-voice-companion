# Instalar o ULTRON no Android

O projeto gera um APK Android de teste pelo GitHub Actions, sem Lovable, Base44, EAS pago ou API paga.

## Como obter o APK

1. Abra a aba **Actions** deste repositório no GitHub.
2. Entre na execução mais recente de **ULTRON Expo checks** da branch `feat/ultron-settings-foundation`.
3. Aguarde o trabalho **Build Android APK** terminar com sucesso.
4. Na seção **Artifacts**, baixe **ULTRON-Android-APK**.
5. No Android, extraia o ZIP, toque em `app-release.apk` e confirme a instalação.
6. Se o Android bloquear, permita temporariamente a instalação para o navegador/gerenciador de arquivos que você usou. Instale somente APK obtido da execução oficial deste repositório.

## Notebook e celular

- O APK instala a interface no celular.
- O notebook continua executando Ollama + Qwen3:4b e a ponte local.
- Para conversar com o modelo do notebook, ambos precisam estar na mesma rede Wi-Fi e o app precisará receber o endereço local e o token da ponte. Essa tela de conexão ainda está pendente; instalar o APK, por si só, não ativa a IA do notebook.

## Limites

- O artefato do Actions fica disponível por 14 dias.
- Este fluxo gera um APK de teste assinado com chave de depuração do build; não é uma versão de distribuição final.
- Para uma versão de instalação pública e atualizações simples, a próxima etapa é publicar o APK em uma GitHub Release e implementar a configuração segura da conexão local.
- Não compartilhe o token da ponte nem exponha a porta do Ollama à internet.
