"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { QServiceLogo } from "@/components/brand/QServiceLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface CategoryItem {
  id: string;
  title: string;
  status: "Available" | "Not Available";
  query: string;
  icon: React.ReactNode;
}

function CoffeeIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M11 11h14l-1.5 17a1.5 1.5 0 0 1-1.5 1.4H14a1.5 1.5 0 0 1-1.5-1.4L11 11Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 11h17M12 11l1.2-3.5a1 1 0 0 1 1-.7h7.6a1 1 0 0 1 1 .7L24 11M11.6 16.5h12.8M12 22.5h12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PharmacyIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect
        x="11"
        y="6.5"
        width="14"
        height="4.5"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="9.5"
        y="11"
        width="17"
        height="18.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M18 16.5v7.5M14.25 20.25h7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ElectricianIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="m13 23 10.5-10.5a3.6 3.6 0 0 0 4.2-4.6l-2.3 2.3-2-2 2.3-2.3a3.6 3.6 0 0 0-4.6 4.2L10.6 20.6a2.3 2.3 0 0 0 2.4 2.4Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="m9.5 9.5 4.2 4.2m8.6 8.6 3.9 3.9a1.8 1.8 0 0 1-2.5 2.5l-3.9-3.9"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m8 8 2.2 4 1.8-1.8L8 8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlumberIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M7 21h9v3H7M16 18h4.5c2.2 0 4 1.8 4 4v2.5h-4V22H16v-4Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M14 14.5h8M18 14.5V18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M22.5 26.8s2.2 2.4 2.2 3.7a2.2 2.2 0 1 1-4.4 0c0-1.3 2.2-3.7 2.2-3.7Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TechnologyIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect
        x="6.5"
        y="8.5"
        width="23"
        height="15.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M14.5 28h7M18 24v4M14 14.2 11.5 16.5 14 18.8M22 14.2l2.5 2.3L22 18.8M19.2 13.5l-2.4 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MechanicIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M11 22.5c0-4 3.1-7 7-7s7 3 7 7M9.5 22.5h17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M18 13.5v4.5M14.5 16.2V19M21.5 16.2V19"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M15.2 26.5a3 3 0 0 0 5.6 0"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M18 8.5v2M11.5 10.7l1.3 1.5M24.5 10.7l-1.3 1.5M8.5 16.5h2M25.5 16.5h2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MarketingIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M9.5 16.5h4.2l9.8-5.5v13l-9.8-5.5H9.5a1.5 1.5 0 0 1-1.5-1.5v.5a1.5 1.5 0 0 1 1.5-1Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m13 18.5 1.6 7h2.8l-1.4-6M25.8 14.5c1.5 1.5 1.5 4.5 0 6M28.2 12.5c2.4 2.8 2.4 7.2 0 10"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProgrammerIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect
        x="6.5"
        y="9"
        width="23"
        height="18"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.5 13.5h23M10 11.2h.5M12.5 11.2h.5M15 11.2h.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M13.8 18.2 11.3 20.4l2.5 2.2M22.2 18.2l2.5 2.2-2.5 2.2M19.1 17.5l-2.2 5.8"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const CATEGORIES: CategoryItem[] = [
  {
    id: "coffee",
    title: "Coffee Shop",
    status: "Available",
    query: "Find me a coffee shop near me",
    icon: <CoffeeIcon />,
  },
  {
    id: "pharmacy",
    title: "Pharmacy",
    status: "Not Available",
    query: "Find me a pharmacy near me",
    icon: <PharmacyIcon />,
  },
  {
    id: "electrician",
    title: "Electrician",
    status: "Available",
    query: "Find me an electrician near me",
    icon: <ElectricianIcon />,
  },
  {
    id: "plumber",
    title: "Plumber",
    status: "Available",
    query: "Find me a plumber near me",
    icon: <PlumberIcon />,
  },
  {
    id: "technology",
    title: "Technology",
    status: "Available",
    query: "Find me computer and tech support near me",
    icon: <TechnologyIcon />,
  },
  {
    id: "mechanic",
    title: "Mechanic",
    status: "Available",
    query: "Find me an auto mechanic near me",
    icon: <MechanicIcon />,
  },
  {
    id: "marketing",
    title: "Marketing",
    status: "Not Available",
    query: "Find me a marketing agency near me",
    icon: <MarketingIcon />,
  },
  {
    id: "programmer",
    title: "Programmer",
    status: "Available",
    query: "Find me a software developer near me",
    icon: <ProgrammerIcon />,
  },
];

function BannerContours({ side }: { side: "left" | "right" }) {
  return (
    <svg
      className={`qs-banner-wave qs-banner-wave--${side}`}
      viewBox="0 0 220 340"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M-20 20C35 55 88 98 112 155c24 57-4 118-32 165"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M-28 38C25 70 76 112 96 164c20 52-6 108-32 156"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M-36 58C14 88 64 126 82 174c18 48-7 98-30 144"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M-42 78C6 106 54 142 68 184c14 42-6 88-26 130"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M-46 98C0 124 44 156 54 194c10 38-6 78-24 116"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M-50 118c42 24 82 54 90 88 8 34-6 68-22 102"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M-52 140c36 22 72 48 78 78 6 30-6 60-20 88"
        stroke="currentColor"
        strokeWidth="1.1"
      />
    </svg>
  );
}

