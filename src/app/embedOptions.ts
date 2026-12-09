/**
 * host(architect)가 임베드할 때 넘긴 **감출 기능** — 고객판에서 쓰지 않는(또는 그 판에서 동작하지 않는)
 * 기능의 진입점을 화면에서 뺀다. id 는 features.config 의 id 다(예: 'datasources').
 *
 * 메뉴만 빼면 다른 화면의 버튼으로 같은 기능에 들어간다 — 그 기능에 기대는 버튼도 이 값을 본다.
 * 단독 실행(임베드 아님)에서는 비어 있어 지금 동작 그대로다.
 */
import { ref } from 'vue'

const hidden = ref<ReadonlySet<string>>(new Set())

export function setHiddenFeatures(ids?: readonly string[] | null): void {
  hidden.value = new Set((ids ?? []).filter(Boolean))
}

export function isFeatureHidden(id: string): boolean {
  return hidden.value.has(id)
}
