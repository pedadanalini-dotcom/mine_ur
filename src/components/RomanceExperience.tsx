import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Images,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
const classicMemory = { url: `${import.meta.env.BASE_URL}media/classic-memory.jpg` };
const handsTogether = { url: `${import.meta.env.BASE_URL}media/hands-together.jpeg` };
const pianoSong = { url: `${import.meta.env.BASE_URL}media/our-forever-piano.mp3` };
const quietMoment = { url: `${import.meta.env.BASE_URL}media/quiet-moment.jpg` };
const starlitSelfie = { url: `${import.meta.env.BASE_URL}media/starlit-selfie.jpeg` };
const sunshineDay = { url: `${import.meta.env.BASE_URL}media/sunshine-day.jpeg` };
import { clearSong, loadSong, saveSong } from "@/lib/song-storage";

const gifts = [
  {
    id: "little-moments",
    title: "Little moments",
    subtitle: "The everyday, made golden",
    color: "var(--romance-rose)",
    wash: "var(--romance-rose-wash)",
    photos: [
      {
        id: "sunny-day",
        src: sunshineDay.url,
        alt: "A sunlit photo of the two of you together",
        caption: "One of my very favorite views.",
      },
    ],
  },
  {
    id: "hand-in-hand",
    title: "Hand in hand",
    subtitle: "Right where I belong",
    color: "var(--romance-plum)",
    wash: "var(--romance-lilac-wash)",
    photos: [
      {
        id: "quiet-together",
        src: quietMoment.url,
        alt: "A quiet, close-up moment together",
        caption: "Even the quiet moments feel like home.",
      },
    ],
  },
  {
    id: "favorite-frames",
    title: "Favorite frames",
    subtitle: "A thousand little reasons",
    color: "var(--romance-honey)",
    wash: "var(--romance-peach-wash)",
    photos: [
      {
        id: "evening-smile",
        src: starlitSelfie.url,
        alt: "An evening selfie of the two of you smiling together",
        caption: "I would keep this one forever.",
      },
    ],
  },
  {
    id: "always-us",
    title: "Always us",
    subtitle: "Every chapter, together",
    color: "var(--romance-mint)",
    wash: "var(--romance-mint-wash)",
    photos: [
      {
        id: "classic-us",
        src: classicMemory.url,
        alt: "A classic black-and-white photo of you together",
        caption: "Us, then. Us, in every tomorrow.",
      },
    ],
  },
];

const floatingHearts = [
  { left: "5%", delay: "0s", size: "16px", duration: "16s", symbol: "♡" },
  { left: "13%", delay: "-6s", size: "12px", duration: "20s", symbol: "♥" },
  { left: "22%", delay: "-2s", size: "18px", duration: "18s", symbol: "♡" },
  { left: "34%", delay: "-11s", size: "11px", duration: "22s", symbol: "♥" },
  { left: "46%", delay: "-4s", size: "15px", duration: "17s", symbol: "♡" },
  { left: "57%", delay: "-14s", size: "11px", duration: "21s", symbol: "♡" },
  { left: "66%", delay: "-8s", size: "17px", duration: "18s", symbol: "♥" },
  { left: "77%", delay: "-1s", size: "13px", duration: "22s", symbol: "♡" },
  { left: "87%", delay: "-10s", size: "18px", duration: "16s", symbol: "♡" },
  { left: "95%", delay: "-5s", size: "12px", duration: "19s", symbol: "♥" },
];

const confetti = [
  { left: "4%", delay: "0s", symbol: "♥" },
  { left: "10%", delay: "-0.8s", symbol: "✦" },
  { left: "17%", delay: "-1.6s", symbol: "♡" },
  { left: "24%", delay: "-0.4s", symbol: "♥" },
  { left: "31%", delay: "-1.2s", symbol: "✧" },
  { left: "38%", delay: "-2s", symbol: "♡" },
  { left: "45%", delay: "-0.6s", symbol: "♥" },
  { left: "52%", delay: "-1.8s", symbol: "✦" },
  { left: "59%", delay: "-0.2s", symbol: "♡" },
  { left: "66%", delay: "-1.4s", symbol: "♥" },
  { left: "73%", delay: "-2.2s", symbol: "✧" },
  { left: "80%", delay: "-0.9s", symbol: "♡" },
  { left: "87%", delay: "-1.7s", symbol: "♥" },
  { left: "94%", delay: "-0.5s", symbol: "✦" },
];

const pageNames = ["gift", "letter", "memories", "question"];
const TAP_TO_PLAY = "Tap the music note to play your song when you’re ready.";

