import Images from "../../ui/images";
import ProjectArticle from "./article";

export default function Page() {
  return (
    <ProjectArticle
      title="Wrath"
      role="CTO and developer, February 2018 to July 2021"
      images={
        <>
          <div className="sm:col-span-2">{Images.WrathDashboard}</div>
          <div className="sm:col-span-2">{Images.WrathTasks}</div>
        </>
      }
    >
      <p>
        I joined Wrath in 2018 as an early partner and left in 2021. It was
        invite-only software that bought limited sneakers at retail price before
        they sold out.
      </p>
      <p>
        It began as a Chrome extension for Shopify stores and grew into an
        automation suite that supported every major retailer running limited
        drops.
      </p>
      <p>
        Wrath processed millions of checkout attempts across hundreds of sites.
        It ran until October 2023 and kept thousands of active subscribers the
        whole time.
      </p>
    </ProjectArticle>
  );
}
