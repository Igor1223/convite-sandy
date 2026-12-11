/**
 * Confirmações do convite da Sandy + notificação Telegram.
 * Segredos ficam nas Script Properties, nunca no GitHub.
 *
 * CONFIGURAÇÃO:
 * 1) No editor do Apps Script, execute configureTelegram("TOKEN_NOVO_DO_BOT")
 *    usando o token diretamente no editor (não publique esse valor no código).
 * 2) Execute setup() para criar a planilha.
 * 3) Publique como Aplicativo da Web: executar como você; acesso: qualquer pessoa.
 */
const SHEET_NAME = "Confirmacoes";

function configureTelegram() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty("TELEGRAM_BOT_TOKEN");
  if (!token || String(token).indexOf(":") < 1) throw new Error("Cadastre TELEGRAM_BOT_TOKEN nas propriedades do script antes.");
  const response = UrlFetchApp.fetch("https://api.telegram.org/bot" + token + "/getUpdates");
  const result = JSON.parse(response.getContentText());
  if (!result.ok) throw new Error("Telegram não aceitou o token: " + (result.description || ""));
  const updates = result.result || [];
  let chatId = null;
  for (let i = updates.length - 1; i >= 0; i--) {
    const msg = updates[i].message || updates[i].edited_message || updates[i].channel_post;
    if (msg && msg.chat && msg.from && msg.from.is_bot !== true) {
      chatId = String(msg.chat.id);
      break;
    }
  }
  if (!chatId) throw new Error("Não encontrei a mensagem /start. Abra o bot e envie /start novamente; depois execute esta função.");
  props.setProperty("TELEGRAM_CHAT_ID", chatId);
  return "Telegram configurado com sucesso. Chat ID salvo nas propriedades privadas.";
}

function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty("SPREADSHEET_ID");
  let ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create("Confirmacoes - Aniversario da Sandy");
    id = ss.getId();
    props.setProperty("SPREADSHEET_ID", id);
  }
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Data e hora", "Nome", "E-mail", "Presença", "Acompanhantes", "Mensagem"]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold");
    sheet.autoResizeColumns(1, 6);
  }
  return ss.getUrl();
}

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const id = props.getProperty("SPREADSHEET_ID");
    if (!id) throw new Error("Execute setup() antes de publicar.");
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const nome = String(data.nome || "").trim();
    const email = String(data.email || "").trim();
    const presenca = String(data.presenca || "").trim();
    if (!nome || !email || !presenca) throw new Error("Dados obrigatórios ausentes.");
    const acompanhantes = Array.isArray(data.acompanhantes)
      ? data.acompanhantes.map(x => String(x).trim()).filter(Boolean).join(", ")
      : "";
    const mensagem = String(data.mensagem || "").trim();
    const ss = SpreadsheetApp.openById(id);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    sheet.appendRow([new Date(), nome, email, presenca, acompanhantes, mensagem]);

    const token = props.getProperty("TELEGRAM_BOT_TOKEN");
    const chatId = props.getProperty("TELEGRAM_CHAT_ID");
    if (!token || !chatId) throw new Error("Telegram ainda não configurado. Execute configureTelegram() primeiro.");
    const texto = [
      "🎀 CONFIRMAÇÃO DE PRESENÇA",
      "🎂 Aniversário da Sandy • 23 anos",
      "━━━━━━━━━━━━━━━━━━",
      "👤 CONVIDADO",
      nome,
      "✉️ E-mail: " + email,
      "",
      "📌 PRESENÇA",
      presenca,
      "",
      "👥 ACOMPANHANTE(S)",
      acompanhantes || "Nenhum",
      "",
      "💌 MENSAGEM PARA SANDY",
      mensagem || "Nenhuma mensagem",
      "━━━━━━━━━━━━━━━━━━",
      "📅 Evento: 11/01/2027"
    ].join("\\n");
    const tg = UrlFetchApp.fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({ chat_id: chatId, text: texto }),
      muteHttpExceptions: true
    });
    const tgResult = JSON.parse(tg.getContentText());
    if (!tgResult.ok) throw new Error("A confirmação foi salva, mas o Telegram retornou: " + (tgResult.description || "erro"));
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function doGet() {
  return ContentService.createTextOutput("Serviço de confirmação da Sandy ativo.");
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
