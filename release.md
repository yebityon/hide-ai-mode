# リリースノート（AMO 貼り付け用）

最新バージョン（**v3.0.0**）のリリースノートです。  
新しいバージョンを出す際はこのファイルを上書きし、過去の履歴は [CHANGELOG.md](./CHANGELOG.md) に追記します。

## 日本語 (ja)

v3.0 の変更点

- 「AI モード」のサイドバーも非表示になりました
  検索結果ページとトップページの左側に表示される「AI モード」のサイドバーを非表示にします。対象は、開いた状態の履歴パネル、閉じた状態のボタン列（「サイドバーを開く」「新しいスレッド」「設定」）、「AI モードの検索履歴」ボタン、サイドバー内の Google ロゴです。ロゴが Doodle に置き換わっている日も非表示にします。ページを読み込んだ後に Google が追加した場合も非表示にします。検索ボックスと検索結果は非表示にしません。
  サイドバーの非表示は、英語と日本語の表示に対応しています。それ以外の言語では、Doodle のロゴを除き、サイドバーは表示されたままです。

- 設定にサイドバーの項目を追加しました
  ツールバーのアイコンから開く設定画面で、サイドバーの表示・非表示を「AI モード」タブ、「AI による概要」とは別に切り替えられます。変更はページを再読み込みしなくても即座に反映されます。初期設定では非表示です。

- 安全性について
  拡張機能に含まれるコードは、外部モジュールを一切使用していません。ネットワーク通信を行わず、データの送信も行いません。権限は v2.1 と同じ「storage」のみです。保存するのは上記 3 項目のオン・オフのみで、保存先はお使いのブラウザ内です。

ソースコード: https://github.com/yebityon/hide-ai-mode/releases/tag/v3.0.0

## English (en-US)

What's new in v3.0

- The AI Mode sidebar is now hidden as well
  The "AI Mode" sidebar on the left of the search results page and the home page is hidden. This covers the history panel when it is open, the button strip when it is closed ("Open sidebar", "New thread" and "Settings"), the "AI Mode history" button, and the Google logo inside the sidebar. The logo is hidden on doodle days too. The sidebar is also hidden when Google adds it after the page has loaded. The search box and the search results are never hidden.
  Hiding the sidebar works on pages shown in English or Japanese. In other languages the sidebar stays visible, except for the doodle logo.

- New setting for the sidebar
  In the settings opened from the toolbar icon, you can show or hide the sidebar separately from the "AI Mode" tab and "AI Overview". Changes take effect immediately, without reloading the page. By default the sidebar is hidden.

- About safety
  The code in this extension uses no external modules whatsoever. It makes no network requests and transmits no data. The only permission is "storage", the same as in v2.1. The only data stored is the on/off state of the three options above, and it stays in your browser.

Source code: https://github.com/yebityon/hide-ai-mode/releases/tag/v3.0.0

## 한국어 (ko)

v3.0 변경 사항

- 'AI 모드' 사이드바도 숨겨집니다
  검색 결과 페이지와 홈페이지 왼쪽에 표시되는 'AI 모드' 사이드바를 숨깁니다. 열려 있을 때의 기록 패널, 닫혀 있을 때의 버튼 줄, 기록 버튼, 사이드바 안의 Google 로고가 대상입니다. 로고가 Doodle로 바뀐 날에도 숨깁니다. 페이지를 불러온 뒤 Google이 사이드바를 추가한 경우에도 숨깁니다. 검색창과 검색 결과는 숨기지 않습니다.
  사이드바 숨기기는 영어와 일본어로 표시되는 페이지에서만 동작합니다. 그 밖의 언어에서는 Doodle 로고를 제외하고 사이드바가 그대로 표시됩니다.

- 설정에 사이드바 항목을 추가했습니다
  툴바 아이콘에서 여는 설정 화면에서 사이드바의 표시 여부를 'AI 모드' 탭, 'AI 개요'와 따로 전환할 수 있습니다. 변경 사항은 페이지를 새로 고치지 않아도 바로 적용됩니다. 기본 설정은 숨김입니다.

- 안전성에 대하여
  이 확장 기능에 포함된 코드는 외부 모듈을 전혀 사용하지 않습니다. 네트워크 통신을 하지 않으며 데이터를 전송하지 않습니다. 권한은 v2.1과 같은 'storage'뿐입니다. 저장하는 것은 위 세 항목의 켜기/끄기 상태뿐이며, 사용 중인 브라우저 안에 저장됩니다.

소스 코드: https://github.com/yebityon/hide-ai-mode/releases/tag/v3.0.0
