import { usePortfolio } from "@/data/PortfolioContext";
import { safeUrl } from "@/data/portfolio";

export default function About() {
  const { profiles: [profile] } = usePortfolio();
  return (
    <>
      <section id="about" className="py-16 md:py-32  text-white bg-[#04081A]">
        <div className="mx-auto max-w-7xl space-y-8 px-6 md:space-y-16">
          <div className="text-center">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent mb-6">
              About Me
            </h2>
          </div>
          <div className="grid items-center gap-6 sm:grid-cols-2 md:gap-12 lg:gap-24">
            <div className="relative mb-6 sm:mb-0 flex justify-center">
              <div className="w-[280px] md:w-[320px] lg:w-[360px] relative aspect-auto rounded-2xl overflow-hidden shadow-lg">
                <img
                  src={safeUrl(profile.photo, true)}
                  className="w-full h-full object-cover rounded-2xl"
                  alt={profile.name}
                />
              </div>
            </div>

            <div className="relative space-y-6 text-xl leading-relaxed text-gray-300">
              {profile.bio.map((paragraph, i) => <p key={i} className="text-white">{paragraph}</p>)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
