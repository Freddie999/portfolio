import { projects } from './projects.mjs?v=chat-20261222';

export const email = 'frederick.abalo@icloud.com';
// `page` is the site path each chat answer links to.
export const knowledge = [
  { id: 'background', title: 'Background and experience', page: 'about/', tags: 'Frederick Freddie Abalo about biography Ghana Zipline experience career geospatial engineer mapping medical delivery flight planning spatial data review frontend backend web applications APIs React TypeScript Go Python databases',
    text: 'Frederick (Freddie) Abalo is a geospatial software engineer from Ghana, pursuing a Master of Urban Spatial Analytics at the University of Pennsylvania, with expected graduation in May 2027. He describes himself as a geospatial engineer with 8+ years of experience. From 2019 to 2026 he worked at Zipline on the maps behind its autonomous delivery network: he started as a GIS analyst making terrain models from drone imagery, went on to lead and mentor a 12-person GIS engineering team, and finished as Technical Lead for Maps Operations, building processing pipelines, object-detection models, and internal tools. Along the way he built web tools and backend services that let teams review spatial data, edit obstacles in 3D, and validate flight routes, working across React, TypeScript, Go, Python, and PostgreSQL/PostGIS. Before Zipline (2017–2019) he worked on surveying and GIS projects in Ghana. His undergraduate degree is a BSc in Geomatic Engineering from the University of Mines and Technology. Employer code and operational datasets are private.' },
  { id: 'experience', title: 'Roles and experience', page: 'about/', tags: 'experience career resume roles jobs titles history years manager management lead leader leadership team mentor Zipline Technical Lead Maps Operations Location Engineering GIS Analyst Rwanda Ghana UAV drone DEM DSM LiDAR YOLO Prefect AWS Kubernetes Spatial Hub',
    text: 'He has 8+ years of experience building mapping, spatial analytics, and operational geospatial systems, and describes himself as a geospatial engineer working on maps and spatial analytics. At Zipline: Technical Lead, Maps Operations (Sep 2024–Aug 2026, Kigali, Rwanda), where he built Python/Prefect workflows for geospatial processing, data validation, and object detection and segmentation on satellite and UAV imagery; fine-tuned a YOLO model for obstacle detection and checked its results in Weights & Biases before it fed route planning; developed Spatial Hub, an internal application with APIs for submitting, monitoring, and reviewing processing jobs; and designed PostGIS models and GeoJSON exports, supporting AWS/Kubernetes monitoring and incident response. Manager, Maps Location Engineering (Sep 2022–Aug 2024, remote and Accra, Ghana), where he led and mentored a 12-person GIS engineering team, supported deployment of 2,000+ autonomous delivery routes across seven countries, coordinated UAV survey, satellite-imagery (including Maxar), and GPS equipment vendors, and introduced training that contributed to a 30% increase in project completion rates. GIS Analyst, Spatial Planning Global Operations (Jul 2019–Aug 2022), where he generated 3,000+ DEMs/DSMs from UAV imagery for terrain modeling and path planning, validated delivery routes against terrain, risk, and operational constraints, led GPS/RTK GNSS collection for distribution-center placement, and built site-suitability and population-coverage tools across 50+ prospective markets. Before Zipline (2017–2019, Ghana) he worked with Grit Consult, BMA Engineering, and the University of Ghana CERSGIS on cadastral and topographic surveys, mapped 1,000+ farms with handheld GPS, and built satellite-imagery review workflows covering 3,000+ locations in 11 months. Other tools he has used: SQL, QGIS, Pix4D, OpenDroneMap, LiDAR/PDAL, Google Earth Engine, GitHub Actions.' },
  { id: 'toolkit', title: 'Tools and methods', page: 'about/', tags: 'skills tools toolkit tech stack technologies languages frameworks programming coding Go Python SQL FastAPI PostgreSQL PostGIS Prefect Docker AWS Kubernetes GitHub Actions React JavaScript TypeScript Leaflet Mapbox Cesium QGIS GeoPandas GDAL Pix4D OpenDroneMap LiDAR PDAL DEM DSM RTK GNSS GPS Google Earth Engine R tidyverse tidycensus Quarto PyTorch YOLO Weights Biases',
    text: 'Backend and data: Python, SQL, Go, FastAPI, PostgreSQL/PostGIS, Prefect, Docker, AWS, Kubernetes, GitHub Actions. Mapping and interfaces: React, JavaScript/TypeScript, Leaflet, Mapbox GL, Cesium, QGIS, GeoPandas, GDAL. Drone imagery, terrain and surveys: Pix4D, OpenDroneMap, LiDAR/PDAL, DEMs/DSMs, RTK GNSS, Google Earth Engine. Analysis and machine learning: R, tidyverse, tidycensus, Quarto, PyTorch, YOLO, Weights & Biases, remote sensing. This is a general list: the site doesn’t say where he used each tool unless another entry names it.' },
  { id: 'geomersive', title: 'Geomersive', page: 'about/', tags: 'Geomersive company founder business work typescript catalog tiles',
    text: 'Frederick owns Geomersive and works on its spatial-data application: dataset/product catalogs, PostGIS-backed metadata, upload workflows, mapping viewers, and processing workers. The main application is private and under development. The public tile-utility library is a small mapping code example, not a complete tile service.' },
  { id: 'contact', title: 'Contact', page: 'contact/', tags: 'contact email hire hiring recruiter available salary phone resume cv linkedin collaboration opportunities',
    text: `Contact Frederick at ${email} or through LinkedIn. His interests include geospatial software, mapping infrastructure, and backend engineering. His portfolio does not document salary expectations, current availability, work authorization, or a résumé file. Ask him directly about roles and collaboration.` },
  ...projects.map(p => ({ id: p.id, title: p.title, page: `work/${p.id}/`, tags: [p.domain, ...p.tools, p.type, p.title, p.id].join(' '), text: `${p.type}. Tools: ${p.tools.join(', ')}. ${p.question} ${p.summary} ${p.approach} ${p.result} Limits: ${p.limit} Contribution: ${p.role}` }))
];
const stop = new Set('a an and are as at be can could do does for from he her his how i in is it me my of on or s show tell that the their them there these they this to use uses was what which who with work you your about projects project please'.split(' '));
const aliases = { classification: ['classifier', 'cnn'], limitations: ['limits'], accurate: ['accuracy'], ai: ['cnn', 'pytorch', 'classification'], ml: ['cnn', 'pytorch'], neural: ['cnn'], satellite: ['eurosat', 'land'], imagery: ['eurosat'], coding: ['python', 'javascript'], js: ['javascript'], postgres: ['postgis'], school: ['pennsylvania'], study: ['academic'], education: ['pennsylvania'], job: ['career', 'hiring'], drone: ['blood', 'zipline'], blood: ['shortcut'], compare: ['comparison'] };
export function retrieve(question, limit = 3) {
  if (/\b(flight planning|mapping tools|spatial.data review)\b/i.test(question)) return knowledge.filter(d => d.id === 'background').map(d => ({...d, score: 100}));
  if (/poverty.predict|predict.*poverty|ppa.*(?:4|four)|public policy analytics.*(?:4|four)/i.test(question)) return knowledge.filter(d => d.id === 'poverty-prediction').map(d => ({...d, score: 100}));
  const namedProjects = [
    ['drone-obstacles', /drone|obstacle|deformable|detr|light.mast|lightning.rod|transmission.tower|nearmap|shadow.based.height|heights?.from.shadows/i],
    ['land-cover-segmentation', /segmentation|u.net|naip|bare.earth|homework\s*6|assignment\s*6/i],
    ['shadow-simulation', /shadow|shade|pycuda|ray.casting/i],
    ['healthcare-access', /healthcare|health care|health centres|health centers|health posts|walking time|pmtiles|\bh3\b/i],
    ['land-cover', /eurosat|land.cover|landscape|satellite|classifier|classification|cnn/i],
    ['blood-shortcut', /blood|shortcut|ruli|drone delivery|medical.delivery/i],
    ['terrain-explorer', /terrain|elevation|ascent|route explorer/i],
    ['poverty-prediction', /poverty.predict|predict.*poverty|feature engineering|ppa.*(?:4|four)|public policy analytics.*(?:4|four)/i],
    ['poverty-change', /poverty|acs|sampling uncertainty/i],
    ['housing-values', /housing|house values|house prices|regression/i],
    ['assembly-connect', /assembly.connect|engagement.project|community.report|civic|blocked.drain|uncollected.waste|drain.cover|firebase|firestore|\bvue\b/i],
    ['spatial-api', /validation api|spatial.api|geojson validation|fastapi/i]
  ].filter(([, pattern]) => pattern.test(question)).map(([id]) => id);
  if (namedProjects.length) return knowledge.filter(d => namedProjects.includes(d.id)).map(d => ({...d, score: 100})).slice(0, limit);
  const raw = question.toLowerCase().match(/[a-z0-9]+/g) || [];
  const terms = [...new Set(raw.filter(w => !stop.has(w) && w.length > 1))];
  const expanded = [...new Set(terms.flatMap(w => [w, ...(aliases[w] || [])]))];
  if (!expanded.length) return [];
  return knowledge.map(doc => {
    const tags = `${doc.title} ${doc.tags}`.toLowerCase();
    const text = doc.text.toLowerCase();
    const tagWords = new Set(tags.match(/[a-z0-9]+/g) || []);
    const textWords = new Set(text.match(/[a-z0-9]+/g) || []);
    let score = expanded.reduce((s, term) => s + (tagWords.has(term) ? 4 : textWords.has(term) ? 1 : 0), 0);
    if (/\b(zipline|ghana|education|penn|background|experience|frederick|freddie)\b/i.test(question) && doc.id === 'background') score += 8;
    if (/\b(contact|email|hire|hiring|salary|availability|linkedin)\b/i.test(question) && doc.id === 'contact') score += 10;
    return { ...doc, score };
  }).filter(d => d.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}
// Short answers written in advance. They cover small talk and questions the site
// deliberately leaves to Freddie, and they stand in whenever the AI is unavailable.
const askFreddie = what => ({ text: `The site doesn’t cover ${what}. Freddie is the right person to ask: ${email}.`, ids: ['contact'] });
export function fixedAnswer(question) {
  const q = question.trim();
  if (/^(hi|hiya|hello|hey|yo|good (morning|afternoon|evening))( there| freddie)?[\s!.,?]*$/i.test(q)) return { text: 'Hi! Ask me about Freddie’s projects, his work at Zipline, or the tools he uses.', ids: [] };
  if (/^(thanks|thank you|thx|cheers|great|cool|ok|okay|bye|goodbye)( so much| a lot)?[\s!.]*$/i.test(q)) return { text: `You’re welcome. If you’d like to talk to Freddie, email ${email}.`, ids: ['contact'] };
  if (/\b(visas?|sponsorship|h-?1b|green card|citizen(ship)?|work (authori[sz]ation|permit)|(authori[sz]ed|eligible|allowed|legally) to work)\b|\bwork (legally )?in (the )?(us|u\.s\.?|usa|united states|america|uk|canada|europe)\b|\bsponsor\b/i.test(q) || /\b(OPT|CPT)\b/.test(q)) return askFreddie('work authorization');
  if (/\b(salary|compensation|day rate|hourly rate|desired pay|pay (range|expectations?))\b/i.test(q)) return askFreddie('pay');
  // Lists of projects by tool come straight from the project records, so they are always complete.
  const tool = [...new Set(projects.flatMap(p => p.tools))].find(t => matches(t, q));
  if (tool && /\bprojects?\b/i.test(q) && /\b(which|what|use[sd]?|using|with|built)\b/i.test(q)) {
    const using = projects.filter(p => p.tools.includes(tool));
    return { text: `Projects that use ${tool}:\n${using.map(p => `• ${p.title}`).join('\n')}`, ids: using.slice(0, 3).map(p => p.id) };
  }
  return null;
}
const matches = (term, text) => new RegExp(`(^|[^A-Za-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^A-Za-z0-9])`, term.length < 3 ? '' : 'i').test(text);
function shortText(doc) {
  const project = projects.find(p => p.id === doc.id);
  if (doc.id === 'toolkit') return savedAnswer('tools').text;
  if (doc.id === 'experience') return savedAnswer('Zipline').text;
  return project ? project.summary : doc.text.split(/(?<=\.)\s+(?=[A-Z])/).slice(0, 3).join(' ');
}
export function savedAnswer(question) {
  const fixed = fixedAnswer(question);
  if (fixed) return fixed;
  if (/\b(best|strongest|favou?rite|top|impressive|start with|look at first|see first|recommend)\b/i.test(question)) return { text: `The site features “${projects[0].title}” first. ${projects[0].summary}`, ids: [projects[0].id] };
  if (/\b(led|lead|leader(ship)?|managed?|manager|management|mentor\w*)\b/i.test(question)) return { text: 'Yes. From 2022 to 2024 he was Manager, Maps Location Engineering at Zipline, where he led and mentored a 12-person GIS engineering team that supported 2,000+ autonomous delivery routes across seven countries. He was then Technical Lead, Maps Operations until August 2026.', ids: ['experience'] };
  if (/\bzipline\b/i.test(question)) return { text: 'He spent 2019 to 2026 at Zipline: GIS Analyst, then Manager, Maps Location Engineering (leading a 12-person GIS team), then Technical Lead, Maps Operations. He built geospatial processing and object-detection workflows, an internal app called Spatial Hub, and tools for planning and validating delivery routes.', ids: ['experience', 'background'] };
  if (/\b(how many years|years of experience|how long has he|how experienced|seniority|senior)\b/i.test(question)) return { text: 'He has 8+ years of experience in mapping, spatial analytics, and geospatial systems, including 2019 to 2026 at Zipline.', ids: ['experience'] };
  if (/\b(study|studied|degree|education|university|school|graduat\w*|masters?|penn|upenn|gpa)\b/i.test(question)) return { text: 'He is pursuing a Master of Urban Spatial Analytics at the University of Pennsylvania, with expected graduation in May 2027. His undergraduate degree is a BSc in Geomatic Engineering from the University of Mines and Technology in Ghana.', ids: ['background'] };
  if (/\b(code|source|repo|repositor(y|ies)|github)\b/i.test(question)) return { text: 'Each project page links to its code or its source and methods. Code from his work at Zipline is private.', ids: [] };
  if (/\b(contact|email|reach|hire|hiring|available|availability|open to|r[ée]sum[ée]|cv|linkedin|start date)\b/i.test(question)) return { text: `Email ${email} or message him on LinkedIn. The site doesn’t list his availability or a résumé, so ask him directly.`, ids: ['contact'] };
  if (/\b(stack|skills?|technolog(y|ies)|tools?|languages?|frameworks?)\b/i.test(question) && !/zipline/i.test(question)) return { text: knowledge.find(d => d.id === 'toolkit').text.split(' This is a general list')[0], ids: ['toolkit'] };
  const listed = text => text.split(/[,:;.]\s*|\s+and\s+/).map(t => t.trim()).filter(t => /^[A-Z][\w/ .+-]*$/.test(t) && t.length < 25);
  const doc = id => knowledge.find(d => d.id === id).text;
  const named = [...listed(doc('toolkit')), ...listed(doc('experience').split('Other tools he has used:')[1])].find(t => matches(t, question));
  if (named && /\b(know|knows|use|used|uses|experience|familiar|work(ed)? with|skills?)\b/i.test(question)) return { text: `Yes, ${named} is on his list of tools.${matches(named, doc('experience').split('Before Zipline')[0]) ? ' He used it at Zipline.' : ''}`, ids: ['toolkit'] };
  const found = retrieve(question).filter(d => d.score >= 4).slice(0, 1);
  if (found.length) return { text: shortText(found[0]), ids: [found[0].id] };
  return { text: `I don’t have a saved answer for that. Try a project name, Zipline, or his tools, or email Freddie at ${email}.`, ids: [] };
}
