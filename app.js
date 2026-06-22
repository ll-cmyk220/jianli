const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const revisionTemplate = $("#revisionTemplate");

const keywordGroups = {
  ai: ["AI", "大模型", "LLM", "AIGC", "Prompt", "RAG", "Agent", "智能体", "知识库", "智能客服"],
  product: ["产品", "需求", "PRD", "原型", "用户", "竞品", "路线图", "版本", "SaaS", "B端"],
  research: ["用户研究", "访谈", "问卷", "可用性", "洞察", "体验", "调研", "画像", "旅程"],
  data: ["数据", "SQL", "指标", "分析", "A/B", "BI", "可视化", "Python", "转化", "留存"],
  operation: ["运营", "增长", "内容", "社群", "活动", "投放", "NPS", "转化", "留存"],
  education: ["教育", "课程", "教研", "学习", "培训", "知识", "题库", "教学"],
  management: ["协作", "项目管理", "跨部门", "推进", "Owner", "复盘", "沟通", "交付"]
};

const roleCatalog = [
  {
    id: "ai-pm",
    title: "AI 产品经理",
    tags: ["ai", "product", "data", "management"],
    industries: ["ai", "enterprise"],
    riasec: ["investigative", "enterprising", "conventional"],
    level: "high",
    matchedSkills: ["AI / 大模型", "产品设计", "数据分析", "项目管理"],
    gaps: ["补充 AI 产品案例", "强化指标体系"],
    keywords: ["AI 产品经理", "大模型产品", "RAG 产品", "AI Agent 产品"],
    reason: "适合能把需求、AI 能力和业务指标连接起来的人。"
  },
  {
    id: "user-research",
    title: "用户研究",
    tags: ["research", "product"],
    industries: ["consumer", "education", "enterprise"],
    riasec: ["social", "investigative", "artistic"],
    level: "growth",
    matchedSkills: ["用户研究", "产品设计", "内容表达"],
    gaps: ["补充研究方法作品集", "沉淀访谈报告"],
    keywords: ["用户研究", "用户体验研究", "UX Researcher", "产品研究"],
    reason: "适合擅长访谈、洞察、体验问题拆解和结构化表达的人。"
  },
  {
    id: "data-analyst",
    title: "数据分析",
    tags: ["data", "product"],
    industries: ["ai", "consumer", "enterprise"],
    riasec: ["investigative", "conventional", "realistic"],
    level: "growth",
    matchedSkills: ["数据分析", "项目管理"],
    gaps: ["提升 SQL/Python 熟练度", "补充业务分析案例"],
    keywords: ["数据分析师", "商业分析", "BI 分析", "产品数据分析"],
    reason: "适合能用指标、SQL 和业务问题形成判断的人。"
  },
  {
    id: "ai-ops",
    title: "AI 应用运营",
    tags: ["ai", "operation", "data"],
    industries: ["ai", "education", "consumer"],
    riasec: ["enterprising", "social", "artistic"],
    level: "high",
    matchedSkills: ["AI / 大模型", "内容表达", "数据分析"],
    gaps: ["补充增长或转化指标", "沉淀 AI 工作流案例"],
    keywords: ["AI 运营", "AI 应用运营", "智能体运营", "AIGC 运营"],
    reason: "适合既懂内容/用户运营，又能把 AI 工具落到流程里的人。"
  },
  {
    id: "edu-tech",
    title: "教育科技产品",
    tags: ["education", "product", "ai"],
    industries: ["education", "ai"],
    riasec: ["social", "investigative", "artistic"],
    level: "explore",
    matchedSkills: ["教育/心理学背景", "产品设计", "内容表达"],
    gaps: ["补充教育场景案例", "了解学习产品指标"],
    keywords: ["教育产品经理", "AI 教育产品", "学习平台产品", "教研产品"],
    reason: "适合有学习场景、内容结构化或教育产品理解的人。"
  },
  {
    id: "product-ops",
    title: "产品运营",
    tags: ["operation", "product", "data"],
    industries: ["consumer", "enterprise", "education"],
    riasec: ["enterprising", "social", "conventional"],
    level: "high",
    matchedSkills: ["项目管理", "数据分析", "内容表达"],
    gaps: ["补充活动/转化案例"],
    keywords: ["产品运营", "用户运营", "增长运营", "B 端产品运营"],
    reason: "适合把用户反馈、内容策略和产品迭代串起来推进的人。"
  },
  {
    id: "project-manager",
    title: "项目经理 / PMO",
    tags: ["management", "product"],
    industries: ["enterprise", "ai", "education"],
    riasec: ["conventional", "enterprising", "social"],
    level: "explore",
    matchedSkills: ["项目管理", "沟通协作"],
    gaps: ["补充流程管理工具经验", "强化风险管理案例"],
    keywords: ["项目经理", "PMO", "交付项目经理", "AI 项目经理"],
    reason: "适合偏结构化、能协调多方资源并稳定交付的人。"
  }
];

const riasecDimensions = {
  realistic: { code: "R", name: "现实型", desc: "动手、工具、实操、设备", fit: ["测试工程师", "硬件/设备支持", "实施顾问"], avoid: ["高度抽象且长期无反馈的纯策略岗位"] },
  investigative: { code: "I", name: "研究型", desc: "分析、研究、数据、技术", fit: ["数据分析", "AI 产品经理", "用户研究"], avoid: ["纯重复执行、缺少分析空间的岗位"] },
  artistic: { code: "A", name: "艺术型", desc: "创意、表达、设计、内容", fit: ["内容策划", "体验设计", "AIGC 创意运营"], avoid: ["规则极死、表达空间很小的岗位"] },
  social: { code: "S", name: "社会型", desc: "帮助、沟通、教育、咨询", fit: ["用户研究", "教育产品", "客户成功"], avoid: ["长期独立作业且很少接触人的岗位"] },
  enterprising: { code: "E", name: "企业型", desc: "影响、说服、管理、商业", fit: ["产品运营", "商业化产品", "项目经理"], avoid: ["缺少目标感和影响力空间的后台岗位"] },
  conventional: { code: "C", name: "常规型", desc: "秩序、流程、规范、数据整理", fit: ["PMO", "运营管理", "数据治理"], avoid: ["高度混乱且边界长期不清的早期岗位"] }
};

const riasecQuestions = [
  ["realistic", "我喜欢把工具、系统或设备真正调试到可用。"],
  ["realistic", "我愿意处理具体操作流程，而不是只停留在概念讨论。"],
  ["realistic", "我对产品背后的技术实现、设备或实操细节感兴趣。"],
  ["realistic", "我喜欢通过动手试验来判断方案是否可行。"],
  ["realistic", "我能接受现场支持、实施落地或排查问题的工作。"],
  ["realistic", "我享受把复杂任务拆成可执行步骤并亲自验证。"],
  ["investigative", "我喜欢分析数据、资料或用户反馈里的规律。"],
  ["investigative", "遇到问题时，我会先追问原因和证据。"],
  ["investigative", "我愿意学习新技术、新模型或新的分析方法。"],
  ["investigative", "我喜欢做研究、竞品分析、行业拆解或指标复盘。"],
  ["investigative", "我能长时间专注在一个复杂问题上。"],
  ["investigative", "我希望工作中有足够的思考和判断空间。"],
  ["artistic", "我喜欢写作、表达、设计或内容创作。"],
  ["artistic", "我愿意尝试不止一种表达方案，直到它更打动人。"],
  ["artistic", "我对界面、文案、故事、视觉或体验细节敏感。"],
  ["artistic", "我喜欢把抽象想法变成可感知的作品。"],
  ["artistic", "比起完全按模板执行，我更喜欢有创意空间的任务。"],
  ["artistic", "我享受整理观点并用清晰、有吸引力的方式呈现。"],
  ["social", "我喜欢倾听他人的需求、困惑和真实动机。"],
  ["social", "我愿意通过沟通帮助别人解决问题。"],
  ["social", "我对教育、咨询、用户访谈或客户成功类工作有兴趣。"],
  ["social", "团队协作和跨部门沟通会让我更有动力。"],
  ["social", "我擅长把复杂信息解释给不同背景的人。"],
  ["social", "我希望工作结果能直接改善他人的体验。"],
  ["enterprising", "我喜欢设定目标并推动别人一起达成。"],
  ["enterprising", "我愿意承担结果压力，并影响决策。"],
  ["enterprising", "商业化、增长、销售线索或资源争取会让我兴奋。"],
  ["enterprising", "我喜欢在不确定环境里推进事情。"],
  ["enterprising", "我愿意展示观点、说服他人或主持讨论。"],
  ["enterprising", "我对管理、策略、谈判或业务拓展有兴趣。"],
  ["conventional", "我喜欢清晰流程、明确标准和稳定节奏。"],
  ["conventional", "我愿意整理数据、文档、表格或知识库。"],
  ["conventional", "我重视准确性、规范性和可复用的方法。"],
  ["conventional", "我适合维护项目计划、进度、风险和交付物。"],
  ["conventional", "面对混乱信息，我会自然地分类、编号和归档。"],
  ["conventional", "我希望工作职责边界相对明确、可衡量。"]
].map(([dimension, text], index) => ({ id: `q${index + 1}`, dimension, text }));