export function QServiceLanding() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim() || "Find me a plumber near me";
    router.push(`/chat?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="qs-page">
      <section className="qs-hero">
        <svg
          className="qs-hero-loops"
          viewBox="0 0 920 320"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M170 285c30-72 135-102 200-145 55-36 32-95-14-88-46 7-56 76-20 112 44 44 125-44 218-88 82-39 144-16 142 36-2 48-48 56-56 14-8-42 52-78 148-52"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <ellipse
            cx="372"
            cy="185"
            rx="34"
            ry="24"
            transform="rotate(-22 372 185)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="372"
            cy="185"
            rx="24"
            ry="16"
            transform="rotate(-22 372 185)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="660"
            cy="112"
            rx="30"
            ry="22"
            transform="rotate(18 660 112)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <ellipse
            cx="660"
            cy="112"
            rx="20"
            ry="14"
            transform="rotate(18 660 112)"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        <header className="qs-nav">
          <div className="qs-nav-left">
            <Link href="/" className="qs-brand" aria-label="QService Home">
              <QServiceLogo />
            </Link>
            <nav className="qs-nav-links" aria-label="Primary">
              <a href="#categories">Find Services</a>
              <a href="#cta-banner">Latest Services</a>
            </nav>
          </div>

          <div className="qs-nav-actions">
            <Link href="/chat" className="qs-nav-chat">
              Open Chat
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <div className="qs-hero-grid">
          <div className="qs-hero-copy">
            <h1>
              Find a <span className="qs-accent">plumber</span>
              <br />
              near you
            </h1>

            <p className="qs-hero-desc">
              Looking for a professional or a service near you? Simply type what
              you need, whether it&apos;s a plumber, electrician, mechanic,
              cleaner, or any other service provider. We&apos;ll help you
              discover trusted professionals nearby, compare your options, and
              connect with the right person for the job.
            </p>

            <form className="qs-search-wrap" onSubmit={handleSubmit}>
              <div className="qs-search-box">
                <Search
                  size={17}
                  className="qs-search-ico"
                  aria-hidden="true"
                />
                <label htmlFor="qs-keyword" className="sr-only">
                  Search for a service keyword
                </label>
                <input
                  id="qs-keyword"
                  type="text"
                  className="qs-search-input"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Keyword"
                />
                <button type="submit" className="qs-search-btn">
                  Search
                </button>
              </div>

              <div className="qs-search-under">
                <span className="qs-search-wedge" aria-hidden="true" />
                <p className="qs-search-meta">
                  Open hours · Verified ratings · Phone &amp; directions
                </p>
              </div>
            </form>
          </div>

          <div className="qs-hero-visual">
            <Image
              src="/hero-person.png"
              alt="Smiling man pointing toward the QService search bar"
              width={888}
              height={920}
              priority
              sizes="(max-width: 780px) 88vw, 460px"
              className="qs-hero-img"
            />
          </div>

          <div className="qs-scroll-rail">
            <a
              href="#categories"
              className="qs-scroll-btn"
              aria-label="Scroll down to explore categories"
            >
              <svg
                width="20"
                height="26"
                viewBox="0 0 20 26"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="1.5"
                  width="16"
                  height="23"
                  rx="8"
                  stroke="currentColor"
                  strokeWidth="1.35"
                />
                <path
                  d="M10 8v9.5m0 0-3-3m3 3 3-3"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <span className="qs-scroll-text" aria-hidden="true">
              SCROLL DOWN
            </span>
            <span className="qs-scroll-guide" aria-hidden="true">
              <span className="qs-scroll-line" />
              <span className="qs-scroll-arrows" />
            </span>
          </div>
        </div>
      </section>

      <section id="categories" className="qs-categories">
        <h2>
          Explore by <span className="qs-accent">category</span>
        </h2>

        <div className="qs-category-grid">
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/chat?q=${encodeURIComponent(category.query)}`}
              className="qs-cat-card"
            >
              <span className="qs-cat-ico">{category.icon}</span>
              <span className="qs-cat-body">
                <span className="qs-cat-title">{category.title}</span>
                <span
                  className={
                    category.status === "Available"
                      ? "qs-cat-status"
                      : "qs-cat-status is-unavailable"
                  }
                >
                  {category.status}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="cta-banner" className="qs-cta-section">
        <div className="qs-cta-outer">
          <div className="qs-cta-card">
            <h2>Find the Right Service</h2>
            <p>
              Looking for a plumber, electrician, cleaner, mechanic, or another
              service professional? Discover available service providers around
              you and easily connect with the right person to get the job done.
            </p>
          </div>
          <BannerContours side="left" />
          <BannerContours side="right" />
        </div>
      </section>
    </div>
  );
}
