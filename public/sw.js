// 휴대폰 앱 알림만 맡습니다. 화면을 저장해 두지 않습니다.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => { let d = {}; try { d = e.data.json(); } catch { /* 빈 알림 */ } e.waitUntil(self.registration.showNotification(d.title || "구조부터 보는 집", { body: d.body, icon: d.icon, image: d.image, badge: "/badge.png", data: { url: d.url || "/alerts" } })); });
self.addEventListener("notificationclick", (e) => { e.notification.close(); const url = new URL(e.notification.data?.url || "/alerts", self.location.origin); if (url.origin !== self.location.origin) return; e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => { const w = l.find((c) => "navigate" in c); return w ? w.navigate(url.href).then((c) => (c || w).focus()).catch(() => self.clients.openWindow(url.href)) : self.clients.openWindow(url.href); })); });