const advisorQuestions = [
  { key: "careerInterest", prompt: "你最近做哪些事情会比较有兴致？可以是学习、项目、工作任务或生活里的活动。", dimensions: ["investigative", "artistic", "social"] },
  { key: "workPreference", prompt: "你更喜欢结构清晰的任务、探索型任务，还是需要大量沟通推进的任务？为什么？", dimensions: ["conventional", "enterprising", "social"] },
  { key: "skillStrengths", prompt: "你觉得自己最能拿得出手的 2-3 项能力是什么？请尽量具体。", dimensions: ["investigative", "enterprising", "artistic"] },
  { key: "avoidTasks", prompt: "哪些工作内容会明显消耗你，或者你不希望长期做？", dimensions: ["realistic", "conventional"] },
  { key: "preferredIndustries", prompt: "你对哪些行业或业务场景更有兴趣？比如 AI、教育、消费、企业服务等。", dimensions: ["social", "investigative"] },
  { key: "intensity", prompt: "你能接受怎样的工作强度和不确定性？更偏稳定、成长、收入、自由度还是影响力？", dimensions: ["enterprising", "conventional"] },
  { key: "target", prompt: "如果现在给你推荐 3 个方向，你最希望它们更偏产品、分析、研究、运营、内容、项目管理中的哪几个？", dimensions: ["investigative", "enterprising", "social", "artistic"] }
];

const fieldLabels = {
  name: "姓名",
  contact: "电话：13000000000 / 邮箱：yourname@example.com",
  target: "目标岗位",
  summary: "具备良好的业务理解、协作推进和结果交付能力，能围绕岗位目标持续学习并完成落地。",
  skills: "需求分析、数据分析、用户访谈、项目协作、AI 工具应用、结构化表达",
  jdFit: "采纳 JD 匹配建议后自动填入。",
  education: "XX 大学 | XX 专业 | 20XX.XX-20XX.XX",
  internships: "XX 公司 | 产品/运营/分析经历 | 20XX.XX-20XX.XX | 负责需求梳理、数据分析与跨团队推进",
  projects: "围绕目标岗位补充 1-2 个最相关的项目经历。"
};

const samples = {
  resume: `张三
电话：138-0000-0000 | 邮箱：demo@example.com

3 年互联网产品经验，负责过 B 端协同工具和数据看板，熟悉需求分析、用户访谈、PRD、项目推进和数据复盘。
项目：主导企业工单系统改版，梳理 12 条核心流程，协调前后端上线，工单处理时长下降 28%。
项目：搭建运营数据仪表盘，使用 SQL 分析留存和转化，支持销售团队制定客户分层策略。
技能：Axure、Figma、SQL、Python 基础、用户访谈、竞品分析、项目管理、Prompt、RAG 基础
教育经历：XX 大学 市场营销 本科`,
  jd: `AI 产品经理
职责：
1. 负责企业知识库与智能问答产品的需求分析、PRD 编写、原型设计和版本迭代。
2. 与算法、前端、后端、运营团队协作，推进 RAG、Prompt 优化和用户反馈闭环。
3. 建立核心指标，包括激活率、问题解决率、留存和商业化转化。
要求：
3 年以上产品或项目经验，熟悉 SaaS 或 B 端业务，具备数据分析能力，了解大模型应用落地。有 AI Agent、知识库、RAG 或智能客服经验加分。`
};

const builtInTemplates = [
  { id: "college", name: "清爽单列", accent: "#0faaa7", render: renderResumeTemplate },
  { id: "blue", name: "简洁蓝绿", accent: "#2563eb", render: renderResumeTemplate }
];

const state = {
  originalResume: "",
  resumeProfile: null,
  testResult: null,
  careerProfile: createEmptyCareerProfile(),
  questionPage: 0,
  questionnaireAnswers: {},
  advisorStep: 0,
  advisorModeStarted: false,
  advisorAnswers: [],
  jobs: [],
  selectedJobIds: new Set(),
  suggestions: [],
  accepted: new Set(),
  skipped: new Set(),
  showAllSuggestions: false,
  versions: [],
  activeTemplateId: "college",
  uploadedFileName: "resume"
};

function createEmptyCareerProfile() {
  return {
    riasecScores: {
      realistic: 0,
      investigative: 0,
      artistic: 0,
      social: 0,
      enterprising: 0,
      conventional: 0
    },
    riasecCode: "",
    workValues: {
      stability: 0,
      growth: 0,
      income: 0,
      autonomy: 0,
      impact: 0,
      workLifeBalance: 0
    },
    skillStrengths: [],
    avoidTasks: [],
    preferredIndustries: [],
    recommendedRoles: [],
    searchKeywords: []
  };
}

