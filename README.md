# 법령 맞춤 (Yangsik Law)

<img src="logo.png" width="96" alt="">

[![M8ven Score](https://m8ven.ai/badge/mcp/patrol-jev-yangsik-law-mcp-ffh2ax?v=9793a3e81750eedaa50361ee91f1c06d)](https://m8ven.ai/mcp/patrol-jev-yangsik-law-mcp-ffh2ax?s=readme)

**문서가 인용한 법령 · 조례의 조문 · 별표를 법제처의 지금 원문과 견주는** 원격 MCP 서버입니다.\
보고서 · 공문 · 계획서를 넣습니다.\
모델을 쓰지 않습니다. 법제처에는 법령 이름과 조 번호만 묻고, 문서 글은 남기지 않습니다.

A remote MCP server that checks the legal citations in a Korean document against the official\
current text of statutes and local ordinances (Korea Ministry of Government Legislation, law.go.kr).\
Read-only, no model, no sign-in.

| | |
|---|---|
| **화면** | <https://patrol.ai.kr/yangsik/law> |
| **MCP 주소** | `https://patrol.ai.kr/yangsik/law/mcp` |
| **레지스트리** | `kr.ai.patrol/yangsik-law` |
| **자매 서버** | [yangsik-mcp](https://github.com/patrol-jev/yangsik-mcp) · [yangsik-crypto-mcp](https://github.com/patrol-jev/yangsik-crypto-mcp) |

MCP는 Streamable HTTP이고 로그인이 없습니다.\
화면에서는 문서를 넣으면 검증 판과 수정 표시 hwpx까지 받습니다.

## 어떻게 다른가

- **법령을 찾아 주는 도구가 아닙니다.** 넣은 문서가 댄 근거를 짚습니다.
- **1차는 코드가 봅니다.** 모델이 끼지 않아 같은 문서에는 늘 같은 답이 나옵니다.
- **문서째 봅니다.** 개정 · 빠진 제재 조문 · 과태료 별표까지 한 번에 봅니다.
- 화면에서는 고칠 곳을 표시한 hwpx로 돌려줍니다.

Not a law search engine: give it a document and it checks the citations it relies on.\
The first pass is plain code against the official text, so the same document gets the same answer.

## 무엇을 보나

| 표시 | 뜻 |
|---|---|
| 맞음 | 있는 조문 · 별표 |
| 조 제목 다름 | 문서에 적은 조 제목이 법제처의 제목과 다름(고칠 글을 같이 줌) |
| 작성 뒤 개정 | 문서 날짜 뒤에 그 조문이 바뀜(바뀐 곳을 같이 줌) |
| 항 · 호 없음 | 조는 있는데 적은 항 · 호가 없음 |
| 삭제된 조문 · 없는 조문 | 지금 원문에 없음 |
| 법령 못 찾음 · 확인 못 함 | 이름으로 법령을 못 찾았거나 법제처에 묻지 못함(틀렸다는 뜻이 아님) |

| 그 밖에 알려 주는 것 | 뜻 |
|---|---|
| **곧 시행되는 개정** | 시행일이 다가오는 조문 |
| **빠진 제재 조문** | 어긴 조문만 있고 제재 조문이 없는 곳 |
| **과태료 금액 별표** | 그 조에 닿는 행만 |
| **적은 금액** | 문서의 금액이 별표의 그 행에 있는지 |
| **조례** | 상위법 개정을 따라갔는지 |

**보지 않는 것:** 그 조문이 사실관계에 맞는지.\
조문이 있는지 · 바뀌었는지만 봅니다. 맞는 근거인지는 담당자가 판단합니다.

## 붙이기

| | 하는 법 |
|---|---|
| **Claude** | 설정 → 커넥터 → 커스텀 커넥터 추가 → 아래 주소 |
| **Claude Code** | 아래 한 줄 |
| **Cursor · VS Code** | `mcp.json`에 아래 꼴 |

```
https://patrol.ai.kr/yangsik/law/mcp
```

```
claude mcp add --transport http yangsik-law https://patrol.ai.kr/yangsik/law/mcp
```

```json
{ "mcpServers": { "yangsik-law": { "type": "streamable-http", "url": "https://patrol.ai.kr/yangsik/law/mcp" } } }
```

## 도구 하나: `check_law`

| 인자 | 뜻 |
|---|---|
| `text` | 문서 글. 줄바꿈 그대로, 400줄까지 |
| `key` | 양식 맞춤 열쇠(22자). `text`가 있으면 안 씀 |

| 돌려주는 것 | 뜻 |
|---|---|
| `counts` | 읽은 인용 · 맞음 · 살펴볼 곳 등 |
| `laws` | 법령마다 시행일 · 공포번호 · 시행 예정 |
| `cites` | 인용마다 표시 · 까닭 · 원문 발췌 · 법제처 주소 |
| `notes` | 빠진 제재 조문 · 금액 별표 · 개정 예정 |

```
"이 보고서의 근거 법령이 지금도 맞는지 확인해 줘:
 소음·진동관리법 제21조
 「도시공원 및 녹지 등에 관한 법률」 제49조 및 제56조
 「폐기물관리법」 제999조"
```

본보기 입력은 [`examples/check_law.json`](examples/check_law.json)에 있습니다. 직접 불러 보려면:

```
curl -s -X POST https://patrol.ai.kr/yangsik/law/mcp -H "content-type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"check_law","arguments":{"text":"「폐기물관리법」 제999조"}}}'
```

## 시험

| 파일 | 들어 있는 것 |
|---|---|
| [`test/cases.json`](test/cases.json) | 지어낸 글 넷(없는 조문 · 조 제목 다름 등) |
| [`test/expected.json`](test/expected.json) | 그 답(인용마다의 표시 · 살필 것) |
| [`test/check.test.mjs`](test/check.test.mjs) | 서버 답과 적어 둔 답을 견주는 시험 |

```
node test/check.test.mjs            # 서버 답이 적어 둔 답과 같은지
node test/check.test.mjs --update   # 지금 답으로 적어 둔 답을 새로 씀
```

법제처의 지금 원문과 견주므로, 법령이 바뀌면 「다름」이 날 수 있습니다.\
Node.js 18 이상, 의존 꾸러미는 없습니다.

## 알아 둘 것

- 대한민국 법령 · 자치법규만 봅니다.\
  조례는 지자체 이름까지 적혀 있어야 찾습니다(「○○구 폐기물 관리 조례」).
- 법제처로 가는 것은 법령 · 조례 이름과 조 번호뿐입니다. 문서 글은 서버에 남기지 않습니다.
- 한 주소에서 하루에 부를 수 있는 횟수가 있습니다.
- 개인정보 처리방침: <https://patrol.ai.kr/yangsik/privacy>
- 이용 안내: <https://patrol.ai.kr/yangsik/terms>

## 이 저장소

서버는 `https://patrol.ai.kr`에서 돌아갑니다.\
이 저장소에는 쓰는 법 · 레지스트리 설명(`server.json`) · 본보기 입력 · 시험이 있습니다.\
문의 · 고칠 점은 Issues로 남겨 주세요. 문서와 본보기는 MIT입니다.
