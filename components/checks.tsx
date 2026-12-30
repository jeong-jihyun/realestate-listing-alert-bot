"use client";
import { clearChecks, setCheck, useStore } from "@/lib/store";
export function Checks({ id, items }: { id: string; items: string[] }) {
  const { checks } = useStore();
  const n = items.filter((_, i) => checks[`${id}:${i}`]).length;
  return <><div className="ck">{items.map((t, i) => <label key={t}><input type="checkbox" checked={!!checks[`${id}:${i}`]} onChange={(e) => setCheck(`${id}:${i}`, e.target.checked)} /><span>{t}</span></label>)}</div>
    <p className="m sm" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 44 }}><span>{items.length}개 중 {n}개 확인. 이 기기에 저장됩니다.</span>{n > 0 && <button type="button" className="act" style={{ minHeight: 44 }} onClick={() => clearChecks(`${id}:`)}>모두 지우기</button>}</p></>;
}