function normalize(text) {
  return String(text || "").toLowerCase();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function uniq(items) {
  return [...new Set(items.map((item) => String(item || "").trim()).filter(Boolean))];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getLines(text) {
  return String(text || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function findLine(lines, patterns) {
  return lines.find((line) => patterns.some((pattern) => line.includes(pattern))) || "";
}

function collectSectionLike(lines, patterns, limit = 6) {
  return uniq(lines.filter((line) => patterns.some((word) => line.includes(word))).slice(0, limit));
}

function collectKeywords(text) {
  const hits = new Set();
  Object.values(keywordGroups).flat().forEach((word) => {
    if (normalize(text).includes(word.toLowerCase())) hits.add(word);
  });
  return [...hits];
}

function detectSignals(text) {
  return Object.entries(keywordGroups)
    .map(([group, words]) => ({
      group,
      hits: words.filter((word) => normalize(text).includes(word.toLowerCase())).length,
      words: words.filter((word) => normalize(text).includes(word.toLowerCase()))
    }))
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits);
}

function parseResume(text) {
  const lines = getLines(text);
  const name = lines[0] && !/[：:|｜]/.test(lines[0]) ? lines[0] : fieldLabels.name;
  const contact = findLine(lines, ["电话", "手机", "邮箱", "@", "微信"]) || fieldLabels.contact;
  const skillLine = findLine(lines, ["技能", "工具", "技术栈"]);
  const projectLines = collectSectionLike(lines, ["项目", "主导", "负责", "搭建", "推进", "上线", "指标", "转化", "留存"], 8);
  const experienceLines = collectSectionLike(lines, ["公司", "实习", "工作", "产品", "运营", "分析", "经理"], 6);
  const education = collectSectionLike(lines, ["大学", "学院", "本科", "硕士", "专业", "学位", "教育"], 4);
  const keywords = collectKeywords(text);
  const signals = detectSignals(text);
  const hasMetric = /(\d+%|\d+\.?\d*\s*(人|次|万|小时|天|条|个|元|k|K))/.test(text);
  const strengths = uniq([
    signals[0]?.group === "ai" ? "AI 工具/大模型理解" : "",
    signals.some((item) => item.group === "product") ? "产品需求与项目推进" : "",
    signals.some((item) => item.group === "data") ? "数据分析与指标意识" : "",
    hasMetric ? "有量化结果" : "",
    projectLines.length ? "有项目证据" : ""
  ]);
  const weaknesses = uniq([
    keywords.length < 6 ? "岗位关键词覆盖不足" : "",
    !hasMetric ? "项目成果缺少量化指标" : "",
    !signals.some((item) => item.group === "ai") ? "AI 场景证据偏弱" : "",
    projectLines.length < 2 ? "可展示项目数量偏少" : ""
  ]);
  const summary = lines.find((line) => line !== name && line !== contact && line !== skillLine && !education.includes(line)) || fieldLabels.summary;

  return {
    name,
    contact,
    target: $("#targetKeyword").value.trim() || fieldLabels.target,
    summary,
    skills: skillLine ? skillLine.replace(/^技能[：:\s]*/, "") : fieldLabels.skills,
    skillsList: skillLine ? [skillLine.replace(/^技能[：:\s]*/, "")] : [fieldLabels.skills],
    education: education.length ? education : [fieldLabels.education],
    internships: experienceLines.length ? experienceLines : [fieldLabels.internships],
    projects: projectLines.length ? projectLines : [fieldLabels.projects],
    strengths: strengths.length ? strengths : ["结构化表达", "学习迁移能力"],
    weaknesses: weaknesses.length ? weaknesses : ["需要继续补充更贴合 JD 的证据"],
    keywords,
    jdFit: "",
    raw: text
  };
}

function getRiasecRanking(scores = state.careerProfile.riasecScores) {
  return Object.entries(scores).sort((a, b) => b[1] - a[1]);
}

function buildRiasecCode(scores = state.careerProfile.riasecScores) {
  if (!Object.values(scores).some((score) => score > 0)) return "";
  return getRiasecRanking(scores).slice(0, 3).map(([key]) => riasecDimensions[key].code).join("-");
}

function inferWorkValues(text) {
  const lower = normalize(text);
  const values = {
    stability: ["稳定", "确定", "安全", "编制", "长期"].some((word) => lower.includes(word)) ? 2 : 0,
    growth: ["成长", "学习", "挑战", "提升", "发展"].some((word) => lower.includes(word)) ? 2 : 0,
    income: ["薪资", "收入", "钱", "待遇", "涨薪"].some((word) => lower.includes(word)) ? 2 : 0,
    autonomy: ["自由", "自主", "远程", "弹性"].some((word) => lower.includes(word)) ? 2 : 0,
    impact: ["影响", "价值", "帮助", "改变", "成就"].some((word) => lower.includes(word)) ? 2 : 0,
    workLifeBalance: ["平衡", "不加班", "生活", "强度低"].some((word) => lower.includes(word)) ? 2 : 0
  };
  Object.entries(values).forEach(([key, value]) => {
    state.careerProfile.workValues[key] = clamp(state.careerProfile.workValues[key] + value, 0, 10);
  });
}

function extractListFromText(text, fallback = []) {
  const parts = String(text || "").split(/[、,，;；\s]+/).map((item) => item.trim()).filter((item) => item.length >= 2);
  return uniq(parts.length ? parts : fallback).slice(0, 8);
}

function updateCareerProfileFromResume(profile = state.resumeProfile) {
  if (!profile) return;
  const labels = extractResumeSkillTags(profile.raw || "");
  state.careerProfile.skillStrengths = uniq([...state.careerProfile.skillStrengths, ...labels]);
  state.careerProfile.preferredIndustries = uniq([
    ...state.careerProfile.preferredIndustries,
    ...detectSignals(profile.raw || "").map((item) => item.group)
  ]).slice(0, 8);
}

function extractResumeSkillTags(text) {
  const signals = detectSignals(text).map((item) => item.group);
  return uniq([
    signals.includes("ai") ? "AI / 大模型" : "",
    signals.includes("product") ? "产品设计" : "",
    signals.includes("research") ? "用户研究" : "",
    signals.includes("data") ? "数据分析" : "",
    signals.includes("management") ? "项目管理" : "",
    signals.includes("education") ? "教育/心理学背景" : "",
    signals.includes("operation") ? "内容表达" : ""
  ]);
}

function readTest() {
  const scores = createEmptyCareerProfile().riasecScores;
  riasecQuestions.forEach((question) => {
    const value = Number(state.questionnaireAnswers[question.id] || 0);
    scores[question.dimension] += value;
  });
  const answeredCount = Object.keys(state.questionnaireAnswers).length;
  const hasAnswers = answeredCount > 0;
  state.careerProfile.riasecScores = scores;
  state.careerProfile.riasecCode = hasAnswers ? buildRiasecCode(scores) : "";
  state.careerProfile.searchKeywords = buildSearchKeywords(state.careerProfile);
  return {
    mode: "questionnaire",
    answeredCount,
    complete: answeredCount >= riasecQuestions.length,
    riasecScores: scores,
    riasecCode: state.careerProfile.riasecCode,
    topDimensions: getRiasecRanking(scores).slice(0, 3).map(([key, score]) => ({ key, score, ...riasecDimensions[key] }))
  };
}

function careerProfileToTest(mode = "profile") {
  return {
    mode,
    complete: Boolean(state.careerProfile.riasecCode),
    answeredCount: state.advisorAnswers.length || Object.keys(state.questionnaireAnswers).length,
    riasecScores: state.careerProfile.riasecScores,
    riasecCode: state.careerProfile.riasecCode,
    topDimensions: getRiasecRanking(state.careerProfile.riasecScores).slice(0, 3).map(([key, score]) => ({ key, score, ...riasecDimensions[key] }))
  };
}

function buildSearchKeywords(careerProfile) {
  const top = getRiasecRanking(careerProfile.riasecScores).slice(0, 3).map(([key]) => key);
  const roleWords = roleCatalog.filter((role) => role.riasec.some((item) => top.includes(item))).flatMap((role) => role.keywords);
  return uniq([...roleWords, ...careerProfile.skillStrengths]).slice(0, 12);
}

function recommendRoles(profile, test = state.testResult) {
  updateCareerProfileFromResume(profile);
  const resumeSignals = detectSignals(profile.raw || "").map((item) => item.group);
  const skillTags = state.careerProfile.skillStrengths;
  const topRiasec = Object.values(state.careerProfile.riasecScores).some((score) => score > 0)
    ? getRiasecRanking(state.careerProfile.riasecScores).slice(0, 3).map(([key]) => key)
    : [];
  return roleCatalog
    .map((role) => {
      let score = 40;
      role.tags.forEach((tag) => {
        if (resumeSignals.includes(tag)) score += 8;
        if (state.careerProfile.preferredIndustries.includes(tag)) score += 4;
      });
      role.riasec.forEach((dimension, index) => {
        if (topRiasec.includes(dimension)) score += 12 - index * 2;
      });
      role.matchedSkills.forEach((skill) => {
        if (skillTags.includes(skill)) score += 7;
      });
      const missing = role.matchedSkills.filter((skill) => !skillTags.includes(skill));
      const category = score >= 76 ? "high" : score >= 62 ? "growth" : "explore";
      return {
        ...role,
        score: clamp(score, 45, 96),
        category,
        matchedSkills: role.matchedSkills.filter((skill) => skillTags.includes(skill)).concat(role.matchedSkills.filter((skill) => !skillTags.includes(skill)).slice(0, 1)),
        gaps: uniq([...missing, ...role.gaps]).slice(0, 3),
        suitableNow: category === "high" ? "适合当前简历" : category === "growth" ? "部分适合，建议补强后投递" : "适合作为转型方向了解"
      };
    })
    .sort((a, b) => b.score - a.score);
}

function inferJobTitle(jd, fallback) {
  const firstLine = getLines(jd)[0] || "";
  const title = firstLine.replace(/招聘|岗位|职位|：|:/g, "").trim();
  return fallback || title || "未命名岗位";
}

function keywordCoverage(jd, resume) {
  const jdKeywords = collectKeywords(jd);
  const resumeKeywords = collectKeywords(resume);
  const matched = jdKeywords.filter((word) => resumeKeywords.includes(word));
  return {
    jdKeywords,
    resumeKeywords,
    matched,
    gaps: jdKeywords.filter((word) => !matched.includes(word)),
    ratio: jdKeywords.length ? matched.length / jdKeywords.length : 0
  };
}

function computeJobAnalysis(job, profile) {
  const resume = profile.raw || "";
  const coverage = keywordCoverage(job.jd, resume);
  const resumeText = normalize(resume);
  const jdSignals = detectSignals(job.jd);
  const hasMetric = /(\d+%|\d+\.?\d*\s*(人|次|万|小时|天|条|个|元|k|K))/.test(resume);
  const hasProject = ["项目", "主导", "负责", "推进", "上线"].some((word) => resume.includes(word));
  const industryRelated = jdSignals.reduce((sum, item) => sum + (detectSignals(resume).some((signal) => signal.group === item.group) ? 1 : 0), 0);
  const dimensions = [
    { name: "技能匹配", score: clamp(48 + coverage.matched.length * 8, 35, 95), note: coverage.gaps.length ? `待补：${coverage.gaps.slice(0, 4).join("、")}` : "核心技能词覆盖较好。" },
    { name: "项目经验", score: hasProject ? (hasMetric ? 88 : 72) : 45, note: hasMetric ? "有量化项目结果，可继续绑定岗位业务目标。" : "建议补充指标、规模、上线结果或复盘结论。" },
    { name: "行业相关度", score: clamp(45 + industryRelated * 16, 38, 92), note: jdSignals.length ? `JD 侧重：${jdSignals.slice(0, 3).map((item) => item.group).join("、")}` : "JD 行业信号较少，可补充公司/业务描述。" },
    { name: "关键词覆盖", score: Math.round(coverage.ratio * 82 + 12), note: coverage.gaps.length ? `缺口：${coverage.gaps.slice(0, 5).join("、")}` : "关键词覆盖自然。" },
    { name: "表达质量", score: clamp(55 + (hasMetric ? 18 : 0) + (resumeText.length > 180 ? 10 : 0), 42, 92), note: "建议使用“目标 + 动作 + 方法 + 结果”的句式。" },
    { name: "转岗风险", score: clamp(88 - coverage.gaps.length * 6 + (hasProject ? 6 : 0), 35, 90), note: coverage.gaps.length > 4 ? "需要用学习证据和相邻项目降低风险。" : "转岗解释压力较小。" }
  ];
  const overall = Math.round(dimensions.reduce((sum, item) => sum + item.score, 0) / dimensions.length);
  const strengths = uniq([
    coverage.matched.length ? `已覆盖 ${coverage.matched.slice(0, 5).join("、")}` : "",
    hasProject ? "有可迁移项目经验" : "",
    hasMetric ? "有量化成果" : ""
  ]);
  const gaps = uniq([
    ...coverage.gaps.slice(0, 4),
    !hasMetric ? "量化结果" : "",
    !jdSignals.some((item) => profile.keywords.some((word) => item.words.includes(word))) ? "行业场景证据" : ""
  ]);
  const strategy = overall >= 78
    ? "优先投递，可把摘要和项目标题改成强 JD 版本。"
    : overall >= 62
      ? "可以投递，但需要补关键词和项目证据，招呼语要主动解释匹配点。"
      : "建议先补材料或寻找更相邻岗位，避免直接用通用简历投递。";
  return { ...job, coverage, dimensions, overall, strengths, gaps, strategy };
}

function buildSuggestions(selectedJobs, profile) {
  const allKeywords = uniq(selectedJobs.flatMap((job) => job.coverage.jdKeywords));
  const gaps = uniq(selectedJobs.flatMap((job) => job.coverage.gaps)).slice(0, 8);
  const roleText = selectedJobs[0]?.title || $("#targetKeyword").value.trim() || "目标岗位";
  const companyText = selectedJobs[0]?.company || "目标公司";
  return [
    {
      id: "summary",
      tag: "个人摘要",
      section: "summary",
      title: "把个人摘要改成岗位定位",
      problem: "当前摘要偏通用，招聘方不能在 10 秒内判断你为什么适合该岗位。",
      logic: "摘要第一句直接绑定岗位方向，第二句给出能力组合和可验证结果。",
      replacement: `面向 ${roleText} 的产品/项目型候选人，具备需求分析、跨团队推进、数据复盘与 AI 工具应用能力；曾围绕流程优化和指标看板完成方案落地，可快速承接 ${companyText} 的岗位需求。`,
      keywords: allKeywords.slice(0, 6)
    },
    {
      id: "skills",
      tag: "技能模块",
      section: "skills",
      title: "把技能区拆成方法、工具和业务关键词",
      problem: "技能写法容易像工具清单，缺少与 JD 筛选词的直接对应。",
      logic: "把 JD 关键词自然放入技能模块，提高机器筛选和人工扫读命中率。",
      replacement: uniq(["需求分析", "PRD", "原型设计", "用户访谈", "数据分析", "SQL", "项目推进", "复盘", ...allKeywords]).slice(0, 14).join("、"),
      keywords: allKeywords.slice(0, 8)
    },
    {
      id: "project",
      tag: "项目经历",
      section: "projects",
      title: "把项目经历改成证据链",
      problem: "项目描述如果只写“负责/参与”，会削弱岗位匹配感。",
      logic: "围绕岗位核心要求补充业务目标、关键动作、协作对象、指标结果和复盘。",
      replacement: `针对 ${roleText} 相关业务目标，梳理用户场景和核心流程，输出需求文档与优先级方案，协调研发/运营完成上线，并通过转化、留存或效率指标复盘优化效果。`,
      keywords: allKeywords.slice(0, 8)
    },
    {
      id: "keywords",
      tag: "关键词补充",
      section: "jdFit",
      title: "补充岗位专属关键词说明",
      problem: "简历没有显式说明本版本是针对所选 JD 定制的。",
      logic: "在摘要下增加一条 JD Fit，让投递版本更像为岗位而写。",
      replacement: `本版本重点强化 ${allKeywords.slice(0, 8).join("、") || roleText} 相关表达，并补足 ${gaps.slice(0, 4).join("、") || "岗位场景"} 的迁移说明。`,
      keywords: allKeywords.slice(0, 8)
    },
    {
      id: "avoid",
      tag: "不建议写入",
      section: "none",
      title: "删掉无法支撑岗位的泛泛描述",
      problem: "“学习能力强、抗压、认真负责”等词如果没有证据，会占用关键版面。",
      logic: "把软性评价换成项目事实；不确定的 AI 经历不要夸大成完整落地经验。",
      replacement: "不建议写入：没有证据的性格形容、与目标岗位无关的琐碎经历、无法解释清楚的 AI/数据关键词、过度承诺式表达。",
      keywords: ["真实性", "岗位相关", "证据优先"]
    }
  ];
}

function applySuggestionToProfile(profile, suggestion) {
  const next = structuredClone(profile);
  if (suggestion.section === "none") return next;
  if (suggestion.section === "projects") {
    next.projects = [suggestion.replacement, ...(next.projects || []).filter((item) => item !== suggestion.replacement)];
  } else if (suggestion.section === "skills") {
    next.skills = suggestion.replacement;
    next.skillsList = [suggestion.replacement];
  } else {
    next[suggestion.section] = suggestion.replacement;
  }
  return next;
}

function getSelectedAnalyses() {
  const profile = state.resumeProfile || parseResume($("#resumeText").value.trim());
  return state.jobs
    .filter((job) => state.selectedJobIds.has(job.id))
    .map((job) => computeJobAnalysis(job, profile));
}

function buildGreetings(selectedJobs, profile) {
  const job = selectedJobs[0];
  if (!job) return [];
  const matched = job.coverage.matched.slice(0, 4).join("、") || "需求分析、项目推进";
  const gap = job.gaps.slice(0, 2).join("、") || "岗位业务场景";
  return [
    {
      title: "Boss 直聘版",
      body: `您好，我关注到贵司 ${job.title} 岗位需要 ${matched}。我有产品/项目推进经验，做过流程改版和数据看板，能把需求拆解、协作上线和指标复盘串起来。针对 JD 中的 ${gap}，我也准备了对应迁移案例，方便的话希望进一步沟通。`
    },
    {
      title: "邮件版",
      body: `主题：应聘 ${job.company} ${job.title} - ${profile.name}\n\n您好，我想应聘 ${job.title} 岗位。我的经历与 JD 中的 ${matched} 较匹配：曾主导业务流程梳理、跨团队上线和数据复盘，并能结合 AI 工具提升需求分析与知识整理效率。附件为针对该岗位定制的简历，重点补充了项目证据和关键词覆盖，期待获得面试机会。`
    },
    {
      title: "内推私信版",
      body: `你好，我看到 ${job.company} 的 ${job.title} 岗位，JD 里强调 ${matched}。我的背景是产品/项目推进 + 数据复盘，和这个方向比较贴近；如果方便内推，我可以发一版针对岗位改过的简历，也能补充 2 个最相关项目案例。谢谢！`
    }
  ];
}

function buildInterview(selectedJobs, profile) {
  const job = selectedJobs[0];
  if (!job) return [];
  const keywords = job.coverage.jdKeywords.slice(0, 5).join("、") || "岗位核心能力";
  return [
    {
      title: "自我介绍",
      body: `思路：30 秒讲定位，60 秒讲最相关项目，最后落到 ${job.title}。示范：我主要做产品/项目推进，擅长需求拆解、跨团队协作和数据复盘。最近的项目中，我围绕流程效率做过改版和指标看板，这与贵司 ${keywords} 的要求比较接近。`
    },
    {
      title: "项目深挖",
      body: "准备回答：项目目标是什么、你具体负责哪一段、怎么判断优先级、遇到冲突怎么推进、上线后指标如何变化、复盘后做了什么。"
    },
    {
      title: "转岗解释",
      body: `思路：承认差距，强调迁移能力。示范：我不是完全从零转向 ${job.title}，过去的需求分析、数据复盘和项目推进可以迁移；短板在于 ${job.gaps.slice(0, 2).join("、") || "行业细节"}，我已经通过案例拆解和工具实践补齐。`
    },
    {
      title: "风险问题",
      body: "可能被问：AI/数据经验是否真实、是否只会写文档、是否能独立推进、是否理解业务目标。回答时用事实、边界和结果，不要夸大。"
    },
    {
      title: "岗位专业问题",
      body: `围绕 ${keywords} 准备 3 个案例：一个需求拆解案例、一个指标分析案例、一个跨团队推进案例。每个案例都按“背景-动作-结果-复盘”回答。`
    }
  ];
}

function renderResumeProfile(profile) {
  const items = [
    ["教育经历", profile.education.join("；")],
    ["技能", profile.skills],
    ["项目经历", profile.projects.join("；")],
    ["实习/工作经历", profile.internships.join("；")],
    ["优势标签", profile.strengths.join("、")],
    ["短板标签", profile.weaknesses.join("、")]
  ];
  $("#resumeProfile").classList.remove("empty-state");
  $("#resumeProfile").innerHTML = items.map(([title, body]) => `
    <article class="profile-card">
      <b>${escapeHtml(title)}</b>
      <p>${escapeHtml(body)}</p>
    </article>
  `).join("");
}

function renderQuestionnaire() {
  const pageSize = 5;
  const start = state.questionPage * pageSize;
  const pageQuestions = riasecQuestions.slice(start, start + pageSize);
  const totalPages = Math.ceil(riasecQuestions.length / pageSize);
  $("#questionProgress").textContent = `第 ${start + 1}-${Math.min(start + pageSize, riasecQuestions.length)} 题 / 共 ${riasecQuestions.length} 题`;
  $("#careerTest").innerHTML = pageQuestions.map((question) => `
    <article class="question-card">
      <div>
        <b>${question.id.toUpperCase()} ${escapeHtml(question.text)}</b>
        <small>${riasecDimensions[question.dimension].code} ${riasecDimensions[question.dimension].name}：${riasecDimensions[question.dimension].desc}</small>
      </div>
      <div class="scale-row" role="radiogroup" aria-label="${escapeHtml(question.text)}">
        ${[1, 2, 3, 4, 5].map((score) => `
          <label>
            <input type="radio" name="${question.id}" value="${score}" ${Number(state.questionnaireAnswers[question.id]) === score ? "checked" : ""} />
            <span>${score}</span>
          </label>
        `).join("")}
      </div>
    </article>
  `).join("");
  $("#prevQuestionPage").disabled = state.questionPage === 0;
  $("#nextQuestionPage").disabled = state.questionPage >= totalPages - 1;
  $("#finishQuestionnaire").disabled = Object.keys(state.questionnaireAnswers).length < riasecQuestions.length;
  $("#riasecCodeChip").textContent = state.careerProfile.riasecCode ? `RIASEC ${state.careerProfile.riasecCode}` : "RIASEC 未生成";
  $$("#careerTest input[type='radio']").forEach((input) => {
    input.addEventListener("change", () => {
      state.questionnaireAnswers[input.name] = Number(input.value);
      state.testResult = readTest();
      renderQuestionnaire();
    });
  });
}

function addAdvisorMessage(role, text) {
  const wrap = $("#advisorMessages");
  const item = document.createElement("div");
  item.className = `advisor-message ${role}`;
  item.textContent = text;
  wrap.appendChild(item);
  wrap.scrollTop = wrap.scrollHeight;
}

function renderAdvisorIntro() {
  $("#advisorMessages").innerHTML = "";
  addAdvisorMessage("ai", "我会结合你的简历、职业兴趣和目标岗位，帮你判断更适合的工作方向。你可以选择填写问卷，也可以直接和我聊聊。");
}

function startAdvisorInterview(seedText = "") {
  state.advisorModeStarted = true;
  state.advisorStep = 0;
  state.advisorAnswers = [];
  if (seedText) addAdvisorMessage("user", seedText);
  addAdvisorMessage("ai", advisorQuestions[0].prompt);
  $("#advisorStepChip").textContent = `访谈 1/${advisorQuestions.length}`;
}

function updateCareerProfileFromAdvisor(text, question = advisorQuestions[state.advisorStep]) {
  const lower = normalize(text);
  question.dimensions.forEach((dimension) => {
    state.careerProfile.riasecScores[dimension] = clamp(state.careerProfile.riasecScores[dimension] + 3, 0, 30);
  });
  if (/(数据|分析|研究|技术|模型|AI|大模型|SQL|Python)/i.test(text)) state.careerProfile.riasecScores.investigative += 3;
  if (/(设计|内容|写作|表达|创意|文案)/i.test(text)) state.careerProfile.riasecScores.artistic += 3;
  if (/(沟通|帮助|教育|咨询|用户|访谈|客户)/i.test(text)) state.careerProfile.riasecScores.social += 3;
  if (/(管理|推进|商业|增长|销售|目标|说服)/i.test(text)) state.careerProfile.riasecScores.enterprising += 3;
  if (/(流程|规范|整理|文档|稳定|计划|交付)/i.test(text)) state.careerProfile.riasecScores.conventional += 3;
  if (/(实操|工具|设备|实施|落地|调试)/i.test(text)) state.careerProfile.riasecScores.realistic += 3;
  if (question.key === "skillStrengths") state.careerProfile.skillStrengths = uniq([...state.careerProfile.skillStrengths, ...extractListFromText(text)]);
  if (question.key === "avoidTasks") state.careerProfile.avoidTasks = uniq([...state.careerProfile.avoidTasks, ...extractListFromText(text)]);
  if (question.key === "preferredIndustries") state.careerProfile.preferredIndustries = uniq([...state.careerProfile.preferredIndustries, ...extractListFromText(text)]);
  if (lower.includes("ai") || lower.includes("大模型")) state.careerProfile.preferredIndustries = uniq([...state.careerProfile.preferredIndustries, "ai"]);
  if (lower.includes("教育")) state.careerProfile.preferredIndustries = uniq([...state.careerProfile.preferredIndustries, "education"]);
  inferWorkValues(text);
  Object.keys(state.careerProfile.riasecScores).forEach((key) => {
    state.careerProfile.riasecScores[key] = clamp(state.careerProfile.riasecScores[key], 0, 30);
  });
  state.careerProfile.riasecCode = buildRiasecCode(state.careerProfile.riasecScores);
  state.careerProfile.searchKeywords = buildSearchKeywords(state.careerProfile);
}

function sendAdvisorMessage(text) {
  const message = String(text || $("#advisorInput").value || "").trim();
  if (!message) return;
  if (!state.advisorModeStarted) startAdvisorInterview(message);
  else {
    const question = advisorQuestions[state.advisorStep];
    addAdvisorMessage("user", message);
    updateCareerProfileFromAdvisor(message, question);
    state.advisorAnswers.push({ question: question.key, answer: message });
    state.advisorStep += 1;
    if (state.advisorStep < advisorQuestions.length) {
      addAdvisorMessage("ai", advisorQuestions[state.advisorStep].prompt);
      $("#advisorStepChip").textContent = `访谈 ${state.advisorStep + 1}/${advisorQuestions.length}`;
    } else {
      state.testResult = {
        mode: "advisor",
        complete: true,
        answeredCount: state.advisorAnswers.length,
        riasecScores: state.careerProfile.riasecScores,
        riasecCode: state.careerProfile.riasecCode,
        topDimensions: getRiasecRanking(state.careerProfile.riasecScores).slice(0, 3).map(([key, score]) => ({ key, score, ...riasecDimensions[key] }))
      };
      addAdvisorMessage("ai", `访谈完成。你的当前职业兴趣代码是 ${state.careerProfile.riasecCode || "待补充"}，我已经生成下方职业画像结果。`);
      $("#advisorStepChip").textContent = "访谈完成";
      if ($("#resumeText").value.trim()) renderAgentOutputs();
      else renderTestResult(state.testResult, recommendRoles(state.resumeProfile || parseResume("")));
    }
  }
  $("#advisorInput").value = "";
  renderQuestionnaire();
}

function renderTestResult(test, roles) {
  const result = test || readTest();
  const scores = result.riasecScores || state.careerProfile.riasecScores;
  const ranking = getRiasecRanking(scores);
  const top = Object.values(scores).some((score) => score > 0) ? ranking.slice(0, 3) : [];
  const code = result.riasecCode || state.careerProfile.riasecCode || buildRiasecCode(scores);
  const fitRoles = uniq(top.flatMap(([key]) => riasecDimensions[key].fit)).slice(0, 6);
  const avoidRoles = uniq(top.flatMap(([key]) => riasecDimensions[key].avoid)).slice(0, 4);
  const profile = state.resumeProfile;
  const resumeMatch = profile
    ? `简历已识别到 ${extractResumeSkillTags(profile.raw).join("、") || "结构化表达、项目经历"}，与 ${roles.slice(0, 3).map((role) => role.title).join("、")} 方向有可迁移基础。`
    : "上传或粘贴简历后，将补充当前经历与职业画像的匹配说明。";
  state.careerProfile.recommendedRoles = roles;
  state.careerProfile.searchKeywords = buildSearchKeywords(state.careerProfile);
  $("#testResult").className = "career-result-grid";
  $("#testResult").innerHTML = `
    <article class="result-card code-card">
      <span>职业兴趣代码</span>
      <strong>${escapeHtml(code || "待完成")}</strong>
      <p>${top.map(([key]) => `${riasecDimensions[key].code} ${riasecDimensions[key].name}`).join(" + ") || "完成问卷或对话后生成"}</p>
    </article>
    <article class="result-card">
      <b>六维得分</b>
      <div class="score-bars">
        ${ranking.map(([key, score]) => `
          <div>
            <span>${riasecDimensions[key].code} ${riasecDimensions[key].name}</span>
            <meter min="0" max="30" value="${score}"></meter>
            <small>${score}</small>
          </div>
        `).join("")}
      </div>
    </article>
    <article class="result-card">
      <b>核心性格与兴趣解释</b>
      <p>${top.map(([key]) => `${riasecDimensions[key].name}偏高，说明你更关注${riasecDimensions[key].desc}`).join("；") || "暂无足够数据"}。</p>
    </article>
    <article class="result-card">
      <b>适合岗位方向</b>
      <p>${escapeHtml(fitRoles.join("、") || "待补充")}</p>
    </article>
    <article class="result-card">
      <b>不太适合岗位方向</b>
      <p>${escapeHtml(avoidRoles.join("、") || "待补充")}</p>
    </article>
    <article class="result-card">
      <b>推荐搜索关键词</b>
      <p>${escapeHtml(state.careerProfile.searchKeywords.join("、") || "AI 产品经理、用户研究、数据分析")}</p>
    </article>
    <article class="result-card wide">
      <b>与当前简历经历的匹配说明</b>
      <p>${escapeHtml(resumeMatch)}</p>
    </article>
    <article class="result-card wide">
      <b>下一步行动</b>
      <p>勾选感兴趣的推荐岗位后，进入 JD 匹配模块，可生成简历修改建议、项目经历改写、个人优势总结、Boss 直聘/邮件招呼语和面试准备问题。</p>
    </article>
  `;
}

function renderRecommendations(roles) {
  $("#recommendationCount").textContent = `${roles.length} 个方向`;
  $("#roleRecommendations").classList.remove("empty-state");
  const groups = [
    ["high", "高匹配岗位", "当前可以直接投递"],
    ["growth", "成长型岗位", "需要补强 1-2 项能力"],
    ["explore", "探索型岗位", "可以作为转型方向了解"]
  ];
  $("#roleRecommendations").innerHTML = groups.map(([key, title, note]) => {
    const items = roles.filter((role) => role.category === key);
    return `
      <section class="role-category">
        <header><b>${title}</b><span>${note}</span></header>
        ${items.length ? items.map((role) => `
          <article class="role-card">
            <div>
              <label class="check-row">
                <input type="checkbox" data-role-interest="${escapeHtml(role.title)}" />
                <span><strong>${escapeHtml(role.title)}</strong><small>${escapeHtml(role.suitableNow)}</small></span>
              </label>
              <span>${role.score}%</span>
            </div>
            <p>${escapeHtml(role.reason)}</p>
            <p><b>匹配能力：</b>${escapeHtml(role.matchedSkills.join("、") || "待从简历补充")}</p>
            <p><b>需要补强：</b>${escapeHtml(role.gaps.join("、") || "暂无明显短板")}</p>
            <p><b>搜索关键词：</b>${escapeHtml(role.keywords.join("、"))}</p>
            <button class="ghost-button use-role-btn" type="button" data-role="${escapeHtml(role.title)}">进入 JD 匹配准备</button>
          </article>
        `).join("") : `<p class="helper-text">暂无${title}，完成问卷或补充简历后会重新排序。</p>`}
      </section>
    `;
  }).join("");
  $$(".use-role-btn").forEach((button) => {
    button.addEventListener("click", () => {
      $("#targetKeyword").value = button.dataset.role;
      setAgentState(`已设为目标：${button.dataset.role}`);
      $("#match-section").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  $$("[data-role-interest]").forEach((input) => {
    input.addEventListener("change", () => {
      const selected = $$("[data-role-interest]:checked").map((item) => item.dataset.roleInterest);
      setAgentState(selected.length ? `已关注方向：${selected.join("、")}` : "等待简历和岗位信息");
    });
  });
}

function renderJobPool() {
  const pool = $("#jobPool");
  $("#sideSelected").textContent = state.selectedJobIds.size;
  if (!state.jobs.length) {
    pool.className = "job-pool empty-state";
    pool.textContent = "岗位池为空。先粘贴一个 JD 并点击“加入岗位池”。";
    return;
  }
  pool.className = "job-pool";
  const profile = state.resumeProfile || parseResume($("#resumeText").value.trim());
  pool.innerHTML = state.jobs.map((job) => {
    const analysis = computeJobAnalysis(job, profile);
    return `
      <article class="job-card ${state.selectedJobIds.has(job.id) ? "selected" : ""}">
        <div class="job-main">
          <label class="check-row">
            <input type="checkbox" data-job-select="${job.id}" ${state.selectedJobIds.has(job.id) ? "checked" : ""} />
            <span>
              <strong>${escapeHtml(job.title)}</strong>
              <small>${escapeHtml(job.company || "未填写公司")}</small>
            </span>
          </label>
          <div class="job-score">${analysis.overall}%</div>
        </div>
        <div class="job-meta">
          <span>核心要求：${escapeHtml(analysis.coverage.jdKeywords.slice(0, 5).join("、") || "待识别")}</span>
          <span>优势：${escapeHtml(analysis.strengths.join("、") || "待补充")}</span>
          <span>短板：${escapeHtml(analysis.gaps.join("、") || "暂无明显短板")}</span>
        </div>
        <div class="job-actions">
          <select data-job-status="${job.id}">
            ${["待投递", "已投递", "面试中", "已拒绝", "已通过"].map((status) => `<option ${job.status === status ? "selected" : ""}>${status}</option>`).join("")}
          </select>
          <button class="icon-button remove-job-btn" type="button" data-job-remove="${job.id}">移除</button>
        </div>
      </article>
    `;
  }).join("");
  $$("[data-job-select]").forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) state.selectedJobIds.add(input.dataset.jobSelect);
      else state.selectedJobIds.delete(input.dataset.jobSelect);
      renderJobPool();
      renderAgentOutputs();
    });
  });
  $$("[data-job-status]").forEach((select) => {
    select.addEventListener("change", () => {
      const job = state.jobs.find((item) => item.id === select.dataset.jobStatus);
      if (job) job.status = select.value;
      renderVersions();
    });
  });
  $$("[data-job-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      state.jobs = state.jobs.filter((item) => item.id !== button.dataset.jobRemove);
      state.selectedJobIds.delete(button.dataset.jobRemove);
      renderJobPool();
      renderAgentOutputs();
    });
  });
}

