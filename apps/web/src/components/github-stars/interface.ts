interface IGithubStars {
  repo: string;
  locales?: Intl.LocalesArgument;
}

interface IGithubRepo {
  stargazers_count: number;
}

export { type IGithubRepo, type IGithubStars };
