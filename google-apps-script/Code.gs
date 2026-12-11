/**
 * Backend de confirmacoes do convite da Sandy.
 * Execute setup() uma vez no editor do Apps Script.
 * Depois publique como Aplicativo da Web: executar como voce; acesso: qualquer pessoa.
 */
const SHEET_NAME = "Confirmacoes";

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
    sheet.appendRow(["Data e hora", "Nome", "E-mail", "Presenca", "Acompanhantes", "Mensagem"]);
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
    if (!nome || !email || !presenca) throw new Error("Dados obrigatorios ausentes.");
    const acompanhantes = Array.isArray(data.acompanhantes) ? data.acompanhantes.map(x => String(x).trim()).filter(Boolean).join(", ") : "";
    const ss = SpreadsheetApp.openById(id);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    sheet.appendRow([new Date(), nome, email, presenca, acompanhantes, String(data.mensagem || "").trim()]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err.message || err) })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput("Serviço de confirmação da Sandy ativo.");
}
