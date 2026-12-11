# Publicação e confirmações

## Site (GitHub Pages)
O repositório já contém o workflow `.github/workflows/pages.yml`, que publica o conteúdo da pasta raiz sempre que há atualização na branch `main`.

Para ativar a primeira publicação, abra **Settings → Pages** e escolha **Build and deployment → Source: GitHub Actions**. Depois acompanhe a execução em **Actions**. O endereço esperado do projeto é:

https://igor1223.github.io/convite-sandy/

## Banco de confirmações (Google Sheets)
O arquivo `google-apps-script/Code.gs` contém o backend. Ele cria uma planilha privada chamada **Confirmacoes - Aniversario da Sandy** e grava data, nome, e-mail, resposta, acompanhantes e mensagem.

Para ativar:
1. Entre em https://script.google.com/ com a conta Google que será dona da planilha.
2. Crie um projeto e substitua o conteúdo de `Code.gs` pelo arquivo deste repositório.
3. Execute a função `setup` uma vez e autorize o acesso ao Google Sheets.
4. Em **Implantar → Nova implantação → Aplicativo da Web**, escolha executar como sua conta e acesso **Qualquer pessoa**.
5. Copie a URL terminada em `/exec`. Ela será configurada no formulário do site para registrar as respostas.

**Situação:** o código do site e do backend está no GitHub. A publicação inicial do Pages e a implantação do Apps Script ainda precisam ser ativadas na interface das respectivas contas. Até isso ser concluído, o formulário do site usa o envio pelo WhatsApp e não grava automaticamente numa planilha.
