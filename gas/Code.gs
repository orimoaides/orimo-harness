// 発表用ゲーム「デザインクエスト デザインハーネス」を表示する
function doGet() {
  return HtmlService.createTemplateFromFile('index').evaluate()
    .setTitle('デザインクエスト デザインハーネス')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 分けたファイルを1つにつなぐ
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}
