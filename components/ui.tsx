import type { ReactNode } from "react";
import type { RuleKey } from "@/lib/rules";
import { RuleTip } from "./rule-tip";
export const Icon = ({ d }: { d: string }) => <svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
export const HEART = "M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z";
export const Lockup = () => (
  <span className="lk">
    <svg viewBox="0 0 32 32" aria-hidden="true"><path pathLength={1} d="M19 28h9V13L16 4 4 13v15h7" /><path pathLength={1} d="M4 19h7" /><path className="ac" pathLength={1} d="M19 28a8 8 0 0 0-8-8v8" /></svg>
    <span className="wd">구조부터 보는 집</span>
  </span>
);
export const Head = ({ title, tag, href, more, rule }: { title: string; tag?: string; href?: string; more?: string; rule?: RuleKey }) => (
  <div className={rule ? "hd tr" : "hd"}><h2>{title} {tag && <span className="ex">{tag}</span>}</h2>{rule && <RuleTip rule={rule} title={title} />}{href && <a href={href}>{more}</a>}</div>
);
export const Top = ({ title, rule, children }: { title: string; rule?: RuleKey; children?: ReactNode }) => <div className="top">{rule ? <div className="tr"><h1>{title}</h1><RuleTip rule={rule} title={title} /></div> : <h1>{title}</h1>}{children && <p className="m">{children}</p>}</div>;
export const Img = ({ id, shot, alt = "", eager }: { id: string; shot: string; alt?: string; eager?: boolean }) => <img src={`/photo/${id}-${shot}.jpg`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
