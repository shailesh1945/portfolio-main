import { motion } from 'framer-motion';
import { Award } from 'lucide-react';
import { usePortfolio } from '@/data/PortfolioContext';
import { safeUrl } from '@/data/portfolio';

export default function Certifications() {
  const { certifications } = usePortfolio();
  if (!certifications.length) return null;
  return <section className="bg-[#04081A] px-4 pb-24 text-white">
    <h2 className="text-center text-4xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent mb-10">Certifications</h2>
    <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-2">
      {certifications.map(cert => <motion.article key={cert.id} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="bg-gray-900/50 rounded-xl border border-blue-400/20 p-6">
        <Award className="text-teal-400 mb-3" />
        <h3 className="text-xl font-semibold">{cert.title}</h3><p className="text-gray-300">{cert.issuer}</p><p className="text-gray-400">{cert.date}</p>
        {safeUrl(cert.credential_url) && <a className="text-teal-400 inline-block mt-3" href={safeUrl(cert.credential_url)} target="_blank" rel="noreferrer">View credential</a>}
      </motion.article>)}
    </div>
  </section>;
}