function renderMatch(analyses) {
  const selected = analyses.length ? analyses : [];
  if (!selected.length) {
    $("#matchBreakdown").className = "dimension-list empty-state";
    $("#matchBreakdown").textContent = "选择岗位并运行 Agent 后显示匹配度分析。";
    $("#strategyOutput").className = "output-list empty-state";
    $("#strategyOutput").textContent = "等待生成投递策略。";
    $("#strategyCount").textContent = "0 个岗位";
    return;
  }
  $("#matchBreakdown").className = "dimension-list";
  $("#matchBreakdown").innerHTML = selected.map((job) => `
    <article class="match-card">
      <header>
        <strong>${escapeHtml(job.title)} · ${escapeHtml(job.company || "未填写公司")}</strong>
        <span>${job.overall}%</span>
      </header>
      ${job.dimensions.map((dim) => `
        <div class="dimension-row">
          <div>
            <b>${escapeHtml(dim.name)}</b>
            <small>${dim.score}%</small>
          </div>
          <meter min="0" max="100" value="${dim.score}"></meter>
          <p>${escapeHtml(dim.note)}</p>
        </div>
      `).join("")}
    </article>
  `).join("");
  $("#strategyCount").textContent = `${selected.length} 个岗位`;
  $("#strategyOutput").className = "output-list";
  $("#strategyOutput").innerHTML = selected.map((job) => `
    <article class="output-item">
      <b>${escapeHtml(job.title)} · ${escapeHtml(job.company || "未填写公司")}</b>
      <p>优势：${escapeHtml(job.strengths.join("、") || "待补充")}。短板：${escapeHtml(job.gaps.join("、") || "暂无明显短板")}。策略：${escapeHtml(job.strategy)}</p>
    </article>
  `).join("");
}

