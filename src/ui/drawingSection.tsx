import type { ReactNode } from "react";

export default function DrawingSection(props: {
  drawing: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto flex max-w-[73rem] flex-wrap items-end gap-x-22 gap-y-10 px-6 pb-26">
      <div className="max-w-[28.75rem] flex-[1_1_300px]">
        <div className="max-w-[26.25rem]">{props.drawing}</div>
      </div>
      <div className="flex flex-[1_1_min(420px,100%)] flex-col gap-4 lg:pb-7">
        {props.children}
      </div>
    </section>
  );
}
