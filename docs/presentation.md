# デザインハーネスの育て方

[発表用PowerPointをダウンロード](https://github.com/orimoaides/orimo-harness/raw/refs/heads/main/docs/design-harness.pptx)

全12枚、約15分。各スライドの発表者ノートにも、話す内容と出典を収録しています。申込フォームは説明用の架空の例です。

## 1　デザインハーネスの育て方

目安　0分00秒〜0分40秒

![デザインハーネスの育て方](preview/talk/01.png)

今日は、AIが作った画面を誰かが手直しした、その後の話をします。直した画面は残ります。では、なぜそこを直したのか、次に別の画面を作る人やAIにも伝わるでしょうか。

申込フォームの短い文を一つ取り上げます。その文が、次の仕事で使える判断基準になるまでを見ていきます。

参考資料　[こぎそ「デザインハーネスとは何か」](https://note.com/kgsi/n/n707d989e1a44)、[LangChain, The Anatomy of an Agent Harness](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness)

## 2　なぜ、次の画面でも同じ指摘をするのか？

目安　0分40秒〜1分45秒

![なぜ、次の画面でも同じ指摘をするのか？](preview/talk/02.png)

これは架空の申込フォームです。名前、住所、電話番号を一通り入れて送信したら、画面の上にこの一文だけが出たとします。自分なら、どの欄から見直すでしょうか。少し考えてみてください。

今回は郵便番号の桁数が足りません。作った側には分かっていても、入力した本人には、どこが間違っているのか伝わっていません。

その場で文章を直せば、今回の画面は改善できます。ところが、翌週、別の人が配送先の画面をAIに頼んだらどうなるか。前の会話にしか理由が残っていなければ、また同じ指摘をすることになります。

参考資料　[W3C, WCAG 2.2 解説 3.3.1 エラーの特定](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)、[W3C, WCAG 2.2 解説 3.3.3 エラー修正の提案](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)

## 3　AIに任せられる作業はどう広がったか

目安　1分45秒〜3分05秒

![AIに任せられる作業はどう広がったか](preview/talk/03.png)

これは生成AIの歴史の中から、仕事の任せ方に関係する出来事を選んだ年表です。最初の例は、チャットで案を出し、自分で選んで画面に貼る使い方です。どの案をどこに入れるかは、自分で判断します。

2024年にAnthropicが発表したMCPは、AIアプリと外部のデータや道具を接続するための規格です。翌年に試験公開されたClaude Codeでは、既存のコードを調べて修正し、テストを走らせるところまで頼めました。

そうなると、作業の途中にも判断が生まれます。どの仕様が正しいのか。テストは何を確認するのか。2026年にOpenAIが公開した開発事例では、チームがまさにこの部分を整えています。

参考資料　[OpenAI, Introducing ChatGPT](https://openai.com/index/chatgpt/)、[OpenAI, DALL·E 3](https://openai.com/index/dall-e-3/)、[Anthropic, Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol)、[Anthropic, Claude 3.7 Sonnet and Claude Code](https://www.anthropic.com/news/claude-3-7-sonnet)、[OpenAI, Harness engineering](https://openai.com/index/harness-engineering/)

## 4　ハーネスとは何か

目安　3分05秒〜4分20秒

![ハーネスとは何か](preview/talk/04.png)

ここではLangChainの解説に沿って、ハーネスを広い意味で使います。AIエージェントを、モデルと、それを取り巻く仕組みに分けて考えます。

たとえばモデルが「郵便番号の仕様を読みたい」と判断します。実際にそのファイルを探して開くには、検索する道具と、そこを読める権限が要ります。読み取った結果をモデルに渡す仕組みも必要です。

指示文もその一部です。さらに、書き込みを許す範囲、失敗したテストの結果を返す処理、人の承認を待つ手順まで含みます。同じモデルを使っていても、この外側をどう作るかで任せられる仕事が変わります。

参考資料　[LangChain, The Anatomy of an Agent Harness](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness)、[OpenAI, Harness engineering](https://openai.com/index/harness-engineering/)

## 5　デザインハーネスとは何か

目安　4分20秒〜5分35秒

![デザインハーネスとは何か](preview/talk/05.png)

デザインに当てはめると、何を判断材料にするかが具体的になります。共通部品の一覧があれば、使える部品は分かります。でも、前回なぜこの部品をこの場面で選んだのかは、一覧だけでは分かりません。

そこで、利用者がどこで困ったのかを、採用した画面例と一緒に渡します。これが知見の部分です。

もう一つはガードレールです。たとえば、案内文は変えてよいけれど、申込条件を勝手に変えてはいけない。これを権限やテストで守れるようにします。最後に人がどこを確認するのかも、先に決めておきます。

参考資料　[こぎそ「デザインハーネスとは何か」](https://note.com/kgsi/n/n707d989e1a44)、[坪田 朋「デザイナー以外でも、Claude Codeでデザインを作れるために取り組んだこと」](https://blog.tsubotax.com/n/n53863aa059ff)

## 6　申込フォームの修正をAIに任せる例

目安　5分35秒〜7分00秒

![申込フォームの修正をAIに任せる例](preview/talk/06.png)

冒頭の例です。ここでは国内の郵便番号を数字7桁で受け付けるフォームを想定します。利用者にしてほしいのは、入力を直して申込みを続けることです。この目的から逆算します。

AIには、対象の入力欄と既存のエラー表示を見せます。直してよいのは文言です。エラーが出ないように入力条件そのものを緩めてしまえば、テスト以前に目的から外れてしまいます。

そこで6桁の値と、受け付ける7桁の値を用意します。表示が出て消えるところは機械で確かめられます。一方、長いフォームの中でどの欄に戻ればよいか伝わるかは、実際のスマホ幅で、人が確かめることにします。

参考資料　[W3C, WCAG 2.2 解説 3.3.1 エラーの特定](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)、[W3C, WCAG 2.2 解説 3.3.3 エラー修正の提案](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)、[こぎそ「デザインハーネスとは何か」](https://note.com/kgsi/n/n707d989e1a44)

## 7　エラーの案内に、直す場所と方法を入れる

目安　7分00秒〜8分15秒

![エラーの案内に、直す場所と方法を入れる](preview/talk/07.png)

修正前の一文を、いったん声に出してみます。入力に誤りがあります。これだと、どこかが違う、ということまでしか分かりません。では下の案はどうでしょう。

郵便番号という言葉が戻る場所を示し、7桁という数字が直し方を示します。「もっと丁寧に」というコメントを残すより、何を伝えるための修正だったかを説明できます。

この考え方は、ウェブのアクセシビリティ指針であるWCAGでも、エラーの特定と修正方法の提案に分かれています。修正方法が分かり、安全に示せる場面で使う、という条件も忘れずに残します。

参考資料　[W3C, WCAG 2.2 解説 3.3.1 エラーの特定](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)、[W3C, WCAG 2.2 解説 3.3.3 エラー修正の提案](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)

## 8　クラシルは資料と実装のずれを自動で検査

目安　8分15秒〜9分40秒

![クラシルは資料と実装のずれを自動で検査](preview/talk/08.png)

最初の実例は、クラシルの坪田さんが公開した取り組みです。AI向けのメモに書かれた部品の呼び出し方が、実際の部品が受け取る値と食い違っていました。AIが手本に忠実であっても、その手本が古ければ動かないわけです。

自動で照合して見つかったずれは8件。公開記事では、修正の前後で初回に動いた割合が20％から100％になったと報告しています。対象は5画面なので、画面数に直すと1画面と5画面です。

画面が動くことと、利用者にとって使いやすいことは別々に確認します。ここで自分たちも試せるのは、資料が正しい状態を保てるよう、変更のたびに実装と照らし合わせる仕組みです。

参考資料　[坪田 朋「デザイナー以外でも、Claude Codeでデザインを作れるために取り組んだこと」](https://blog.tsubotax.com/n/n53863aa059ff)

## 9　LayerXのAIレビューで見つかった不具合

目安　9分40秒〜11分05秒

![LayerXのAIレビューで見つかった不具合](preview/talk/09.png)

もう一つはLayerXの事例です。先ほどは手本を正しく保つ話でした。では、画面を見るたびに、知っているルールを全部読ませるのがよいでしょうか。

同じ画面をAIに見せた比較では、既存のルールを渡した場合に14件のうち7件、渡さなかった場合に11件を見つけました。たとえば、条件が変わってもエラーだけが画面に残る問題です。

このチームは、別のAIがコードと画面を新しい視点で見る方法をFresh Reviewと呼んでいます。機械で判定できる項目は引き続き検査します。どんな仕事でもルールを減らせばよいとは言えません。何を見つけたいかによって、渡す情報を選ぶ事例です。

参考資料　[Kenta Konaka「あえてハーネスをゆるめる。」スライド16〜20](https://speakerdeck.com/nakaj1_man/the-end-of-design-harness)

## 10　レビューの記録を、次の仕事で使える形にする

目安　11分05秒〜12分30秒

![レビューの記録を、次の仕事で使える形にする](preview/talk/10.png)

ここからは、二つの事例を踏まえた私の提案です。たとえば、共通の入力部品の説明に、この四行を加えます。レビューで実際に迷った箇所を出発点にします。

特に残してほしいのは、判断の理由と、それが当てはまる条件です。郵便番号は7桁、という一文だけ残しても、次に日付の欄を作る人には役に立ちません。入力する人が自力で直せるようにする、という目的を残せば、別の項目にも応用できます。

そして、AIが次にフォームを作る手順に、部品の説明を読む工程を入れます。確認方法はテストにも加えます。記録したことを、本当に次の作業で使えるかどうかが大事です。

参考資料　[こぎそ「デザインハーネスとは何か」](https://note.com/kgsi/n/n707d989e1a44)、[W3C, WCAG 2.2 解説 3.3.1 エラーの特定](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)、[W3C, WCAG 2.2 解説 3.3.3 エラー修正の提案](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)、[坪田 朋「デザイナー以外でも、Claude Codeでデザインを作れるために取り組んだこと」](https://blog.tsubotax.com/n/n53863aa059ff)

## 11　別の入力欄でも、前回の判断を使えるか

目安　12分30秒〜13分55秒

![別の入力欄でも、前回の判断を使えるか](preview/talk/11.png)

別の担当者が生年月日の入力欄を作るとします。ここの仕様は西暦の年、月、日を数字8桁で入れることです。日付の入力方式自体は、この説明のための仮定です。

前回の判断を使うと、項目名と形式に加え、1990年4月5日ならどう入力するかまで示せます。ここで、1990年2月30日を試してみます。桁数は正しいのに、存在しない日です。

このときに8桁で入れてくださいと繰り返しても解決しません。存在する日付を入力してくださいと案内を分ける必要があります。そこで、形式が違う場合と値そのものが成立しない場合を別々に試す、と共通部品のテストに書き足します。これが次の知見になります。

参考資料　[W3C, WCAG 2.2 解説 3.3.1 エラーの特定](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)、[W3C, WCAG 2.2 解説 3.3.3 エラー修正の提案](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)、[こぎそ「デザインハーネスとは何か」](https://note.com/kgsi/n/n707d989e1a44)

## 12　育つデザインハーネス

目安　13分55秒〜15分00秒

![育つデザインハーネス](preview/talk/12.png)

AIに何を任せられるかは、解きたい仕事によって変わります。テストを動かす方法を知っていることも、存在しない日付を試すべきだと気づく業務の知識も要ります。両方が合わさると、次に何を頼み、どこを自分で見るかが具体的になります。

今日の提案は、次に誰かの案を直したとき、なぜそう直したのかを一つだけ手本に戻すことです。その判断が別の画面でも役に立つか試し、合わなければ条件を更新します。

そうやって、個人が一度経験したことを、次に仕事をする人とAIが使える形にしていく。それが私の考える、育つデザインハーネスです。

参考資料　[こぎそ「デザインハーネスとは何か」](https://note.com/kgsi/n/n707d989e1a44)、[OpenAI, Harness engineering](https://openai.com/index/harness-engineering/)

## 表紙の制作メモ

内蔵の画像生成ツールで作成。画像はPowerPointの表紙に埋め込んでいます。

Square editorial still life photograph for a serious Japanese design lecture. Three slightly offset overlapping translucent vellum proof sheets with precise navy wireframe drawings of the same mobile phone signup form, a hand drawn vivid vermilion pencil circle around the error point on one input field and a short correction mark, a sharpened orange red pencil resting diagonally on the sheets. Rich solid cobalt blue studio tabletop. Focus on how a correction on one translucent tracing is carried through to the next design. Bold almost overhead composition, close view, directional warm daylight, tactile paper grain and shadows. Keep sheets centered, all key details visible in a vertical 8:9 crop. Minimal graphic design magazine art direction. Abstract lines for writing. No words, no text, no logo, no hands, no typography or title.
