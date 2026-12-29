import type { Answer, Content, Place, Source, Stage, Topic } from "@/assistant/types";

export type { Answer, Content, Place, Source, Stage, Topic };
export type { AskResult, CheckedSource } from "@/assistant/types";

export type Anchor = "start" | "arrival" | "graduation";

export interface Step {
  id: string;
  topic: Topic;
  stage: Stage;
  places: Place[];
  title: string;
  text: string;
  timing: { anchor: Anchor; offsetDays: number } | null;
  sourceIds: string[];
}

export interface Tip {
  id: string;
  place: Place;
  text: string;
  example: boolean;
}

export interface SiteContent extends Content {
  steps: Step[];
  tips: Tip[];
}
