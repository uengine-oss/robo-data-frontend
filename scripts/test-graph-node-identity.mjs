// 다시 읽은 노드가 스트림으로 받은 노드와 같은 id 로 맞춰지는지 —
// 분석기(AGE 판)는 고정 id 를 `product_id` 로만 저장한다(12-10 · Navigator 중복 표시).
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

async function load(rel, rewrite = s => s) {
  const url = new URL(rel, import.meta.url)
  const js = ts.transpileModule(await readFile(url, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  }).outputText
  return `data:text/javascript;base64,${Buffer.from(rewrite(js)).toString('base64')}`
}

const labelsUrl = await load('../src/shared/utils/nodeLabels.ts')
const { convertNeo4jNode } = await import(
  await load('../src/workflows/code-analysis/model/graphProjection.ts',
    js => js.replace("'@/shared/utils/nodeLabels'", `'${labelsUrl}'`)),
)

const node = props => ({ 'Node ID': '1407374883553284', Labels: ['CLASS'], Properties: props })

// AGE 판 — product_id 가 곧 node_event 의 id
assert.equal(convertNeo4jNode(node({ name: 'LeaveService', product_id: 'code:com.example.leave:LeaveService' })).id,
  'code:com.example.leave:LeaveService')
// 옛 판 — _id · id 가 앞선다
assert.equal(convertNeo4jNode(node({ _id: 'a', id: 'b', product_id: 'c' })).id, 'a')
assert.equal(convertNeo4jNode(node({ id: 'b', product_id: 'c' })).id, 'b')
// 아무것도 없으면 DB 번호
assert.equal(convertNeo4jNode(node({ name: 'x' })).id, '1407374883553284')
console.log('graph node identity: ok')
