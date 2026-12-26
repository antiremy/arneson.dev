import type { ReactNode } from "react";
import {
  localAi,
  network,
  services,
  storage,
  type Machine,
} from "../data/homelab";
import LinkedText from "../ui/linkedText";
import { LocalAiDrawing, NetworkDrawing, StorageDrawing } from "../ui/machines";
import PageIntro from "../ui/pageIntro";

const section = "mx-auto max-w-[73rem] px-6";
const heading = "text-[2.125rem] leading-[1.15] font-bold tracking-[-0.02em]";

function MachineSection(props: {
  machine: Machine;
  drawingWidth: string;
  children: ReactNode;
}) {
  const { name, intro, specs } = props.machine;

  return (
    <section
      className={`${section} flex flex-wrap items-end gap-x-22 gap-y-10 pb-26`}
    >
      <div className="max-w-[28.75rem] flex-[1_1_300px]">
        <div className={props.drawingWidth}>{props.children}</div>
      </div>
      <div className="flex flex-[1_1_min(420px,100%)] flex-col gap-4 lg:pb-7">
        <h2 className={heading}>{name}</h2>
        <p className="max-w-[32.5rem] text-pretty">{intro}</p>
        <dl className="flex flex-col gap-2">
          {specs.map(({ label, text }) => (
            <div key={label} className="flex flex-wrap gap-x-6">
              <dt className="text-muted w-32">{label}</dt>
              <dd className="flex-[1_1_15rem] text-pretty">
                <LinkedText text={text} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function Homelab() {
  return (
    <>
      <PageIntro title="Homelab">
        Three machines and a switch run more than 25 VMs and containers. They
        host this site, take the backups, run the house and store the photos.
      </PageIntro>

      <MachineSection machine={network} drawingWidth="max-w-[26.25rem]">
        <NetworkDrawing />
      </MachineSection>
      <MachineSection machine={localAi} drawingWidth="max-w-[26.25rem]">
        <LocalAiDrawing />
      </MachineSection>
      <MachineSection machine={storage} drawingWidth="max-w-[14.75rem]">
        <StorageDrawing />
      </MachineSection>

      <section className={`${section} pt-4`}>
        <h2 className={heading}>What it all runs</h2>
        <dl className="flex flex-col gap-5.5 pt-7">
          {services.map(({ group, names }) => (
            <div key={group} className="flex flex-wrap gap-x-10 gap-y-1.5">
              <dt className="text-muted w-40 leading-9">{group}</dt>
              <dd className="flex flex-[1_1_18rem] flex-wrap gap-x-7 gap-y-2 text-[1.5625rem] leading-9 font-medium">
                {names.map((name) => (
                  <span key={name}>
                    <LinkedText text={name} />
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-accent mt-26 text-white">
        <div className={`${section} flex flex-wrap gap-x-20 gap-y-5 py-16`}>
          <h2 className={`${heading} flex-[1_1_18rem]`}>
            How this page got to you
          </h2>
          <p className="flex-[1_1_min(30rem,100%)] text-[1.3125rem] text-pretty">
            You asked Cloudflare for it. The request came down a tunnel to
            Zoraxy, the reverse proxy here, which handed it to a small Node
            server, which read a file off a disk and sent it back.
          </p>
        </div>
      </section>
    </>
  );
}
