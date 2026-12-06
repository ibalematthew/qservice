"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUp,
  Compass,
  MapPin,
  Mic,
  RotateCcw,
  Search,
} from "lucide-react";
import { FINDER_SCENARIOS } from "@/lib/places/sample-data";
import type {
  ChatApiResponse,
  ChatHistoryItem,
  ChatLocation,
  LocalPlace,
} from "@/lib/places/types";
import { QServiceLogo } from "@/components/brand/QServiceLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { BookingModal } from "./BookingModal";
import { PlaceResultCard } from "./PlaceResultCard";

const LOCATION_STORAGE_KEY = "local_location_v1";
const LOCATION_EVENT = "local-location-change";

type StoredLocationChoice =
  | { type: "gps"; lat: number; lng: number; label?: string }
  | { type: "area"; area: string }
  | { type: "skipped" };

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  resolvedQuery?: string;
  mode?: "live" | "sample";
  intentTags?: string[];
  scenarioId?: string | null;
  places?: LocalPlace[];
  followUps?: string[];
  unmatched?: boolean;
  isLoading?: boolean;
  errorMessage?: string | null;
  retryPrompt?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult:
    | ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function subscribeToLocationStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LOCATION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LOCATION_EVENT, callback);
  };
}

function getLocationSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem(LOCATION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerLocationSnapshot(): string | null {
  return "__SSR__";
}

function saveLocationChoice(choice: StoredLocationChoice) {
  try {
    window.sessionStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(choice));
    window.dispatchEvent(new Event(LOCATION_EVENT));
  } catch {
    // Ignore storage failures in restricted contexts.
  }
}

function parseLocationChoice(raw: string | null): StoredLocationChoice | null {
  if (!raw || raw === "__SSR__") return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredLocationChoice>;
    if (
      parsed.type === "gps" &&
      typeof parsed.lat === "number" &&
      typeof parsed.lng === "number" &&
      !parsed.label
    ) {
      return {
        type: "gps",
        lat: parsed.lat,
        lng: parsed.lng,
      };
    }
    if (parsed.type === "area" && typeof parsed.area === "string" && parsed.area.trim()) {
      return { type: "area", area: parsed.area.trim() };
    }
    if (parsed.type === "skipped") {
      return { type: "skipped" };
    }
    return null;
  } catch {
    return null;
  }
}