function renderSuggestions() {
  const list = $("#revisionList");
  if (!state.suggestions.length) {
    list.className = "revision-list empty-state";
    list.textContent = "勾选岗位后运行 Agent，生成逐条改写建议。";
    return;
  }
  list.className = "revision-list";
  list.innerHTML = "";
  state.suggestions.forEach((suggestion, index) => {
    const node = revisionTemplate.content.firstElementChild.cloneNode(true);
    if (!state.showAllSuggestions && index >= 3) node.classList.add("hidden-extra");
    if (state.accepted.has(suggestion.id)) node.classList.add("accepted");
    if (state.skipped.has(suggestion.id)) node.classList.add("skipped");
    node.querySelector(".tag").textContent = suggestion.tag;
    node.querySelector("h4").textContent = suggestion.title;
    node.querySelector(".problem").textContent = suggestion.problem;
    node.querySelector(".logic").textContent = suggestion.logic;
    node.querySelector(".replacement").textContent = suggestion.replacement;
    node.querySelector(".keywords").textContent = suggestion.keywords.join("、") || "岗位相关表达";
    node.querySelector(".accept-btn").textContent = state.accepted.has(suggestion.id) ? "已采纳" : "采纳";
    node.querySelector(".skip-btn").textContent = state.skipped.has(suggestion.id) ? "已跳过" : "跳过";
    node.querySelector(".accept-btn").addEventListener("click", () => {
      state.skipped.delete(suggestion.id);
      state.accepted.add(suggestion.id);
      renderSuggestions();
      renderTemplate();
    });
    node.querySelector(".skip-btn").addEventListener("click", () => {
      state.accepted.delete(suggestion.id);
      state.skipped.add(suggestion.id);
      renderSuggestions();
      renderTemplate();
    });
    list.appendChild(node);
  });
  $("#toggleMoreSuggestions").style.display = state.suggestions.length > 3 ? "inline-flex" : "none";
  $("#toggleMoreSuggestions").textContent = state.showAllSuggestions ? "收起" : "展开更多";
}

