import { DocPage } from "@/components/doc-page";
import {
  CodeBlock,
  DocHeading,
  DocLink,
  DocNote,
  InstallTabs,
} from "@/components/prose";
import {
  GETTING_STARTED_PAGE_DEPENDENCIES_CODE,
  GETTING_STARTED_PAGE_FOLDERS_CODE,
  GETTING_STARTED_PAGE_SOURCE_CODE,
  GETTING_STARTED_PAGE_STYLES_CODE,
  GETTING_STARTED_PAGE_VITE_CODE,
  GETTING_STARTED_PAGE_WRAP_YOUR_APP_CODE,
} from "@/constants/components/getting-started-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const GettingStartedPageBase = () => {
  return (
    <DocPage
      href="/docs/getting-started"
      title="Getting Started"
      lead="The components are source you own: copy them in, add two packages, wrap your app."
    >
      <DocHeading id="requirements">Requirements</DocHeading>
      <ul>
        <li>React 19.</li>
        <li>
          Tailwind CSS v4. The components style themselves with utility classes.
        </li>
        <li>
          A browser with WebGL2 for the glass itself. That's{" "}
          <DocLink href="https://caniuse.com/webgl2">97.3%</DocLink> of browsers
          worldwide; the rest are carved in stone and get the{" "}
          <DocLink href="/docs/fallbacks">fallback</DocLink>.
        </li>
      </ul>

      <DocHeading id="dependencies">Dependencies</DocHeading>
      <p>
        The engine is plain TypeScript and WebGL. The React components use
        Motion for their springs and <code>cn</code> to join class names.
      </p>
      <InstallTabs packages="motion cn" />

      <DocHeading id="copy-the-source">Copy the source</DocHeading>
      <p>Copy these packages into the same places in your workspace:</p>
      <CodeBlock lang="sh" code={GETTING_STARTED_PAGE_FOLDERS_CODE} />
      <p>Then add them to your app, and the loader to its Vite config:</p>
      <CodeBlock
        lang="sh"
        filename="package.json"
        code={GETTING_STARTED_PAGE_DEPENDENCIES_CODE}
      />
      <CodeBlock
        filename="vite.config.ts"
        code={GETTING_STARTED_PAGE_VITE_CODE}
      />

      <DocHeading id="styles">Styles</DocHeading>
      <p>Point Tailwind at the components, so it finds the classes they use:</p>
      <CodeBlock
        lang="css"
        filename="src/index.css"
        code={GETTING_STARTED_PAGE_SOURCE_CODE}
      />
      <p>
        Then add the fallback to your stylesheet. It is what glass looks like
        before its first frame is drawn, and wherever WebGL2 is missing.
      </p>
      <CodeBlock
        lang="css"
        filename="src/index.css"
        code={GETTING_STARTED_PAGE_STYLES_CODE}
      />

      <DocHeading id="wrap-your-app">Wrap your app</DocHeading>
      <p>
        Put a <code>GlassBackdrop</code> around everything the glass should see.
        Glass anywhere inside it bends what it shows.
      </p>
      <CodeBlock
        filename="src/app.tsx"
        code={GETTING_STARTED_PAGE_WRAP_YOUR_APP_CODE}
      />
      <DocNote>
        The picture starts from the first solid background colour at or above
        the backdrop, so give it, or the page, one. With none anywhere, it
        starts from white, or black in dark mode.
      </DocNote>
    </DocPage>
  );
};

const GettingStartedPage = registerComponent(
  "GettingStartedPage",
  GettingStartedPageBase,
);

export { GettingStartedPage };
