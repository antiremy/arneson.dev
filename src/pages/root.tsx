import { useEffect, ViewTransition } from "react";
import { Outlet, useMatches } from "react-router";
import { pageTitle, resolveMeta, type RouteMeta } from "../metadata";

export default function Root() {
  const matches = useMatches();
  const match = matches.at(-1);
  const title =
    match?.handle &&
    pageTitle(resolveMeta(match.handle as RouteMeta, match.loaderData));

  // The prerendered <head> covers the first load; this keeps the tab title in
  // step on client-side navigations.
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  // React Router runs navigations in a transition, so this boundary
  // cross-fades the whole page between routes.
  return (
    <ViewTransition>
      <Outlet />
    </ViewTransition>
  );
}
