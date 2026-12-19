/**
 * The share bar shown after a student solves a question. The message names the
 * lesson and links to Math Playground. It never carries the question or its answer.
 */
export interface ShareTarget {
  id: "classroom" | "whatsapp";
  label: string;
  href: string;
}

export interface ShareMessage {
  title: string;
  text: string;
  url: string;
  targets: ShareTarget[];
}

const DIGITS = /[0-9\u0660-\u0669\u06F0-\u06F9\u0966-\u096F]/g;

export function shareMessage(lessonTitle: string, url: string): ShareMessage {
  const lesson = lessonTitle.replace(DIGITS, "").replace(/\s+/g, " ").trim() || "math";
  const title = "Kreationale in Math Playground";
  const text = `I solved a ${lesson} question in Math Playground without being given the answer. The Kreationale tutor gives hints, never answers. Free, in the browser:`;
  const full = `${text} ${url}`;
  return {
    title,
    text,
    url,
    targets: [
      {
        id: "classroom",
        label: "Google Classroom",
        href: `https://classroom.google.com/share?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`,
      },
      { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(full)}` },
    ],
  };
}
