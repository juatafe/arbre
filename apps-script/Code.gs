const DATA_SHEET = 'Arrels_dades';
const SPREADSHEET_ID = '1UCQ08L0r1oG_ASmZlAk-qWMDdrSYFDKPTid2EWRgi3I';
const CHUNK_SIZE = 35000;
const MAX_BOOK_SIZE = 4 * 1024 * 1024;

function doGet() {
  try {
    return json_(read_());
  } catch (error) {
    return json_({ok: false, error: 'read-failed', message: String(error.message || error)});
  }
}

function doPost(event) {
  try {
    if (!event.postData || !event.postData.contents) {
      throw new Error('Falta el cos de la sol·licitud.');
    }

    const request = JSON.parse(event.postData.contents);
    if (request.action !== 'save') {
      return json_({ok: false, error: 'invalid-action'});
    }

    validateBook_(request.book);
    const payload = JSON.stringify(request.book);
    if (payload.length > MAX_BOOK_SIZE) {
      return json_({ok: false, error: 'too-large'});
    }

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) {
      return json_({ok: false, error: 'busy'});
    }

    try {
      const sheet = sheet_();
      const currentRevision = Number(sheet.getRange('B1').getValue()) || 0;
      const expectedRevision = Number(request.expectedRevision);
      if (expectedRevision !== currentRevision) {
        return json_({...read_(), ok: false, error: 'conflict'});
      }

      const revision = currentRevision + 1;
      const updatedAt = new Date().toISOString();
      const chunks = [];
      for (let offset = 0; offset < payload.length; offset += CHUNK_SIZE) {
        chunks.push([payload.slice(offset, offset + CHUNK_SIZE)]);
      }

      sheet.getRange('B1:B2').setValues([[revision], [updatedAt]]);
      sheet.getRange('B3:B' + sheet.getMaxRows()).clearContent();
      if (chunks.length) {
        sheet.getRange(3, 2, chunks.length, 1).setValues(chunks);
      }
      SpreadsheetApp.flush();

      return json_({ok: true, revision, updatedAt, clientId: request.clientId || ''});
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return json_({ok: false, error: 'invalid-request', message: String(error.message || error)});
  }
}

function read_() {
  const sheet = sheet_();
  const revision = Number(sheet.getRange('B1').getValue()) || 0;
  const updatedAt = String(sheet.getRange('B2').getValue() || '');
  const lastRow = sheet.getLastRow();
  if (lastRow < 3) {
    return {ok: true, revision, updatedAt, book: null};
  }

  const payload = sheet.getRange(3, 2, lastRow - 2, 1)
    .getValues()
    .map(row => row[0])
    .join('');

  return {
    ok: true,
    revision,
    updatedAt,
    book: payload ? JSON.parse(payload) : null
  };
}

function sheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(DATA_SHEET);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(DATA_SHEET);
    sheet.getRange('A1:A3').setValues([['revisió'], ['actualitzat'], ['JSON']]);
    sheet.getRange('B1:B2').setValues([[0], ['']]);
    sheet.setFrozenRows(3);
    sheet.setColumnWidth(2, 100);
    sheet.getRange('A:A').setFontWeight('bold');
  }
  return sheet;
}

function validateBook_(book) {
  if (!book || typeof book !== 'object' || !Array.isArray(book.trees) ||
      !book.trees.length || book.trees.length > 100) {
    throw new Error('El llibre no té un format vàlid.');
  }

  book.trees.forEach(tree => {
    if (!tree || typeof tree !== 'object' || typeof tree.title !== 'string' ||
        !Array.isArray(tree.people) || !Array.isArray(tree.links) ||
        tree.people.length > 10000 || tree.links.length > 30000) {
      throw new Error('Un arbre no té un format vàlid.');
    }
  });
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
