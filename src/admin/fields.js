const f = (key, label, type='text', required=false, options) => ({key,label,type,required,options});
const order = [f('sort_order','Sort order','number'),f('is_published','Published','checkbox')];
export const skillsIcons = ["BsFileEarmarkCode", "BsGrid1X2", "Cloud", "Code2", "Cpu", "Database", "FaAws", "FaDocker", "FaFigma", "FaGitAlt", "FaJava", "FaNodeJs", "FaPython", "FaReact", "FcWorkflow", "Layout", "MdAnimation", "Paintbrush", "SiAndroidstudio", "SiCanva", "SiDjango", "SiFirebase", "SiFlask", "SiGraphql", "SiJavascript", "SiKotlin", "SiMongodb", "SiNextdotjs", "SiPostgresql", "SiRedux", "SiTableau", "SiTailwindcss", "SiTypescript", "TbBrandCpp", "TbBrandVscode", "TbPhotoEdit"];
const categoryColors = ['text-blue-400','text-green-400','text-purple-400','text-orange-400','text-pink-400','text-yellow-400'];
export const sections = {
  profiles: {label:'Profile & resume',title:'name',fields:[
    f('name','Full name','text',true), f('headline','Headline','text',true),
    f('roles','Rotating roles (one per line)','lines',true), f('tagline','Hero tagline'),
    f('bio','About paragraphs (one per line)','lines'), f('photo','Profile picture','image'),
    f('resume_url','Resume PDF or external link','resume'), f('email','Public email','email'),
    f('location','Location'), f('footer_name','Copyright name'),
    f('code_skills','Code preview skills (one per line)','lines'), f('cloud_slugs','Globe icon slugs (one per line)','lines'),
  ]},
  experiences: {label:'Experience',title:'title',fields:[f('title','Role','text',true),f('company','Company','text',true),f('period','Period','text',true),f('description','Description','textarea'),...order]},
  projects: {label:'Projects',title:'title',fields:[f('title','Project name','text',true),f('description','Description','textarea'),f('image','Project image','image'),f('color','Accent color','color'),f('github_url','GitHub URL','url'),f('live_url','Live URL','url'),...order]},
  education: {label:'Education',title:'school',fields:[f('school','Institution','text',true),f('degree','Degree','text',true),f('year','Period','text',true),f('mascot','Emoji'),f('achievements','Achievements (one per line)','lines'),f('description','Description','textarea'),...order]},
  skill_categories: {label:'Skill categories',title:'title',fields:[f('title','Category name','text',true),f('icon','Icon','select',true,skillsIcons),f('color','Category color','select',true,categoryColors),...order]},
  skills: {label:'Skills',title:'name',fields:[f('name','Skill name','text',true),f('category_id','Category','category',true),f('icon','Icon','select',true,skillsIcons),f('icon_color','Icon color (optional #RRGGBB)'),...order]},
  certifications: {label:'Certifications',title:'title',fields:[f('title','Certificate name','text',true),f('issuer','Issuer','text',true),f('date','Issued date'),f('credential_url','Credential URL','url'),...order]},
  social_links: {label:'Social links',title:'platform',fields:[f('platform','Platform','text',true),f('url','Profile URL','url',true),...order]},
};

export function blankRecord(table, data) {
  const record = Object.fromEntries(sections[table].fields.map(({key,type,options})=>[key,
    type==='number' ? Math.max(-1,...data[table].map(x=>x.sort_order))+1 :
    type==='checkbox' ? false : type==='lines' ? [] : type==='color' ? '#5196fd' :
    type==='select' ? (key==='icon'?'Code2':options[0]) : type==='category' ? (data.skill_categories[0]?.id || '') : key==='mascot'?'📘':''
  ]));
  if(table==='profiles') record.id='main';
  return record;
}
