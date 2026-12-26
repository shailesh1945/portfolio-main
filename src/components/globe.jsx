import { usePortfolio } from "@/data/PortfolioContext";
import IconCloud from "./ui/icon-cloud";



function IconCloudDemo() {
  const { profiles: [profile] } = usePortfolio();
  const slugs = profile.cloud_slugs;
  return (
    <div className="relative flex size-full max-w-lg items-center justify-center overflow-hidden rounded-lg  px-20 pb-20 pt-8 bg-transparent">
      <IconCloud iconSlugs={slugs} />
    </div>
  );
}

export default IconCloudDemo;