function renderOutputList(targetId, items, emptyText) {
  const target = $(`#${targetId}`);
  if (!items.length) {
    target.className = "output-list empty-state";
    target.textContent = emptyText;
    return;
  }
  target.className = "output-list";
  target.innerHTML = items.map((item) => `
    <article class="output-item">
      <b>${escapeHtml(item.title)}</b>
      <p>${escapeHtml(item.body)}</p>
    </article>
  `).join("");
}

function currentTailoredProfile() {
  let profile = structuredClone(state.resumeProfile || parseResume($("#resumeText").value.trim()));
  state.accepted.forEach((id) => {
    const suggestion = state.suggestions.find((item) => item.id === id);
    if (suggestion) profile = applySuggestionToProfile(profile, suggestion);
  });
  return profile;
}

function renderResumeTemplate(data = currentTailoredProfile()) {
  const template = builtInTemplates.find((item) => item.id === state.activeTemplateId) || builtInTemplates[0];
  const wrap = document.createElement("div");
  wrap.className = "simple-resume";
  wrap.innerHTML = `
    <header class="simple-resume-header">
      <div class="simple-title">
        <h2 contenteditable="true">${escapeHtml(data.name)}</h2>
        <p contenteditable="true">${escapeHtml(data.target || fieldLabels.target)}</p>
      </div>
      <div class="simple-meta-grid">
        <p contenteditable="true">${escapeHtml(data.contact)}</p>
        <p contenteditable="true">求职状态：随时沟通</p>
      </div>
    </header>
    <section class="template-section">
      <h3>职业摘要</h3>
      <p contenteditable="true">${escapeHtml(data.summary)}</p>
      <p contenteditable="true">${escapeHtml(data.jdFit || "本版本可根据所选 JD 继续强化岗位关键词和项目证据。")}</p>
    </section>
    <section class="template-section">
      <h3>核心技能</h3>
      <ul>${(data.skillsList || [data.skills]).map((item) => `<li contenteditable="true">${escapeHtml(item)}</li>`).join("")}</ul>
    </section>
    <section class="template-section">
      <h3>项目经历</h3>
      <div class="timeline-list">${(data.projects || []).map((item) => `<article class="timeline-item" contenteditable="true"><p>${escapeHtml(item)}</p></article>`).join("")}</div>
    </section>
    <section class="template-section">
      <h3>工作/实习经历</h3>
      <div class="timeline-list">${(data.internships || []).map((item) => `<article class="timeline-item" contenteditable="true"><p>${escapeHtml(item)}</p></article>`).join("")}</div>
    </section>
    <section class="template-section">
      <h3>教育背景</h3>
      <div class="timeline-list">${(data.education || []).map((item) => `<article class="timeline-item" contenteditable="true"><p>${escapeHtml(item)}</p></article>`).join("")}</div>
    </section>
  `;
  $("#resumeTemplate").style.setProperty("--template-accent", template.accent);
  $("#activeTemplateName").textContent = `模板：${template.name}`;
  return wrap;
}