export function ChatWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQueryParam = searchParams.get("q")?.trim() ?? "";

  const storedLocationRaw = useSyncExternalStore(
    subscribeToLocationStore,
    getLocationSnapshot,
    getServerLocationSnapshot
  );

  const gateChecked = storedLocationRaw !== "__SSR__";
  const parsedChoice = useMemo(
    () => parseLocationChoice(storedLocationRaw),
    [storedLocationRaw]
  );

  const location: ChatLocation | null = useMemo(
    () =>
      parsedChoice?.type === "gps"
        ? { lat: parsedChoice.lat, lng: parsedChoice.lng }
        : null,
    [parsedChoice]
  );
  const locationLabel: string | null = useMemo(
    () =>
      parsedChoice?.type === "gps"
        ? (parsedChoice.label ?? "Location active")
        : null,
    [parsedChoice]
  );
  const area: string | null = useMemo(
    () => (parsedChoice?.type === "area" ? parsedChoice.area : null),
    [parsedChoice]
  );

  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const locationGateResolved =
    gateChecked && parsedChoice !== null && !isEditingLocation;

  const [areaInput, setAreaInput] = useState("");
  const [locationRequestState, setLocationRequestState] = useState<
    "idle" | "requesting" | "denied"
  >("idle");
  const [locationError, setLocationError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [bookingPlace, setBookingPlace] = useState<LocalPlace | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const areaInputRef = useRef<HTMLInputElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const initialDispatchedRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSending) {
        return;
      }

      setVoiceNote(null);
      setInput("");
      setIsSending(true);

      const history: ChatHistoryItem[] = messagesRef.current
        .filter((msg) => !msg.isLoading && !msg.errorMessage)
        .map((msg) => ({
          role: msg.role,
          text: msg.text,
          scenarioId: msg.scenarioId ?? null,
          searchQuery: msg.resolvedQuery ?? null,
          shownPlaceIds: msg.places?.map((p) => p.id),
          shownPlaces: msg.places?.slice(0, 8).map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            rating: p.rating,
            reviewCount: p.reviewCount,
            distanceLabel: p.distanceLabel,
            hoursLabel: p.hoursLabel,
            address: p.address,
            phone: p.phone,
          })),
        }));

      const userId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const assistantId = `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setMessages((prev) => [
        ...prev,
        { id: userId, role: "user", text: trimmed },
        {
          id: assistantId,
          role: "assistant",
          text: "Looking for places nearby…",
          isLoading: true,
        },
      ]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            history,
            location,
            area,
          }),
        });

        const data = (await res.json()) as ChatApiResponse & { error?: string };

        if (!res.ok) {
          throw new Error(data.error || "Unable to search places right now.");
        }

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? {
                  id: assistantId,
                  role: "assistant",
                  text: data.reply,
                  resolvedQuery: data.resolvedQuery,
                  mode: data.mode,
                  intentTags: data.intentTags,
                  scenarioId: data.scenarioId,
                  places: data.places,
                  followUps: data.followUps,
                  unmatched: data.unmatched,
                  isLoading: false,
                }
              : msg
          )
        );
      } catch (error) {
        const errorText =
          error instanceof Error
            ? error.message
            : "Network error while searching nearby places.";

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? {
                  id: assistantId,
                  role: "assistant",
                  text: "Couldn't reach local search.",
                  errorMessage: errorText,
                  retryPrompt: trimmed,
                  isLoading: false,
                }
              : msg
          )
        );
      } finally {
        setIsSending(false);
      }
    },
    [area, isSending, location]
  );

  // Run ?q= search automatically ONLY after the user resolves the location gate
  useEffect(() => {
    if (
      !gateChecked ||
      !parsedChoice ||
      !initialQueryParam ||
      initialDispatchedRef.current
    ) {
      return;
    }

    initialDispatchedRef.current = true;
    void Promise.resolve().then(() => {
      void sendMessage(initialQueryParam);
    });
  }, [gateChecked, initialQueryParam, parsedChoice, sendMessage]);

  function handleShareLocation() {
    setLocationError(null);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationRequestState("denied");
      setLocationError(
        "Location access is unavailable in this browser. Enter your real city or neighborhood below instead."
      );
      areaInputRef.current?.focus();
      return;
    }

    setLocationRequestState("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        saveLocationChoice({
          type: "gps",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocationRequestState("idle");
        setIsEditingLocation(false);
      },
      (geoError) => {
        setLocationRequestState("denied");
        if (geoError.code === 1) {
          setLocationError(
            "Location permission is blocked in your browser. Click the pin icon in the address bar to allow it, or enter your actual city/neighborhood below."
          );
        } else {
          setLocationError(
            "Couldn't read your device GPS (check macOS System Settings → Privacy & Security → Location Services for Chrome). Enter your real city or neighborhood below instead."
          );
        }
        areaInputRef.current?.focus();
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
    );
  }

  function handleAreaSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = areaInput.trim();
    if (!cleaned) return;
    setLocationError(null);
    setLocationRequestState("idle");
    saveLocationChoice({ type: "area", area: cleaned });
    setAreaInput("");
    setIsEditingLocation(false);
  }

  function handleSkipLocation() {
    setLocationError(null);
    setLocationRequestState("idle");
    saveLocationChoice({ type: "skipped" });
    setIsEditingLocation(false);
  }

  function handleOpenLocationGate() {
    setLocationError(null);
    setAreaInput(area ?? "");
    setIsEditingLocation(true);
  }

  function handleNewChat() {
    setMessages([]);
    setInput("");
    setVoiceNote(null);
    initialDispatchedRef.current = false;
    router.replace("/chat");
    inputRef.current?.focus();
  }

  function handleVoiceInput() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setInput("Find me a plumber near me");
      setVoiceNote(
        "Browser speech recognition unavailable here—loaded a sample prompt."
      );
      inputRef.current?.focus();
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput(transcript);
          void sendMessage(transcript);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNote("Could not capture audio. Try typing your request.");
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      setVoiceNote(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNote("Could not start microphone input.");
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="chat-shell">
      <div className="chat-ambient" aria-hidden="true" />

      <header className="chat-header">
        <div className="chat-header-inner">
          <Link href="/" className="chat-brand">
            <QServiceLogo />
            <span className="chat-brand-badge">Finder</span>
          </Link>

          <div className="chat-header-actions">
            <button
              type="button"
              onClick={handleOpenLocationGate}
              className={
                location !== null ? "chat-hdr-btn is-active" : "chat-hdr-btn"
              }
            >
              {location !== null ? (
                <>
                  <span className="chat-loc-dot" aria-hidden="true" />
                  <span>{locationLabel ?? "Location active"}</span>
                </>
              ) : (
                <>
                  <MapPin size={13} aria-hidden="true" />
                  <span>{area ? area : "Set location"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              className="chat-hdr-btn"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>New chat</span>
            </button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="chat-scroll">
        <div className="chat-container">
          {gateChecked && !locationGateResolved ? (
            <section
              className="location-gate"
              aria-labelledby="location-gate-heading"
            >
              <div className="location-gate-card">
                <div className="location-gate-icon">
                  <MapPin size={20} aria-hidden="true" />
                </div>

                <h1 id="location-gate-heading">Where should QService search?</h1>
                <p>
                  Share your location for accurate nearby results and
                  distances, or enter a neighborhood.
                </p>

                {initialQueryParam && messages.length === 0 && (
                  <p className="location-gate-pending">
                    Pending search: <span>“{initialQueryParam}”</span>
                  </p>
                )}

                <button
                  type="button"
                  className="location-gate-primary"
                  onClick={handleShareLocation}
                  disabled={locationRequestState === "requesting"}
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span>
                    {locationRequestState === "requesting"
                      ? "Locating…"
                      : "Share my location"}
                  </span>
                </button>

                {locationError && (
                  <p className="location-gate-error" role="alert">
                    {locationError}
                  </p>
                )}

                <div className="location-gate-divider" aria-hidden="true">
                  <span>or</span>
                </div>

                <form
                  className="location-gate-form"
                  onSubmit={handleAreaSubmit}
                >
                  <label htmlFor="location-area-input" className="sr-only">
                    Neighborhood or city
                  </label>
                  <input
                    ref={areaInputRef}
                    id="location-area-input"
                    type="text"
                    className="location-gate-input"
                    placeholder="Enter your city or neighborhood (e.g. Wuse 2, Abuja)"
                    value={areaInput}
                    onChange={(event) => setAreaInput(event.target.value)}
                  />
                  <button
                    type="submit"
                    className="location-gate-submit"
                    disabled={!areaInput.trim()}
                  >
                    Continue
                  </button>
                </form>

                {parsedChoice && isEditingLocation ? (
                  <button
                    type="button"
                    className="location-gate-skip"
                    onClick={() => setIsEditingLocation(false)}
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    className="location-gate-skip"
                    onClick={handleSkipLocation}
                  >
                    Skip for now
                  </button>
                )}
              </div>
            </section>
          ) : !gateChecked ? null : messages.length === 0 ? (
            <section className="chat-empty" aria-labelledby="chat-empty-heading">
              <div className="chat-empty-icon">
                <Compass size={20} aria-hidden="true" />
              </div>
              <h1 id="chat-empty-heading">What do you need nearby?</h1>
              <p>
                Ask in plain words for a plumber, coffee shop, pharmacy, or
                mechanic and get open hours, ratings, phone numbers, and
                directions.
              </p>

              <div className="chat-starter-grid">
                {FINDER_SCENARIOS.map((scenario) => (
                  <button
                    key={scenario.id}
                    type="button"
                    className="chat-starter-btn"
                    onClick={() => void sendMessage(scenario.prompt)}
                  >
                    <div>
                      <span className="chat-starter-title">
                        {scenario.prompt}
                      </span>
                      <span className="chat-starter-meta">
                        {scenario.intentTags.join(" · ")}
                      </span>
                    </div>
                    <ArrowRight size={15} color="#a1a1aa" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <div className="chat-thread" aria-live="polite">
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="chat-user-row">
                    <div className="chat-user-bubble">{msg.text}</div>
                  </div>
                ) : (
                  <div key={msg.id} className="chat-assistant-row">
                    <div className="chat-avatar" aria-hidden="true">
                      <Compass size={14} />
                    </div>

                    <div className="chat-assistant-body">
                      {msg.isLoading ? (
                        <div>
                          <p className="chat-reply-text">
                            Looking for places nearby…
                          </p>
                          <div className="places-wrap">
                            <div className="places-bento" data-count={3}>
                              <div className="place-skeleton-card place-skeleton-card--lead" />
                              <div className="place-skeleton-card" />
                              <div className="place-skeleton-card" />
                            </div>
                          </div>
                        </div>
                      ) : msg.errorMessage ? (
                        <div className="chat-state-box is-error">
                          <h2 className="chat-state-title">{msg.text}</h2>
                          <p className="chat-state-desc">{msg.errorMessage}</p>
                          {msg.retryPrompt && (
                            <button
                              type="button"
                              className="chat-state-cta"
                              onClick={() =>
                                void sendMessage(msg.retryPrompt ?? "")
                              }
                            >
                              Try again
                            </button>
                          )}
                        </div>
                      ) : (
                        <div>
                          <p className="chat-reply-text">{msg.text}</p>

                          {msg.unmatched ? (
                            <div className="chat-state-box">
                              <h2 className="chat-state-title">
                                No places matched
                              </h2>
                              <p className="chat-state-desc">
                                Try rephrasing or adding an area — for example
                                “plumber in Yaba” or “pharmacy open now”.
                              </p>
                              <button
                                type="button"
                                className="chat-state-cta"
                                onClick={() =>
                                  void sendMessage("Find me a plumber near me")
                                }
                              >
                                Try plumber search
                              </button>
                            </div>
                          ) : (
                            msg.places &&
                            msg.places.length > 0 && (
                              <div className="places-wrap">
                                <div className="places-header">
                                  <span className="places-count">
                                    <MapPin
                                      size={13}
                                      color="currentColor"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      {msg.places.length}{" "}
                                      {msg.places.length === 1
                                        ? "place"
                                        : "places"}{" "}
                                      nearby
                                    </span>
                                  </span>
                                </div>

                                <div
                                  className="places-bento"
                                  data-count={msg.places.length}
                                >
                                  {msg.places.map((place, index) => (
                                    <PlaceResultCard
                                      key={place.id}
                                      place={place}
                                      rank={index + 1}
                                      total={msg.places?.length}
                                      onBook={setBookingPlace}
                                    />
                                  ))}
                                </div>
                              </div>
                            )
                          )}

                          {msg.followUps && msg.followUps.length > 0 && (
                            <div className="chat-followups">
                              {msg.followUps.map((followUp) => (
                                <button
                                  key={followUp}
                                  type="button"
                                  className="chat-followup-btn"
                                  onClick={() => void sendMessage(followUp)}
                                >
                                  {followUp}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
              <div ref={scrollEndRef} />
            </div>
          )}
        </div>
      </main>

      {locationGateResolved && (
        <footer className="chat-composer-wrap">
          <form className="chat-composer-form" onSubmit={handleFormSubmit}>
            <Search size={16} color="#71717a" aria-hidden="true" />
            <label htmlFor="chat-composer-input" className="sr-only">
              Ask QService for a nearby business
            </label>
            <input
              ref={inputRef}
              id="chat-composer-input"
              type="text"
              className="chat-composer-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask for a plumber, coffee shop, pharmacy, or follow up..."
            />

            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label={isListening ? "Stop voice input" : "Start voice input"}
              className={
                isListening ? "chat-mic-btn is-listening" : "chat-mic-btn"
              }
            >
              <Mic size={16} aria-hidden="true" />
            </button>

            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="chat-send-btn"
            >
              <ArrowUp size={16} aria-hidden="true" />
            </button>
          </form>

          <div className="chat-composer-note">
            <span>{voiceNote ?? "Press Enter to send"}</span>
          </div>
        </footer>
      )}

      <BookingModal
        key={bookingPlace?.id ?? "closed"}
        place={bookingPlace}
        onClose={() => setBookingPlace(null)}
      />
    </div>
  );
}
