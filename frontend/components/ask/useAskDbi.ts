"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChatMessage,
  BotListing,
  ROUTE_SEARCH_INTENT,
  WHERE_AM_I,
  GPS_HELP,
  PRICE_INTENT,
  PRICE_REPLY,
  detectProducts,
  type AskAction,
  extractRouteKeyword,
  extractDestination,
  askMapRouteSearch,
  getGpsIfNearMe,
  reverseGeocode,
  getBotBase,
  getApiBase,
} from "@/lib/askDbi";
import { startRecording, blobToWav, type Recorder } from "@/app/community/register/components/voice/audio";

export type AskMessage = ChatMessage & { imageUrl?: string };

// The answer is shown only after the typing dots have been on screen for a moment (3 to 4 seconds in all), so a ready
// answer does not just pop up out of nowhere. An answer that really takes longer is not delayed any further.
const THINK_MIN_MS = 3000;
const THINK_MAX_MS = 4000;
const thinkFor = async (startedAt: number) => {
    const total = THINK_MIN_MS + Math.random() * (THINK_MAX_MS - THINK_MIN_MS);
    const wait = total - (Date.now() - startedAt);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
};

// All "Ask DBI" behaviour in one place: text questions, near-me / route / location, image scan and voice.
export function useAskDbi() {
  const router = useRouter();
  const [messages, setMessages] = useState<AskMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const recorderRef = useRef<Recorder | null>(null);
  const messagesRef = useRef<AskMessage[]>([]);
  messagesRef.current = messages;

  const add = useCallback((m: AskMessage) => setMessages((prev) => [...prev, m]), []);
  const say = useCallback(
    (content: string, extra: Partial<AskMessage> = {}) => add({ role: "assistant", content, timestamp: Date.now(), ...extra }),
    [add]
  );

  // `echo` false: the user's bubble was already added (image scan)
  const send = useCallback(
    async (text: string, echo = true) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      setLoading(true);
      const askedAt = Date.now();
      const history = messagesRef.current.map(({ role, content }) => ({ role, content }));
      if (echo) add({ role: "user", content: trimmed, timestamp: Date.now() });

      try {
        // Price questions about CounterGuard / WatchGuard: never quote a price, offer the enquiry form instead.
        // The product can come from this message or from the last few messages ("what is the price?").
        const recent = messagesRef.current.slice(-4).map((m) => m.content).join(" \n ");
        const mentioned = detectProducts(trimmed);
        const context = mentioned.length ? mentioned : detectProducts(recent);
        if (PRICE_INTENT.test(trimmed) && context.length) {
          await thinkFor(askedAt);
          say(PRICE_REPLY, {
            actions: [{ kind: "enquiry", product: context.length > 1 ? "both" : context[0] }],
          });
          return;
        }

        // "Is there a Chinese restaurant on my route?" -> search along the route drawn on the map
        if (ROUTE_SEARCH_INTENT.test(trimmed)) {
          const keyword = extractRouteKeyword(trimmed);
          if (!keyword) {
            say('What should I look for on your route? For example: "Chinese restaurant", "petrol pump" or "hotel".');
            return;
          }
          const reply = await askMapRouteSearch(keyword);
          if (reply.status === "no-map" || reply.status === "no-route") {
            say(
              `First set your destination so I know your route — for example "I want to go to Mahipalpur". Then ask me again for "${keyword}" on your route.`
            );
          } else if (reply.status !== "ok") {
            say("Sorry, I couldn't check your route right now. Please try again.");
          } else if (!reply.results?.length) {
            say(`I couldn't find any "${keyword}" along your route.`);
          } else {
            const n = reply.results.length;
            say(
              reply.exact
                ? `Found ${n} ${keyword} on your route. They are highlighted in orange on the map, in the order you'll pass them.`
                : `I couldn't find an exact "${keyword}" on your route, but ${n} similar place${n > 1 ? "s" : ""} are highlighted in orange on the map, in the order you'll pass them.`,
              { listings: reply.results }
            );
          }
          return;
        }

        // GPS is requested only when the message itself asks for "near me" / route / location
        const gps = await getGpsIfNearMe(trimmed);
        if (gps && !gps.ok) {
          say(GPS_HELP[gps.reason]);
          return;
        }
        const coords = gps ? { lat: gps.lat, lng: gps.lng } : null;

        // "I want to go to <place>": open the map and route there from the live position
        const destination = gps ? extractDestination(trimmed) : null;
        if (gps && destination) {
          const href = `/nearby-map?dest=${encodeURIComponent(destination)}`;
          say(`🗺️ Opening the map with the route from your exact location to ${destination}…`, {
            mapLink: { href, label: "Open route on map" },
          });
          setTimeout(() => router.push(href), 900);
          return;
        }

        // "What is my exact location"
        if (gps && WHERE_AM_I.test(trimmed)) {
          const place = await reverseGeocode(gps.lat, gps.lng);
          const href = `/nearby-map?lat=${gps.lat}&lng=${gps.lng}`;
          say(`📍 Your exact location:\n${place ? `${place}\n` : ""}(${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)})\n\nOpening it on the map…`, {
            mapLink: { href, label: "Open on map" },
          });
          setTimeout(() => router.push(href), 1500);
          return;
        }

        // Normal question -> the AI bot. The call can hang, so it is capped at 30 seconds.
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);
        try {
          const res = await fetch(`${getBotBase()}/message`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: trimmed,
              history,
              lang: "auto",
              ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
            }),
            signal: controller.signal,
          });
          const data = await res.json();
          if (data.success && data.reply) {
            const products = detectProducts(trimmed + " \n " + (data.reply.content || ""));
            const actions: AskAction[] = products.length
              ? [
                  { kind: "enquiry", product: products.length > 1 ? "both" : products[0] },
                ]
              : [];
            // the PDF presentations are not offered in the chat; only the pricing / enquiry form button stays
            await thinkFor(askedAt);
            add(actions.length ? { ...data.reply, actions } : data.reply);
          }
          else say(data.message || "Sorry, I couldn't generate a reply. Please try again.");
        } catch (err: any) {
          say(
            err?.name === "AbortError"
              ? "That's taking longer than expected. Please try asking again."
              : "Failed to connect to Logistics. Please check your connection and try again."
          );
        } finally {
          clearTimeout(timeoutId);
        }
      } finally {
        setLoading(false);
      }
    },
    [loading, add, say, router]
  );

  // ── Image scan: photo -> matching DBI listings ──
  const scanImage = useCallback(
    async (file: File) => {
      if (loading) return;
      if (!file.type.startsWith("image/")) {
        say("Please choose an image (photo) to scan.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        say("That image is too large. Please use a photo under 10 MB.");
        return;
      }
      const imageUrl = URL.createObjectURL(file);
      add({ role: "user", content: "📷 Scan this image", imageUrl, timestamp: Date.now() });
      setLoading(true);
      try {
        const fd = new FormData();
        fd.append("image", file, file.name || "scan.jpg");
        const res = await fetch(`${getBotBase()}/scan`, { method: "POST", body: fd });
        const data = await res.json();
        if (data.success && data.reply) {
          const reply = typeof data.reply === "string" ? { content: data.reply } : data.reply;
          say(String(reply.content || "").replace(/\*\*/g, ""), {
            ...(Array.isArray(data.listings) && data.listings.length ? { listings: data.listings as BotListing[] } : {}),
          });
        } else {
          say(data.message || "I couldn't read that image. Please try another photo.");
        }
      } catch {
        say("Image scan failed. Please check your connection and try again.");
      } finally {
        setLoading(false);
      }
    },
    [loading, add, say]
  );

  // ── Voice: tap to start, tap again to stop (also stops by itself on silence) -> text ──
  const toggleVoice = useCallback(
    async (onText: (text: string) => void) => {
      if (listening) {
        recorderRef.current?.stop();
        return;
      }
      if (transcribing || loading) return;
      let rec: Recorder;
      try {
        rec = await startRecording();
      } catch {
        say("🎤 I couldn't use your microphone. Please allow microphone access in your browser and try again.");
        return;
      }
      recorderRef.current = rec;
      setListening(true);
      const blob = await rec.promise;
      recorderRef.current = null;
      setListening(false);
      setTranscribing(true);
      try {
        const wav = await blobToWav(blob);
        const fd = new FormData();
        fd.append("audio", wav, "clip.wav");
        const res = await fetch(`${getApiBase()}/voice/stt`, { method: "POST", body: fd });
        const data = await res.json();
        const text = data && typeof data.transcript === "string" ? data.transcript.trim() : "";
        if (text) onText(text);
        else say("🎤 I couldn't hear that clearly. Please try again.");
      } catch {
        say("🎤 Voice search failed. Please try again or type your question.");
      } finally {
        setTranscribing(false);
      }
    },
    [listening, transcribing, loading, say]
  );

  const reset = useCallback(() => setMessages([]), []);

  return { messages, loading, listening, transcribing, send, scanImage, toggleVoice, reset };
}
