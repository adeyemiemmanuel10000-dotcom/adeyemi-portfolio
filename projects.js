const projects = [
  {name:'Woojer', website:'https://wellness.woojer.com/pages/mat', description:'E-commerce website redesign', type:'Web · E-commerce', link:'255052859/Woojer-Ecomerce-Website-Redesign', width:1920, height:1440, matte:'linear-gradient(to bottom,#010101 57.83%,#f5f5f5 79.2%)', image:'assets/woojer-poster.webp', parts:[], woojer:true},
  {name:'HarvestIQ', displayOrder:3, description:'AI-powered mobile app for farmers', type:'Mobile · AgriTech', link:'252132657/Harvest-IQ-Mobile-App-AI-powered-agritech-platform', width:1920, height:1440, matte:'#AEF1D0', image:'assets/harvest-poster.webp', parts:[], harvest:true},
  {name:'ALIX', displayOrder:2, website:'https://alix.com.ng/', description:'Service booking and verification platform', type:'Mobile · Marketplace', link:'251908617/Service-Booking-Platform-%28Alix%29', width:1920, height:1440, matte:'#F5F5F5', image:'assets/alix-v3-poster.webp', parts:[], alix:true},
  {name:'Microtube', description:'Watch, share and connect', type:'Mobile · Entertainment', link:'249938885/Microtube-Mobile-App', width:1920, height:1440, matte:'linear-gradient(180deg,#3e68c7,#344572)', image:'assets/micro-frame-one.webp', parts:[], micro:true},
  {name:'PurplePay', description:'Escrow and transaction dashboard', type:'Dashboard · Fintech', link:'252237395/Purplepay-Dashboard', width:2048, height:1365, matte:'linear-gradient(#fdfafe,#6c0ba9)', parts:[], purple:true},
  {name:'Paytech', description:'Trading and digital asset experience', type:'Mobile · Fintech', link:'255196725/Paytech-Fintech-and-Crypto-app-ui', width:2304, height:1707, matte:'linear-gradient(125deg,#7c1f21,#160707 75%)', image:'assets/paytech-two-poster.webp', parts:['pay-shutter','pay-title pay-title-one','pay-title pay-title-two','pay-title pay-title-three','pay-title pay-title-four','pay-card pay-white','pay-card pay-red','pay-press'], paytech:true},
  {name:'On Time Logistics', description:'Streamlined shipping experience', type:'Web · Logistics', link:'254789249/On-Time-Logistics', width:1638, height:2048, matte:'#e8e8e8', parts:['parcel-mask','parcel']},
  {name:'Timskill Agency', category:'Graphic Design', description:'Visual case study for a marketing agency', type:'Case study design', link:'255424015/Case-Study-Design-For-Timskill-Agency', width:1920, height:1873, matte:'#ffffff', image:'assets/timskill-poster.webp', parts:[], timskill:true},
  {name:'VIBE AFRICA', category:'Graphic Design', description:'Editorial magazine cover · The New Sound of Africa', type:'Graphic · Editorial', width:1448, height:2048, matte:'#11132c', parts:['magazine-clean','magazine-type magazine-masthead','magazine-type magazine-left-top','magazine-type magazine-left-bottom','magazine-type magazine-right-top','magazine-type magazine-right-bottom','magazine-type magazine-footer','magazine-type magazine-meta']},
  {name:'Unfold', category:'Graphic Design', additionalCategories:['UI/UX Design'], description:'App Store shot for social app', type:'Graphic · App Store', width:1444, height:815, matte:'#f3f3f3', image:'assets/unfold-app-store.webp', parts:[], featuredGraphic:true},
  {name:'BINCOM BANK', category:'Graphic Design', graphicOrder:2, description:'Proposed brand identity and print collateral collection', type:'Graphic · Brand identity', width:3000, height:2300, matte:'#f1f1ea', image:'assets/bincom-brand-collection.webp', artworkUrl:'/bincom-brand.html', parts:[], bincom:true}
];

function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function projectImage(p,i){return p.image||'assets/project-'+(i+1)+'.webp'}
function projectHref(p,i){return p.externalUrl||(p.link?'https://www.behance.net/gallery/'+p.link:(p.artworkUrl||projectImage(p,i)))}

// Keep original indices for project artwork, motion classes and preview links.
const orderedProjects=projects.map((p,i)=>({p,i,order:p.displayOrder??(i+1)}))
  .filter(({p})=>!p.hidden).sort((a,b)=>a.order-b.order);

// Use the same titles, destinations and order for the initial HTML and interactive grid.
function projectHeading(p,i,position){
  return '<a class="projecthead" href="'+escapeHTML(projectHref(p,i))+'" target="_blank" rel="noopener"><span>'+String(position+1).padStart(2,'0')+'</span><div><b>'+escapeHTML(p.name)+'</b><p>'+escapeHTML(p.description)+'</p></div><span>'+escapeHTML(p.type)+'</span><span>↗</span></a>';
}

if(typeof module !== 'undefined' && module.exports){
  module.exports={projects,orderedProjects,projectHeading,projectImage,projectHref,escapeHTML};
}
