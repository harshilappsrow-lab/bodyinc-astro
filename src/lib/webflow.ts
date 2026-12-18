export interface WebflowCategoryItem {
  id: string;
  fieldData: {
    name: string;
    slug: string;
    [key: string]: any;
  };
}

const CATEGORIES_COLLECTION_ID = "6a60a11a189100d649381952";
const BLOG_POSTS_COLLECTION_ID = "6aa3ae0eef736145fe4057bb";
const BLOG_CATEGORIES_COLLECTION_ID = "6aa400df99cc5e9f542bf5c8";
const TREATMENTS_COLLECTION_ID = "6a61dac5f8ef08c98830b39d";

const collectionCache = new Map<string, Promise<WebflowCategoryItem[]>>();

async function fetchCollectionItems(collectionId: string): Promise<WebflowCategoryItem[]> {
  if (!import.meta.env.DEV) {
    const cached = collectionCache.get(collectionId);
    if (cached) return cached;
  }

  const pending = loadCollectionItems(collectionId);
  if (!import.meta.env.DEV) collectionCache.set(collectionId, pending);
  return pending;
}

async function loadCollectionItems(collectionId: string): Promise<WebflowCategoryItem[]> {
  const token = import.meta.env.WEBFLOW_API_TOKEN;

  if (!token) {
    console.warn(
      "[Webflow CMS] WEBFLOW_API_TOKEN is not set in .env. Returning empty list."
    );
    return [];
  }

  try {
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    };
    const items: WebflowCategoryItem[] = [];
    let offset = 0;

    while (true) {
      const res = await fetch(
        `https://api.webflow.com/v2/collections/${collectionId}/items/live?limit=100&offset=${offset}`,
        { headers }
      );

      if (!res.ok) {
        console.error(
          `[Webflow CMS] Failed to fetch collection ${collectionId}: ${res.status} ${res.statusText}`
        );
        return items;
      }

      const data = await res.json();
      const batch: WebflowCategoryItem[] = data.items || [];
      items.push(...batch);
      const total = data.pagination?.total ?? items.length;
      offset += batch.length;
      if (batch.length === 0 || offset >= total) break;
    }

    return items;
  } catch (err) {
    console.error(`[Webflow CMS] Error fetching collection ${collectionId}:`, err);
    return [];
  }
}

export async function getCategories(): Promise<WebflowCategoryItem[]> {
  const items = await fetchCollectionItems(CATEGORIES_COLLECTION_ID);
  return items.sort(
    (a, b) => (a.fieldData?.order ?? 999) - (b.fieldData?.order ?? 999)
  );
}

export async function getBlogPosts(): Promise<WebflowCategoryItem[]> {
  return fetchCollectionItems(BLOG_POSTS_COLLECTION_ID);
}

export async function getBlogCategories(): Promise<WebflowCategoryItem[]> {
  return fetchCollectionItems(BLOG_CATEGORIES_COLLECTION_ID);
}

export async function getTreatments(): Promise<WebflowCategoryItem[]> {
  const items = await fetchCollectionItems(TREATMENTS_COLLECTION_ID);
  return items.sort(
    (a, b) =>
      (a.fieldData?.["display-order"] ?? 999) -
      (b.fieldData?.["display-order"] ?? 999)
  );
}
