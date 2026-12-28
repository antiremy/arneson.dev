import Images from "../../ui/images";
import ProjectArticle from "./article";

export default function Page() {
  return (
    <ProjectArticle
      title="Monitr"
      role="Founder and CEO, October 2021 to June 2023"
      images={
        <>
          <div className="sm:col-span-2">{Images.MonitrPingsTable}</div>
          {/* Kept near the size of a phone, not the width of the page. */}
          <div className="grid max-w-[34rem] grid-cols-2 items-start gap-4 sm:col-span-2 sm:gap-8">
            {Images.MonitrSearchMobile}
            {Images.MonitrNotificationsMobile}
          </div>
        </>
      }
    >
      <p>
        My friends kept missing PlayStation 5 restocks. In 2021 I founded
        Monitr, first called Monitr.gg, to give ordinary shoppers the kind of
        product monitoring that resellers already had.
      </p>
      <p>
        It tracked thousands of products across more than 200 retailers in real
        time. This was the height of the pandemic shortage, when PS5s sold out
        in seconds and shoppers were up against bots and resellers.
      </p>
      <p>
        Restocks were detected in under a second and went out as push
        notifications on iOS, Android and the web, as Discord webhooks, and over
        WebSockets. People used it to buy sneakers, consoles and graphics cards.
      </p>
    </ProjectArticle>
  );
}
