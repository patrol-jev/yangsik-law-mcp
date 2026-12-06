// 본보기 글(cases.json)을 서버에 보내, 인용마다의 표시와 살필 것이
// 적어 둔 답(expected.json)과 같은지 본다. 의존 꾸러미 없음(Node 18 이상).
// 법제처의 지금 원문과 견주므로, 법령이 바뀌면 「다름」 이 날 수 있다.
//
//   node test/check.test.mjs            견주기
//   node test/check.test.mjs --update   지금 답으로 expected.json 을 새로 씀
//   MCP_URL=http://localhost:3000/yangsik/law/mcp node test/check.test.mjs
import { readFile, writeFile } from "node:fs/promises";

const URL_ = process.env.MCP_URL ?? "https://patrol.ai.kr/yangsik/law/mcp";
const here = new URL(".", import.meta.url);
const cases = JSON.parse(await readFile(new URL("cases.json", here), "utf8"));
const expectedFile = new URL("expected.json", here);

async function call(args, id) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "check_law", arguments: args } }),
  });
  const body = await res.json();
  if (body.error || body.result?.isError) throw new Error(JSON.stringify(body.error ?? body.result.content));
  return JSON.parse(body.result.content[0].text);
}

// 답에서 표시만 남긴다(본 날짜 · 원문 발췌 · 주소는 뺀다).
const pick = (a) => ({
  counts: a.counts,
  cites: a.cites.map((c) => `${c.law} ${c.cite}: ${c.mark}`),
  notes: (a.notes ?? []).map((n) => `${n.level}: ${n.title}`),
});

const got = {};
for (const [n, c] of cases.entries()) got[c.name] = pick(await call(c.arguments, n + 1));

if (process.argv.includes("--update")) {
  await writeFile(expectedFile, JSON.stringify(got, null, 2) + "\n");
  console.log(`expected.json 을 새로 썼습니다(${cases.length}건).`);
} else {
  const want = JSON.parse(await readFile(expectedFile, "utf8"));
  let bad = 0;
  for (const c of cases) {
    const same = JSON.stringify(got[c.name]) === JSON.stringify(want[c.name]);
    if (!same) bad++;
    console.log(`${same ? "맞음" : "다름"}  ${c.name}`);
    if (!same) console.log("  받은 답:", JSON.stringify(got[c.name]), "\n  적어 둔 답:", JSON.stringify(want[c.name]));
  }
  console.log(`${cases.length}건 중 ${cases.length - bad}건 맞음`);
  process.exitCode = bad ? 1 : 0;
}
