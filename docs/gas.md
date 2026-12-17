# 会社のGoogle Apps Scriptで試す

このゲームはHTML Serviceを使うWebアプリです。必要なファイルは [gas フォルダ](../gas) にあります。画像、書体、音はこれらに含まれています。

## テスト用のプロジェクトを作る

1. 会社のGoogleアカウントで [Apps Script](https://script.google.com/) を開き、独立した新しいプロジェクトを作ります。
2. エディタのプロジェクト設定にあるスクリプトIDを控えます。[Apps Scriptの設定](https://script.google.com/home/usersettings) で Apps Script API を使える状態か確認します。組織の設定によっては管理者が管理しています。
3. このリポジトリを取得し、Node.jsと [Google公式のclasp](https://github.com/google/clasp) を使ってアップロードします。

```sh
git clone https://github.com/orimoaides/orimo-harness.git
cd orimo-harness
npx --yes @google/clasp@3 login
```

ログイン先を会社のアカウントにします。リポジトリのルートにローカルの `.clasp.json` を用意します。IDの箇所を、今作ったテスト用プロジェクトのものに置き換えます。接続先ファイルはGitの追跡から外しています。

```json
{
  "scriptId": "ここにテスト用プロジェクトのスクリプトID",
  "rootDir": "gas"
}
```

送るファイルと接続先を確かめてから実行します。pushは指定したApps Scriptプロジェクトのコードを更新します。

```sh
npx --yes @google/clasp@3 show-file-status
npx --yes @google/clasp@3 push
npx --yes @google/clasp@3 open-script
```

## Webアプリとして確認

Apps Scriptエディタの「デプロイ」から「デプロイをテスト」を開き、「ウェブアプリ」を選びます。テストURLを開き、タイトル、音、授業のページ移動、町、戦闘、知見帳の順に確認します。公開範囲の既定値は本人のみです。社内の発表参加者に配る場合は、会社の共有方針に沿ってウェブアプリのアクセス範囲を指定します。[Googleのウェブアプリ手順](https://developers.google.com/apps-script/guides/web)

ブラウザの保存領域はブラウザ・URLごとに変わることがあります。知見帳の内容を持ち帰るには、ゲーム内の「知見帳を書き出す」を使います。音は開始画面で音ありを選ぶと再生されます。

## 確認範囲

単体HTMLの通し検査と、GAS用ファイルをローカルで連結したブラウザ検査を行いました。会社のアカウント上の実デプロイ、権限、社内ブラウザでの動作はテストURLで確認してください。
