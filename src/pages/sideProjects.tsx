import {
  cacheParty,
  pax,
  t2Kernel,
  type SideProject,
} from "../data/sideProjects";
import DrawingSection from "../ui/drawingSection";
import Images from "../ui/images";
import PageIntro from "../ui/pageIntro";
import { MacMiniDrawing, WardrobeDrawing } from "../ui/projectDrawings";

function ProjectText({ project }: { project: SideProject }) {
  const { name, intro, details, writtenIn, repo } = project;

  return (
    <>
      <h2 className="text-[2.125rem] leading-[1.15] font-bold tracking-[-0.02em]">
        {name}
      </h2>
      <p className="max-w-[36rem] text-pretty">{intro}</p>
      <p className="max-w-[36rem] text-pretty">{details}</p>
      <p>
        <a href={repo} data-umami-event={`Project ${name}`} className="link">
          {name} on GitHub
        </a>
        <span className="text-muted">, written in {writtenIn}</span>
      </p>
    </>
  );
}

export default function SideProjects() {
  return (
    <>
      <PageIntro title="Projects">
        Things I make in my spare time, mostly because I wanted them to exist.
        The code is on GitHub.
      </PageIntro>

      <section className="mx-auto max-w-[73rem] px-6 pb-26">
        <div className="flex flex-col gap-4 pb-10">
          <ProjectText project={cacheParty} />
        </div>
        {Images.CachePartyDashboard}
      </section>
      <DrawingSection drawing={<WardrobeDrawing />}>
        <ProjectText project={pax} />
      </DrawingSection>
      <DrawingSection drawing={<MacMiniDrawing />}>
        <ProjectText project={t2Kernel} />
      </DrawingSection>
    </>
  );
}
