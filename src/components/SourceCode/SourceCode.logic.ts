/**
 * SourceCode logic — pure, server-safe helpers: the page's links and its
 * numbered steps, in the page's language. Nothing on the page changes once
 * it is drawn, so no 'use client' anywhere.
 */
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import {
  SOURCE_LICENSE_URL,
  SOURCE_REPO_LABEL,
  SOURCE_REPO_URL,
  SOURCE_ZIP_URL,
} from '@/lib/source-code';
import type { HostStep, SentencePart, SourceCodeView } from './SourceCode.types';

/** The oldest Node.js the code runs on (Next.js 16 needs 20.9 or newer). */
export const NODE_VERSION = 'Node.js 20.9';

/** Where `npm start` serves the site. */
export const LOCAL_URL = 'http://localhost:3000';

/** The commands of the "install" and "run" steps. */
export const INSTALL_COMMANDS = ['npm ci'];
export const RUN_COMMANDS = ['npm run build', 'npm start'];

/**
 * Split a "{name}" template into plain words and values set apart as code:
 * "Then open {url} in your browser." gives "Then open ", the address, and
 * " in your browser.". An unknown placeholder stays visible, as in
 * fillTemplate, so a typo shows on the page instead of vanishing.
 */
export function sentenceParts(template: string, vars: Record<string, string>): SentencePart[] {
  return template
    .split(/(\{\w+\})/)
    .filter((piece) => piece !== '')
    .map((piece) => {
      const key = /^\{(\w+)\}$/.exec(piece)?.[1];
      const value = key === undefined ? undefined : vars[key];
      return value === undefined ? { text: piece, code: false } : { text: value, code: true };
    });
}

/** The whole page for one language. */
export function sourceCodeView(locale: Locale): SourceCodeView {
  const t = getDictionary(locale).source;
  const vars = { node: NODE_VERSION, url: LOCAL_URL };
  const steps: Array<Omit<HostStep, 'number'>> = [
    { id: 'need', text: sentenceParts(t.stepNeed, vars), commands: [], after: null },
    { id: 'install', text: sentenceParts(t.stepInstall, vars), commands: INSTALL_COMMANDS, after: null },
    {
      id: 'run',
      text: sentenceParts(t.stepRun, vars),
      commands: RUN_COMMANDS,
      after: sentenceParts(t.stepOpen, vars),
    },
    { id: 'deploy', text: sentenceParts(t.stepDeploy, vars), commands: [], after: null },
  ];
  return {
    t,
    repoUrl: SOURCE_REPO_URL,
    repoLabel: SOURCE_REPO_LABEL,
    zipUrl: SOURCE_ZIP_URL,
    licenseUrl: SOURCE_LICENSE_URL,
    steps: steps.map((step, i) => ({ ...step, number: formatNumber(locale, i + 1) })),
  };
}
