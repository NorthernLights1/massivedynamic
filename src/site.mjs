export const SITE = "https://massivedynamic.dev";
export const PHONE = "+251966923563";
export const PHONE_LABEL = "+251 966 923 563";
export const WHATSAPP = "https://wa.me/251966923563";
export const TELEGRAM = "https://t.me/+251966923563"; // opens a chat only if that Telegram account lets people find it by number
export const EMAIL = "temesgen.gebrekidan@massivedynamic.dev";

// Form choices. The key is what the form sends; change the labels freely.
export const SERVICES = {
  custom: { en: "Custom software", am: "ለድርጅትዎ የሚሠራ ሶፍትዌር" },
  erp: { en: "ERP or other ready-made system", am: "ERP ወይም ሌላ ዝግጁ ሲስተም" },
  integration: { en: "Connecting systems we already have", am: "ያሉንን ሲስተሞች ማገናኘት" },
  ai: { en: "Adding AI to our systems", am: "AI ወደ ሲስተሞቻችን ማስገባት" },
  cloud: { en: "Cloud and IT support", am: "ክላውድ እና የአይቲ ድጋፍ" },
  unsure: { en: "Not sure yet", am: "ገና አልወሰንኩም" },
};

export const BUDGETS = {
  unsure: { en: "Not sure yet", am: "ገና አልወሰንኩም" },
  s: { en: "Under 100,000 birr", am: "ከ100,000 ብር በታች" },
  m: { en: "100,000 to 500,000 birr", am: "ከ100,000 እስከ 500,000 ብር" },
  l: { en: "500,000 to 2 million birr", am: "ከ500,000 እስከ 2 ሚሊዮን ብር" },
  xl: { en: "Over 2 million birr", am: "ከ2 ሚሊዮን ብር በላይ" },
};

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
