import type { ReactNode } from "react";

export default function ProjectArticle(props: {
  title: string;
  role: string;
  images: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-[73rem] px-6 pt-14">
      <h1 className="page-title">{props.title}</h1>
      <p className="text-muted mt-5 mb-12">{props.role}</p>
      <div className="prose">{props.children}</div>
      <div className="grid items-start gap-8 pt-14 sm:grid-cols-2">
        {props.images}
      </div>
    </article>
  );
}
