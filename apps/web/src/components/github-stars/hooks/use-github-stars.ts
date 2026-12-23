import { useEffect, useState } from "react";
import {
  GITHUB_STARS_API,
  GITHUB_STARS_STORAGE_KEY,
} from "@/constants/components/github-stars.const";
import { readItem, storeItem } from "@/utils/storage.util";
import type { IGithubRepo } from "../interface";

function useGithubStars(repo: string) {
  const key = `${GITHUB_STARS_STORAGE_KEY}:${repo}`;
  const [stars, setStars] = useState<number | null>(() => {
    const stored = readItem(key);
    return stored === null ? null : Number(stored);
  });

  useEffect(() => {
    const request = new AbortController();
    fetch(`${GITHUB_STARS_API}/${repo}`, { signal: request.signal })
      .then((response): Promise<IGithubRepo> | null =>
        response.ok ? response.json() : null,
      )
      .then((found) => {
        if (found) {
          setStars(found.stargazers_count);
          storeItem(key, String(found.stargazers_count));
        }
      })
      .catch(() => {});
    return () => request.abort();
  }, [key, repo]);

  return stars;
}

export { useGithubStars };
