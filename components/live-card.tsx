"use client";
import Link from "next/link";
import { useState } from "react";
import { price } from "@/lib/calc";
import { SLOTS, type LiveCard } from "@/lib/listing";
import { SaveButton } from "./home-card";
export function LiveHome({ h }: { h: LiveCard }) {
  const show = h.photos.filter((p) => p.slot === 5).concat(h.photos.filter((p) => p.slot !== 5)).slice(0, 3).sort((a, b) => a.slot - b.slot), [v, setV] = useState(show[0]?.id), href = `/homes/u/${h.id}`;
  return <article>
    <div className="pic"><Link href={href} aria-label={`${h.title} 자세히 보기`}><img src={`/api/photos/${v}`} alt={`${h.title} ${SLOTS[h.photos.find((p) => p.id === v)?.slot ?? 0][0]}`} loading="lazy" /></Link>
      <div className="tg">{h.sample && <span className="ex">견본</span>}<span>{h.who === "owner" ? "집주인 직접" : "중개사무소"}</span></div><SaveButton id={`u:${h.id}`} title={h.title} />
      <div className="sg">{show.map((p) => <button key={p.id} type="button" aria-pressed={v === p.id} onClick={() => setV(p.id)}>{SLOTS[p.slot][0]}</button>)}</div></div>
    <Link className="inf" href={href}><strong className="one">{price(h.deposit, h.rent)}</strong><p className="one"><b>{h.hook}</b></p><p className="m one">{h.where} {h.title} · {h.sqm}㎡ · {h.floor} · {h.rooms}</p></Link>
  </article>;
}
