type TApp =
  | "App Store"
  | "Books"
  | "Calculator"
  | "Calendar"
  | "Camera"
  | "Classical"
  | "Clock"
  | "Contacts"
  | "FaceTime"
  | "Files"
  | "Find My"
  | "Fitness"
  | "Freeform"
  | "Games"
  | "Health"
  | "Home"
  | "Invites"
  | "Journal"
  | "Keynote"
  | "Mail"
  | "Maps"
  | "Messages"
  | "Music"
  | "News"
  | "Notes"
  | "Numbers"
  | "Pages"
  | "Passwords"
  | "Photo Booth"
  | "Photos"
  | "Podcasts"
  | "Preview"
  | "QuickTime"
  | "Reminders"
  | "Safari"
  | "Stocks"
  | "Support"
  | "TestFlight"
  | "Tips"
  | "Translate"
  | "Voice Memos"
  | "Wallet"
  | "Weather";

type TAppTab = "home" | "browse" | "loops" | "library";

interface IAppRows {
  names: Array<TApp>;
  from: number;
}

interface IAppList {
  tab: TAppTab;
  label: string;
}

export { type IAppList, type IAppRows, type TApp, type TAppTab };
