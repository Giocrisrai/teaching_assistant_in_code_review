import DOMPurify from 'dompurify';
import { marked } from 'marked';

/** Only what Markdown produces, except images: anything else is dropped. */
const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'strong', 'em', 'del', 'code', 'pre',
  'blockquote', 'ul', 'ol', 'li', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
];

/**
 * Converts the model's Markdown feedback into HTML that is safe to inject.
 *
 * The feedback is model output about code a student wrote, so it is untrusted:
 * a submission can carry text that steers the model into emitting HTML, and
 * Markdown lets raw HTML through. Everything is sanitised before it reaches the
 * page, keeping only Markdown's own tags. Nothing that loads by itself is allowed:
 * a remote image or background would send data out without a click.
 */
export function renderFeedbackHtml(text: string): string {
  if (!text) return '';
  const html = marked.parse(text, { async: false }) as string;
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ['href', 'title', 'start', 'align'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
}
