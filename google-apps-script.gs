/**
 * Google Apps Script — Nhận phản hồi RSVP từ Thiệp Mời Tốt Nghiệp và ghi vào Google Sheets.
 *
 * Cách dùng:
 * 1. Tạo một file Google Sheets mới (https://sheets.new).
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa code mặc định, dán toàn bộ code này vào và bấm Lưu (Ctrl + S).
 * 4. Bấm Triển khai (Deploy) -> Triển khai mới (New deployment):
 *    - Loại (Type): Ứng dụng web (Web app)
 *    - Thực thi với tư cách (Execute as): Tôi (Me)
 *    - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 5. Cấp quyền cho tài khoản Google của bạn -> Sao chép URL Web App (dạng https://script.google.com/macros/s/.../exec)
 *    và dán vào trường `endpointUrl` trong file `config.js`.
 */

const SHEET_NAME = "PhanHoiThamDu";

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }

  // Tự động tạo hàng tiêu đề nếu sheet đang trống
  if (sheet.getLastRow() === 0) {
    const headers = ["Thời gian", "Họ tên", "Tham dự", "Lời nhắn"];
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setFontWeight("bold")
      .setBackground("#252b42")
      .setFontColor("#ffffff")
      .setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 165);
    sheet.setColumnWidth(2, 210);
    sheet.setColumnWidth(3, 220);
    sheet.setColumnWidth(4, 340);
  }

  return sheet;
}

function doGet(e) {
  try {
    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    const mode = e && e.parameter && e.parameter.mode ? String(e.parameter.mode) : "";

    // Chế độ quản trị (?mode=admin): trả toàn bộ danh sách để chủ thiệp xem ai đã phản hồi
    if (mode === "admin") {
      const responses = [];
      if (lastRow > 1) {
        const rows = sheet.getRange(2, 1, lastRow - 1, 4).getDisplayValues();
        for (let i = rows.length - 1; i >= 0; i--) {
          const time = String(rows[i][0] || "").trim();
          const name = String(rows[i][1] || "").trim();
          const attendance = String(rows[i][2] || "").trim();
          const message = String(rows[i][3] || "").trim();
          if (name || attendance || message) {
            responses.push({ time, name, attendance, message });
          }
        }
      }
      return ContentService.createTextOutput(
        JSON.stringify({
          ok: true,
          mode: "admin",
          total: responses.length,
          responses: responses,
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // Mặc định (công khai cho Trang 7): chỉ trả cột 4 (Lời nhắn), ẩn danh hoàn toàn
    const wishes = [];
    if (lastRow > 1) {
      const values = sheet.getRange(2, 4, lastRow - 1, 1).getValues();
      for (let i = values.length - 1; i >= 0; i--) {
        const msg = String(values[i][0] || "").trim();
        if (msg) {
          wishes.push(msg);
        }
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        message: "RSVP Google Sheets endpoint is active.",
        wishes: wishes,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err), wishes: [], responses: [] })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    let data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const sheet = getOrCreateSheet_();
    const vnTime = Utilities.formatDate(
      new Date(),
      "Asia/Ho_Chi_Minh",
      "dd/MM/yyyy HH:mm:ss"
    );

    const name = String(data.name || "").trim();
    const attendance = String(
      data.attendanceLabel || data.attendance || ""
    ).trim();
    const message = String(data.message || "").trim();

    sheet.appendRow([vnTime, name, attendance, message]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
