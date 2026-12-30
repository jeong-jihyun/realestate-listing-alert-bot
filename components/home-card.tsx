"use client";
import Link from "next/link";
import { useState } from "react";
import { compare, price } from "@/lib/calc";
import type { Home } from "@/lib/homes";
import { toggleSaved, useStore } from "@/lib/store";
import { HEART, Icon, Img } from "./ui";
export function SaveButton({ id, title }: { id: string; title: string }) {
  const on = useStore().saved.includes(id);
  return <button type="button" className="sv" aria-pressed={on} aria-label={`${title} 저장`} onClick={() => toggleSaved(id)}><Icon d={HEART} /></button>;
}
export function HomeCard({ h }: { h: Home }) {
  const [v, setV] = useState("a");
  const views = [{ key: "a", label: h.shots[0].label }, { key: "b", label: h.shots[1].label }, { key: "cut", label: "구조" }];
  return (
    <article>
      <div className="pic">
        <Link href={`/homes/${h.id}`} aria-label={`${h.title} 자세히 보기`}><Img id={h.id} shot={v} alt={`${h.title} ${views.find((x) => x.key === v)?.label}`} /></Link>
        <div className="tg"><span className="ex">견본</span><span>{h.from === "집주인" ? "집주인 직접" : "중개사무소"}</span></div>
        <SaveButton id={h.id} title={h.title} />
        <div className="sg">{views.map((x) => <button key={x.key} type="button" aria-pressed={v === x.key} onClick={() => setV(x.key)}>{x.label}</button>)}</div>
      </div>
      <Link className="inf" href={`/homes/${h.id}`}>
        <strong className="one">{price(h.deposit, h.rent)}</strong><p className="one"><b>{h.hook}</b></p>
        <p className="m one">{h.title} · {h.sqm}㎡ · {h.floor.split(" ")[0]} · {h.rooms}</p><p className="act sm one">{compare(h.deposit, h.rent, h.avg).text}</p>
      </Link>
    </article>
  );
}
