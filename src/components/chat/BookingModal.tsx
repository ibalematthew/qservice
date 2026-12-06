"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Mail,
  Phone,
  X,
} from "lucide-react";
import type { LocalPlace } from "@/lib/places/types";

interface BookingModalProps {
  place: LocalPlace | null;
  onClose: () => void;
}

export function BookingModal({ place, onClose }: BookingModalProps) {
  const [copiedKey, setCopiedKey] = useState<"phone" | "email" | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!place) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [place, onClose]);

  if (!place) {
    return null;
  }

  const hasPhone =
    Boolean(place.phone) && place.phone !== "No phone listed";
  const hasEmail = Boolean(place.email);
  const hasWebsite = Boolean(place.websiteUri);

  const telHref = `tel:${place.phone.replace(/[^+\d]/g, "")}`;
  const mailHref = place.email
    ? `mailto:${place.email}?subject=${encodeURIComponent(
        `Booking inquiry — ${place.name}`
      )}`
    : "";
  const mapsHref =
    place.googleMapsUri ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      place.mapsQuery
    )}`;

  async function handleCopy(key: "phone" | "email", value: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setCopiedKey(null);
      }, 1800);
    } catch {
      // Clipboard write may fail in restricted browser contexts.
    }
  }

  return (
    <div
      className="book-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="book-modal"
      >
        <div className="book-modal-head">
          <div>
            <h2 id="booking-modal-title" className="book-modal-title">
              Book with {place.name}
            </h2>
            <p className="book-modal-sub">
              {place.hoursLabel} · {place.address}
            </p>
          </div>

          <button
            type="button"
            className="book-close-btn"
            aria-label="Close booking dialog"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="book-options">
          {hasPhone && (
            <div className="book-option">
              <div className="book-option-left">
                <span className="book-option-ico" aria-hidden="true">
                  <Phone size={15} />
                </span>
                <div>
                  <span className="book-option-label">Call to book</span>
                  <span className="book-option-val">{place.phone}</span>
                </div>
              </div>

              <div className="book-option-actions">
                <button
                  type="button"
                  onClick={() => void handleCopy("phone", place.phone)}
                  className={
                    copiedKey === "phone"
                      ? "book-copy-btn is-copied"
                      : "book-copy-btn"
                  }
                >
                  {copiedKey === "phone" ? (
                    <span key="copied" className="book-copy-inner">
                      <Check size={12} aria-hidden="true" />
                      <span>Copied</span>
                    </span>
                  ) : (
                    <span key="copy" className="book-copy-inner">
                      <Copy size={12} aria-hidden="true" />
                      <span>Copy</span>
                    </span>
                  )}
                </button>
                <a href={telHref} className="book-action-link">
                  <span>Call</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {hasEmail && place.email && (
            <div className="book-option">
              <div className="book-option-left">
                <span className="book-option-ico" aria-hidden="true">
                  <Mail size={15} />
                </span>
                <div>
                  <span className="book-option-label">Email to book</span>
                  <span className="book-option-val">{place.email}</span>
                </div>
              </div>

              <div className="book-option-actions">
                <button
                  type="button"
                  onClick={() => void handleCopy("email", place.email ?? "")}
                  className={
                    copiedKey === "email"
                      ? "book-copy-btn is-copied"
                      : "book-copy-btn"
                  }
                >
                  {copiedKey === "email" ? (
                    <span key="copied" className="book-copy-inner">
                      <Check size={12} aria-hidden="true" />
                      <span>Copied</span>
                    </span>
                  ) : (
                    <span key="copy" className="book-copy-inner">
                      <Copy size={12} aria-hidden="true" />
                      <span>Copy</span>
                    </span>
                  )}
                </button>
                <a href={mailHref} className="book-action-link">
                  <span>Email</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {hasWebsite && place.websiteUri && (
            <div className="book-option">
              <div className="book-option-left">
                <span className="book-option-ico" aria-hidden="true">
                  <Globe size={15} />
                </span>
                <div>
                  <span className="book-option-label">Website</span>
                  <span className="book-option-val">Online booking page</span>
                </div>
              </div>

              <div className="book-option-actions">
                <a
                  href={place.websiteUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="book-action-link"
                >
                  <span>Visit</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {!hasPhone && !hasEmail && (
            <div className="book-option">
              <div className="book-option-left">
                <div>
                  <span className="book-option-label">
                    Direct booking contact unavailable
                  </span>
                  <span className="book-option-val">
                    Google Places did not return a phone number or email for
                    this listing.
                  </span>
                </div>
              </div>

              <div className="book-option-actions">
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="book-action-link"
                >
                  <span>Google Maps</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>

        {hasPhone && !hasEmail && (
          <p className="book-note">No email listed for this business.</p>
        )}
        {!hasPhone && hasEmail && (
          <p className="book-note">No phone number listed for this business.</p>
        )}
      </div>
    </div>
  );
}
