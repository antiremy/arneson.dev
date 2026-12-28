import type { ReactNode } from "react";

export default function PageIntro(props: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-[73rem] flex-wrap items-end gap-x-20 gap-y-7 px-6 pt-14 pb-18">
      <h1 className="page-title flex-[1_1_26rem]">{props.title}</h1>
      {props.children && (
        <p className="max-w-[30rem] flex-[1_1_20rem] text-[1.3125rem] leading-[1.45] text-pretty">
          {props.children}
        </p>
      )}
    </div>
  );
}
