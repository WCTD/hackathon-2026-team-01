import { useRef, useState } from "react";
import poster from "../assets/film-poster.webp";

const SOURCE = `${import.meta.env.BASE_URL}media/kreationale-judges.mp4`;

export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    const element = video.current;
    if (!element) return;
    setStarted(true);
    element.focus();
    element.play().catch(() => undefined);
  };

  return (
    <section id="film" className="band stage film" aria-labelledby="film-title">
      <div className="wrap">
        <header className="head" data-reveal>
          <p className="eyebrow">The film</p>
          <h2 id="film-title">Three minutes, start to finish.</h2>
          <p className="lede">
            The problem, the hint ladder, the guard, the trained model and Math Playground. Narrated, with captions on
            screen.
          </p>
        </header>
        <figure className="screen" data-reveal>
          <video
            ref={video}
            poster={poster}
            width={1920}
            height={1080}
            preload="none"
            playsInline
            controls={started}
            tabIndex={started ? 0 : -1}
            onPlay={() => setStarted(true)}
            aria-label="Kreationale, the film. 3 minutes 16 seconds. Captions are on screen."
          >
            <source src={SOURCE} type="video/mp4" />
          </video>
          {!started && (
            <button type="button" className="play" onClick={play}>
              <span className="play-disc" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24">
                  <path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1L8.92 4.7a.6.6 0 0 0-.92.5Z" fill="currentColor" />
                </svg>
              </span>
              <span className="play-label">
                Play the film <span className="num">3:16</span>
              </span>
            </button>
          )}
        </figure>
        <p className="fine film-note">
          3 min 16 s. Built in code, with a synthetic voice. <a href={SOURCE} download>Download the MP4</a>.
        </p>
      </div>
    </section>
  );
}