function renderTemplate() {
  const preview = $("#resumeTemplate");
  preview.innerHTML = "";
  preview.appendChild(renderResumeTemplate());
}

function renderAgentOutputs() {
  if (!state.resumeProfile) state.resumeProfile = parseResume($("#resumeText").value.trim());
  const test = state.testResult || readTest();
  const roles = recommendRoles(state.resumeProfile, test);
  const analyses = getSelectedAnalyses();
  const avg = analyses.length ? Math.round(analyses.reduce((sum, job) => sum + job.overall, 0) / analyses.length) : 0;
  const selectedJobs = analyses;

  renderResumeProfile(state.resumeProfile);
  renderTestResult(test, roles);
  renderRecommendations(roles);
  renderJobPool();
  renderMatch(analyses);
  state.suggestions = selectedJobs.length ? buildSuggestions(selectedJobs, state.resumeProfile) : [];
  renderSuggestions();
  renderOutputList("greetingOutput", buildGreetings(selectedJobs, state.resumeProfile), "等待生成招呼语。");
  renderOutputList("interviewOutput", buildInterview(selectedJobs, state.resumeProfile), "等待生成面试准备清单。");
  renderTemplate();

  $("#radialScore").style.setProperty("--score", avg || 0);
  $("#radialScore strong").textContent = avg ? avg : "--";
  $("#sideScore").textContent = avg ? `${avg}%` : "--";
  $("#diagnosisStatus").textContent = selectedJobs.length ? "已生成" : "待选择岗位";
  $("#positioningSummary").textContent = roles.length ? `当前更适合 ${roles.slice(0, 3).map((role) => role.title).join("、")}。` : "等待职业画像诊断。";
  $("#strengthSummary").textContent = state.resumeProfile.strengths.join("、");
  $("#nextAction").textContent = selectedJobs.length ? "优先采纳摘要、技能和项目建议，再保存对应岗位投递版本。" : "请在岗位池勾选想投递的岗位。";
}

function addJobFromInput() {
  const jd = $("#jobDescriptionInput").value.trim();
  if (!jd) {
    setAgentState("请先粘贴岗位 JD");
    return;
  }
  const job = {
    id: `job-${Date.now()}`,
    title: inferJobTitle(jd, $("#jobTitleInput").value.trim()),
    company: $("#companyInput").value.trim() || "未填写公司",
    jd,
    status: "待投递",
    savedVersion: null
  };
  state.jobs.unshift(job);
  state.selectedJobIds.add(job.id);
  $("#jobTitleInput").value = "";
  $("#companyInput").value = "";
  $("#jobDescriptionInput").value = "";
  renderJobPool();
  renderAgentOutputs();
  setAgentState(`已加入岗位池：${job.title}`);
}

function runAgent() {
  const resume = $("#resumeText").value.trim();
  if (!resume) {
    setAgentState("请先粘贴或上传简历");
    return;
  }
  state.originalResume = resume;
  state.resumeProfile = parseResume(resume);
  updateCareerProfileFromResume(state.resumeProfile);
  state.testResult = Object.keys(state.questionnaireAnswers).length ? readTest() : (state.testResult || careerProfileToTest());
  renderAgentOutputs();
  setAgentState("Agent 已生成求职方案");
}

