export type Station = { slug: string; name: string; lines: [string, string][]; near: string; feel: string; homes: [id: string, walk: number, angle: number][]; rent?: [number, number, number] };
const L: Record<string, [string, string]> = { "1": ["1호선", "#2b4b9b"], "2": ["2호선", "#2c8a45"], "3": ["3호선", "#c25a12"], "4": ["4호선", "#1f7fae"], "5": ["5호선", "#7a4fae"], "6": ["6호선", "#a5582a"], "7": ["7호선", "#6b7024"], "9": ["9호선", "#8a7630"], g: ["경의중앙선", "#3a7f73"], a: ["공항철도", "#27779c"], s: ["신림선", "#5570a6"], b: ["수인분당선", "#a37a12"] };
const l = (...k: string[]) => k.map((x) => L[x]);
export const stations: Station[] = [
  { slug: "mangwon", name: "망원역", lines: l("6"), near: "망원시장, 망원한강공원", feel: "시장에서 장을 보고 한강까지 걸어가는 생활이 됩니다. 골목 안쪽에는 다세대와 오래된 빌라가 많아 집마다 구조 차이가 큽니다.", homes: [["mangwon", 7, 215]], rent: [74, 69, 62] },
  { slug: "ttukseom", name: "뚝섬역", lines: l("2"), near: "서울숲, 성수동 카페 거리", feel: "지상역이라 선로 가까운 집은 창을 열었을 때 소리를 확인해야 합니다. 새 오피스텔과 오래된 공장 건물이 섞여 있습니다.", homes: [["seongsu", 5, 320]], rent: [96, 88, 80] },
  { slug: "dmc", name: "디지털미디어시티역", lines: l("6", "g", "a"), near: "상암 업무지구, 월드컵공원", feel: "세 노선이 만나 도심과 공항 양쪽으로 움직이기 쉽습니다. 노선끼리 갈아타는 거리가 길어 출구부터 재 보는 편이 좋습니다.", homes: [["sangam", 11, 130], ["mangwon", 14, 235]], rent: [79, 73, 68] },
  { slug: "eungam", name: "응암역", lines: l("6"), near: "불광천 산책로", feel: "6호선이 한 방향으로 도는 구간의 시작점이라 타는 방향을 익혀 두어야 합니다. 물길을 따라 조용한 주택가가 이어집니다.", homes: [["eunpyeong", 9, 40]], rent: [58, 54, 50] },
  { slug: "sillim", name: "신림역", lines: l("2", "s"), near: "도림천, 신림동 상권", feel: "혼자 사는 사람을 위한 작은 방이 많은 곳입니다. 언덕이 있는 골목이 많아 걷는 시간뿐 아니라 경사도 함께 봐야 합니다.", homes: [["sillim", 8, 60]], rent: [58, 53, 47] },
  { slug: "kwangwoon", name: "광운대역", lines: l("1"), near: "광운대학교, 중랑천", feel: "아파트 단지와 대학가가 함께 있습니다. 1호선은 급행과 종착역이 다양해 출퇴근 시간표를 미리 살펴보면 좋습니다.", homes: [["nowon", 10, 300]], rent: [52, 48, 44] },
  { slug: "hapjeong", name: "합정역", lines: l("2", "6"), near: "양화진, 홍대 상권", feel: "두 노선이 만나 이동이 편하고 밤늦게까지 문을 여는 가게가 많습니다. 큰길 뒤로 한 블록만 들어가도 분위기가 달라집니다.", homes: [] },
  { slug: "mullae", name: "문래역", lines: l("2"), near: "문래창작촌, 문래근린공원", feel: "평지라 걷기 쉽고 작은 공장과 작업실, 식당이 나란히 있습니다. 작업장이 가까운 집은 낮 시간 소리를 들어 보세요.", homes: [] },
  { slug: "sindang", name: "신당역", lines: l("2", "6"), near: "서울중앙시장, 동대문 상권", feel: "환승역이면서 시장이 가까워 생활비를 줄이기 좋은 위치입니다. 주상복합과 오래된 주택이 가까이 붙어 있습니다.", homes: [] },
  { slug: "yeonsinnae", name: "연신내역", lines: l("3", "6"), near: "연서시장, 북한산 입구", feel: "시장과 병원, 가게가 역 둘레에 모여 있습니다. 산 쪽으로 갈수록 조용해지고 경사가 생깁니다.", homes: [] },
  { slug: "sadang", name: "사당역", lines: l("2", "4"), near: "사당 상권, 관악산 입구", feel: "경기 남부로 가는 버스가 모이는 곳입니다. 출퇴근 시간에 역과 정류장이 붐비므로 평일 저녁에 들러 보면 좋습니다.", homes: [] },
  { slug: "nowon", name: "노원역", lines: l("4", "7"), near: "노원 상권, 중계동 학원가", feel: "아파트 단지가 넓게 이어져 비슷한 구조의 집을 여러 채 비교하기 쉽습니다. 같은 평면이라도 층과 방향에 따라 빛이 다릅니다.", homes: [] },
];
export type Town = { name: string; up: number; why: string; tag: string; look: string; station: string | null };
export const towns: Town[] = [
  { name: "성수동", up: 34, why: "새 사무실이 늘며 원룸을 찾는 사람이 많아졌어요", tag: "카페, 편집숍, 서울숲", look: "주말과 평일의 소리 차이가 큰 동네입니다. 토요일 오후와 평일 밤에 한 번씩 들러 보세요.", station: "ttukseom" },
  { name: "문래동", up: 27, why: "2호선 출퇴근 수요와 작은 가게가 함께 늘었어요", tag: "작업실, 작은 식당, 평지", look: "작업장이 문을 여는 오전에 창을 열어 보면 생활 소리를 알 수 있습니다.", station: "mullae" },
  { name: "망원동", up: 19, why: "시장과 한강을 함께 쓰려는 사람이 찾아요", tag: "전통시장, 한강공원, 골목", look: "골목이 좁은 곳은 이삿짐 차가 들어오는지 먼저 확인하세요.", station: "mangwon" },
  { name: "신당동", up: 17, why: "두 노선이 만나 어디든 가기 편해요", tag: "환승역, 시장, 새 식당", look: "큰길 쪽 집은 이중창인지, 창을 닫았을 때 얼마나 조용한지 살펴보세요.", station: "sindang" },
  { name: "응암동", up: 11, why: "같은 돈으로 더 넓은 집을 찾는 사람이 옮겨 와요", tag: "불광천, 조용한 주택가", look: "오래된 빌라가 많으니 수압과 겨울철 창가 결로를 꼭 확인하세요.", station: "eungam" },
];
