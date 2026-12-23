interface IDocsPageLink {
  title: string;
  href: string;
}

interface IDocsSection {
  title: string;
  icon: string;
  pages: Array<IDocsPageLink>;
}

interface ISpringPhysics {
  stiffness: number;
  damping: number;
  mass?: number;
}

interface ISpringTransition extends ISpringPhysics {
  type: "spring";
}

interface ITimedSpringTransition {
  type: "spring";
  duration: number;
  bounce: number;
}

interface IEaseTransition {
  duration: number;
  ease: [number, number, number, number];
}

export {
  type IDocsPageLink,
  type IDocsSection,
  type IEaseTransition,
  type ISpringPhysics,
  type ISpringTransition,
  type ITimedSpringTransition,
};
