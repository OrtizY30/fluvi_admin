import { getPushKey, removePushSubscription, savePushSubscription } from "@/actions/push/push-actions";

/**
 * Estado de las notificaciones en este dispositivo:
 * - install: iPhone/iPad en Safari; primero hay que agregar Fluvi a la pantalla de inicio.
 * - unsupported: el navegador no tiene push. - denied: la persona lo bloqueó.
 */
export type PushState = "on" | "off" | "denied" | "install" | "unsupported";

const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const register = () => navigator.serviceWorker.register("/sw.js");

export async function getPushState(): Promise<PushState> {
  if (isIOS() && !isStandalone()) return "install";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
  return subscription && Notification.permission === "granted" ? "on" : "off";
}

function keyToBytes(key: string): Uint8Array<ArrayBuffer> {
  const base64 = (key + "=".repeat((4 - (key.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Debe llamarse desde un toque: iOS solo muestra el permiso como respuesta directa a una acción. */
export async function enablePush(): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return { ok: false, error: "No diste permiso para las notificaciones" };
    const key = await getPushKey();
    if (!key) return { ok: false, error: "Las notificaciones aún no están configuradas en el servidor" };
    await register();
    const registration = await navigator.serviceWorker.ready;
    const applicationServerKey = keyToBytes(key);
    let subscription: PushSubscription;
    try {
      subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
    } catch (error) {
      // Había una suscripción con otra clave del servidor: se reemplaza.
      const old = await registration.pushManager.getSubscription();
      if (!old) throw error;
      await old.unsubscribe();
      subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
    }
    const saved = await savePushSubscription(subscription.toJSON());
    if (!saved.ok) {
      await subscription.unsubscribe();
      return saved;
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "No pudimos activar las notificaciones en este dispositivo" };
  }
}

/** También se usa al cerrar sesión: el teléfono no debe seguir recibiendo pedidos de esa cuenta. */
export async function disablePush(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager?.getSubscription();
  if (!subscription) return;
  await removePushSubscription(subscription.endpoint);
  await subscription.unsubscribe();
}

/** Este dispositivo, para no avisarle de lo que él mismo acaba de hacer. */
export async function getPushEndpoint(): Promise<string | undefined> {
  try {
    const registration = await navigator.serviceWorker?.getRegistration("/");
    return (await registration?.pushManager?.getSubscription())?.endpoint;
  } catch {
    return undefined;
  }
}
