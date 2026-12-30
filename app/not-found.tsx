import Link from "next/link";
export default function NotFound() { return <div className="top"><h1>찾는 화면이 없습니다</h1><p>주소가 바뀌었거나 없어진 화면입니다.</p><Link className="btn" style={{ maxWidth: 320, marginTop: 18 }} href="/">홈으로 가기</Link></div>; }
