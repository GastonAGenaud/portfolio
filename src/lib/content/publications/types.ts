export type Lang = 'es' | 'en';

export type Block =
  | { type: 'exercise'; question: string; answer: string; label: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'code'; code: string; lang?: string; caption?: string }
  | { type: 'note'; text: string }
  | {
      type: 'image';
      src: string;
      // Variant shown when the dark theme is active.
      darkSrc?: string;
      alt: string;
      width: number;
      height: number;
      caption?: string;
      // Plain-text version of the image, shown in a collapsible block.
      textVersion?: { label: string; text: string };
    };

export type Localized<T> = Record<Lang, T>;

export interface Publication {
  slug: string;
  day?: number;
  date: string; // YYYY-MM-DD
  readingMinutes: number;
  kind: Localized<string>;
  tags: string[];
  title: Localized<string>;
  summary: Localized<string>;
  body: Localized<Block[]>;
  // 1200x630 cover, also used as the social preview image.
  cover?: Localized<string>;
  // Extra terms the search matches on (section titles); never displayed.
  keywords?: Localized<string>;
  // Narrated walkthrough of the article, one per language.
  video?: Localized<PublicationVideo>;
}

export interface PublicationVideo extends MediaSource {
  short: MediaSource & {
    transcript: string;
    seconds: number;
    // Narrated by Gaston instead of the synthetic voice.
    ownVoice: boolean;
  };
}

interface MediaSource {
  src: string;
  // WebVTT captions of the narration.
  captions: string;
  // 16:9 frame shown before playback.
  poster: string;
}

// What listings need: everything except the article body and its video.
export type PublicationSummary = Omit<Publication, 'body' | 'video'>;
