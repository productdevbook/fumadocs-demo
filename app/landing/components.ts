import { I18nProvider } from "fumadocs-ui/contexts/i18n"
import {
  LanguageSelect,
  LanguageSelectText,
} from "fumadocs-ui/layouts/shared/slots/language-select"
import { components as docs } from "#app/components/registry.ts"
import { Reader } from "./agents/reader"
import { Marquee } from "./colophon/marquee"
import { SearchDevice, SearchKey } from "./details/search"
import {
  AsyncAPIPreview,
  Console,
  FeedbackPreview,
  MathPreview,
  StoryPreview,
} from "./features/console"
import { Monitor } from "./generate/monitor"
import { Machine } from "./hero/machine"
import { Stack } from "./layers/stack"
import { Gallery } from "./proof/gallery"
import { Viewer } from "./showcase/viewer"
import { Board } from "./stack/board"
import { Project, Starter, Templates } from "./start/starter"
import { Command } from "./ui/command"
import { Card } from "./write/card"

/** the components of the landing page and the showcase that run in the browser, and those of the docs */
export const components: Record<string, unknown> = {
  ...docs,
  I18nProvider,
  LanguageSelect,
  LanguageSelectText,
  AsyncAPIPreview,
  Board,
  Card,
  Command,
  Console,
  FeedbackPreview,
  Gallery,
  Machine,
  Marquee,
  MathPreview,
  Monitor,
  Project,
  Reader,
  SearchDevice,
  SearchKey,
  Stack,
  Starter,
  StoryPreview,
  Templates,
  Viewer,
}
