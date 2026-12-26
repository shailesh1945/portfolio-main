import { usePortfolio } from "@/data/PortfolioContext";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import IconCloudDemo from "@/components/globe";
import { motion } from "framer-motion";

import { Code2, Paintbrush, Database, Layout, Cpu, Cloud } from "lucide-react";
import {
  FaReact,
  FaNodeJs,
  FaPython,
  FaDocker,
  FaGitAlt,
  FaFigma,
  FaAws,
  FaJava,
} from "react-icons/fa";
import {
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiPostgresql,
  SiMongodb,
  SiGraphql,
  SiRedux,
  SiFirebase,
  SiJavascript,
  SiKotlin,
  SiDjango,
  SiFlask,
  SiTableau,
  SiCanva,
  SiAndroidstudio,
} from "react-icons/si";
import { TbBrandVscode, TbBrandCpp } from "react-icons/tb";
import { BsFileEarmarkCode, BsGrid1X2 } from "react-icons/bs";
import { MdAnimation } from "react-icons/md";
import { FcWorkflow } from "react-icons/fc";
import { TbPhotoEdit } from "react-icons/tb";

const iconMap = { BsFileEarmarkCode, BsGrid1X2, Cloud, Code2, Cpu, Database, FaAws, FaDocker, FaFigma, FaGitAlt, FaJava, FaNodeJs, FaPython, FaReact, FcWorkflow, Layout, MdAnimation, Paintbrush, SiAndroidstudio, SiCanva, SiDjango, SiFirebase, SiFlask, SiGraphql, SiJavascript, SiKotlin, SiMongodb, SiNextdotjs, SiPostgresql, SiRedux, SiTableau, SiTailwindcss, SiTypescript, TbBrandCpp, TbBrandVscode, TbPhotoEdit };
const categoryColors = ["text-blue-400", "text-green-400", "text-purple-400", "text-orange-400", "text-pink-400", "text-yellow-400"];

const SkillCard = ({ icon: Icon, title, skills, color }) => (
  <Card className="group relative overflow-hidden bg-gray-900/80 border-gray-700 hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/20">
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(100,100,255,0.1)] to-transparent group-hover:via-[rgba(100,100,255,0.2)] animate-shimmer"></div>
    <CardContent className="p-6 relative z-10">
      <div className="flex items-center gap-4 mb-6">
        <div
          className={`p-3 rounded-xl bg-gray-800/50 ${color} group-hover:scale-110 transition-transform duration-300`}
        >
          <Icon className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          {title}
        </h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <Badge
            key={skill.id}
            variant="outline"
            className="group/badge relative bg-gray-800/50 hover:bg-gray-700/80 text-gray-100 border-gray-600 flex items-center gap-2 py-2 px-3 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20"
          >
            <span className="transform group-hover/badge:scale-110 transition-transform duration-300">
              {skill.icon}
            </span>
            <span className="font-medium">{skill.name}</span>
          </Badge>
        ))}
      </div>
    </CardContent>
  </Card>
);

const SkillsSection = () => {
  const { skill_categories, skills } = usePortfolio();
  const skillCategories = skill_categories.map(category => ({
    ...category,
    icon: iconMap[category.icon] || Code2,
    color: categoryColors.includes(category.color) ? category.color : "text-blue-400",
    skills: skills.filter(skill => skill.category_id === category.id).map(skill => {
      const Icon = iconMap[skill.icon] || Code2;
      return { ...skill, icon: <Icon className="w-4 h-4" style={{ color: /^#[0-9a-f]{6}$/i.test(skill.icon_color) ? skill.icon_color : undefined }} /> };
    }),
  }));

  return (
    <main className="pt-15 lg:pt-0 text-white min-h-screen bg-[#04081A] relative">
      {/* Grid Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none"></div>

      <section className="container mx-auto px-4 py-11 relative z-10">
        <div className="flex justify-center items-center ">
          <IconCloudDemo />
        </div>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent mb-6">
            Skills
          </h2>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            A comprehensive look at the tools and technologies I use to craft
            robust digital experiences.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {skillCategories.map((category) => (
            <SkillCard
              key={category.id}
              icon={category.icon}
              title={category.title}
              skills={category.skills}
              color={category.color}
            />
          ))}
        </div>
      </section>
      <style>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
        .bg-grid-pattern {
          background-image: linear-gradient(
              to right,
              rgba(100, 100, 255, 0.1) 1px,
              transparent 1px
            ),
            linear-gradient(
              to bottom,
              rgba(100, 100, 255, 0.1) 1px,
              transparent 1px
            );
          background-size: 30px 30px;
        }
      `}</style>
    </main>
  );
};

export default SkillsSection;