export function RomanceExperience() {
  const [page, setPage] = useState(0);
  const [isOpening, setIsOpening] = useState(false);
  const [flip, setFlip] = useState<"forward" | "backward" | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [customSongUrl, setCustomSongUrl] = useState<string | null>(null);
  const [songName, setSongName] = useState("");
  const [playbackMessage, setPlaybackMessage] = useState("");
  const [openGiftId, setOpenGiftId] = useState<string | null>(null);
  const [answerAccepted, setAnswerAccepted] = useState(false);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrls = useRef<string[]>([]);
  const currentSongUrl = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    loadSong()
      .then((saved) => {
        if (!active || !saved) return;
        const url = URL.createObjectURL(saved.blob);
        currentSongUrl.current = url;
        objectUrls.current.push(url);
        setCustomSongUrl(url);
        setSongName(saved.name);
      })
      .catch(() => {
        if (active)
          setPlaybackMessage(
            "The surprise still works; this browser could not load its saved song.",
          );
      });
    return () => {
      active = false;
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.current = [];
    };
  }, []);

  const pageName = pageNames[page] ?? "gift";
  const openGift = gifts.find((gift) => gift.id === openGiftId);

  const playSong = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.58;
    setPlaybackMessage("");
    try {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setPlaybackMessage(TAP_TO_PLAY);
        });
    } catch {
      setIsPlaying(false);
      setPlaybackMessage(TAP_TO_PLAY);
    }
  };

  const openSurprise = () => {
    if (isOpening) return;
    setIsOpening(true);
    playSong();
    window.setTimeout(() => {
      setPage(1);
      setIsOpening(false);
    }, 740);
  };

  const turnTo = (next: number) => {
    if (isOpening || flip || Math.abs(next - page) !== 1) return;
    setFlip(next > page ? "forward" : "backward");
    setPage(next);
    window.setTimeout(() => setFlip(null), 760);
  };

  const replay = () => {
    const audio = audioRef.current;
    audio?.pause();
    if (audio) audio.currentTime = 0;
    setIsPlaying(false);
    setPage(0);
    setFlip(null);
    setAnswerAccepted(false);
    setSurpriseOpen(false);
    setPlaybackMessage("");
  };

  const toggleSong = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) playSong();
    else {
      audio.pause();
      setIsPlaying(false);
      setPlaybackMessage("");
    }
  };

  const uploadSong = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      setPlaybackMessage("Choose an audio file to use your own song.");
      return;
    }
    try {
      await saveSong(file);
      const audio = audioRef.current;
      audio?.pause();
      if (audio) audio.currentTime = 0;
      if (currentSongUrl.current) URL.revokeObjectURL(currentSongUrl.current);
      const url = URL.createObjectURL(file);
      currentSongUrl.current = url;
      objectUrls.current.push(url);
      setCustomSongUrl(url);
      setSongName(file.name);
      if (audio) {
        audio.src = url;
        audio.load();
      }
      playSong();
    } catch {
      setPlaybackMessage(
        "That song couldn’t be saved here. Try a smaller audio file or keep the piano song.",
      );
    }
  };

  const restoreSong = async () => {
    try {
      await clearSong();
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      if (currentSongUrl.current) URL.revokeObjectURL(currentSongUrl.current);
      currentSongUrl.current = null;
      setCustomSongUrl(null);
      setSongName("");
      setIsPlaying(false);
      setPlaybackMessage("");
    } catch {
      setPlaybackMessage(
        "The saved song couldn’t be cleared here. You can still choose another one.",
      );
    }
  };

  return (
    <main
      className={`romance-shell romance-shell--${pageName}`}
      data-testid="romance-experience"
      data-page-index={page}
    >
      <FloatingHearts />
      <div key={page} className={`romance-page romance-page--${pageName}`}>
        {page === 0 && <GiftPage isOpening={isOpening} onOpen={openSurprise} />}
        {page === 1 && <LetterPage onNext={() => turnTo(2)} />}
        {page === 2 && (
          <MemoriesPage
            onOpenGift={setOpenGiftId}
            onBack={() => turnTo(1)}
            onNext={() => turnTo(3)}
          />
        )}
        {page === 3 && (
          <QuestionPage
            answerAccepted={answerAccepted}
            surpriseOpen={surpriseOpen}
            onAccept={() => {
              setAnswerAccepted(true);
              setSurpriseOpen(false);
            }}
            onOpenSurprise={() => setSurpriseOpen(true)}
            onReturnToQuestion={() => setSurpriseOpen(false)}
            onReplay={replay}
            onBack={() => turnTo(2)}
          />
        )}
      </div>
      {flip && <div className="page-flip-overlay" data-direction={flip} aria-hidden="true" />}
      {page > 0 && (
        <MusicDock
          isPlaying={isPlaying}
          songName={songName}
          hasCustomSong={!!customSongUrl}
          playbackMessage={playbackMessage}
          onToggle={toggleSong}
          onUploadSong={(event) => void uploadSong(event)}
          onRestoreOriginal={() => void restoreSong()}
        />
      )}
      <audio
        ref={audioRef}
        src={customSongUrl ?? pianoSong.url}
        loop
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() =>
          setPlaybackMessage("The song couldn’t load. You can choose another audio file.")
        }
      />
      <Dialog
        open={openGiftId !== null}
        onOpenChange={(open) => {
          if (!open) setOpenGiftId(null);
        }}
      >
        {openGift && (
          <DialogContent className="memory-dialog">
            <DialogHeader className="memory-dialog-header">
              <span className="memory-dialog-kicker">A little keepsake</span>
              <DialogTitle className="memory-dialog-title">{openGift.title}</DialogTitle>
              <DialogDescription className="memory-dialog-description">
                {openGift.subtitle}.
              </DialogDescription>
            </DialogHeader>
            <div className="memory-photo-grid">
              {openGift.photos.map((photo) => (
                <figure key={photo.id} className="memory-photo-card">
                  <img src={photo.src} alt={photo.alt} decoding="async" />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}

function FloatingHearts() {
  return (
    <div className="floating-hearts" aria-hidden="true">
      <span className="ambient-glow ambient-glow--one" />
      <span className="ambient-glow ambient-glow--two" />
      {floatingHearts.map((heart, index) => (
        <span
          key={`${heart.left}-${index}`}
          className="floating-heart"
          style={{
            left: heart.left,
            animationDelay: heart.delay,
            animationDuration: heart.duration,
            fontSize: heart.size,
          }}
        >
          {heart.symbol}
        </span>
      ))}
      <span className="ambient-sparkle ambient-sparkle--one">✧</span>
      <span className="ambient-sparkle ambient-sparkle--two">✦</span>
      <span className="ambient-sparkle ambient-sparkle--three">✧</span>
    </div>
  );
}

function GiftPage({ isOpening, onOpen }: { isOpening: boolean; onOpen: () => void }) {
  return (
    <section className="gift-opening" aria-label="Your surprise gift">
      <button
        type="button"
        className={`gift-box-button${isOpening ? " gift-box-button--opening" : ""}`}
        onClick={onOpen}
        aria-label="Open your surprise"
        aria-busy={isOpening}
      >
        <span className="gift-halo" />
        <span className="gift-box-lid">
          <span className="gift-ribbon-lid" />
          <span className="gift-bow gift-bow--left" />
          <span className="gift-bow gift-bow--right" />
          <span className="gift-bow-knot" />
        </span>
        <span className="gift-box-base">
          <span className="gift-ribbon-base" />
          <Heart className="gift-heart" size={32} fill="currentColor" aria-hidden="true" />
          <span className="gift-box-shine" />
        </span>
        <span className="gift-shadow" />
        <Sparkles className="gift-sparkle gift-sparkle--one" size={18} aria-hidden="true" />
        <Sparkles className="gift-sparkle gift-sparkle--two" size={13} aria-hidden="true" />
        <Sparkles className="gift-sparkle gift-sparkle--three" size={15} aria-hidden="true" />
      </button>
      <p className="gift-invitation">Tap to open your surprise 💗</p>
      <span className="gift-dedication">made with all my heart</span>
    </section>
  );
}

function StoryProgress({ activePage }: { activePage: number }) {
  return (
    <div className="story-progress" aria-label={`Page ${activePage + 1} of 4`}>
      {[0, 1, 2, 3].map((dot) => (
        <span
          key={dot}
          className={`story-progress-dot${dot === activePage ? " story-progress-dot--active" : ""}`}
          {...(dot === activePage ? { "aria-current": "step" as const } : {})}
        />
      ))}
      <span className="story-progress-copy">
        {activePage + 1} <span>/</span> 4
      </span>
    </div>
  );
}

function PageFlipButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="page-flip-button" onClick={onClick}>
      <span className="page-flip-heart">
        <Heart size={27} strokeWidth={1.5} aria-hidden="true" />
        <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="page-flip-label">Turn the page</span>
      <span className="visually-hidden-input">{label}</span>
    </button>
  );
}

function LetterPage({ onNext }: { onNext: () => void }) {
  return (
    <section className="story-page letter-page" aria-label="My Little Letter">
      <StoryProgress activePage={1} />
      <div className="letter-layout">
        <span className="section-kicker">A note from your Bangaram</span>
        <h1 className="story-title">My Little Letter</h1>
        <p className="section-subtitle">A few words I have been keeping in my heart</p>
        <article className="letter-card">
          <span className="letter-corner letter-corner--top" aria-hidden="true">
            ✦
          </span>
          <p className="letter-greeting">Heyy,</p>
          <p>
            You are my first love, and I hope you will be my forever love too. I want to spend the
            rest of my life with you.
          </p>
          <p>
            Before you came into my life, I didn't even know what my favourite things were. After
            meeting you, I started learning more about myself, my likes, and the little things that
            make me happy.
          </p>
          <p>
            You are one of the biggest reasons behind my smile. Even when life gets hard, my love
            for you will not change. No matter what difficulties come our way, I hope we will always
            stand by each other and face them together.
          </p>
          <p className="letter-last-line">You are so special to me, 💞</p>
          <p className="letter-signature">from your Bangaram💗</p>
          <span className="letter-corner letter-corner--bottom" aria-hidden="true">
            ✿
          </span>
        </article>
        <footer className="story-footer">
          <PageFlipButton label="Turn to Our Beautiful Memories" onClick={onNext} />
        </footer>
      </div>
    </section>
  );
}

function MemoriesPage({
  onOpenGift,
  onBack,
  onNext,
}: {
  onOpenGift: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <section className="story-page memories-page" aria-label="Our Beautiful Memories">
      <StoryProgress activePage={2} />
      <div className="memories-layout">
        <span className="section-kicker">Every little moment led to us</span>
        <h1 className="story-title">Our Beautiful Memories</h1>
        <p className="section-subtitle">Four little gifts, all wrapped up in my favorite person.</p>
        <div className="memory-gifts-grid">
          {gifts.map((gift) => {
            const count = gift.photos.length;
            const tone = { "--gift-tone": gift.color, "--gift-wash": gift.wash } as CSSProperties;
            return (
              <button
                key={gift.id}
                type="button"
                className="memory-gift-tile"
                style={tone}
                onClick={() => onOpenGift(gift.id)}
                aria-label={`Open ${gift.title} memory`}
              >
                <span className="memory-heart-wrap" aria-hidden="true">
                  <Heart
                    className="memory-heart-shape"
                    size={88}
                    strokeWidth={1.2}
                    fill="currentColor"
                  />
                  <span className="memory-heart-ribbon memory-heart-ribbon--vertical" />
                  <span className="memory-heart-ribbon memory-heart-ribbon--horizontal" />
                  <span className="memory-heart-knot" />
                  <Sparkles className="memory-heart-sparkle" size={15} />
                </span>
                <span className="memory-gift-title">{gift.title}</span>
                <span className="memory-gift-caption">{gift.subtitle}</span>
                <span className="memory-gift-count">
                  {count} {count === 1 ? "memory" : "memories"}
                </span>
              </button>
            );
          })}
        </div>
        <div className="memories-tip">
          <Images size={16} aria-hidden="true" />
          <span>Open a heart to see the photos.</span>
        </div>
        <footer className="story-footer story-footer--memories">
          <button type="button" className="quiet-back-button" onClick={onBack}>
            <ArrowLeft size={15} aria-hidden="true" />
            My little letter
          </button>
          <PageFlipButton label="Turn to The Forever Question" onClick={onNext} />
          <span className="footer-spacer" />
        </footer>
      </div>
    </section>
  );
}

function QuestionPage({
  answerAccepted,
  surpriseOpen,
  onAccept,
  onOpenSurprise,
  onReturnToQuestion,
  onReplay,
  onBack,
}: {
  answerAccepted: boolean;
  surpriseOpen: boolean;
  onAccept: () => void;
  onOpenSurprise: () => void;
  onReturnToQuestion: () => void;
  onReplay: () => void;
  onBack: () => void;
}) {
  return (
    <section className="story-page question-page" aria-label="The Forever Question">
      <StoryProgress activePage={3} />
      {!answerAccepted && (
        <button type="button" className="question-back-button" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          Our memories
        </button>
      )}
      {!answerAccepted && !surpriseOpen && (
        <div className="proposal-layout">
          <div className="proposal-copy">
            <span className="section-kicker">The last page, the biggest question</span>
            <span className="proposal-heart-mark" aria-hidden="true">
              <Heart size={43} fill="currentColor" strokeWidth={1.1} />
              <span>for you</span>
            </span>
            <h1 className="proposal-question">
              Will You Be With Me Forever? <span>❤️</span>
            </h1>
            <p className="proposal-whisper">
              My heart already knows its answer. I hope yours says yes, too.
            </p>
            <div className="proposal-actions">
              <button type="button" className="answer-button answer-button--yes" onClick={onAccept}>
                Okay, Bangaram ❤️
              </button>
              <button
                type="button"
                className="answer-button answer-button--surprise"
                onClick={onOpenSurprise}
              >
                One More Surprise 💝
              </button>
            </div>
            <p className="proposal-note">No matter what, you will always have my whole heart.</p>
          </div>
          <div className="proposal-photo-wrap" aria-label="A memory of the two of you">
            <span className="proposal-photo-halo" />
            <figure className="proposal-photo-card">
              <img
                src={starlitSelfie.url}
                alt="A favorite photo of the two of you together"
                loading="lazy"
              />
              <figcaption>my favorite place is right beside you</figcaption>
            </figure>
            <span className="proposal-orbit-heart" aria-hidden="true">
              ♡
            </span>
          </div>
        </div>
      )}
      {!answerAccepted && surpriseOpen && (
        <div className="hidden-surprise-card">
          <span className="section-kicker">One little secret</span>
          <div className="surprise-heart-glow" aria-hidden="true">
            <Heart size={68} fill="currentColor" strokeWidth={1} />
          </div>
          <h1 className="story-title">A tiny promise, just for us</h1>
          <p className="hidden-surprise-message">
            If I could choose my favorite place in the whole world, it would be anywhere your hand
            is holding mine.
          </p>
          <figure className="hidden-surprise-photo">
            <img src={handsTogether.url} alt="Your hands held together" loading="lazy" />
            <figcaption>and every tomorrow, too.</figcaption>
          </figure>
          <button type="button" className="return-question-button" onClick={onReturnToQuestion}>
            <ArrowLeft size={16} aria-hidden="true" />
            Back to the question
          </button>
        </div>
      )}
      {answerAccepted && (
        <div className="yes-celebration">
          <div className="confetti-layer" aria-hidden="true">
            {confetti.map((piece, index) => (
              <span
                key={`${piece.left}-${index}`}
                className="confetti-symbol"
                style={{ left: piece.left, animationDelay: piece.delay }}
              >
                {piece.symbol}
              </span>
            ))}
          </div>
          <span className="section-kicker">and so our next chapter begins</span>
          <span className="yes-heart" aria-hidden="true">
            <Heart size={85} fill="currentColor" strokeWidth={1} />
            <Sparkles className="yes-heart-sparkle" size={22} />
          </span>
          <h1 className="story-title yes-title">You just made forever feel closer.</h1>
          <p className="yes-message">
            Yayyy! You just made my heart so happy! ❤️ Here's to creating many more beautiful
            memories together, Bangaram!
          </p>
          <button type="button" className="replay-button" onClick={onReplay}>
            <RotateCcw size={16} aria-hidden="true" />
            Start our story again
          </button>
        </div>
      )}
    </section>
  );
}

function MusicDock({
  isPlaying,
  songName,
  hasCustomSong,
  playbackMessage,
  onToggle,
  onUploadSong,
  onRestoreOriginal,
}: {
  isPlaying: boolean;
  songName: string;
  hasCustomSong: boolean;
  playbackMessage: string;
  onToggle: () => void;
  onUploadSong: (event: ChangeEvent<HTMLInputElement>) => void;
  onRestoreOriginal: () => void;
}) {
  const trackName = songName || "A soft piano love note";
  return (
    <aside className="music-dock" aria-label="Music controls">
      {playbackMessage && (
        <p className="music-status" role="status">
          {playbackMessage}
        </p>
      )}
      <div className="music-control">
        <span className={`music-disc${isPlaying ? " music-disc--playing" : ""}`} aria-hidden="true">
          <Music2 size={17} />
        </span>
        <span className="music-copy">
          <span className="music-title">Our song</span>
          <span className="music-track-name" title={trackName}>
            {trackName}
          </span>
        </span>
        <button
          type="button"
          className="music-toggle"
          onClick={onToggle}
          aria-label={isPlaying ? "Pause our song" : "Play our song"}
        >
          {isPlaying ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>
        <label
          className="music-upload-button"
          htmlFor="personal-song-file"
          title="Choose your own song"
        >
          <Music2 size={16} aria-hidden="true" />
          <span className="visually-hidden-input">Upload a personal song</span>
          <input
            className="visually-hidden-input"
            id="personal-song-file"
            type="file"
            accept="audio/*"
            onChange={onUploadSong}
          />
        </label>
      </div>
      {hasCustomSong && (
        <button type="button" className="restore-song-button" onClick={onRestoreOriginal}>
          Use the original piano song
        </button>
      )}
    </aside>
  );
}
