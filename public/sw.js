// Service worker del panel: solo notificaciones push. No guarda páginas en caché.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    // Mensaje sin formato: se muestra el texto por defecto.
  }
  // iOS exige mostrar siempre una notificación por cada push recibido.
  event.waitUntil(
    self.registration.showNotification(data.title || "Fluvi", {
      body: data.body || "Tienes una novedad en tus pedidos.",
      icon: "/icon-192.png",
      badge: "/badge-96.png",
      tag: data.tag,
      renotify: Boolean(data.tag),
      data: { url: data.url || "/admin/lista-pedidos" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/admin/lista-pedidos", self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => new URL(w.url).pathname.startsWith("/admin"));
      if (!open) return self.clients.openWindow(target.href);
      open.postMessage({ type: "open-url", url: target.pathname + target.search });
      return open.focus();
    })
  );
});
