import { doctors } from '../data/mockData';

const catalog = [
  { ...doctors[0], city:'تهران', clinic:'کلینیک مهر', priceValue:450000, score:4.9, next:'امروز، ۱۶:۳۰', modes:['حضوری','آنلاین'], specialtyKey:'قلب و عروق' },
  { ...doctors[1], city:'تهران', clinic:'مرکز سلامت آریا', priceValue:380000, score:4.8, next:'امروز، ۱۷:۰۰', modes:['حضوری'], specialtyKey:'پوست و مو' },
  { ...doctors[2], city:'هامبورگ', clinic:'مرکز پزشکی اشکان', priceValue:520000, score:5, next:'فردا، ۱۰:۰۰', modes:['حضوری','آنلاین'], specialtyKey:'مغز و اعصاب' },
  { id:4, name:'دکتر نیما فرهمند', specialty:'متخصص قلب و عروق', specialtyKey:'قلب و عروق', city:'هامبورگ', clinic:'کلینیک مهر', priceValue:420000, score:4.7, reviews:73, experience:'۸ سال تجربه', initials:'ن‌ف', color:'blue', next:'فردا، ۱۲:۰۰', modes:['آنلاین'] },
  { id:5, name:'دکتر لیلا کریمی', specialty:'متخصص پوست و مو', specialtyKey:'پوست و مو', city:'تهران', clinic:'کلینیک سپید', priceValue:480000, score:4.9, reviews:154, experience:'۱۱ سال تجربه', initials:'ل‌ک', color:'rose', next:'پس‌فردا، ۰۹:۳۰', modes:['حضوری','آنلاین'] },
];

export function getRecommendationOptions() {
  return {
    specialties: ['قلب و عروق','پوست و مو','مغز و اعصاب','کودکان','چشم پزشکی','ارتوپدی','مشاوره عمومی'],
    cities: ['همه شهرها','تهران','هامبورگ'],
    modes: ['بدون ترجیح','حضوری','آنلاین'],
    budgets: [{label:'بدون محدودیت',value:1000000},{label:'تا ۴۰۰ هزار تومان',value:400000},{label:'تا ۴۵۰ هزار تومان',value:450000},{label:'تا ۵۰۰ هزار تومان',value:500000}]
  };
}

export function recommendDoctors(preferences) {
  const { specialty, city, mode, budget, priority } = preferences;
  return catalog.filter(d => (!specialty || d.specialtyKey === specialty) && (!city || city === 'همه شهرها' || d.city === city) && (!mode || mode === 'بدون ترجیح' || d.modes.includes(mode)) && d.priceValue <= Number(budget || 1000000)).map(d => {
    const factors = {
      specialty: specialty && d.specialtyKey === specialty ? 40 : 0,
      location: city && city !== 'همه شهرها' && d.city === city ? 20 : city === 'همه شهرها' ? 10 : 0,
      budget: Math.max(0, 20 - Math.round(d.priceValue / Math.max(1, Number(budget || 1000000)) * 20)),
      mode: mode && mode !== 'بدون ترجیح' && d.modes.includes(mode) ? 10 : mode === 'بدون ترجیح' ? 5 : 0,
      quality: Math.round(d.score * 2)
    };
    const priorityBonus = priority === 'rating' ? Math.round(d.score * 2) : priority === 'price' ? Math.max(0, 10 - Math.round(d.priceValue / 100000)) : priority === 'availability' ? 8 : 0;
    const reasons = [];
    if (specialty && d.specialtyKey === specialty) reasons.push('تطابق تخصص انتخابی');
    if (city && city !== 'همه شهرها' && d.city === city) reasons.push('در شهر موردنظر شما');
    if (mode && mode !== 'بدون ترجیح' && d.modes.includes(mode)) reasons.push(`ارائه ویزیت ${mode}`);
    reasons.push('در محدوده بودجه انتخابی');
    if (d.score >= 4.8) reasons.push('امتیاز بالای کاربران');
    return { ...d, matchScore: Math.min(100, Object.values(factors).reduce((a,b)=>a+b,0) + priorityBonus), reasons };
  }).sort((a,b) => b.matchScore-a.matchScore);
}

export function saveRecommendationPreferences(preferences) {
  try { localStorage.setItem('ashkan-med:recommendation-preferences', JSON.stringify(preferences)); } catch {}
}
export function loadRecommendationPreferences() {
  try { return JSON.parse(localStorage.getItem('ashkan-med:recommendation-preferences') || 'null'); } catch { return null; }
}
