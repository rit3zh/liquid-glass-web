import type { FC } from "react";
import { MenuDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocTable, PropList } from "@/components/prose";
import {
  MENU_PAGE_CODE,
  MENU_PAGE_CONTENT_PROPS,
  MENU_PAGE_ICONS_CODE,
  MENU_PAGE_ITEM_PROPS,
  MENU_PAGE_ITEMS_ARRAY_CODE,
  MENU_PAGE_OPEN_FROM_CODE,
  MENU_PAGE_PARTS_COLUMNS,
  MENU_PAGE_PARTS_ROWS,
  MENU_PAGE_PROPS,
  MENU_PAGE_TRIGGER_PROPS,
} from "@/constants/components/menu-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const MenuPageBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <DocPage
      href="/docs/menu"
      title="Menu"
      lead="A glass menu that morphs out of its trigger and closes back into it."
    >
      <MenuDemo />
      <p>
        With a mouse, rows light up under the pointer and a click chooses. With
        a finger, press the trigger and drag across the rows, then let go on the
        one you want. Arrow keys move between rows and Escape closes it.
      </p>
      <CodeBlock code={MENU_PAGE_CODE} />

      <DocHeading id="parts">Parts</DocHeading>
      <DocTable columns={MENU_PAGE_PARTS_COLUMNS} rows={MENU_PAGE_PARTS_ROWS} />

      <DocHeading id="icons">Icons</DocHeading>
      <p>
        <code>Menu.Item.Icon</code> takes a built-in <code>name</code>, an SVG{" "}
        <code>path</code> on a 24-unit grid, or any element. A function child
        gets the row’s colour, so a Lucide icon matches the text, and turns red
        with it on destructive rows.
      </p>
      <CodeBlock code={MENU_PAGE_ICONS_CODE} />
      <p>
        Built in: check, grid, list, plus, filter, ellipsis, trash, share,
        pencil, copy, heart, folder, sort and clock.
      </p>

      <DocHeading id="items-array">An items array</DocHeading>
      <p>
        When the rows come from data, pass them to Menu.Content instead of
        children.
      </p>
      <CodeBlock code={MENU_PAGE_ITEMS_ARRAY_CODE} />

      <DocHeading id="opening-from-code">Opening from code</DocHeading>
      <p>
        A ref on <code>Menu</code> gives <code>open()</code> and{" "}
        <code>close()</code>. <code>open</code> takes a rect in viewport pixels
        to grow from, such as where a long press landed; the trigger when left
        out.
      </p>
      <CodeBlock code={MENU_PAGE_OPEN_FROM_CODE} />

      <DocHeading id="props">Props</DocHeading>
      <h3>Menu</h3>
      <PropList props={MENU_PAGE_PROPS} />
      <h3>Menu.Trigger</h3>
      <PropList props={MENU_PAGE_TRIGGER_PROPS} />
      <h3>Menu.Content</h3>
      <PropList props={MENU_PAGE_CONTENT_PROPS} />
      <h3>Menu.Item</h3>
      <PropList props={MENU_PAGE_ITEM_PROPS} />
    </DocPage>
  );
};

const MenuPage = registerComponent("MenuPage", MenuPageBase);

export { MenuPage };
