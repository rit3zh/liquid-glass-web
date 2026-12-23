import type { IDocsPageLink } from "@/constants/interface";

interface IDocsDrawer {
  pathname: string;
}

interface IDocsDrawerLink {
  page: IDocsPageLink;
  active: boolean;
  icon?: string;
}

export { type IDocsDrawer, type IDocsDrawerLink };