function saveVersions() {
  const selected = getSelectedAnalyses();
  if (!selected.length) {
    setAgentState("请先勾选岗位再保存版本");
    return;
  }
  const profile = currentTailoredProfile();
  selected.forEach((job) => {
    const version = {
      id: `version-${job.id}-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      status: state.jobs.find((item) => item.id === job.id)?.status || "待投递",
      summary: profile.summary,
      skills: profile.skills,
      projects: profile.projects.slice(0, 2),
      createdAt: new Date().toLocaleString("zh-CN")
    };
    state.versions = [version, ...state.versions.filter((item) => item.jobId !== job.id)];
    const rawJob = state.jobs.find((item) => item.id === job.id);
    if (rawJob) rawJob.savedVersion = version.id;
  });
  renderVersions();
  setActiveTab("versions");
  setAgentState("已保存投递版本");
}

function renderVersions() {
  $("#sideVersions").textContent = state.versions.length;
  const list = $("#deliveryVersions");
  if (!state.versions.length) {
    list.className = "version-list empty-state";
    list.textContent = "尚未保存投递版本。";
    return;
  }
  list.className = "version-list";
  list.innerHTML = state.versions.map((version) => `
    <article class="version-card">
      <header>
        <div>
          <strong>${escapeHtml(version.jobTitle)} · ${escapeHtml(version.company)}</strong>
          <small>${escapeHtml(version.createdAt)}</small>
        </div>
        <select data-version-status="${version.id}">
          ${["待投递", "已投递", "面试中", "已拒绝", "已通过"].map((status) => `<option ${version.status === status ? "selected" : ""}>${status}</option>`).join("")}
        </select>
      </header>
      <p>${escapeHtml(version.summary)}</p>
      <p><b>技能：</b>${escapeHtml(version.skills)}</p>
      <p><b>项目：</b>${escapeHtml(version.projects.join("；"))}</p>
    </article>
  `).join("");
  $$("[data-version-status]").forEach((select) => {
    select.addEventListener("change", () => {
      const version = state.versions.find((item) => item.id === select.dataset.versionStatus);
      if (version) version.status = select.value;
      const job = state.jobs.find((item) => item.id === version?.jobId);
      if (job) job.status = select.value;
      renderJobPool();
    });
  });
}

function setAgentState(message) {
  $("#agentState").textContent = message;
}

function setActiveTab(tabName) {
  $$(".tabs button").forEach((button) => button.classList.toggle("active", button.dataset.tab === tabName));
  $$(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `tab-${tabName}`));
}

async function readResumeFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  state.uploadedFileName = file.name.replace(/\.[^.]+$/, "") || "resume";
  $("#fileStatus").textContent = `正在读取：${file.name}`;
  try {
    let text = "";
    if (ext === "txt") {
      text = await file.text();
    } else if (ext === "docx") {
      const mammoth = await ensureMammoth();
      const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      text = result.value;
    } else if (ext === "pdf") {
      text = await readPdfText(file);
    } else if (ext === "doc") {
      throw new Error("旧版 .doc 请先另存为 .docx 或粘贴文本。");
    } else {
      throw new Error("暂不支持该文件类型。");
    }
    $("#resumeText").value = text.trim();
    $("#fileStatus").textContent = `已读取：${file.name}`;
    runAgent();
  } catch (error) {
    $("#fileStatus").textContent = error.message;
    setAgentState("读取失败，可粘贴文本");
  }
}

async function ensureMammoth() {
  if (window.mammoth) return window.mammoth;
  await import("https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js");
  if (!window.mammoth) throw new Error("DOCX 文本解析库未加载，请粘贴简历文本。");
  return window.mammoth;
}

async function readPdfText(file) {
  const pdfjs = window.pdfjsLib || (await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.6.82/build/pdf.min.mjs"));
  window.pdfjsLib = pdfjs;
  pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.6.82/build/pdf.worker.min.mjs";
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }
  return pages.join("\n");
}

function collectTemplateData() {
  const profile = currentTailoredProfile();
  return {
    name: profile.name,
    contact: profile.contact,
    target: profile.target,
    summary: profile.summary,
    skills: profile.skills,
    skillsList: profile.skillsList,
    projects: profile.projects,
    internships: profile.internships,
    education: profile.education,
    jdFit: profile.jdFit
  };
}

function downloadBlob(content, filename, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    link.remove();
  }, 1000);
}

function templateCss() {
  return `
    body{margin:0;background:#eef3f8;font-family:"Microsoft YaHei",Arial,sans-serif;color:#162029}
    .resume-template{max-width:820px;margin:24px auto;padding:38px 46px;background:#fff;border:1px solid #d9e2ea}
    .simple-resume{display:grid;gap:15px}.simple-resume-header{display:grid;grid-template-columns:220px 1fr;gap:24px;border-bottom:2px solid #0faaa7;padding-bottom:18px}
    h2{margin:0;font-size:34px}.simple-title p{color:#0faaa7;font-weight:800}.template-section h3{color:#0faaa7;border-bottom:1px solid #d9e2e4;padding-bottom:6px}
    p,li{line-height:1.55}.timeline-item{border-left:3px solid #8edbd8;padding-left:12px;margin:8px 0}
  `;
}

function getTemplateHtml() {
  return `<div class="resume-template">${$("#resumeTemplate").innerHTML}</div>`;
}

async function downloadWord() {
  renderTemplate();
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>AI 求职 Agent 投递简历</title><style>${templateCss()}</style></head><body>${getTemplateHtml()}</body></html>`;
  downloadBlob("\ufeff" + html, `${state.uploadedFileName}-AI投递版本.doc`, "application/msword;charset=utf-8");
  $("#exportStatus").textContent = "已导出 Word 兼容版本。";
}

function printPdf() {
  renderTemplate();
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    $("#exportStatus").textContent = "浏览器拦截了 PDF 打印窗口，请允许弹窗后重试。";
    return;
  }
  printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>AI 求职 Agent 投递简历</title><style>${templateCss()}</style></head><body>${getTemplateHtml()}</body></html>`);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  $("#exportStatus").textContent = "已打开打印窗口，请选择另存为 PDF。";
}

$("#resumeFile").addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) readResumeFile(file);
});

$("#addJobBtn").addEventListener("click", addJobFromInput);
$("#runAgentBtn").addEventListener("click", runAgent);
$("#saveVersionsBtn").addEventListener("click", saveVersions);
$("#exportWordBtn").addEventListener("click", downloadWord);
$("#exportPdfBtn").addEventListener("click", printPdf);

$("#loadSample").addEventListener("click", () => {
  $("#targetKeyword").value = "AI 产品经理";
  $("#resumeText").value = samples.resume;
  $("#jobTitleInput").value = "AI 产品经理";
  $("#companyInput").value = "某 AI SaaS 公司";
  $("#jobDescriptionInput").value = samples.jd;
  addJobFromInput();
  runAgent();
});

$("#resetTestBtn").addEventListener("click", () => {
  state.questionPage = 0;
  state.questionnaireAnswers = {};
  state.testResult = null;
  state.careerProfile = createEmptyCareerProfile();
  updateCareerProfileFromResume(state.resumeProfile);
  renderQuestionnaire();
  renderAdvisorIntro();
  if ($("#resumeText").value.trim()) renderAgentOutputs();
  else {
    $("#testResult").className = "career-result-grid empty-state";
    $("#testResult").textContent = "完成问卷或 AI 对话后，生成职业兴趣代码、六维得分、岗位方向和下一步行动。";
  }
});

$("#questionnaireModeBtn").addEventListener("click", () => {
  $("#questionnaireModeBtn").classList.add("active");
  $("#chatModeBtn").classList.remove("active");
  $("#careerTest").scrollIntoView({ behavior: "smooth", block: "center" });
});

$("#chatModeBtn").addEventListener("click", () => {
  $("#chatModeBtn").classList.add("active");
  $("#questionnaireModeBtn").classList.remove("active");
  $("#careerAdvisor").scrollIntoView({ behavior: "smooth", block: "center" });
  if (!state.advisorModeStarted) startAdvisorInterview();
});

$("#prevQuestionPage").addEventListener("click", () => {
  state.questionPage = Math.max(0, state.questionPage - 1);
  renderQuestionnaire();
});

$("#nextQuestionPage").addEventListener("click", () => {
  const totalPages = Math.ceil(riasecQuestions.length / 5);
  state.questionPage = Math.min(totalPages - 1, state.questionPage + 1);
  renderQuestionnaire();
});

$("#finishQuestionnaire").addEventListener("click", () => {
  state.testResult = readTest();
  if ($("#resumeText").value.trim()) renderAgentOutputs();
  else renderTestResult(state.testResult, recommendRoles(state.resumeProfile || parseResume("")));
  setAgentState(`已生成职业画像：${state.careerProfile.riasecCode}`);
});

$("#sendAdvisorMessage").addEventListener("click", () => sendAdvisorMessage());
$("#advisorInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendAdvisorMessage();
});

$$("[data-quick]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!state.advisorModeStarted) startAdvisorInterview(button.dataset.quick);
    else sendAdvisorMessage(button.dataset.quick);
  });
});

$("#resetPreview").addEventListener("click", () => {
  state.accepted.clear();
  state.skipped.clear();
  renderSuggestions();
  renderTemplate();
});

$("#toggleMoreSuggestions").addEventListener("click", () => {
  state.showAllSuggestions = !state.showAllSuggestions;
  renderSuggestions();
});

$$(".tabs button").forEach((button) => {
  button.addEventListener("click", () => setActiveTab(button.dataset.tab));
});

$$("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const text = $(`#${button.dataset.copy}`).innerText.trim();
    if (!text || text.includes("等待")) return;
    await navigator.clipboard.writeText(text);
    button.textContent = "完成";
    setTimeout(() => {
      button.textContent = "复制";
    }, 900);
  });
});

renderQuestionnaire();
renderAdvisorIntro();
renderTemplate();
