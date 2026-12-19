/**
 * SourceCode — rendering only (helpers in SourceCode.logic.ts).
 * The "Download source code" page: Lostland is free and open source; a
 * button to the repository and one for a ZIP of the code; four plain steps
 * to host a copy; what the AGPL-3.0 allows; and the note that the Bahá'í
 * texts keep their publishers' terms. A server component: nothing on it
 * changes after it is drawn.
 *
 * Commands, addresses, versions and the publisher's credit line are English
 * and read left to right in every language (dir="ltr" or <bdi>), so they
 * never scramble inside a Persian or Arabic sentence.
 */
import { Fragment } from 'react';
import { SectionNav } from '@/components/SectionNav';
import { sourceCodeView } from './SourceCode.logic';
import type { SentencePart, SourceCodeProps } from './SourceCode.types';
import './SourceCode.styles.css';

/** A small "</>" code mark (the repository button). */
const CodeIcon = () => (
  <svg
    className="sc-ic"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M8.5 7 3.5 12l5 5" />
    <path d="M15.5 7l5 5-5 5" />
    <path d="M13.5 4.5l-3 15" />
  </svg>
);

/** An arrow into a tray (the ZIP button). */
const DownloadIcon = () => (
  <svg
    className="sc-ic"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 4v11" />
    <path d="M7.5 10.5 12 15l4.5-4.5" />
    <path d="M5 19.5h14" />
  </svg>
);

/** A sentence whose values (a version, an address) are set apart as code. */
const Sentence = ({ parts }: { parts: SentencePart[] }) => (
  <>
    {parts.map((part, i) =>
      part.code ? (
        <code className="sc-inline" dir="ltr" key={i}>
          {part.text}
        </code>
      ) : (
        <Fragment key={i}>{part.text}</Fragment>
      ),
    )}
  </>
);

export const SourceCode = ({ locale }: SourceCodeProps) => {
  const view = sourceCodeView(locale);
  const { t } = view;

  return (
    <div className="source-code">
      <SectionNav locale={locale} active="hub" variant="full" />
      <main className="sc-body">
        <header className="sc-header">
          <h1 className="visually-hidden">{t.title}</h1>
          <p className="sc-intro">{t.intro}</p>
          <div className="sc-actions">
            <a className="btn btn-primary sc-btn" href={view.repoUrl} target="_blank" rel="noopener noreferrer">
              <CodeIcon />
              {t.github}
            </a>
            <a className="btn btn-ghost sc-btn" href={view.zipUrl}>
              <DownloadIcon />
              {t.zip}
            </a>
          </div>
          <p className="sc-repo">
            <a href={view.repoUrl} target="_blank" rel="noopener noreferrer">
              <bdi>{view.repoLabel}</bdi>
            </a>
          </p>
        </header>

        <section className="sc-section" aria-labelledby="sc-host">
          <h2 className="sc-h2" id="sc-host">
            {t.hostTitle}
          </h2>
          <ol className="sc-steps">
            {view.steps.map((step) => (
              <li className="sc-step" key={step.id}>
                <span className="sc-num" aria-hidden="true">
                  {step.number}
                </span>
                <div className="sc-step-body">
                  <p>
                    <Sentence parts={step.text} />
                  </p>
                  {step.commands.length > 0 && (
                    <pre className="sc-cmd" dir="ltr">
                      <code>{step.commands.join('\n')}</code>
                    </pre>
                  )}
                  {step.after && (
                    <p>
                      <Sentence parts={step.after} />
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="sc-section" aria-labelledby="sc-license">
          <h2 className="sc-h2" id="sc-license">
            {t.licenseTitle}
          </h2>
          <p>{t.licenseAllows}</p>
          <p>{t.licenseShare}</p>
          <p>{t.licenseExcept}</p>
          <p>
            <a className="sc-link" href={view.licenseUrl} target="_blank" rel="noopener noreferrer">
              {t.licenseLink}
            </a>
          </p>
        </section>

        <section className="sc-section" aria-labelledby="sc-texts">
          <h2 className="sc-h2" id="sc-texts">
            {t.textsTitle}
          </h2>
          <p>{t.textsBody}</p>
          {/* the publisher's own notice, word for word, in English */}
          <p className="sc-credit">
            <bdi lang="en">Copyright © Bahá’í International Community</bdi>
          </p>
          <p>{t.textsKeep}</p>
        </section>
      </main>
    </div>
  );
};
