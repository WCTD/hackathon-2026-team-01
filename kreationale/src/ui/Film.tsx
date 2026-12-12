import { useEffect, useRef } from "react";
import { Icon } from "./Icon";
import poster from "../assets/film-poster.webp";

const SOURCE = `${import.meta.env.BASE_URL}media/kreationale-judges.mp4`;

export function Film() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    function openFromLink() {
      if (window.location.hash === "#film") dialog.current?.showModal();
      else dialog.current?.close();
    }
    openFromLink();
    window.addEventListener("hashchange", openFromLink);
    return () => window.removeEventListener("hashchange", openFromLink);
  }, []);

  function play() {
    dialog.current?.showModal();
    void video.current?.play().catch(() => video.current?.focus());
  }

  function close() {
    video.current?.pause();
    if (window.location.hash === "#film") history.replaceState(null, "", location.pathname + location.search);
  }

  return (
    <>
      <button className="watch" type="button" aria-haspopup="dialog" onClick={play}>
        <span><Icon name="play" size={15} /></span>Watch film <time dateTime="PT3M16S">3:16</time>
      </button>
      <dialog className="cinema" aria-labelledby="film-title" ref={dialog} onClose={close} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="film-frame">
          <div className="film-head">
            <h2 id="film-title">Kreationale in practice</h2>
            <button type="button" className="round" onClick={() => dialog.current?.close()} aria-label="Close film"><Icon name="close" /></button>
          </div>
          <video ref={video} poster={poster} width={1920} height={1080} controls playsInline preload="none" aria-label="Kreationale, narrated with on-screen captions. 3 minutes 16 seconds.">
            <source src={SOURCE} type="video/mp4" />
          </video>
          <div className="film-foot"><p>3:16, synthetic narration with on-screen captions</p><a href={SOURCE} download>Download MP4</a></div>
        </div>
      </dialog>
    </>
  );
}
