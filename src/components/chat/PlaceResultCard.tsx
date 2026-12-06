import { ArrowUpRight, Star } from "lucide-react";
import type { LocalPlace } from "@/lib/places/types";

interface PlaceResultCardProps {
  place: LocalPlace;
  rank: number;
  total?: number;
  onBook: (place: LocalPlace) => void;
}

export function PlaceResultCard({
  place,
  rank,
  total = 3,
  onBook,
}: PlaceResultCardProps) {
  const isLead = rank === 1 && total % 2 === 1;
  const directionsHref =
    place.googleMapsUri ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      place.mapsQuery
    )}`;

  return (
    <article className={isLead ? "place-card place-card--lead" : "place-card"}>
      <div className="place-card-main">
        {isLead && (
          <div className="place-lead-kicker">
            <span>Best match</span>
            <span className="place-sep" aria-hidden="true">
              ·
            </span>
            <span>{place.category}</span>
          </div>
        )}

        <div className="place-head">
          <h3 className="place-name">{place.name}</h3>
          <span className="place-distance">{place.distanceLabel}</span>
        </div>

        <div className="place-stats">
          <Star
            size={13}
            fill="currentColor"
            aria-hidden="true"
            className="place-star"
          />
          <span className="place-rating-val">{place.rating.toFixed(1)}</span>
          <span className="place-rating-count">
            ({place.reviewCount.toLocaleString()})
          </span>
          {!isLead && (
            <>
              <span className="place-sep" aria-hidden="true">
                ·
              </span>
              <span>{place.category}</span>
            </>
          )}
        </div>

        {place.highlight && (
          <p className="place-highlight">{place.highlight}</p>
        )}

        <div className="place-details">
          <span
            className={
              place.isOpen ? "place-status is-open" : "place-status"
            }
          >
            <span className="place-status-dot" aria-hidden="true" />
            <span>{place.hoursLabel}</span>
          </span>
          <span className="place-sep" aria-hidden="true">
            ·
          </span>
          <span className="place-address">{place.address}</span>
          {isLead && place.phone && place.phone !== "No phone listed" && (
            <>
              <span className="place-sep" aria-hidden="true">
                ·
              </span>
              <span className="place-phone">{place.phone}</span>
            </>
          )}
        </div>
      </div>

      <div className="place-actions">
        <a
          className="place-dir-btn"
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Directions</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>

        <button
          type="button"
          className={
            isLead ? "place-book-btn place-book-btn--primary" : "place-book-btn"
          }
          onClick={() => onBook(place)}
        >
          <span>Book</span>
        </button>
      </div>
    </article>
  );
}
