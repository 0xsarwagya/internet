import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { getProjectDownloads } from "../lib/npm-downloads.ts";
import { docPageTitle, getDocs, getWorkshopProjects } from "../lib/workshop.ts";

for (const project of getWorkshopProjects()) {
  const { slug, navigation = [] } = project;
  const docs = getDocs(slug);
  const paths = docs.map(({ segments }) => segments.join("/"));

  test(`${slug} describes every page`, () =>
    assert.deepEqual(docs.filter(({ description }) => !description).map(({ file }) => file), []));

  test(`${slug} only navigates to pages it has`, () =>
    assert.deepEqual(navigation.flatMap(({ pages }) => pages).filter((page) => !paths.includes(page)), []));

  test(`${slug} gives every page a title of its own`, () =>
    assert.equal(new Set(docs.map((doc) => docPageTitle(project, doc))).size, docs.length));

  test(`${slug} has a docs index`, () => assert.ok(paths.includes("")));
}

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const FAMILY = { packageName: "@a/kit-cli", packageFamily: "@a/kit-" };

/** Pretends to be npm. A package without a count gets a 429. */
function answerWith(downloadsByPackage: Record<string, number | undefined>) {
  globalThis.fetch = async (input) => {
    const url = decodeURIComponent(String(input));
    if (url.includes("/-/v1/search")) {
      return Response.json({ objects: Object.keys(downloadsByPackage).map((name) => ({ package: { name } })) });
    }
    const downloads = downloadsByPackage[url.split("/last-week/")[1] ?? ""];
    return downloads === undefined ? new Response(null, { status: 429 }) : Response.json({ downloads });
  };
}

test("a package family adds up, without its lookalikes", async () => {
  answerWith({ "@a/kit-cli": 2, "@a/kit-core": 3, "@b/kit-core": 100 });
  assert.equal(await getProjectDownloads(FAMILY), 5);
});

test("a family with a missing count shows no count", async () => {
  answerWith({ "@a/kit-cli": 2, "@a/kit-core": undefined });
  assert.equal(await getProjectDownloads(FAMILY), undefined);
});

test("a family npm cannot list shows no count", async () => {
  answerWith({});
  assert.equal(await getProjectDownloads(FAMILY), undefined);
});

test("zero downloads is a count", async () => {
  answerWith({ "@a/kit-cli": 0 });
  assert.equal(await getProjectDownloads(FAMILY), 0);
});
