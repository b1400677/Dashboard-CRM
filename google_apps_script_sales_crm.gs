/**
 * ============================================================
 *  DNTS · SALES CRM DASHBOARD – Apps Script Web API
 * ============================================================
 *
 *  SHEETS MONG ĐỢI (đúng 6 sheet):
 *   1. dim_products
 *   2. dim_sales_reps
 *   3. dim_stages
 *   4. fact_deals
 *   5. fact_activities
 *   6. summary_by_rep
 *
 *  HƯỚNG DẪN DEPLOY — xem README_SALES_CRM.md
 *  ============================================================
 */

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const payload = {
      dim_products:     readSheet(ss, 'dim_products'),
      dim_sales_reps:   readSheet(ss, 'dim_sales_reps'),
      dim_stages:       readSheet(ss, 'dim_stages'),
      fact_deals:       readSheet(ss, 'fact_deals'),
      fact_activities:  readSheet(ss, 'fact_activities'),
      summary_by_rep:   readSheet(ss, 'summary_by_rep'),
      meta: {
        source: 'google_sheets_live',
        spreadsheet_name: ss.getName(),
        company: 'Đại Nam Tech Solutions',
        last_updated: new Date().toISOString(),
        total_records: 0
      }
    };

    payload.meta.total_records = payload.fact_deals.length;

    // Auto-compute weighted value based on deal_value × probability
    payload.fact_deals.forEach(d => {
      const val = Number(d.deal_value_vnd || 0);
      const prob = Number(d.probability_pct || 0);
      if (d.is_closed === true || d.is_closed === 'TRUE' || d.is_closed === 'true') {
        d.weighted_value_vnd = (d.is_won === true || d.is_won === 'TRUE' || d.is_won === 'true') ? val : 0;
      } else {
        d.weighted_value_vnd = Math.round(val * prob / 100);
      }
    });

    return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      error: true, message: err.message, stack: err.stack
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function readSheet(spreadsheet, sheetName) {
  const sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) throw new Error('Không tìm thấy sheet: "' + sheetName + '"');
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(h => String(h).trim());
  return values.slice(1).map(row => {
    const obj = {};
    headers.forEach((key, idx) => {
      let v = row[idx];
      if (v instanceof Date) v = Utilities.formatDate(v, 'UTC', 'yyyy-MM-dd');
      if (v === null || v === undefined) v = '';
      obj[key] = v;
    });
    return obj;
  });
}

function testReadData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ['dim_products', 'dim_sales_reps', 'dim_stages', 'fact_deals', 'fact_activities', 'summary_by_rep'];
  sheets.forEach(name => {
    try {
      const data = readSheet(ss, name);
      Logger.log('✓ ' + name + ': ' + data.length + ' rows');
    } catch (err) { Logger.log('✗ ' + name + ': ' + err.message); }
  });
}

function computeSalesKPIs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const deals = readSheet(ss, 'fact_deals');
  const open = deals.filter(d => !d.is_closed || d.is_closed === false || d.is_closed === 'FALSE');
  const closed = deals.filter(d => d.is_closed === true || d.is_closed === 'TRUE');
  const won = closed.filter(d => d.is_won === true || d.is_won === 'TRUE');
  const pipelineVal = open.reduce((s,d) => s + Number(d.deal_value_vnd || 0), 0);
  const wonVal = won.reduce((s,d) => s + Number(d.deal_value_vnd || 0), 0);
  const winRate = closed.length ? (won.length / closed.length * 100) : 0;
  Logger.log('=== SALES CRM KPIs ===');
  Logger.log('Pipeline value: ' + (pipelineVal/1e9).toFixed(2) + ' tỷ VND (' + open.length + ' deals)');
  Logger.log('Won value: ' + (wonVal/1e9).toFixed(2) + ' tỷ VND (' + won.length + ' deals)');
  Logger.log('Win rate: ' + winRate.toFixed(1) + '%');
}

/**
 * Flag stale deals (in current stage > 30 days)
 */
function auditStaleDeals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const deals = readSheet(ss, 'fact_deals');
  const stale = deals.filter(d => !d.is_closed && Number(d.stage_age_days) > 30);
  Logger.log('=== STALE DEALS (stage_age > 30 ngày) ===');
  stale.sort((a,b) => Number(b.stage_age_days) - Number(a.stage_age_days));
  stale.slice(0, 20).forEach(d => {
    Logger.log(d.deal_id + ' · ' + d.account_name + ' · ' + d.current_stage_name +
               ' · ' + d.stage_age_days + 'd · ' + (Number(d.deal_value_vnd)/1e6).toFixed(0) + 'tr VND · ' + d.rep_name);
  });
}
