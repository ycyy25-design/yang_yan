"use client";

import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowsClockwise,
  BookOpenText,
  CalendarDots,
  CaretDown,
  CaretRight,
  CaretUp,
  CheckCircle,
  ClipboardText,
  Compass,
  Headset,
  Keyboard,
  MapTrifold,
  Microphone,
  Phone,
  Receipt,
  Robot,
  Student,
  Wallet,
  X,
} from "@phosphor-icons/react";

type Business = "studyTrip" | "afterSchool" | "custody";
type StudentId = "lin-yinuo" | "lin-xiaoman";
type StudentStage = "scheduled" | "notOpen";
type Topic = "订单缴费" | "课程预览" | "我的课表" | "报名记录" | "缴费订单" | "机构联系人" | "课程" | "退费退款" | "活动报名" | "活动行程" | "出行服务" | "活动退款" | "托管报名" | "托管订单" | "托管安排" | "其他活动" | "托管退款" | "研学订单";
type BillGroup = { orgName: string; subtotal: string };
type LessonBillItem = { cover: string; courseName: string; hours: string; amount: string };
type MaterialBillItem = { cover: string; materialName: string; courseName: string; amount: string };
type CardBillItem = { cover: string; cardName: string; usageCount: string; amount: string };
type ServiceRecord = {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  detail: string;
  action: string;
  organizationName?: string;
  amount?: string;
  paidAt?: string;
  createdAt?: string;
  refundMethod?: string;
  refundAccount?: string;
  refundAppliedAt?: string;
  refundReviewedAt?: string;
  refundProcessingAt?: string;
  refundExpectedAt?: string;
  refundedAt?: string;
  contact?: { name: string; phone: string };
  classCode?: string;
  className?: string;
  teacher?: string;
  schedule?: string;
  progress?: number;
  cover?: string;
  intro?: string;
  features?: string[];
  featureDetails?: Array<{ title: string; description: string }>;
  audience?: string;
  courseOutline?: string[];
  outcomes?: string[];
  date?: string;
  location?: string;
  meeting?: string;
  leader?: string;
  leaderPhone?: string;
  participant?: string;
  itinerary?: Array<{ time: string; content: string }>;
  checklist?: string[];
  lessons?: Array<{ date: string; time: string; subject: string; location: string; teacher: string; courseName?: string; className?: string; status?: string }>;
  serviceContact?: { name: string; phone: string };
  quota?: string;
  total?: number;
  enrolled?: number;
  hours?: string;
  serviceHours?: string;
  category?: string;
  lessonsDone?: number;
  lessonsTotal?: number;
  materialName?: string;
  materialSubtotal?: string;
  courseSubtotal?: string;
  billName?: string;
  lessonBillGroups?: (BillGroup & { items: LessonBillItem[] })[];
  materialBillGroups?: (BillGroup & { items: MaterialBillItem[] })[];
  cardBillGroups?: (BillGroup & { items: CardBillItem[] })[];
  lessonBillTotal?: string;
  materialBillTotal?: string;
  cardBillTotal?: string;
  signUpStart?: string;
  signUpEnd?: string;
  courseCover?: string;
  courseName?: string;
  provider?: string;
  goal?: string;
  richDetail?: string;
};
type Message = {
  id: number;
  role: "user" | "assistant";
  text?: string;
  audioUrl?: string;
  duration?: number;
  result?: Topic;
  filterStatus?: string;
  filterDay?: string;
  filterCategory?: string;
  recordIds?: string[];
  selectionMode?: "refund-application";
  listLabel?: string;
  humanContact?: boolean;
  feedbackPrompt?: boolean;
  feedbackIssue?: string;
};
type ConversationContext = { topic?: Topic; filterStatus?: string; filterDay?: string; filterCategory?: string };
type ClarificationContext = { active: boolean; attempts: number };
type RefundConversationContext = {
  topic?: "退费退款" | "活动退款" | "托管退款";
  candidateIds: string[];
  selectedRecordId?: string;
};
type RefundApplicationContext = {
  active: boolean;
  candidateOrderIds: string[];
  selectedOrderId?: string;
};
type SelectedRecord = {
  topic: Topic;
  recordId: string;
  mode?: "refund-application" | "schedule-lessons";
};
type SupportMode = "ai" | "connecting" | "human";
type FeedbackFormData = { parentName: string; phone: string; studentName: string; issue: string };
type StudentProfile = {
  id: StudentId;
  name: string;
  grade: string;
  className?: string;
  school?: string;
  stage: StudentStage;
  statusLabel: string;
  description: string;
  enrollmentOpensAt?: string;
};

const studentProfiles: StudentProfile[] = [
  {
    id: "lin-yinuo",
    name: "林一诺",
    grade: "五年级",
    className: "2 班",
    school: "成都市实验小学",
    stage: "scheduled",
    statusLabel: "已排课",
    description: "已报名，可查询课程、订单和课表",
  },
  {
    id: "lin-xiaoman",
    name: "林小满",
    grade: "三年级",
    className: "1 班",
    school: "成都市实验小学",
    stage: "notOpen",
    statusLabel: "报名未开始",
    description: "8月20日 10:00 开放，暂无订单和课表",
    enrollmentOpensAt: "8月20日 10:00",
  },
];

const businessOptions: Array<{ key: Business; mark: string; title: string; description: string }> = [
  { key: "studyTrip", mark: "研", title: "集体研学活动", description: "报名、订单、行程与出行通知" },
  { key: "afterSchool", mark: "课", title: "课后服务", description: "课程报名、订单与机构咨询" },
  { key: "custody", mark: "托", title: "托管/其他活动", description: "托管报名、订单与活动咨询" },
];

const topicsByBusiness: Record<Business, Array<{ name: Topic; label: string; mark: string; prompt: string }>> = {
  afterSchool: [
    { name: "课程预览", label: "课程报名", mark: "课", prompt: "查看当前可以报名的课程" },
    { name: "我的课表", label: "我的课表", mark: "表", prompt: "查看我的课表" },
    { name: "报名记录", label: "报名记录", mark: "报", prompt: "查看我的报名记录" },
    { name: "缴费订单", label: "缴费账单", mark: "缴", prompt: "查看我的缴费账单" },
    { name: "订单缴费", label: "订单查询", mark: "单", prompt: "查询我的课后服务订单" },
  ],
  studyTrip: [
    { name: "活动报名", label: "活动报名", mark: "报", prompt: "查看我的集体研学活动报名" },
    { name: "研学订单", label: "订单查询", mark: "单", prompt: "查询我的集体研学活动订单" },
    { name: "活动行程", label: "活动行程", mark: "行", prompt: "查看集体研学活动的行程安排" },
    { name: "出行服务", label: "出行通知", mark: "通", prompt: "查看集体研学活动集合与出行通知" },
    { name: "活动退款", label: "退款进度", mark: "退", prompt: "查询集体研学活动退款进度" },
  ],
  custody: [
    { name: "托管报名", label: "托管报名", mark: "托", prompt: "查看可报名的托管服务" },
    { name: "托管订单", label: "托管订单", mark: "单", prompt: "查询我的托管订单" },
    { name: "托管安排", label: "托管安排", mark: "排", prompt: "查看托管时间与接送安排" },
    { name: "其他活动", label: "其他活动", mark: "活", prompt: "查看其他活动报名" },
  ],
};

const supportedTopicsByBusiness: Record<Business, Topic[]> = {
  afterSchool: ["订单缴费", "课程预览", "我的课表", "报名记录", "缴费订单", "机构联系人", "课程", "退费退款"],
  studyTrip: ["活动报名", "研学订单", "活动行程", "出行服务", "活动退款"],
  custody: ["托管报名", "托管订单", "托管安排", "其他活动", "托管退款"],
};

const businessCopy: Record<Business, {
  clarificationOptions: string;
  clarificationExamples: string;
  scopeDescription: string;
  concernDescription: string;
  welcome: string;
  fallback: string;
  humanScope: string;
  voiceHint: string;
  feedbackPlaceholder: string;
  refundTopic: "退费退款" | "活动退款" | "托管退款";
}> = {
  afterSchool: {
    clarificationOptions: "课程报名、订单、课表、退款，还是机构联系人",
    clarificationExamples: "“周三有哪些课”“我的订单”“退款到哪了”或“联系老师”",
    scopeDescription: "当前学生的课程报名、订单、课表、退款和机构联系人",
    concernDescription: "课程或订单",
    welcome: "您好，我是校园服务小助手，我可以帮您查询孩子的课程、订单、课表、账单、退款，您可以直接输入问题，或点击下方的快捷入口",
    fallback: "这个问题我暂时回答不了，怕给你错误信息就不乱说了。我可以查询当前学生的课程报名、订单、课表、退款和机构联系人。如果你问的是这些，请再补充课程名称、年级、校区、上课时间或订单号；其他学校服务问题也可以提交反馈单，我们核对后联系家长。",
    humanScope: "课程、订单和退款问题",
    voiceHint: "语音已收到。你可以继续查询课程报名、订单、课表或机构联系人。",
    feedbackPlaceholder: "请描述课程、订单或退款问题",
    refundTopic: "退费退款",
  },
  studyTrip: {
    clarificationOptions: "活动报名、订单、行程安排、出行通知，还是退款",
    clarificationExamples: "“查看我的活动”“我的订单”“行程怎么安排”“在哪里集合”或“退款到哪了”",
    scopeDescription: "集体研学活动报名、订单、行程安排、出行通知和退款",
    concernDescription: "活动报名或出行",
    welcome: "你好，欢迎使用集体研学活动咨询。你可以直接告诉我活动名称，也可以选择下方快捷服务。",
    fallback: "这个问题我暂时回答不了，怕给你错误信息就不乱说了。我可以查询集体研学活动报名、订单、行程安排、出行通知和退款。如果你问的是这些，请再补充活动名称、出行日期、报名人或订单号；其他学校服务问题也可以提交反馈单，我们核对后联系家长。",
    humanScope: "活动报名、订单与出行问题",
    voiceHint: "语音已收到。你可以继续说明活动名称，或查询报名、订单、行程和集合通知。",
    feedbackPlaceholder: "请描述活动报名、订单或出行问题",
    refundTopic: "活动退款",
  },
  custody: {
    clarificationOptions: "托管报名、托管订单、托管安排，还是其他活动",
    clarificationExamples: "“有哪些托管”“我的托管订单”“托管到几点”或“有什么活动”",
    scopeDescription: "当前学生的托管报名、订单、时间安排和其他活动",
    concernDescription: "托管或活动",
    welcome: "你好，欢迎使用托管/其他活动咨询。你可以直接说出问题，也可以选择下方快捷服务。",
    fallback: "这个问题我暂时回答不了，怕给你错误信息就不乱说了。我可以查询托管报名、托管订单、托管时间安排和其他活动。如果你问的是这些，请再补充托管类型、活动名称或订单号；其他学校服务问题也可以提交反馈单，我们核对后联系家长。",
    humanScope: "托管与活动问题",
    voiceHint: "语音已收到。你可以继续查询托管报名、订单或活动安排。",
    feedbackPlaceholder: "请描述托管或活动问题",
    refundTopic: "托管退款",
  },
};

const topicDisplayNames: Partial<Record<Topic, string>> = {
  订单缴费: "订单查询",
  研学订单: "订单查询",
  课程预览: "课程报名",
  缴费订单: "缴费账单",
};

const topicDisplayName = (topic: Topic) => topicDisplayNames[topic] ?? topic;

function TopicGlyph({ topic, size = 18 }: { topic: Topic; size?: number }) {
  const props = { size, weight: "duotone" as const, "aria-hidden": true };
  if (topic === "订单缴费") return <Receipt {...props} />;
  if (topic === "研学订单") return <Receipt {...props} />;
  if (topic === "缴费订单") return <Receipt {...props} />;
  if (topic === "课程预览" || topic === "课程") return <BookOpenText {...props} />;
  if (topic === "我的课表") return <CalendarDots {...props} />;
  if (topic === "报名记录") return <ClipboardText {...props} />;
  if (topic === "机构联系人") return <Phone {...props} />;
  if (topic === "退费退款" || topic === "活动退款") return <Wallet {...props} />;
  if (topic === "活动报名" || topic === "托管报名") return <Student {...props} />;
  if (topic === "活动行程") return <MapTrifold {...props} />;
  if (topic === "托管订单") return <Receipt {...props} />;
  if (topic === "托管安排") return <CalendarDots {...props} />;
  if (topic === "其他活动") return <Compass {...props} />;
  if (topic === "托管退款") return <Wallet {...props} />;
  return <CalendarDots {...props} />;
}

const initialMessages: Message[] = [
  {
    id: 1,
    role: "assistant",
    text: "你好，请先选择需要咨询的业务。",
  },
];

function formatQuota(record: ServiceRecord): string {
  if (typeof record.total === "number" && typeof record.enrolled === "number") {
    const remaining = Math.max(0, record.total - record.enrolled);
    return remaining <= 0
      ? `${record.total}/${record.total} 人 · 已报满`
      : `${record.enrolled}/${record.total} 人 · 剩余 ${remaining} 个名额`;
  }
  return record.quota ?? "";
}

const SCHEDULE_WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
function formatWeekday(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return "";
  return SCHEDULE_WEEKDAYS[new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).getDay()] ?? "";
}
function formatLessonDateTime(date: string, time: string): string {
  const weekday = formatWeekday(date);
  return weekday ? `${date} （${weekday}）${time}` : `${date} ${time}`;
}

const pyLessonDates = ["2026-09-06", "2026-09-13", "2026-09-20", "2026-09-27", "2026-10-04", "2026-10-11", "2026-10-18", "2026-10-25", "2026-11-01", "2026-11-08", "2026-11-15", "2026-11-22", "2026-11-29", "2026-12-06", "2026-12-13", "2026-12-20"];
const pyLessons = pyLessonDates.map((date, i) => ({ date, time: "19:30-20:15", subject: "Python 数据分析训练营", location: "线上直播教室", teacher: "孟言老师", status: i < 10 ? "已点名" : "待上课" }));
const aiLessonDates = ["2026-08-29", "2026-09-05", "2026-09-12", "2026-09-19", "2026-09-26", "2026-10-03", "2026-10-10", "2026-10-17", "2026-10-24", "2026-10-31", "2026-11-07", "2026-11-14"];
const aiLessons = aiLessonDates.map((date, i) => ({ date, time: "20:00-20:45", subject: "AI 提效工作坊", location: "线上直播教室", teacher: "周屿老师", status: i < 6 ? "已点名" : i === 6 ? "已退款" : i === 7 ? "取消审核中" : i === 8 ? "已取消" : "待上课" }));
const kxLessonDates = ["2026-09-07", "2026-09-14", "2026-09-21", "2026-09-28", "2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26", "2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23"];
const kxLessons = kxLessonDates.map((date, i) => ({ date, time: "17:30-18:15", subject: "少儿科学实验课", location: "锦江校区 3 楼创客教室", teacher: "方可老师", status: i < 4 ? "已点名" : "待上课" }));
const sfLessonDates = ["2026-08-29", "2026-09-05", "2026-09-12", "2026-09-19", "2026-09-26", "2026-10-03", "2026-10-10", "2026-10-17", "2026-10-24", "2026-10-31", "2026-11-07", "2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05", "2026-12-12"];
const sfLessons = sfLessonDates.map((date, i) => ({ date, time: "10:00-10:45", subject: "硬笔书法提升课", location: "锦江校区 2 楼书画室", teacher: "柳清老师", status: i < 8 ? "已点名" : "待上课" }));
const ymLessonDates = ["2026-09-06", "2026-09-13", "2026-09-20", "2026-09-27", "2026-10-04", "2026-10-11", "2026-10-18", "2026-10-25", "2026-11-01", "2026-11-08"];
const ymLessons = ymLessonDates.map((date, i) => ({ date, time: "15:30-16:15", subject: "少儿羽毛球进阶课", location: "锦江校区运动馆", teacher: "郑昊老师", status: i < 3 ? "已点名" : "待上课" }));

const serviceRecords: Record<Topic, ServiceRecord[]> = {
  订单缴费: [
    { id: "OR20260716002", title: "Python 数据分析训练营", subtitle: "已支付 · ¥1,299", status: "已支付", detail: "报名、订单和支付均已完成，班级名额已锁定。", action: "", amount: "¥1,299", createdAt: "2026-07-16 14:20", paidAt: "2026-07-16 14:28", contact: { name: "林晓", phone: "138****6621" }, classCode: "PY2607-A18", className: "Python 7月进阶 2 班" },
    { id: "OR20260722003", title: "数据产品经理实战营", subtitle: "退款中 · ¥1,699", status: "退款中", detail: "平台已完成审核，退款正在原路退回微信支付账户。", action: "查看退款进度", amount: "¥1,699", createdAt: "2026-07-22 09:40", refundMethod: "原路退回", refundAccount: "微信支付账户", refundAppliedAt: "07-25 10:18", refundReviewedAt: "07-25 16:42", refundProcessingAt: "07-26 09:05", refundExpectedAt: "预计 7 月 30 日前到账" },
    { id: "OR20260624017", title: "AI 提效工作坊", subtitle: "已支付 · ¥599", status: "已支付", detail: "订单已支付，课程权益已经生效。", action: "查看学习权益", amount: "¥599", createdAt: "2026-06-24 09:10", paidAt: "2026-06-24 09:16", contact: { name: "林晓", phone: "138****6621" }, classCode: "AI2606-W06", className: "AI 提效 6月班" },
    { id: "OR20260509012", title: "职场表达进阶课", subtitle: "已支付 · ¥399", status: "已支付", detail: "订单已支付，对应课程已经结课。", action: "查看关联课程", amount: "¥399", createdAt: "2026-05-09 11:15", paidAt: "2026-05-09 11:20", contact: { name: "林晓", phone: "138****6621" }, classCode: "PM2605-C03", className: "表达进阶 5月班" },
    { id: "OR20260726011", title: "少儿科学实验课", subtitle: "已支付 · ¥680", status: "已支付", detail: "订单已支付，课程尚未开课，可申请退课。", action: "查看订单", amount: "¥680", createdAt: "2026-07-26 16:02", paidAt: "2026-07-26 16:08", contact: { name: "林晓", phone: "138****6621" }, className: "科学实验周五 1 班" },
    { id: "OR20260727012", title: "硬笔书法提升课", subtitle: "已支付 · ¥520", status: "已支付", detail: "订单已支付，课程尚未开课，可申请退课。", action: "查看订单", amount: "¥520", createdAt: "2026-07-27 11:30", paidAt: "2026-07-27 11:35", contact: { name: "林晓", phone: "138****6621" }, className: "硬笔书法周六 2 班" },
    { id: "OR20260730018", title: "少儿围棋启蒙课", subtitle: "待支付 · ¥760", status: "待支付", detail: "订单已生成，请在今天 22:00 前完成支付，超时订单将自动取消。", action: "继续支付", amount: "¥760", createdAt: "2026-07-30 10:12", contact: { name: "林晓", phone: "138****6621" } },
    { id: "OR20260418071", title: "Excel 商业分析课", subtitle: "已退款 · ¥299", status: "已退款", detail: "退款已完成，款项已原路退回。", action: "查看退款凭证", amount: "¥299", createdAt: "2026-04-18 10:05", refundMethod: "原路退回", refundAccount: "微信支付账户", refundAppliedAt: "04-20 09:12", refundReviewedAt: "04-20 15:08", refundProcessingAt: "04-21 10:30", refundedAt: "2026-04-22 15:36" },
  ],
  课程预览: [
    {
      id: "PRE-ROBOT-01", title: "机器人创客基础课", subtitle: "三至五年级 · 16 课时", hours: "16 课时", status: "可报",
      detail: "从机械结构、动力传动到传感器控制，孩子将在真实任务中完成可运行的创客作品，建立工程思维和解决问题的能力。",
      action: "去报名", amount: "¥680", teacher: "高远老师", schedule: "每周三 17:30–19:00", location: "春熙校区 3 楼创客教室", cover: "/course-data.jpg", features: ["动手搭建", "小班教学", "成果展示"], quota: "剩余 3 名", total: 18, enrolled: 15, category: "科技", className: "机器人创客周三 2 班", contact: { name: "赵老师", phone: "028-8668 2031" },
      featureDetails: [{ title: "任务式搭建", description: "每节课完成一个可运行的机械任务" }, { title: "8 人小班", description: "老师逐组指导结构与程序调试" }, { title: "结课展示", description: "完成个人作品并进行现场讲解" }],
      audience: "适合三至五年级、喜欢拆装和动手探索的学生，无机器人学习基础也可以参加。",
      courseOutline: ["机械结构与齿轮传动", "传感器与基础控制", "创意任务设计", "作品联调与展示"],
      outcomes: ["能够独立完成基础机械结构搭建", "理解传感器与简单控制逻辑", "提升观察、协作与表达能力"],
    },
    {
      id: "PRE-WRITE-05", title: "创意写作表达课", subtitle: "三至六年级 · 16 课时", hours: "16 课时", status: "可报",
      detail: "从观察生活、搭建故事结构到课堂分享，帮助孩子找到可持续的写作方法，让内容更具体、表达更清楚。",
      action: "去报名", amount: "¥720", teacher: "许澄老师", schedule: "每周四 17:20–18:50", location: "青羊校区 2 楼阅读教室", cover: "/course-writing-warm.webp", features: ["主题写作", "表达训练", "作品点评"], quota: "剩余 4 名", total: 18, enrolled: 14, category: "语言",
      featureDetails: [{ title: "生活化选题", description: "从孩子熟悉的场景积累写作素材" }, { title: "结构化表达", description: "用故事地图梳理开头、发展与结尾" }, { title: "逐篇点评", description: "老师给出可执行的修改建议" }],
      audience: "适合三至六年级，写作缺少素材、内容容易空泛，或希望提升口头表达的学生。",
      courseOutline: ["观察与素材收集", "人物和场景描写", "故事结构设计", "修改、朗读与发表"],
      outcomes: ["掌握一套可重复使用的写作步骤", "能够完成结构完整的主题文章", "提升课堂分享和口头表达信心"],
    },
    {
      id: "PRE-PYTHON-02", title: "少儿 Python 编程", subtitle: "四至六年级 · 20 课时", hours: "20 课时", status: "可报",
      detail: "通过游戏、动画和数据小项目学习变量、判断与循环等编程逻辑，最终完成一个可以演示的个人作品。",
      action: "去报名", amount: "¥980", teacher: "郑文老师", schedule: "每周六 09:30–11:00", location: "锦江校区 2 楼机房", cover: "/course-data.jpg", features: ["项目式学习", "代码实践", "作品辅导"], quota: "剩余 1 名", total: 18, enrolled: 17, category: "科技", className: "Python 启蒙周六 1 班", contact: { name: "杨老师", phone: "028-8512 7790" },
      featureDetails: [{ title: "边学边做", description: "每个知识点都对应一个可运行的小项目" }, { title: "一人一机", description: "课堂完成编码、调试和结果展示" }, { title: "作品辅导", description: "围绕个人兴趣完成结课项目" }],
      audience: "适合四至六年级、具备基础电脑操作能力的学生，不要求有编程经验。",
      courseOutline: ["Python 基础语法", "条件判断与循环", "函数和简单数据处理", "个人项目开发"],
      outcomes: ["理解基础编程概念与运行逻辑", "能够独立编写并调试小程序", "完成一个可展示的 Python 项目"],
    },
    {
      id: "PRE-BASKET-06", title: "少儿篮球体能课", subtitle: "三至六年级 · 16 课时", hours: "16 课时", status: "可报",
      detail: "结合篮球基础动作、专项体能和小组对抗，在规范训练中提升协调性、反应速度与团队协作能力。",
      action: "去报名", amount: "¥780", teacher: "陆川老师", schedule: "每周二 17:30–19:00", location: "高新校区体育馆", cover: "/course-data.jpg", features: ["篮球基础", "体能训练", "团队协作"], quota: "剩余 6 名", total: 18, enrolled: 12, category: "体育",
      featureDetails: [{ title: "分层训练", description: "按基础安排运球、传球和投篮任务" }, { title: "科学体能", description: "强化协调、灵敏与核心稳定能力" }, { title: "小组对抗", description: "在比赛情境中学习配合和规则" }],
      audience: "适合三至六年级、希望学习篮球基础或提升身体协调性的学生。",
      courseOutline: ["球性与运球", "传接球与脚步", "投篮和防守基础", "小组战术与比赛"],
      outcomes: ["掌握运球、传球和投篮基础动作", "提升速度、协调与身体控制能力", "建立规则意识和团队合作习惯"],
    },
    {
      id: "PRE-BADMINTON-07", title: "少儿羽毛球进阶课", subtitle: "四至六年级 · 16 课时", hours: "16 课时", status: "已报满",
      detail: "围绕专项步法、发接球和连续回合开展训练，通过针对性练习和实战对练提升稳定性与场上判断。",
      action: "已报满", amount: "¥860", teacher: "何毅老师", schedule: "每周六 15:30–17:00", location: "锦江校区运动馆", cover: "/course-data.jpg", features: ["专项步法", "发接球训练", "实战对练"], quota: "已满", total: 18, enrolled: 18, category: "体育",
      featureDetails: [{ title: "动作纠正", description: "针对握拍、引拍和击球点逐项调整" }, { title: "多球训练", description: "强化启动、移动和连续回球能力" }, { title: "实战反馈", description: "每轮对练后复盘落点与战术选择" }],
      audience: "适合四至六年级、已掌握基本握拍和击球动作，希望进一步提升的学生。",
      courseOutline: ["前后场步法", "发球与接发球", "高远球和网前球", "单打实战策略"],
      outcomes: ["提升移动、击球和连续回合稳定性", "掌握基础发接球与落点控制", "能够在实战中进行简单战术选择"],
    },
  ],
  机构联系人: [
    { id: "ORG-CRS-PY-2607", title: "Python 数据分析训练营", subtitle: "星火青少年发展中心 · 李悦老师", status: "已报名", detail: "已报名课程联系人", action: "联系老师", organizationName: "星火青少年发展中心", className: "Python 7月进阶 2 班", classCode: "PY2607-A18", schedule: "每周三、周日 19:30–21:00", contact: { name: "李悦老师", phone: "180 8623 2368" } },
    { id: "ORG-CRS-AI-2606", title: "AI 提效工作坊", subtitle: "星火青少年发展中心 · 王晴老师", status: "已报名", detail: "已报名课程联系人", action: "联系老师", organizationName: "星火青少年发展中心", className: "AI 提效 6月班", classCode: "AI2606-W06", schedule: "每周四、周六 19:30–21:00", contact: { name: "王晴老师", phone: "189 8051 5016" } },
  ],
  课程: [
    { id: "CRS-PY-2607", title: "Python 数据分析训练营", subtitle: "17 / 25 节 · 进度 68%", status: "学习中", detail: "近期课程安排已确认。", action: "继续学习", progress: 68, teacher: "周然老师", schedule: "7月26日 19:30 · 项目实战答疑", classCode: "PY2607-A18", className: "Python 7月进阶 2 班", cover: "/course-data.jpg", intro: "从 Python 基础到真实业务数据分析，完成清洗、可视化与完整分析报告。", features: ["项目实战", "直播答疑", "作业点评"], lessons: [{ date: "7月26日 周日", time: "19:30–21:00", subject: "数据可视化项目答疑", location: "线上直播教室", teacher: "周然老师" }, { date: "7月29日 周三", time: "19:00–20:30", subject: "业务数据看板实战", location: "星火校区 A302", teacher: "周然老师" }, { date: "8月2日 周日", time: "19:30–21:00", subject: "结课项目说明与分组", location: "线上直播教室", teacher: "许越老师" }], serviceContact: { name: "李悦老师", phone: "180****2368" } },
    { id: "CRS-AI-2606", title: "AI 提效工作坊", subtitle: "8 / 12 节 · 进度 67%", status: "学习中", detail: "近期课程安排已确认。", action: "查看课程目录", progress: 67, teacher: "顾颖老师", schedule: "7月25日 20:00 · 自动化工作流", classCode: "AI2606-W06", className: "AI 提效 6月班", cover: "/course-ai-warm.webp", intro: "围绕办公、内容与数据场景搭建可复用的自动化工作流，减少重复操作。", features: ["场景模板", "工具实操", "案例拆解"], lessons: [{ date: "7月25日 周六", time: "20:00–21:30", subject: "自动化工作流搭建", location: "线上直播教室", teacher: "顾颖老师" }, { date: "7月30日 周四", time: "19:30–21:00", subject: "内容生产提效实践", location: "星火校区 B205", teacher: "顾颖老师" }], serviceContact: { name: "王晴老师", phone: "189****5016" } },
    { id: "CRS-PM-2605", title: "职场表达进阶课", subtitle: "20 / 20 节 · 进度 100%", status: "已结课", detail: "课程已完成，所有作业均已通过。", action: "查看学习总结", progress: 100, teacher: "许澄老师", schedule: "课程已结课", classCode: "PM2605-C03", className: "表达进阶 5月班", cover: "/course-data.jpg", intro: "通过汇报、沟通与演讲训练，建立清晰有重点的职场表达结构。", features: ["情景演练", "逐句点评", "表达模板"] },
    { id: "CRS-EX-2604", title: "Excel 商业分析课", subtitle: "6 / 18 节 · 进度 33%", status: "已过期", detail: "课程已于 2026-07-01 到期，可申请一次 30 天延期。", action: "申请延期", progress: 33, teacher: "陈景老师", schedule: "有效期已结束", classCode: "EX2604-B11", className: "Excel 4月班", cover: "/course-data.jpg", intro: "用函数、透视表和可视化看板解决常见经营分析问题。", features: ["业务案例", "模板下载", "课后练习"] },
    { id: "CRS-DP-2607", title: "数据产品经理公开课", subtitle: "0 / 3 节 · 尚未开始", status: "待开课", detail: "公开课将于 7 月 28 日开课，开课前会通过服务通知提醒。", action: "设置开课提醒", progress: 0, teacher: "叶岚老师", schedule: "7月28日 19:30 · 首次直播", classCode: "DP2607-O09", className: "产品经理公开课 9 班", cover: "/course-data.jpg", intro: "快速了解数据产品从需求分析、指标设计到方案落地的完整路径。", features: ["入门友好", "真实案例", "直播互动"] },
  ],
  我的课表: [
    { id: "SCH-PY", title: "Python 数据分析训练营", subtitle: "", status: "进行中", detail: "", action: "", cover: "/course-data.jpg", schedule: "每周日 19:30–21:00", location: "线上直播教室", className: "Python 数据分析 2609 班", lessonsDone: 10, lessonsTotal: 16, progress: 63, lessons: pyLessons },
    { id: "SCH-AI", title: "AI 提效工作坊", subtitle: "", status: "进行中", detail: "", action: "", cover: "/course-ai-warm.webp", schedule: "每周六 20:00–21:30", location: "线上直播教室", className: "AI 提效 2608 班", lessonsDone: 6, lessonsTotal: 12, progress: 50, lessons: aiLessons },
    { id: "SCH-KX", title: "少儿科学实验课", subtitle: "", status: "进行中", detail: "", action: "", cover: "/course-data.jpg", schedule: "每周一 17:30–19:00", location: "锦江校区 3 楼创客教室", className: "少儿科学实验 锦江 3 班", lessonsDone: 4, lessonsTotal: 12, progress: 33, lessons: kxLessons },
    { id: "SCH-SF", title: "硬笔书法提升课", subtitle: "", status: "进行中", detail: "", action: "", cover: "/course-writing-warm.webp", schedule: "每周六 10:00–11:30", location: "锦江校区 2 楼书画室", className: "硬笔书法 锦江 2 班", lessonsDone: 8, lessonsTotal: 16, progress: 50, lessons: sfLessons },
    { id: "SCH-YM", title: "少儿羽毛球进阶课", subtitle: "", status: "进行中", detail: "", action: "", cover: "/course-data.jpg", schedule: "每周日 15:30–17:00", location: "锦江校区运动馆", className: "少儿羽毛球 锦江 1 班", lessonsDone: 3, lessonsTotal: 10, progress: 30, lessons: ymLessons },
  ],
  报名记录: [
    { id: "BM20260901001", title: "Python 数据分析训练营", subtitle: "Python 数据分析 2609 班", status: "报名成功", detail: "报名已确认，名额已锁定，可在我的课表查看上课安排。", action: "", cover: "/course-data.jpg", className: "Python 数据分析 2609 班", amount: "¥1,599", createdAt: "2026-09-01 09:20", hours: "16 课时", courseSubtotal: "¥1,299", materialName: "Python 数据分析教材 + 实验数据集", materialSubtotal: "¥300" },
    { id: "BM20260825003", title: "AI 提效工作坊", subtitle: "AI 提效 2608 班", status: "报名成功", detail: "报名已确认，开课前将发送上课提醒和入群指引。", action: "", cover: "/course-ai-warm.webp", className: "AI 提效 2608 班", amount: "¥799", createdAt: "2026-08-25 14:08", hours: "12 课时", courseSubtotal: "¥599", materialName: "AI 工具月度会员卡", materialSubtotal: "¥200" },
    { id: "BM20260905008", title: "少儿科学实验课", subtitle: "少儿科学实验 锦江 3 班", status: "部分取消", detail: "已取消 2 课时并退还对应费用，剩余课时保留有效。", action: "", cover: "/course-data.jpg", className: "少儿科学实验 锦江 3 班", amount: "¥880", createdAt: "2026-09-05 10:35", hours: "12 课时", courseSubtotal: "¥720", materialName: "科学实验材料包", materialSubtotal: "¥160" },
    { id: "BM20260712005", title: "硬笔书法提升课", subtitle: "硬笔书法 锦江 2 班", status: "已取消", detail: "报名已于开课前取消，款项原路退回。", action: "", cover: "/course-writing-warm.webp", className: "硬笔书法 锦江 2 班", amount: "¥0", createdAt: "2026-07-12 16:42", hours: "16 课时", courseSubtotal: "¥640", materialName: "书法用具套装", materialSubtotal: "¥120" },
  ],
  缴费订单: [
    { id: "JF20261008002", title: "10月份出勤账单1002", subtitle: "课后服务缴费", status: "待支付", detail: "本账单待支付，名额保留至 10 月 10 日 22:00，逾期将自动取消。", action: "", billName: "10月份出勤账单1002", amount: "¥2,199", createdAt: "2026-10-08 10:15", lessonBillTotal: "¥1,799", lessonBillGroups: [{ orgName: "启明素质教育", subtotal: "¥1,799", items: [{ cover: "/course-data.jpg", courseName: "Python 数据分析训练营", hours: "20 课时", amount: "¥1,799" }] }], materialBillTotal: "¥400", materialBillGroups: [{ orgName: "启明素质教育", subtotal: "¥400", items: [{ cover: "/course-data.jpg", materialName: "Python 数据分析教材 + 实验数据集", courseName: "Python 数据分析训练营", amount: "¥400" }] }] },
    { id: "JF20260912004", title: "9月份兴趣课账单1004", subtitle: "课后服务缴费", status: "待支付", detail: "本账单待支付，请尽快完成缴费以锁定兴趣课名额。", action: "", billName: "9月份兴趣课账单1004", amount: "¥560", createdAt: "2026-09-12 09:40", lessonBillTotal: "¥560", lessonBillGroups: [{ orgName: "启明素质教育", subtotal: "¥560", items: [{ cover: "/course-writing-warm.webp", courseName: "硬笔书法提升课", hours: "14 课时", amount: "¥560" }] }] },
    { id: "JF20260901001", title: "9月份出勤账单1001", subtitle: "课后服务缴费", status: "已支付", detail: "本账单已完成支付，课时、物料与会员卡明细可在下方查看。", action: "", billName: "9月份出勤账单1001", amount: "¥1,899", createdAt: "2026-09-01 09:20", paidAt: "2026-09-01 09:25", lessonBillTotal: "¥1,299", lessonBillGroups: [{ orgName: "启明素质教育", subtotal: "¥1,299", items: [{ cover: "/course-data.jpg", courseName: "Python 数据分析训练营", hours: "16 课时", amount: "¥1,299" }] }], materialBillTotal: "¥300", materialBillGroups: [{ orgName: "启明素质教育", subtotal: "¥300", items: [{ cover: "/course-data.jpg", materialName: "Python 数据分析教材", courseName: "Python 数据分析训练营", amount: "¥300" }] }], cardBillTotal: "¥300", cardBillGroups: [{ orgName: "智学科技", subtotal: "¥300", items: [{ cover: "/course-ai-warm.webp", cardName: "AI 工具月度会员卡", usageCount: "3 次", amount: "¥300" }] }] },
    { id: "JF20260825003", title: "8月份出勤账单1003", subtitle: "课后服务缴费", status: "已支付", detail: "本账单已完成支付，明细可在下方查看。", action: "", billName: "8月份出勤账单1003", amount: "¥799", createdAt: "2026-08-25 14:08", paidAt: "2026-08-25 14:12", lessonBillTotal: "¥599", lessonBillGroups: [{ orgName: "启明素质教育", subtotal: "¥599", items: [{ cover: "/course-ai-warm.webp", courseName: "AI 提效工作坊", hours: "12 课时", amount: "¥599" }] }], materialBillTotal: "¥200", materialBillGroups: [{ orgName: "智学科技", subtotal: "¥200", items: [{ cover: "/course-ai-warm.webp", materialName: "AI 工具月度会员卡", courseName: "AI 提效工作坊", amount: "¥200" }] }] },
    { id: "JF20260910005", title: "9月份补充账单1005", subtitle: "课后服务缴费", status: "已支付", detail: "本账单为物料与会员卡补充缴费，已完成支付。", action: "", billName: "9月份补充账单1005", amount: "¥450", createdAt: "2026-09-10 16:30", paidAt: "2026-09-10 16:35", materialBillTotal: "¥150", materialBillGroups: [{ orgName: "启明素质教育", subtotal: "¥150", items: [{ cover: "/course-writing-warm.webp", materialName: "硬笔书法练习册", courseName: "硬笔书法提升课", amount: "¥150" }] }], cardBillTotal: "¥300", cardBillGroups: [{ orgName: "智学科技", subtotal: "¥300", items: [{ cover: "/course-ai-warm.webp", cardName: "AI 工具月度会员卡", usageCount: "3 次", amount: "¥300" }] }] },
    { id: "JF20260818006", title: "8月份补充账单1006", subtitle: "课后服务缴费", status: "已支付", detail: "本账单为物料补充缴费，已完成支付。", action: "", billName: "8月份补充账单1006", amount: "¥320", createdAt: "2026-08-18 15:22", paidAt: "2026-08-18 15:28", materialBillTotal: "¥320", materialBillGroups: [{ orgName: "智学科技", subtotal: "¥320", items: [{ cover: "/course-ai-warm.webp", materialName: "AI 工具月度会员卡", courseName: "AI 提效工作坊", amount: "¥320" }] }] },
  ],
  退费退款: [
    { id: "RF202607190026", title: "Python 数据分析训练营", subtitle: "申请退款 ¥1,299 · 7月19日", status: "退款中", detail: "审核已通过，预计 7 月 24 日前原路退回微信支付账户。", action: "查看退款节点" },
    { id: "RF202607250031", title: "数据产品经理实战营", subtitle: "退款金额 ¥1,699 · 7月25日", status: "退款中", detail: "平台已完成审核，预计 7 月 30 日前原路退回微信支付账户。", action: "查看退款节点" },
    { id: "RF202606280014", title: "AI 提效工作坊", subtitle: "申请退款 ¥599 · 6月28日", status: "已拒绝", detail: "退款申请因已超过可退期限未通过，如有异议可申请人工复核。", action: "申请人工复核" },
    { id: "RF202604200008", title: "Excel 商业分析课", subtitle: "退款金额 ¥299 · 4月20日", status: "已到账", detail: "退款已于 2026-04-22 15:36 原路退回微信支付账户。", action: "查看退款凭证" },
  ],
  活动报名: [
    { id: "TRIP-260801", title: "航天科技探索营", subtitle: "3天2晚 · 北京航天城", status: "可报名", detail: "走进航天科普中心，解锁火箭结构与太空生活。", action: "立即报名", amount: "¥2,680", cover: "/course-data.jpg", date: "8月1日–8月3日", signUpStart: "6月20日 09:00", signUpEnd: "7月25日 22:00", courseCover: "/course-ai-warm.webp", courseName: "火箭结构与航天工程入门", provider: "星河航天科普中心", goal: "激发学生对航天科技的兴趣，建立工程思维与团队协作能力，完成一次完整的小型火箭模型制作与发射。", richDetail: "<p>本活动面向 3–8 年级学生，由航天科普导师全程带队。</p><p><strong>行程亮点：</strong></p><ul><li>参观航天科普中心，了解火箭发展历程；</li><li>动手制作水火箭并完成发射测试；</li><li>模拟太空生活舱体验，学习空间站知识；</li><li>完成研学手册，颁发探究式学习证书。</li></ul><p>活动含食宿、保险与导师费用，家长无需陪同。</p>" },
    { id: "TRIP-260815", title: "海洋生态研学营", subtitle: "3天2晚 · 青岛", status: "已报名", detail: "报名已确认，学生与监护人信息完整。", action: "查看报名凭证", amount: "¥2,280", cover: "/course-writing-warm.webp", date: "8月15日–8月17日", signUpStart: "6月10日 09:00", signUpEnd: "7月31日 22:00", courseCover: "/course-data.jpg", courseName: "海洋生物多样性与潮间带观察", provider: "蔚蓝海洋科普基地", goal: "引导学生认识海洋生态系统，建立环保意识，掌握潮间带生物观察与科学记录方法。", richDetail: "<p>在海洋科学馆与潮间带开展沉浸式探究，由具备海洋生物学背景的导师带队。</p><ul><li>海洋生物多样性主题课程；</li><li>潮间带野外观察与标本记录；</li><li>海洋保护主题工作坊；</li></ul><p>含食宿、保险、课程材料与导师费用。</p>" },
    { id: "TRIP-260720", title: "自然博物探索日", subtitle: "1天 · 上海", status: "已报名", detail: "报名已确认，活动结束后将发送回顾。", action: "查看报名凭证", amount: "¥399", cover: "/course-ai-warm.webp", date: "7月20日", signUpStart: "5月20日 09:00", signUpEnd: "6月25日 22:00", courseCover: "/course-data.jpg", courseName: "生命演化与自然笔记", provider: "自然博物馆教育中心", goal: "帮助学生建立生物演化的时间概念，学会用自然笔记记录观察，培养科学探究习惯。", richDetail: "<p>在自然博物馆内开展主题探究，配合展厅观察完成自然笔记。</p><ul><li>生命演化主题讲解；</li><li>自然笔记工作坊；</li><li>颁发探究学习证书。</li></ul>" },
    { id: "TRIP-260903", title: "古都文化行走课堂", subtitle: "1天 · 西安", status: "报名已截止", detail: "本期报名已截止，可关注下学期同类活动。", action: "", amount: "¥680", cover: "/course-writing-warm.webp", date: "9月3日", signUpStart: "5月15日 09:00", signUpEnd: "6月30日 22:00", courseCover: "/course-ai-warm.webp", courseName: "古都建筑与历史人文探究", provider: "华夏文化研学社", goal: "通过实地行走与史料研读，让学生理解古都城市格局与历史变迁，提升人文素养。", richDetail: "<p>沿西安城墙与博物馆开展行走式课堂，由历史文化导师讲解。</p><ul><li>城墙建筑形制与防御体系；</li><li>馆藏文物背后的朝代故事；</li><li>分组完成古都探究小报。</li></ul>" },
  ],
  研学订单: [
    { id: "XY20260718001", title: "航天科技探索营", subtitle: "已支付 · ¥2,680", status: "已支付", detail: "订单已支付，活动名额已锁定。", action: "", amount: "¥2,680", createdAt: "2026-07-18 10:26", paidAt: "2026-07-18 10:31", classCode: "TRIP260801", className: "航天科技探索营活动群" },
    { id: "XY20260712008", title: "海洋生态研学营", subtitle: "退款中 · ¥2,280", status: "退款中", detail: "退款正在原路退回原支付账户。", action: "", amount: "¥2,280", createdAt: "2026-07-12 15:08", paidAt: "2026-07-12 15:14", classCode: "TRIP260815", className: "海洋生态研学营活动群" },
    { id: "XY20260618006", title: "自然博物探索日", subtitle: "已退款 · ¥399", status: "已退款", detail: "退款已完成，款项已原路退回。", action: "", amount: "¥399", createdAt: "2026-06-18 09:12", paidAt: "2026-06-18 09:18", classCode: "TRIP260720", className: "自然博物探索日活动群" },
    { id: "XY20260602003", title: "古都文化行走课堂", subtitle: "部分退款 · ¥680", status: "部分退款", detail: "因行程项目调整，部分费用已原路退回，剩余费用已结算。", action: "", amount: "¥680", createdAt: "2026-06-02 14:45", paidAt: "2026-06-02 14:51", classCode: "TRIP260903", className: "古都文化行走课堂活动群" },
  ],
  活动行程: [
    { id: "PLAN-260801", title: "航天科技探索营", subtitle: "3天2晚 · 8月1日出发", status: "待出发", detail: "行程已经确认，如遇调整会通过服务通知发送。", action: "查看完整行程", date: "8月1日–8月3日", location: "北京航天城", meeting: "8月1日 07:30 · 学校东门", leader: "王辰老师", leaderPhone: "186****1735", itinerary: [{ time: "07:30", content: "学校东门集合签到" }, { time: "10:30", content: "抵达航天科普中心" }, { time: "14:00", content: "火箭结构主题课程" }, { time: "19:30", content: "小组任务与复盘" }] },
    { id: "PLAN-260815", title: "海洋生态研学营", subtitle: "3天2晚 · 8月15日出发", status: "待确认", detail: "最终车次与集合安排将在出发前 3 天确认。", action: "订阅行程通知", date: "8月15日–8月17日", location: "青岛海洋科学馆", meeting: "待通知", leader: "陈乐老师", leaderPhone: "139****4082", itinerary: [{ time: "08:00", content: "预计集合出发" }, { time: "13:30", content: "海洋生物多样性课程" }, { time: "16:00", content: "潮间带观察实践" }] },
    { id: "PLAN-260720", title: "自然博物探索日", subtitle: "1天 · 行程已结束", status: "已结束", detail: "当日行程已全部完成。", action: "查看活动回顾", date: "7月20日", location: "上海自然博物馆", meeting: "已结束", leader: "宋佳老师", leaderPhone: "137****9920", itinerary: [{ time: "09:00", content: "集合入馆" }, { time: "10:00", content: "生命演化主题讲解" }, { time: "14:00", content: "自然笔记工作坊" }] },
  ],
  出行服务: [
    { id: "NOTICE-260801", title: "航天科技探索营出行通知", subtitle: "8月1日 07:30 · 学校东门", status: "已确认", detail: "集合信息、带队老师和物品清单已确认。", action: "确认已阅读", date: "8月1日", meeting: "07:30 · 学校东门", leader: "王辰老师", leaderPhone: "186****1735", participant: "林一诺", checklist: ["学生证件", "水杯", "运动鞋", "薄外套"] },
    { id: "NOTICE-260815", title: "海洋生态研学营出行通知", subtitle: "集合时间待确认", status: "待更新", detail: "最终集合时间将在出发前 3 天更新。", action: "开启通知提醒", date: "8月15日", meeting: "待通知", leader: "陈乐老师", leaderPhone: "139****4082", participant: "林一诺", checklist: ["学生证件", "防晒用品", "速干衣", "备用鞋袜"] },
    { id: "NOTICE-INS-01", title: "集体研学活动保险信息", subtitle: "本学期活动保障", status: "已生效", detail: "研学意外保障已生效，覆盖当前已报名活动。", action: "查看保障范围", participant: "林一诺", contact: { name: "林晓", phone: "138****6621" } },
  ],
  活动退款: [
    { id: "TRF-260712", title: "城市建筑探索营", subtitle: "退款 ¥880 · 7月12日", status: "退款中", detail: "退款审核已通过，预计 3 个工作日内原路退回。", action: "查看退款节点" },
    { id: "TRF-260605", title: "湿地生态观察日", subtitle: "退款 ¥499 · 6月5日", status: "已到账", detail: "退款已于 6月7日原路到账。", action: "查看退款凭证" },
  ],
  托管报名: [
    { id: "CUS-NOON-01", title: "安心午托", subtitle: "周一至周五 · 午餐+午休", status: "可报名", detail: "含营养午餐、安静午休和午间看护，放学后由老师统一接送。", action: "去报名", amount: "¥880/月", schedule: "周一至周五 12:00–14:00", location: "学校托管中心 1 楼", category: "午托", contact: { name: "王老师", phone: "028-8668 2045" } },
    { id: "CUS-AFT-02", title: "成长晚托", subtitle: "周一至周五 · 作业辅导", status: "可报名", detail: "含作业辅导、兴趣阅读和加餐，家长可在 18:30 后接送。", action: "去报名", amount: "¥1,280/月", schedule: "周一至周五 16:30–19:00", location: "学校托管中心 2 楼", category: "晚托", contact: { name: "张老师", phone: "028-8668 2046" } },
    { id: "CUS-FULL-03", title: "全天托管", subtitle: "工作日全天 · 含三餐", status: "可报名", detail: "覆盖早送、午托、晚托，含三餐两点，适合双职工家庭。", action: "去报名", amount: "¥2,680/月", schedule: "周一至周五 07:30–19:00", location: "学校托管中心", category: "全托", contact: { name: "李老师", phone: "028-8668 2047" } },
  ],
  托管订单: [
    { id: "CO20260901003", title: "成长晚托（9月）", subtitle: "已支付 · ¥1,280", status: "已支付", detail: "9月晚托服务已生效，作业辅导和加餐正常提供。", action: "查看服务详情", amount: "¥1,280", paidAt: "2026-08-28 09:12", participant: "林一诺", contact: { name: "张老师", phone: "028-8668 2046" } },
    { id: "CO20261005006", title: "安心午托（10月）", subtitle: "待支付 · ¥880", status: "待支付", detail: "名额已保留，请在今天 22:00 前完成支付。", action: "继续支付", amount: "¥880", participant: "林一诺", date: "10月8日生效" },
  ],
  托管安排: [
    { id: "SCH-NOON-09", title: "安心午托 9月安排", subtitle: "已生效 · 9月1日起", status: "进行中", detail: "午餐 12:10、午休 12:40–13:40，14:00 送回班级。", action: "查看接送安排", schedule: "周一至周五 12:00–14:00", location: "学校托管中心 1 楼", leader: "王老师", leaderPhone: "028-8668 2045", participant: "林一诺" },
    { id: "SCH-AFT-09", title: "成长晚托 9月安排", subtitle: "已生效 · 9月1日起", status: "进行中", detail: "16:30 接到托管中心，作业辅导 17:00–18:30，18:40 加餐。", action: "查看接送安排", schedule: "周一至周五 16:30–19:00", location: "学校托管中心 2 楼", leader: "张老师", leaderPhone: "028-8668 2046", participant: "林一诺", checklist: ["作业登记本", "水杯", "接送卡"] },
  ],
  其他活动: [
    { id: "ACT-260910", title: "校园科创节", subtitle: "9月10日 · 校内", status: "报名中", detail: "面向三至六年级的科创展示与体验活动，可现场报名。", action: "去报名", amount: "免费", date: "9月10日 14:00", location: "学校科技馆", participant: "林一诺" },
    { id: "ACT-261020", title: "亲子趣味运动会", subtitle: "10月20日 · 校体育场", status: "报名中", detail: "需家长陪同参加，限额 40 组家庭。", action: "去报名", amount: "¥60/组", date: "10月20日 09:00", location: "校体育场", participant: "林一诺" },
    { id: "ACT-260805", title: "暑期阅读打卡营", subtitle: "已结束 · 8月", status: "已结束", detail: "活动已结束，打卡证书已发放。", action: "查看活动回顾", amount: "免费", participant: "林一诺" },
  ],
  托管退款: [
    { id: "CRF-260810", title: "安心午托（8月）", subtitle: "退款 ¥880 · 8月10日", status: "已到账", detail: "退款已于 8月12日原路退回微信支付账户。", action: "查看退款凭证" },
    { id: "CRF-260705", title: "成长晚托（7月）", subtitle: "退款 ¥1,280 · 7月5日", status: "退款中", detail: "退款审核已通过，预计 3 个工作日内原路退回。", action: "查看退款节点" },
  ],
};

const classQrImages: Record<string, string> = {
  "PY2607-A18": "/qr-py2607.png",
  "AI2606-W06": "/qr-ai2606.png",
  "PM2605-C03": "/qr-pm2605.png",
  "EX2604-B11": "/qr-ex2604.png",
  "DP2607-O09": "/qr-dp2607.png",
  TRIP260801: "/qr-ai2606.png",
  TRIP260815: "/qr-dp2607.png",
  TRIP260720: "/qr-py2607.png",
  TRIP260903: "/qr-ex2604.png",
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [business, setBusiness] = useState<Business | null>(null);
  const [studentId, setStudentId] = useState<StudentId>("lin-yinuo");
  const [studentPickerOpen, setStudentPickerOpen] = useState(false);
  const [supportMode, setSupportMode] = useState<SupportMode>("ai");
  const [value, setValue] = useState("");
  const [inputMode, setInputMode] = useState<"text" | "voice">("text");
  const [isTyping, setIsTyping] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<SelectedRecord | null>(null);
  const [feedbackIssue, setFeedbackIssue] = useState<string | null>(null);
  const [submittedRefundOrderIds, setSubmittedRefundOrderIds] = useState<string[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const secondsRef = useRef(0);
  const messageId = useRef(2);
  const queryContextRef = useRef<ConversationContext>({});
  const clarificationContextRef = useRef<ClarificationContext>({ active: false, attempts: 0 });
  const refundContextRef = useRef<RefundConversationContext>({ candidateIds: [] });
  const refundApplicationContextRef = useRef<RefundApplicationContext>({ active: false, candidateOrderIds: [] });
  const scrollerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeTopics = business ? topicsByBusiness[business] : [];
  const activeBusiness = businessOptions.find((item) => item.key === business);
  const activeStudent = studentProfiles.find((student) => student.id === studentId) ?? studentProfiles[0];

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping, inputMode]);

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
  }, []);

  useEffect(() => {
    const closeLayer = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedRecord(null);
        setFeedbackIssue(null);
        setStudentPickerOpen(false);
      }
    };
    window.addEventListener("keydown", closeLayer);
    return () => window.removeEventListener("keydown", closeLayer);
  }, []);

  const replyFor = (text: string): { text: string; result?: Topic; contextTopic?: Topic; filterStatus?: string; filterDay?: string; filterCategory?: string; recordIds?: string[]; selectionMode?: "refund-application"; listLabel?: string; detail?: SelectedRecord; feedbackPrompt?: boolean } => {
    if (!business) return { text: "请先选择集体研学活动、课后服务或托管/其他活动，我会按对应业务为你查询。" };
    const compactText = text.replace(/\s/g, "");
    const normalizedText = compactText.toLowerCase();
    const greetingIntent = /^(你好|您好|嗨|哈喽|在吗|有人吗|早上好|上午好|中午好|下午好|晚上好|hi|hello)[呀啊吗呢！!。.]?$/i.test(compactText);
    const thanksIntent = /^(谢谢|感谢|多谢|辛苦了|麻烦了)[呀啊啦！!。.]?$/.test(compactText);
    const goodbyeIntent = /^(再见|拜拜|没事了|没有了|不用了|先这样|结束咨询)[呀啊啦！!。.]?$/.test(compactText);
    const acknowledgementIntent = /^(好的|好|行|可以|知道了|明白了|收到)[呀啊啦！!。.]?$/.test(compactText);
    const knownIntent = business === "afterSchool"
      ? /课程|报名|选课|课表|排课|上课|订单|缴费|支付|退款|退费|退课|退班|取消课程|不想上|不想学|到账|机构|联系人|联系电话|联系方式|联系老师|学习进度|周[一二三四五六日天]/.test(compactText)
      : business === "custody"
        ? /托管|晚托|午托|全托|接送|看护|其他活动|活动|报名|缴费|支付|退款|退费|时间|安排|几点|联系人|老师|餐|加餐/.test(compactText)
        : /活动|报名|订单|下单|缴费|支付|退款|退费|行程|日程|集合|出行|通知|带队|老师|物品|保险/.test(compactText);
    const refundApplicationIntent = business === "afterSchool"
      && /退课|退班|取消课程|不想上(?:这门)?课|不想学了|申请退款|办理退款|我要退款|我想退款/.test(compactText);
    const capabilityIntent = /你是谁|你叫什么|你会什么|你能做什么|能帮我什么|可以问什么|怎么用|有什么功能|你是真人|你是机器人|你是AI/.test(compactText);
    const botComplaintIntent = /你.*(?:笨|傻|不行|没用)|回答不对|答非所问|服务太差|一点用没有|什么都不知道/.test(compactText);
    const distressIntent = /着急|急死|焦虑|担心|烦死|难过|不开心|失望|生气|气死|崩溃|郁闷|我要投诉|想投诉/.test(compactText);
    const offTopicIntent = /天气|吃饭|吃什么|早餐|午餐|晚餐|新闻|股票|基金|电影|明星|娱乐|笑话|故事|游戏|星座|感情|世界杯|比分|数学题|翻译|写作业|作文|代码|菜谱|食谱|旅游|酒店|你喜欢|你多大|你几岁|有对象|男的女的|住哪里|住哪|唱歌|陪我聊|无聊/.test(compactText)
      || /\d+(?:\.\d+)?[+\-×x*/]\d+(?:\.\d+)?/.test(normalizedText);
    const vagueInquiry = /^(我想咨询(?:个|一个)?问题?|我想问(?:个|一个)?问题?|问一下|咨询一下|帮我查|帮我看看|我?有个问题|我?有点事|这个|那个|这怎么办|我?不知道怎么弄|怎么弄|怎么办|不知道怎么说|都不是|不是这些)[呀啊吗呢什么一下！!？?。]*$/.test(compactText);
    const clarificationOptions = businessCopy[business].clarificationOptions;
    const clarificationExamples = businessCopy[business].clarificationExamples;
    const scopeDescription = businessCopy[business].scopeDescription;
    const concernDescription = businessCopy[business].concernDescription;

    if (greetingIntent) {
      clarificationContextRef.current = { active: true, attempts: 0 };
      if (activeStudent.stage === "notOpen" && business === "afterSchool") {
        return { text: `你好，我在。${activeStudent.name}目前还没到报名时间。你是想了解报名开放时间，还是确认现在有没有订单或课表？` };
      }
      return { text: `你好，我在。你想问${activeStudent.name}的${clarificationOptions}？直接说一个就行。` };
    }
    if (thanksIntent || goodbyeIntent) {
      clarificationContextRef.current = { active: false, attempts: 0 };
      return { text: goodbyeIntent ? "好的，之后有问题随时来问我。" : "不客气，有其他问题继续告诉我就好。" };
    }
    if (acknowledgementIntent) {
      return clarificationContextRef.current.active
        ? { text: `好，你直接告诉我是${clarificationOptions}，我马上接着帮你查。` }
        : { text: "好的，有其他问题继续说就行。" };
    }
    const existingRefundTitles = new Set(serviceRecords["退费退款"].map((record) => record.title));
    const completedCourseTitles = new Set(serviceRecords["课程"].filter((record) => record.status === "已结课").map((record) => record.title));
    const refundableOrders = serviceRecords["订单缴费"].filter((record) =>
      record.status === "已支付"
      && !existingRefundTitles.has(record.title)
      && !completedCourseTitles.has(record.title)
      && !submittedRefundOrderIds.includes(record.id)
    );
    const applicationContext = refundApplicationContextRef.current;
    if (applicationContext.active && /不退了|算了|取消退课|取消退款/.test(compactText)) {
      refundApplicationContextRef.current = { active: false, candidateOrderIds: [] };
      return { text: "好的，已取消这次退课操作，订单不会发生变化。" };
    }
    if (applicationContext.active) {
      const candidates = applicationContext.candidateOrderIds
        .map((id) => serviceRecords["订单缴费"].find((record) => record.id === id))
        .filter((record): record is ServiceRecord => Boolean(record));
      let selectedOrder = candidates.find((record) => compactText.includes(record.id) || compactText.includes(record.title.replace(/\s/g, "")));
      if (!selectedOrder && /第?(?:一|1)(?:个|笔|门)|^一$/.test(compactText)) selectedOrder = candidates[0];
      if (!selectedOrder && /第?(?:二|2)(?:个|笔|门)|^二$/.test(compactText)) selectedOrder = candidates[1];
      if (selectedOrder) {
        refundApplicationContextRef.current = { ...applicationContext, selectedOrderId: selectedOrder.id };
        return {
          text: `已选中「${selectedOrder.title}」。请核对订单和退款金额，确认后再提交退课申请。`,
          detail: { topic: "订单缴费", recordId: selectedOrder.id, mode: "refund-application" },
        };
      }
    }
    if (refundApplicationIntent) {
      clarificationContextRef.current = { active: false, attempts: 0 };
      if (activeStudent.stage === "notOpen") {
        return { text: `${activeStudent.name}目前没有课后服务订单，因此没有可以申请退课的课程。` };
      }
      refundApplicationContextRef.current = { active: true, candidateOrderIds: refundableOrders.map((record) => record.id) };
      if (!refundableOrders.length) {
        return { text: "我查过当前学生的订单了，目前没有符合退课条件的已支付课程。退款中、已退款或已结课的订单不能重复提交；如果情况特殊，我可以帮你转人工核查。" };
      }
      return {
        text: `可以，我先帮你核对订单。当前有 ${refundableOrders.length} 门课程可以申请退课，请选择具体课程；退款中、已退款和已结课的订单不会显示。`,
        result: "订单缴费",
        recordIds: refundableOrders.map((record) => record.id),
        selectionMode: "refund-application",
        listLabel: "请选择要退的课程",
      };
    }
    if (!applicationContext.active && applicationContext.selectedOrderId && /这笔|刚才|退课.*(?:进度|到哪|状态)|退款.*(?:进度|到哪|状态)/.test(compactText)) {
      const submittedOrder = serviceRecords["订单缴费"].find((record) => record.id === applicationContext.selectedOrderId);
      if (submittedOrder) {
        return { text: `「${submittedOrder.title}」的退课申请刚刚提交成功，目前在“提交申请”阶段。审核通过后会进入原路退款，我会按退款流程继续显示后续进度。` };
      }
    }
    if (botComplaintIntent && !knownIntent) {
      clarificationContextRef.current = { active: true, attempts: 0 };
      return { text: `抱歉，刚才没有帮到你，确实会让人不舒服。你直接告诉我是${clarificationOptions}，我重新帮你查。` };
    }
    if (capabilityIntent) {
      clarificationContextRef.current = { active: true, attempts: 0 };
      return { text: `我是学校服务的在线客服，主要能帮你查询${scopeDescription}。你可以直接说问题；信息不够时，我会继续问你，直到能准确查询。` };
    }
    if (offTopicIntent) {
      clarificationContextRef.current = { active: false, attempts: 0 };
      return { text: `这个问题不在我能查询的范围里，怕给你错误答案，我就不乱说了。我主要能帮你查询${scopeDescription}。如果你正因为${concernDescription}的事情着急，告诉我具体情况，我会陪你一步一步查清楚。` };
    }
    if (distressIntent && !knownIntent) {
      clarificationContextRef.current = { active: true, attempts: 1 };
      return { text: `听起来你现在挺着急的，我在。先告诉我是${clarificationOptions}，我陪你一步一步查清楚。` };
    }
    if (knownIntent) {
      clarificationContextRef.current = { active: false, attempts: 0 };
    } else if (clarificationContextRef.current.active || vagueInquiry) {
      const attempts = clarificationContextRef.current.attempts + 1;
      clarificationContextRef.current = { active: true, attempts };
      if (attempts === 1) {
        return { text: `可以。你先告诉我想查哪一类：${clarificationOptions}？` };
      }
      if (attempts === 2) {
        return { text: `我还没定位到具体问题，当前查询的是${activeStudent.name}。你可以直接说${clarificationExamples}。` };
      }
      return { text: "我怕理解错。请用一句话告诉我“要查什么、哪门课程或哪个订单”；如果暂时说不清，也可以直接转人工。" };
    }

    if (activeStudent.stage === "notOpen") {
      if (business === "afterSchool") {
        if (/订单|缴费|支付|退款|退费|退钱|到账/.test(text)) {
          return { text: `${activeStudent.name}目前没有课后服务订单。报名开放后完成选课和缴费，订单才会出现在这里。` };
        }
        if (/机构|联系人|联系电话|联系方式|老师电话/.test(text)) {
          return { text: `${activeStudent.name}尚未报名课程，目前没有对应的机构联系人。报名并完成排课后，这里才会显示负责机构和老师的联系方式。` };
        }
        if (/报名|课程|选课|课表|排课|上课|周[一二三四五六日天]|几点|什么时候/.test(text)) {
          return { text: `${activeStudent.name}的课后服务报名将于 ${activeStudent.enrollmentOpensAt} 开放。目前还没到报名时间，所以没有可报名课程，也不会生成课表。完成报名后，系统才会推送排课结果。` };
        }
        return { text: `${activeStudent.name}当前处于“报名未开始”状态，开放时间是 ${activeStudent.enrollmentOpensAt}。现在暂无课程、订单和排课数据。` };
      }
      if (business === "custody") return { text: `${activeStudent.name}目前没有托管或其他活动报名记录，因此暂无托管订单和活动安排。` };
      return { text: `${activeStudent.name}目前没有集体研学活动报名记录，因此暂无订单、行程或出行通知。` };
    }
    const allowedTopics = new Set(supportedTopicsByBusiness[business]);
    const collections = (Object.entries(serviceRecords) as Array<[Topic, ServiceRecord[]]>).filter(([topic]) => allowedTopics.has(topic));
    const refundIntent = /退费|退款|退钱|钱退|退了|退没退|退成功|退回|原路退|到账/.test(compactText);
    const asksRefundedOrders = refundIntent && (/哪(?:些|个)?订单.*(?:退款|退了|退回)|(?:已退款|退款了|退了|退回).*订单.*(?:有哪些|哪些|什么)|已退款(?:的)?订单/.test(compactText)
      || (business === "studyTrip" && /订单/.test(compactText) && /已退款|部分退款|退款中/.test(compactText)));
    const refundTopic = businessCopy[business].refundTopic;
    const refundRecords = serviceRecords[refundTopic];
    const previousRefund = refundContextRef.current;
    const refundFollowupIntent = previousRefund.topic === refundTopic
      && queryContextRef.current.topic === refundTopic
      && /那个|这笔|第[一二三123]个|第[一二三123]笔|最后一个|最后一笔|结束|完成|进度|多久|什么时候|没收到|没看到|没到账|还没到|超过|逾期|怎么办|下一步|复核|催一下|原因/.test(compactText);

    const rememberRefund = (record?: ServiceRecord) => {
      refundContextRef.current = {
        topic: refundTopic,
        candidateIds: refundRecords.map((item) => item.id),
        selectedRecordId: record?.id,
      };
    };

    const refundRecordReply = (record: ServiceRecord) => {
      rememberRefund(record);
      const amount = record.subtitle.match(/¥[\d,]+/)?.[0] ?? "这笔款项";
      const wantsDetail = /详情|凭证|节点|打开|具体进度/.test(compactText);
      let replyText: string;
      if (record.status === "已到账") {
        replyText = /没收到|没看到|查不到/.test(compactText)
          ? `系统显示「${record.title}」的 ${amount} 退款已经原路退回。${record.detail} 请先核对原微信支付账户；如果账单里仍没有，我建议带上退款编号 ${record.id} 联系支付渠道核查。`
          : `查到了，「${record.title}」的 ${amount} 退款已经到账。${record.detail}`;
      } else if (record.status === "退款中") {
        replyText = /没收到|没看到|还没到|超过|逾期|怎么办/.test(compactText)
          ? `如果到预计日期后仍没收到「${record.title}」这笔 ${amount} 退款，先核对原微信支付账户；仍未到账时，用退款编号 ${record.id} 联系支付渠道或课程机构核查。当前状态是退款中，${record.detail}`
          : `「${record.title}」这笔 ${amount} 还没到账，目前正在退款中。${record.detail}`;
      } else {
        replyText = `「${record.title}」这笔 ${amount} 没有退款成功。${record.detail} 如果你要继续处理，我可以接着帮你确认人工复核怎么申请。`;
      }
      return wantsDetail
        ? { text: replyText, detail: { topic: refundTopic, recordId: record.id } }
        : { text: replyText, contextTopic: refundTopic };
    };

    for (const [topic, records] of collections) {
      const record = records.find((item) => text.includes(item.id));
      if (record) {
        if (topic === refundTopic) return refundRecordReply(record);
        if (refundIntent && business === "afterSchool" && topic === "订单缴费") {
          const refundRecord = serviceRecords["退费退款"].find((item) => item.title === record.title);
          if (refundRecord) return refundRecordReply(refundRecord);
        }
        if (record.action && text.includes(record.action)) return { text: `已为你发起“${record.action}”。当前为测试流程，正式接入业务系统后会在这里继续完成操作。` };
        return { text: `已定位到这条${topicDisplayName(topic)}记录，下面是当前详情。`, detail: { topic, recordId: record.id } };
      }
    }
    if (!asksRefundedOrders && (refundIntent || refundFollowupIntent)) {
      const refundTitleMatch = refundRecords.find((record) => {
        const normalizedTitle = record.title.replace(/\s/g, "").toLowerCase();
        const shortName = record.title.split(" ")[0].toLowerCase();
        return normalizedText.includes(normalizedTitle) || (shortName.length >= 2 && normalizedText.includes(shortName));
      });
      if (refundTitleMatch) return refundRecordReply(refundTitleMatch);

      const candidateRecords = previousRefund.topic === refundTopic && previousRefund.candidateIds.length
        ? previousRefund.candidateIds.map((id) => refundRecords.find((record) => record.id === id)).filter((record): record is ServiceRecord => Boolean(record))
        : refundRecords;
      let ordinalIndex: number | undefined;
      if (/第?(?:一|1)(?:个|笔)|^一笔/.test(compactText)) ordinalIndex = 0;
      else if (/第?(?:二|2)(?:个|笔)|^二笔/.test(compactText)) ordinalIndex = 1;
      else if (/第?(?:三|3)(?:个|笔)|^三笔|最后(?:一个|一笔)/.test(compactText)) ordinalIndex = candidateRecords.length - 1;
      if (ordinalIndex !== undefined && candidateRecords[ordinalIndex]) return refundRecordReply(candidateRecords[ordinalIndex]);

      const selectedRefund = previousRefund.topic === refundTopic
        ? refundRecords.find((record) => record.id === previousRefund.selectedRecordId)
        : undefined;
      if (selectedRefund) {
        if (/复核|怎么办|下一步/.test(compactText) && selectedRefund.status === "已拒绝") {
          rememberRefund(selectedRefund);
          return { text: `这笔可以申请人工复核。需要核对退款编号 ${selectedRefund.id}、原订单和超过退款期限的具体原因；当前原因为“已超过可退期限”。正式接入后会继续提交复核材料。`, contextTopic: refundTopic };
        }
        return refundRecordReply(selectedRefund);
      }

      rememberRefund();
      const arrived = refundRecords.filter((record) => record.status === "已到账");
      const processing = refundRecords.filter((record) => record.status === "退款中");
      const rejected = refundRecords.filter((record) => record.status === "已拒绝");
      if (/结束|完成|都退|全部|都到账/.test(compactText)) {
        return {
          text: `还没有全部结束：${arrived.map((record) => record.title).join("、") || "暂无"}已到账，${processing.map((record) => record.title).join("、") || "暂无"}还在退款中，${rejected.map((record) => record.title).join("、") || "暂无"}退款未通过。你想继续核对哪一笔？可以直接说课程名或第几笔。`,
          contextTopic: refundTopic,
        };
      }
      if (/哪.*到账|哪个.*到账|已经到账/.test(compactText)) {
        return {
          text: arrived.length ? `目前到账的是「${arrived.map((record) => record.title).join("、")}」。${arrived[0].detail} 另外还有 ${processing.length} 笔退款中、${rejected.length} 笔未通过。` : "目前还没有退款到账。你可以告诉我课程名，我再帮你看具体卡在哪一步。",
          contextTopic: refundTopic,
        };
      }
      if (/没到账|还没退|没退/.test(compactText)) {
        return {
          text: `还没到账的有 ${processing.map((record) => `「${record.title}」退款中`).join("、")}${processing.length && rejected.length ? "；" : ""}${rejected.map((record) => `「${record.title}」未通过`).join("、")}。你想先处理哪一笔？`,
          contextTopic: refundTopic,
        };
      }
      if (previousRefund.topic === refundTopic) {
        return { text: `我还需要确认你指的是哪一笔退款：${refundRecords.map((record, index) => `${index + 1}. ${record.title}`).join("；")}。回复课程名或第几笔就可以。`, contextTopic: refundTopic };
      }
      return {
        text: `可以，我先确认你要查哪一笔。当前有 ${refundRecords.length} 笔退款记录，回复课程名或第几笔，我就能继续查到账时间和处理结果。`,
        result: refundTopic,
      };
    } else {
      for (const [topic, records] of collections) {
        const record = text.includes(topic) ? records.find((item) => text.includes(item.title)) : undefined;
        if (record) return { text: `已定位到这条${topicDisplayName(topic)}记录，下面是当前详情。`, detail: { topic, recordId: record.id } };
      }
      const titleMatches = collections.flatMap(([topic, records]) => records.filter((record) => text.includes(record.title)).map((record) => ({ topic, record })));
      if (titleMatches.length === 1) {
        const match = titleMatches[0];
        return { text: `已找到「${match.record.title}」，下面是当前详情。`, detail: { topic: match.topic, recordId: match.record.id } };
      }
      if (titleMatches.length > 1) return { text: `「${titleMatches[0].record.title}」同时存在于${[...new Set(titleMatches.map((item) => topicDisplayName(item.topic)))].join("、")}中。请告诉我你想查哪一类，避免选错记录。` };
    }

    const dayLabels = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    const explicitDay = text.match(/周[一二三四五六日天]/)?.[0];
    let filterDay = explicitDay === "周天" ? "周日" : explicitDay;
    if (!filterDay && /今天|明天|后天/.test(text)) {
      const offset = text.includes("后天") ? 2 : text.includes("明天") ? 1 : 0;
      filterDay = dayLabels[(new Date().getDay() + offset) % 7];
    }
    const categoryAliases = [
      { name: "体育", pattern: /体育|运动|篮球|羽毛球|足球|体能/ },
      { name: "科技", pattern: /科技|编程|机器人|科学/ },
      { name: "艺术", pattern: /艺术|美术|绘画/ },
      { name: "语言", pattern: /语言|写作|表达/ },
      { name: "音乐", pattern: /音乐|声乐|乐器/ },
      { name: "舞蹈", pattern: /舞蹈|街舞|芭蕾/ },
      { name: "棋类", pattern: /棋类|围棋|象棋/ },
    ];
    let filterCategory = categoryAliases.find((item) => item.pattern.test(text))?.name;

    let topic: Topic | undefined;
    let forcedFilterStatus: string | undefined;
    if (business === "afterSchool") {
      if (asksRefundedOrders) {
        topic = "订单缴费";
        forcedFilterStatus = "已退款";
      }
      else if (refundIntent) topic = "退费退款";
      else if (/补报名|补报|候补|补录/.test(text)) topic = "课程预览";
      else if (/机构|联系人|联系电话|联系方式|校区电话|联系老师/.test(text)) topic = "机构联系人";
      else if (/我的课表|课程表|周课表|本周课|课表安排|查课表|看课表|课表/.test(text)) topic = "我的课表";
      else if (/报名记录|报名明细|报名列表|报名情况|查看报名|查报名/.test(text)) topic = "报名记录";
      else if (/缴费订单|缴费账单|账单明细|缴费明细|出勤账单|查账单|看账单|我的账单|账单/.test(text)) topic = "缴费订单";
      else if (/学习进度|我的课程|已报课程/.test(text)) topic = "课程";
      else if (filterCategory) topic = "课程预览";
      else if (/课程预览|预览课程|课程报名|可报名|选课|报名课程|报名|课程|开课/.test(text)) topic = "课程预览";
      else if (filterDay && /课/.test(text)) topic = "课程预览";
      else if (/订单|缴费|支付/.test(text)) topic = "订单缴费";
    } else if (business === "custody") {
      if (refundIntent) topic = "托管退款";
      else if (/托管.*(?:时间|安排|几点|接送)|时间|安排|几点|接送|日程/.test(compactText)) topic = "托管安排";
      else if (/订单|缴费|支付/.test(text)) topic = "托管订单";
      else if (/其他活动|活动/.test(text)) topic = "其他活动";
      else if (/托管|晚托|午托|全托|报名/.test(text)) topic = "托管报名";
    } else {
      if (asksRefundedOrders) {
        topic = "研学订单";
        forcedFilterStatus = text.includes("部分退款") ? "部分退款" : text.includes("退款中") ? "退款中" : "已退款";
      }
      else if (refundIntent) topic = "活动退款";
      else if (/行程|日程|安排/.test(text)) topic = "活动行程";
      else if (/集合|通知|出行|带队|老师|物品|保险/.test(text)) topic = "出行服务";
      else if (/订单|下单/.test(text)) topic = "研学订单";
      else if (/报名|缴费|支付|活动/.test(text)) topic = "活动报名";
    }
    const previousTopic = queryContextRef.current.topic;
    const asksCourseRecommendation = /适合|推荐|哪个好|选哪|怎么选/.test(text);
    if (!topic && filterDay && previousTopic && allowedTopics.has(previousTopic)) topic = previousTopic;
    if (!topic && previousTopic && allowedTopics.has(previousTopic) && /^(那|那么|还有|再看|换成|其他).*(呢|吗|？|\?)?$/.test(text.trim())) topic = previousTopic;
    if (!topic && previousTopic === "课程预览" && asksCourseRecommendation) topic = previousTopic;
    if (!filterCategory && filterDay && topic === "课程预览") filterCategory = queryContextRef.current.filterCategory;
    if (!filterCategory && asksCourseRecommendation && topic === "课程预览") filterCategory = queryContextRef.current.filterCategory;
    if (topic) {
      const records = serviceRecords[topic];
      const categoryLabel = filterCategory === "艺术" && /美术|绘画/.test(text) ? "美术" : filterCategory;
      const filterStatus = forcedFilterStatus ?? [...new Set(records.map((record) => record.status))].find((status) => text.includes(status));
      const filteredRecords = records.filter((record) => {
        const statusMatched = !filterStatus || record.status === filterStatus;
        const dayMatched = !filterDay || record.schedule?.includes(filterDay) || record.lessons?.some((lesson) => lesson.date.includes(filterDay));
        const categoryMatched = !filterCategory || record.category === filterCategory;
        return statusMatched && dayMatched && categoryMatched;
      });
      const count = filteredRecords.length;
      if (filterCategory && count === 0) {
        const sameCategoryRecords = records.filter((record) => record.category === filterCategory);
        if (sameCategoryRecords.length && filterDay) {
          return {
            text: `${categoryLabel}类课程有 ${sameCategoryRecords.length} 门，但没有安排在${filterDay}。目前是${sameCategoryRecords.map((record) => `「${record.title}」${record.schedule}`).join("、")}。`,
            contextTopic: topic,
            filterDay,
            filterCategory,
          };
        }
        const availableCategories = [...new Set(records.map((record) => record.category).filter(Boolean))].join("、");
        return {
          text: `目前没有可报名的${categoryLabel}类课程。现在可以报名的方向有${availableCategories}，具体是${records.map((record) => `「${record.title}」`).join("、")}。`,
          contextTopic: topic,
          filterCategory,
        };
      }
      if (filterDay && count === 0) {
        return { text: `${filterDay}目前没有可以报名的课程。现有课程分别安排在${[...new Set(records.map((record) => record.schedule).filter(Boolean))].join("、")}。`, contextTopic: topic, filterDay };
      }
      if (topic === "课程预览" && asksCourseRecommendation && !/[一二三四五六1-6]年级/.test(text)) {
        return { text: `可以帮你直接匹配${categoryLabel ? `${categoryLabel}类课程` : "课程"}。先告诉我孩子几年级，我会只从当前可报名课程里给出明确推荐。`, contextTopic: topic, filterCategory };
      }
      if (topic === "订单缴费" && filterStatus === "已退款") {
        return { text: count ? `查到 ${count} 笔已退款订单，下面只展示退款完成的订单。点开可以查看退款金额和到账说明。` : "暂时没有查到已退款订单。你可以提供订单号，我再帮你核对。", result: topic, filterStatus };
      }
      if ((topic === "退费退款" || topic === "活动退款") && !filterStatus) {
        const arrivedCount = filteredRecords.filter((record) => record.status === "已到账").length;
        const processingCount = filteredRecords.filter((record) => record.status === "退款中").length;
        const rejectedCount = filteredRecords.filter((record) => record.status === "已拒绝").length;
        const summary = [arrivedCount && `${arrivedCount} 条已到账`, processingCount && `${processingCount} 条退款中`, rejectedCount && `${rejectedCount} 条未通过`].filter(Boolean).join("、");
        return { text: `查到 ${count} 条退款记录${summary ? `：${summary}` : ""}。请选择具体记录查看到账时间和处理进度。`, result: topic };
      }
      if (topic === "我的课表") {
        return {
          text: `这是${activeStudent.name}近期的课表，共 ${filteredRecords.length} 门课程，如下所示。`,
          result: topic,
        };
      }
      if (topic === "报名记录") {
        return {
          text: `这是${activeStudent.name}的报名记录，共 ${filteredRecords.length} 条，如下所示。`,
          result: topic,
        };
      }
      if (topic === "缴费订单") {
        return {
          text: `这是${activeStudent.name}的缴费账单，共 ${filteredRecords.length} 条，如下所示。`,
          result: topic,
        };
      }
      if (topic === "研学订单") {
        return {
          text: filterStatus ? `查到 ${filteredRecords.length} 笔“${filterStatus}”的研学订单，点开可查看订单金额、学生信息和入群码。` : `这是${activeStudent.name}的集体研学订单，共 ${filteredRecords.length} 笔，如下所示。`,
          result: topic,
          filterStatus,
        };
      }
      const courseNames = filteredRecords.map((record) => `「${record.title}」`).join("、");
      return {
        text: topic === "机构联系人" ? `根据你的已报名课程，查到 ${count} 位对应联系人。未报名课程的联系人不会显示。` : filterCategory ? `有，${categoryLabel}类目前有 ${count} 门可以报名：${courseNames}。` : filterDay ? `${filterDay}有 ${count} 门可以报名：${courseNames}。` : filterStatus ? `查到 ${count} 条“${filterStatus}”的${topicDisplayName(topic)}记录，请选择具体一条。` : topic === "课程预览" ? `目前有 ${count} 门课程可以报名：${courseNames}。点开任意课程可以看介绍、上课时间和报名信息。` : `共查到 ${count} 条${topicDisplayName(topic)}记录，先展示最近 3 条。请选择具体记录，或输入状态继续筛选。`,
        result: topic,
        filterStatus,
        filterDay,
        filterCategory,
      };
    }
    return {
      text: businessCopy[business].fallback,
      feedbackPrompt: true,
    };
  };

  const sendText = (text: string) => {
    const content = text.trim();
    if (!content || isTyping) return;
    if (/转人工|人工客服|找人工|客服人员/.test(content) && supportMode !== "human") {
      transferToHuman(content);
      return;
    }
    if (/返回智能|智能客服|退出人工/.test(content) && supportMode === "human") {
      returnToAi(content);
      return;
    }
    setMessages((current) => [...current, { id: messageId.current++, role: "user", text: content }]);
    setValue("");
    setIsTyping(true);
    window.setTimeout(() => {
      let reply = replyFor(content);
      const emotionLead = /生气|气死|烦死|失望|太差|投诉|崩溃|回答不对|答非所问/.test(content)
        ? "抱歉这件事让你这么不舒服。"
        : /着急|急死|焦虑|担心|怎么还没/.test(content)
          ? "我理解你现在比较着急。"
          : /难过|不开心|郁闷/.test(content)
            ? "听起来你现在不太好受。"
            : "";
      if (emotionLead && !/^(抱歉|我理解|听起来|听得出来)/.test(reply.text)) {
        reply = { ...reply, text: `${emotionLead}${reply.text}` };
      }
      const nextContextTopic = reply.detail?.topic ?? reply.result ?? reply.contextTopic;
      if (nextContextTopic) queryContextRef.current = { topic: nextContextTopic, filterStatus: reply.filterStatus, filterDay: reply.filterDay, filterCategory: reply.filterCategory };
      if (reply.detail) {
        setMessages((current) => [...current, { id: messageId.current++, role: "assistant", text: reply.text }]);
        setSelectedRecord(reply.detail);
      } else {
        setMessages((current) => [...current, {
          id: messageId.current++,
          role: "assistant",
          text: reply.text,
          result: reply.result,
          filterStatus: reply.filterStatus,
          filterDay: reply.filterDay,
          filterCategory: reply.filterCategory,
          recordIds: reply.recordIds,
          selectionMode: reply.selectionMode,
          listLabel: reply.listLabel,
          feedbackPrompt: reply.feedbackPrompt,
          feedbackIssue: reply.feedbackPrompt ? content : undefined,
        }]);
      }
      setIsTyping(false);
    }, 650);
  };

  const transferToHuman = (requestText = "转人工客服") => {
    if (!business || isTyping || supportMode !== "ai") return;
    setMessages((current) => [...current, { id: messageId.current++, role: "user", text: requestText }]);
    setValue("");
    setSupportMode("connecting");
    setIsTyping(true);
    window.setTimeout(() => {
      setMessages((current) => [...current, {
        id: messageId.current++,
        role: "assistant",
        text: `已为你接入人工客服李悦老师。她可以看到当前对话，会继续处理你的${businessCopy[business].humanScope}。以下是她的联系方式和微信二维码。`,
        humanContact: true,
      }]);
      setSupportMode("human");
      setIsTyping(false);
    }, 800);
  };

  const returnToAi = (requestText = "返回智能客服") => {
    if (supportMode !== "human" || isTyping) return;
    setMessages((current) => [
      ...current,
      { id: messageId.current++, role: "user", text: requestText },
      { id: messageId.current++, role: "assistant", text: "已切换回智能客服，你可以继续输入或说出要查询的问题。" },
    ]);
    setSupportMode("ai");
    setValue("");
  };

  const submitFeedback = () => {
    setFeedbackIssue(null);
    setMessages((current) => [
      ...current.map((message) => message.feedbackPrompt ? { ...message, feedbackPrompt: false } : message),
      {
        id: messageId.current++,
        role: "assistant",
        text: "反馈已提交，我们将在 3 个工作日内联系您，请耐心等待。",
      },
    ]);
  };

  const openResultRecord = (topic: Topic, record: ServiceRecord, mode?: "refund-application") => {
    if (mode === "refund-application") {
      refundApplicationContextRef.current = {
        ...refundApplicationContextRef.current,
        active: true,
        selectedOrderId: record.id,
      };
      setSelectedRecord({ topic, recordId: record.id, mode });
      return;
    }
    if (topic === "我的课表") {
      setSelectedRecord({ topic, recordId: record.id, mode: "schedule-lessons" });
      return;
    }
    if (topic === "退费退款" || topic === "活动退款") {
      refundContextRef.current = {
        topic,
        candidateIds: serviceRecords[topic].map((item) => item.id),
        selectedRecordId: record.id,
      };
      queryContextRef.current = { topic };
    }
    setSelectedRecord({ topic, recordId: record.id });
  };

  const submitRefundApplication = (record: ServiceRecord) => {
    setSelectedRecord(null);
    setSubmittedRefundOrderIds((current) => current.includes(record.id) ? current : [...current, record.id]);
    refundApplicationContextRef.current = { active: false, candidateOrderIds: [], selectedOrderId: record.id };
    setMessages((current) => [
      ...current,
      {
        id: messageId.current++,
        role: "assistant",
        text: `「${record.title}」的退课申请已提交，退款金额为 ${record.amount ?? "订单实付金额"}。当前进度是“提交申请”，审核通过后将原路退回原支付账户，你可以继续问我“这笔退款到哪了”。`,
      },
    ]);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    sendText(value);
  };

  const startRecording = async () => {
    setVoiceError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVoiceError("当前浏览器不支持录音，请使用文字输入");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const audioUrl = URL.createObjectURL(blob);
        const duration = Math.max(1, secondsRef.current || 1);
        setMessages((current) => [...current, { id: messageId.current++, role: "user", audioUrl, duration }]);
        stream.getTracks().forEach((track) => track.stop());
        setIsTyping(true);
        window.setTimeout(() => {
          setMessages((current) => [...current, { id: messageId.current++, role: "assistant", text: business ? businessCopy[business].voiceHint : "语音已收到。你可以先选择需要咨询的业务。" }]);
          setIsTyping(false);
        }, 700);
      };
      recorder.start();
      setSeconds(0);
      secondsRef.current = 0;
      setRecording(true);
      timerRef.current = window.setInterval(() => setSeconds((current) => {
        const next = current + 1;
        secondsRef.current = next;
        return next;
      }), 1000);
    } catch {
      setVoiceError("无法使用麦克风，请允许录音权限后重试");
    }
  };

  const stopRecording = () => {
    if (!recording) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setRecording(false);
    recorderRef.current?.stop();
  };

  const chooseStudent = (nextStudentId: StudentId) => {
    setStudentId(nextStudentId);
    setStudentPickerOpen(false);
    setSupportMode("ai");
    setIsTyping(false);
    setMessages(initialMessages);
    setSelectedRecord(null);
    setFeedbackIssue(null);
    queryContextRef.current = {};
    clarificationContextRef.current = { active: false, attempts: 0 };
    refundContextRef.current = { candidateIds: [] };
    refundApplicationContextRef.current = { active: false, candidateOrderIds: [] };
    setSubmittedRefundOrderIds([]);
    setValue("");
  };

  const chooseBusiness = (nextBusiness: Business) => {
    setBusiness(nextBusiness);
    setStudentPickerOpen(false);
    setSupportMode("ai");
    setIsTyping(false);
    setMessages(initialMessages);
    setSelectedRecord(null);
    setFeedbackIssue(null);
    queryContextRef.current = {};
    clarificationContextRef.current = { active: false, attempts: 0 };
    refundContextRef.current = { candidateIds: [] };
    refundApplicationContextRef.current = { active: false, candidateOrderIds: [] };
    setSubmittedRefundOrderIds([]);
    setValue("");
  };

  const switchBusiness = () => {
    setBusiness(null);
    setStudentPickerOpen(false);
    setSupportMode("ai");
    setIsTyping(false);
    setMessages(initialMessages);
    setSelectedRecord(null);
    setFeedbackIssue(null);
    queryContextRef.current = {};
    clarificationContextRef.current = { active: false, attempts: 0 };
    refundContextRef.current = { candidateIds: [] };
    refundApplicationContextRef.current = { active: false, candidateOrderIds: [] };
    setSubmittedRefundOrderIds([]);
    setValue("");
  };

  return (
    <main className="workspace">
      <section className="tool" aria-label="在线客服工具">
        <header className="tool-header">
          <img className="agent-avatar" src="/service-avatar-warm.webp" alt="在线客服" />
          <div className="agent-copy">
            <strong>{supportMode === "human" ? "人工客服 · 李悦" : "在线客服"}</strong>
            {business && (
              <button className="agent-business-switch" onClick={switchBusiness} aria-label={`业务切换，当前为${activeBusiness?.title}`}>
                <span>{activeBusiness?.title}</span>
                <ArrowsClockwise size={12} weight="bold" aria-hidden />
              </button>
            )}
          </div>
          {business && (
            <button className="header-student-switch" type="button" onClick={() => setStudentPickerOpen(true)} aria-label={`切换学生，当前为${activeStudent.name}`}>
              <span><Student size={15} weight="duotone" /></span>
              <strong>{activeStudent.name}</strong>
              <CaretDown size={13} aria-hidden />
            </button>
          )}
        </header>

        <div className="chat-area" ref={scrollerRef}>
          <div className="date-divider">今天 10:28</div>
          {messages.map((message, index) => (
            <div className={`message-row ${message.role}`} key={message.id}>
              {message.role === "assistant" && <img className="mini-avatar" src="/service-avatar-warm.webp" alt="" />}
              <div className="message-content">
                {message.text && <div className="message-bubble">{message.id === 1 && business ? activeStudent.stage === "notOpen" ? business === "afterSchool" ? `你好，当前查询的是${activeStudent.name}。课后服务报名将于 ${activeStudent.enrollmentOpensAt} 开放，现在暂无订单和课表。` : business === "custody" ? `你好，当前查询的是${activeStudent.name}，暂时没有托管或其他活动报名记录。` : `你好，当前查询的是${activeStudent.name}，暂时没有集体研学活动报名记录。` : businessCopy[business].welcome : message.text}</div>}
                {message.audioUrl && (
                  <div
                    className="voice-message"
                    role="button"
                    tabIndex={0}
                    onClick={(event) => {
                      const audio = event.currentTarget.querySelector("audio");
                      if (!audio) return;
                      if (audio.paused) void audio.play(); else audio.pause();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") event.currentTarget.click();
                    }}
                    aria-label={`播放 ${message.duration} 秒语音消息`}
                  >
                    <span className="sound-wave"><i /><i /><i /><i /></span>
                    <audio src={message.audioUrl} controls aria-label="播放语音消息" />
                    <b>{message.duration}″</b>
                  </div>
                )}
                {message.humanContact && <HumanContactCard />}
                {message.feedbackPrompt && message.feedbackIssue && <FeedbackPromptCard onOpen={() => setFeedbackIssue(message.feedbackIssue ?? "")} />}
                {message.role === "assistant" && index === 0 && business && (
                  <div className={`topic-grid topics-${business}`} aria-label={`${activeBusiness?.title}快捷咨询`}>
                    {activeTopics.map((topic) => <button key={topic.name} onClick={() => sendText(topic.prompt)}><span><TopicGlyph topic={topic.name} /></span>{topic.label}</button>)}
                  </div>
                )}
                {message.result && <ResultList topic={message.result} filterStatus={message.filterStatus} filterDay={message.filterDay} filterCategory={message.filterCategory} recordIds={message.recordIds} disabledRecordIds={message.selectionMode === "refund-application" ? submittedRefundOrderIds : undefined} listLabel={message.listLabel} onSelect={(record) => openResultRecord(message.result as Topic, record, message.selectionMode)} />}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="message-row assistant typing-row">
              <img className="mini-avatar" src="/service-avatar-warm.webp" alt="" />
              <div className="typing-bubble"><i /><i /><i /></div>
            </div>
          )}
        </div>

        <section className="composer">
          {!business ? <div className="business-required">请先选择咨询业务</div> : <>
          <div className="service-strip">
            {activeTopics.map((topic) => <button key={topic.name} onClick={() => sendText(topic.prompt)}>{topic.label}</button>)}
            <button
              className={`human-service-button ${supportMode === "human" ? "active" : ""}`}
              type="button"
              disabled={supportMode === "connecting"}
              onClick={() => supportMode === "human" ? returnToAi() : transferToHuman()}
              aria-label={supportMode === "human" ? "返回智能客服" : "转人工客服"}
            >
              {supportMode === "human" ? <Robot size={15} weight="duotone" /> : <Headset size={15} weight="duotone" />}
              {supportMode === "connecting" ? "转接中" : supportMode === "human" ? "返回智能" : "转人工"}
            </button>
          </div>
          {voiceError && <div className="voice-error">{voiceError}</div>}
          {inputMode === "text" ? (
            <form className="input-bar" onSubmit={submit}>
              <button type="button" className="mode-switch" onClick={() => setInputMode("voice")} aria-label="切换为语音输入"><Microphone size={22} weight="regular" /></button>
              <input ref={inputRef} value={value} onChange={(event) => setValue(event.target.value)} placeholder="输入你想咨询的问题" aria-label="咨询问题" />
              <button type="submit" className="send-button" disabled={!value.trim() || isTyping} aria-label="发送"><ArrowUp size={22} weight="bold" /></button>
            </form>
          ) : (
            <div className="input-bar voice-bar">
              <button className="mode-switch" onClick={() => { if (recording) stopRecording(); setInputMode("text"); window.setTimeout(() => inputRef.current?.focus(), 0); }} aria-label="切换为文字输入"><Keyboard size={22} weight="regular" /></button>
              <button className={`record-button ${recording ? "recording" : ""}`} onClick={recording ? stopRecording : startRecording}>
                <Microphone className="mic-symbol" size={19} weight="fill" />
                {recording ? `正在聆听 ${seconds}″ · 点击发送` : "点击开始说话"}
              </button>
            </div>
          )}
          <p className="privacy-note">查询结果以实际业务记录为准</p>
          </>}
        </section>

        {selectedRecord && <RecordDetailSheet key={`${selectedRecord.topic}-${selectedRecord.recordId}-${selectedRecord.mode ?? "detail"}`} selection={selectedRecord} student={activeStudent} onClose={() => setSelectedRecord(null)} onRefundSubmit={submitRefundApplication} />}

        {feedbackIssue !== null && business && <FeedbackSheet business={business} initialIssue={feedbackIssue} onClose={() => setFeedbackIssue(null)} onSubmit={submitFeedback} />}

        {studentPickerOpen && business && <StudentSelector activeStudentId={studentId} onClose={() => setStudentPickerOpen(false)} onSelect={chooseStudent} />}

        {!business && <BusinessSelector onSelect={chooseBusiness} />}

      </section>
    </main>
  );
}

function FeedbackPromptCard({ onOpen }: { onOpen: () => void }) {
  return (
    <article className="feedback-prompt-card">
      <span><ClipboardText size={20} weight="duotone" /></span>
      <div><strong>问题还没解决？</strong><small>提交反馈单，我们核对后联系家长</small></div>
      <button type="button" onClick={onOpen}>填写反馈<CaretRight size={15} /></button>
    </article>
  );
}

function FeedbackSheet({ business, initialIssue, onClose, onSubmit }: { business: Business; initialIssue: string; onClose: () => void; onSubmit: (data: FeedbackFormData) => void }) {
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [studentName, setStudentName] = useState("");
  const [issue, setIssue] = useState(initialIssue);
  const [error, setError] = useState("");

  const submitForm = (event: FormEvent) => {
    event.preventDefault();
    const normalizedPhone = phone.replace(/\D/g, "");
    if (!parentName.trim()) {
      setError("请填写家长姓名");
      return;
    }
    if (!/^1\d{10}$/.test(normalizedPhone)) {
      setError("请填写正确的 11 位手机号码");
      return;
    }
    if (issue.trim().length < 5) {
      setError("请再具体描述一下需要处理的问题");
      return;
    }
    onSubmit({ parentName: parentName.trim(), phone: normalizedPhone, studentName: studentName.trim(), issue: issue.trim() });
  };

  return (
    <div className="feedback-backdrop">
      <section className="feedback-sheet" role="dialog" aria-modal="true" aria-labelledby="feedback-title">
        <div className="sheet-handle" />
        <header>
          <div><small>问题反馈</small><h2 id="feedback-title">提交反馈单</h2><p>我们核对信息后会联系家长处理</p></div>
          <button type="button" onClick={onClose} aria-label="关闭反馈表单"><X size={20} /></button>
        </header>
        <form onSubmit={submitForm}>
          <label className="feedback-wide"><span>需要处理的问题</span><textarea value={issue} onChange={(event) => { setIssue(event.target.value); setError(""); }} rows={4} placeholder={businessCopy[business].feedbackPlaceholder} /></label>
          <div className="feedback-field-grid">
            <label><span>家长姓名 <b>*</b></span><input value={parentName} onChange={(event) => { setParentName(event.target.value); setError(""); }} placeholder="请输入家长姓名" /></label>
            <label><span>学生姓名</span><input value={studentName} onChange={(event) => setStudentName(event.target.value)} placeholder="选填" /></label>
          </div>
          <label className="feedback-wide"><span>联系电话 <b>*</b></span><input value={phone} onChange={(event) => { setPhone(event.target.value); setError(""); }} inputMode="tel" autoComplete="tel" placeholder="请输入家长手机号" /></label>
          {error && <div className="feedback-error">{error}</div>}
          <p className="feedback-privacy">提交即表示同意工作人员使用以上信息联系处理本次问题。</p>
          <button className="feedback-submit" type="submit"><CheckCircle size={18} weight="fill" />提交反馈单</button>
        </form>
      </section>
    </div>
  );
}

function HumanContactCard() {
  return (
    <article className="human-contact-card" aria-label="人工客服联系方式">
      <header>
        <span className="human-contact-avatar">李</span>
        <div>
          <small>当前人工客服</small>
          <strong>李悦老师</strong>
        </div>
        <span className="human-online"><i /> 在线</span>
      </header>
      <div className="human-contact-body">
        <img src="/qr-human-service.png" alt="李悦老师微信二维码" />
        <div>
          <small>微信二维码</small>
          <strong>扫码添加客服微信</strong>
          <p>服务时间：每天 09:00–20:00</p>
          <a href="tel:18086232368"><Phone size={15} weight="fill" />180 8623 2368</a>
        </div>
      </div>
      <footer>添加时请备注报名人姓名，方便客服快速核对记录。</footer>
    </article>
  );
}

function StudentSelector({ activeStudentId, onClose, onSelect }: { activeStudentId: StudentId; onClose: () => void; onSelect: (studentId: StudentId) => void }) {
  return (
    <div className="student-picker-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="student-picker" role="dialog" aria-modal="true" aria-labelledby="student-picker-title">
        <div className="sheet-handle" />
        <header>
          <div><small>查询对象</small><h2 id="student-picker-title">切换学生</h2><p>课程、订单和排课结果将按学生独立展示</p></div>
          <button type="button" onClick={onClose} aria-label="关闭学生切换"><X size={20} /></button>
        </header>
        <div className="student-picker-list">
          {studentProfiles.map((student) => {
            const active = student.id === activeStudentId;
            return (
              <button type="button" className={active ? "active" : ""} key={student.id} onClick={() => onSelect(student.id)}>
                <span className="student-picker-avatar"><Student size={21} weight="duotone" /></span>
                <span className="student-picker-copy">
                  <span><strong>{student.name}</strong><em>{[student.grade, student.className].filter(Boolean).join(" ") || student.grade}{student.school ? ` · ${student.school}` : ""}</em></span>
                  <small>{student.description}</small>
                </span>
                <span className="student-picker-status" data-stage={student.stage}>{active ? <CheckCircle size={17} weight="fill" /> : student.statusLabel}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function BusinessSelector({ onSelect }: { onSelect: (business: Business) => void }) {
  return (
    <div className="business-modal-backdrop">
      <section className="business-modal" role="dialog" aria-modal="true" aria-labelledby="business-modal-title">
        <div className="business-modal-mark">客</div>
        <small>开始咨询</small>
        <h2 id="business-modal-title">请选择咨询业务</h2>
        <p>选择后，客服会按照对应业务为你查询信息。</p>
        <div className="business-selector" aria-label="选择咨询业务">
          {businessOptions.map((business, index) => (
            <button key={business.key} autoFocus={index === 0} onClick={() => onSelect(business.key)}>
              <span>{business.key === "studyTrip" ? <Compass size={24} weight="duotone" /> : business.key === "custody" ? <ClipboardText size={24} weight="duotone" /> : <BookOpenText size={24} weight="duotone" />}</span>
              <div><strong>{business.title}</strong><small>{business.description}</small></div>
              <CaretRight size={18} aria-hidden />
            </button>
          ))}
        </div>
        <footer>进入后可随时切换业务</footer>
      </section>
    </div>
  );
}

function ResultList({ topic, filterStatus, filterDay, filterCategory, recordIds, disabledRecordIds, listLabel, onSelect }: { topic: Topic; filterStatus?: string; filterDay?: string; filterCategory?: string; recordIds?: string[]; disabledRecordIds?: string[]; listLabel?: string; onSelect: (record: ServiceRecord) => void }) {
  const [expanded, setExpanded] = useState(false);
  const allRecords = serviceRecords[topic];
  const records = allRecords.filter((record) => {
    const idMatched = !recordIds || recordIds.includes(record.id);
    const statusMatched = !filterStatus || record.status === filterStatus;
    const dayMatched = !filterDay || record.schedule?.includes(filterDay) || record.lessons?.some((lesson) => lesson.date.includes(filterDay));
    const categoryMatched = !filterCategory || record.category === filterCategory;
    return idMatched && statusMatched && dayMatched && categoryMatched;
  });
  const visibleRecords = expanded ? records : records.slice(0, 3);
  return (
    <article className="result-list">
      <header><span>{listLabel ?? (topic === "我的课表" ? "我的课表" : topic === "课程预览" ? "课程报名" : topic === "报名记录" ? "报名记录" : topic === "缴费订单" ? "缴费账单" : filterCategory ? `${filterCategory}类 · ${topicDisplayName(topic)}` : filterDay ? `${filterDay} · ${topicDisplayName(topic)}` : filterStatus ? `${filterStatus} · ${topicDisplayName(topic)}` : `${topicDisplayName(topic)}记录`)}</span><b>共 {records.length} {topic === "我的课表" ? "门" : "条"}</b></header>
      <div className="record-stack">
        {topic === "我的课表" ? (
          <div className="my-schedule">
            {visibleRecords.map((course) => (
              <article className="schedule-course-card" key={course.id} role="button" tabIndex={0} onClick={() => onSelect(course)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(course); } }}>
                {course.cover ? (
                  <img className="schedule-cover" src={course.cover} alt="" />
                ) : (
                  <span className="schedule-cover schedule-cover-placeholder"><CalendarDots size={22} /></span>
                )}
                <div className="schedule-course-main">
                  <strong className="schedule-course-title">{course.title}</strong>
                  <span className="course-meta schedule-course-meta">
                    {course.schedule && <span className="meta-row"><i>上课时间</i>{course.schedule}</span>}
                    {course.location && <span className="meta-row"><i>上课地点</i>{course.location}</span>}
                    {course.lessonsDone != null && course.lessonsTotal != null && <span className="meta-row"><i>课时</i>{course.lessonsDone}/{course.lessonsTotal}</span>}
                  </span>
                  {course.progress != null && (
                    <>
                      <div className="course-progress-head"><span>学习进度</span><strong>{course.progress}%</strong></div>
                      <div className="course-progress"><i style={{ width: `${course.progress}%` }} /></div>
                    </>
                  )}
                  <span className="schedule-lessons-entry">查看课时详情 <CaretRight size={12} aria-hidden /></span>
                </div>
              </article>
            ))}
            {records.length === 0 && <div className="schedule-empty">近期暂无课程安排</div>}
          </div>
        ) : (
          visibleRecords.map((record) => {
            const disabled = disabledRecordIds?.includes(record.id) ?? false;
            return (
            <button key={record.id} className={`record-item${(topic === "缴费订单" || topic === "订单缴费" || topic === "研学订单") ? " record-item--no-mark" : ""}`} disabled={disabled} onClick={() => onSelect(record)}>
              {topic === "缴费订单" || topic === "订单缴费" || topic === "研学订单"
                ? null
                : (topic === "课程预览" || topic === "报名记录" || topic === "活动报名") && record.cover
                ? <img className="record-thumb" src={record.cover} alt="" />
                : <span className="record-mark"><TopicGlyph topic={topic} /></span>}
              <span className="record-copy">
                <strong>{topic === "缴费订单" ? record.billName ?? record.title : record.title}</strong>
                {topic === "订单缴费" || topic === "研学订单" ? (
                  <span className="course-meta order-meta">
                    <span className="meta-row"><i>订单编号</i>{record.id}</span>
                    {record.createdAt && <span className="meta-row"><i>下单时间</i>{record.createdAt}</span>}
                    {record.amount && <span className="meta-row"><i>订单金额</i><em className="course-price">{record.amount}</em></span>}
                  </span>
                ) : topic === "报名记录" ? (
                  <span className="course-meta enrollment-meta">
                    <span className="meta-row"><i>报名班级</i>{record.className ?? "—"}</span>
                    <span className="meta-row"><i>报名编号</i>{record.id}</span>
                    {record.amount && <span className="meta-row"><i>预计金额</i><em className="course-price">{record.amount}</em></span>}
                  </span>
                ) : topic === "缴费订单" ? (
                  <span className="course-meta order-meta">
                    <span className="meta-row"><i>账单编号</i>{record.id}</span>
                    {record.createdAt && <span className="meta-row"><i>下单时间</i>{record.createdAt}</span>}
                    {record.amount && <span className="meta-row"><i>订单金额</i><em className="course-price">{record.amount}</em></span>}
                  </span>
                ) : topic === "课程预览" ? (
                  <span className="course-meta">
                    {record.amount && <span className="meta-row"><i>价格</i><em className="course-price">{record.amount}</em></span>}
                    {record.schedule && <span className="meta-row"><i>上课时间</i>{record.schedule}</span>}
                    {record.quota && <span className="meta-row"><i>名额</i>{formatQuota(record)}</span>}
                  </span>
                ) : topic === "活动报名" ? (
                  <span className="course-meta activity-meta">
                    {record.amount && <span className="meta-row"><i>价格</i><em className="course-price">{record.amount}</em></span>}
                    {record.date && <span className="meta-row"><i>活动时间</i>{record.date}</span>}
                    {record.signUpStart && record.signUpEnd && <span className="meta-row"><i>报名时间</i>{record.signUpStart} – {record.signUpEnd}</span>}
                  </span>
                ) : (
                  <small>{filterDay && record.schedule ? `${record.schedule} · ${record.location ?? "地点待确认"}` : record.subtitle}</small>
                )}
              </span>
              <span className="record-status" data-status={disabled ? "已申请" : record.status}>{disabled ? "已申请" : record.status}</span>
              <CaretRight className="record-arrow" size={16} aria-hidden />
            </button>
            );
          })
        )}
      </div>
      {records.length > 3 && <button className="expand-results" onClick={() => setExpanded((current) => !current)}>{expanded ? (topic === "我的课表" ? "收起课程" : "收起记录") : `查看全部 ${records.length} ${topic === "我的课表" ? "门" : "条"}`}{expanded ? <CaretUp size={15} /> : <CaretDown size={15} />}</button>}
      <p>{topic === "我的课表" ? "课表仅供参考，实际以上课通知为准" : listLabel ? "点击课程，核对订单后提交退课申请" : filterCategory ? `已筛选${filterCategory}类课程${filterDay ? ` · 每${filterDay}上课` : ""}` : filterDay ? `已筛选每${filterDay}上课的课程` : "可输入名称、编号或状态继续筛选"}</p>
    </article>
  );
}

function ScheduleLessonsDetail({ course }: { course: ServiceRecord }) {
  const lessons = course.lessons ?? [];
  return (
    <article className="schedule-lessons-detail" data-course-id={course.id}>
      <div className="schedule-lessons-summary">
        <div><small>班级名称</small><strong>{course.className ?? "—"}</strong></div>
        <div><small>课时进度</small><strong>{course.lessonsDone ?? "—"} / {course.lessonsTotal ?? "—"} · 共 {lessons.length} 节</strong></div>
      </div>
      <ul className="schedule-lessons-list">
        {lessons.map((lesson, index) => {
          const status = lesson.status ?? "待上课";
          return (
            <li className="schedule-lesson-item" key={`${lesson.date}-${lesson.time}-${index}`}>
              <div className="schedule-lesson-row">
                <strong className="schedule-lesson-time">{formatLessonDateTime(lesson.date, lesson.time)}</strong>
                <span className="schedule-lesson-status" data-status={status}>{status}</span>
              </div>
              <div className="schedule-lesson-sub">
                <span>{lesson.courseName ?? course.title}</span>
                <i>·</i>
                <span>{lesson.className ?? course.className ?? "—"}</span>
              </div>
            </li>
          );
        })}
        {lessons.length === 0 && <li className="schedule-lessons-empty">暂无课时明细</li>}
      </ul>
    </article>
  );
}

function PaymentOrderDetail({ record, student }: { record: ServiceRecord; student?: StudentProfile }) {
  const [openKeys, setOpenKeys] = useState<Set<string>>(new Set());
  const toggle = (key: string) => setOpenKeys((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });
  const renderBlock = <T extends Record<string, string>>(
    title: string,
    total: string | undefined,
    groups: ((BillGroup & { items: T[] })[]) | undefined,
    blockKey: string,
    renderItem: (item: T) => ReactNode,
  ) => {
    if (!groups || groups.length === 0) return null;
    return (
      <section className="bill-detail-block" data-block={blockKey}>
        <div className="bill-detail-head"><h4>{title}</h4><strong>{total ?? "—"}</strong></div>
        {groups.map((group, gIndex) => {
          const key = `${blockKey}-${group.orgName}-${gIndex}`;
          const open = openKeys.has(key);
          return (
            <div className="bill-group" key={key}>
              <button type="button" className="bill-group-head" aria-expanded={open} onClick={() => toggle(key)}>
                <span>{group.orgName}</span>
                <em>小计 {group.subtotal}</em>
                {open ? <CaretUp size={14} /> : <CaretDown size={14} />}
              </button>
              {open && (
                <ul className="bill-item-list">
                  {group.items.map((item, iIndex) => (
                    <li className="bill-item" key={`${key}-${iIndex}`}>
                      <img className="bill-item-thumb" src={item.cover} alt="" />
                      <div className="bill-item-info">{renderItem(item)}</div>
                      <em className="bill-item-amount">{item.amount}</em>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    );
  };
  return (
    <section className="payment-order-detail">
      <div className="enrollment-basic">
        <dl>
          <div><dt>账单名称</dt><dd>{record.billName ?? record.title}</dd></div>
          <div><dt>订单金额</dt><dd>{record.amount ?? "—"}</dd></div>
          <div><dt>账单编号</dt><dd>{record.id}</dd></div>
          <div><dt>支付时间</dt><dd>{record.paidAt ?? "—"}</dd></div>
          <div><dt>订单状态</dt><dd><span className="record-status" data-status={record.status}>{record.status}</span></dd></div>
        </dl>
      </div>
      <section className="enrollment-block">
        <h4>学生信息</h4>
        <dl>
          <div className="order-student">
            <dt>学生信息</dt>
            <dd>
              <strong>{student?.name ?? "—"}</strong>
              <span>{[student?.grade, student?.className].filter(Boolean).join(" ") || "—"}</span>
              <small>{student?.school ?? "—"}</small>
            </dd>
          </div>
        </dl>
      </section>
      {renderBlock("课时明细", record.lessonBillTotal, record.lessonBillGroups, "lesson", (item) => (
        <>
          <strong className="bill-item-name">{item.courseName}</strong>
          <small className="bill-item-sub">上课课时数 {item.hours}</small>
        </>
      ))}
      {renderBlock("物料明细", record.materialBillTotal, record.materialBillGroups, "material", (item) => (
        <>
          <strong className="bill-item-name">{item.materialName}</strong>
          <small className="bill-item-sub">所属课程 {item.courseName}</small>
        </>
      ))}
      {renderBlock("会卡明细", record.cardBillTotal, record.cardBillGroups, "card", (item) => (
        <>
          <strong className="bill-item-name">{item.cardName}</strong>
          <small className="bill-item-sub">用卡次数 {item.usageCount}</small>
        </>
      ))}
      {record.detail && <p className="enrollment-note">{record.detail}</p>}
    </section>
  );
}

function RecordDetailSheet({ selection, student, onClose, onRefundSubmit }: { selection: SelectedRecord; student?: StudentProfile; onClose: () => void; onRefundSubmit: (record: ServiceRecord) => void }) {
  const record = serviceRecords[selection.topic].find((item) => item.id === selection.recordId);
  if (!record) return null;
  const isLearningCourse = selection.topic === "课程" && record.status === "学习中";
  const isScheduleLessons = selection.mode === "schedule-lessons";
  const detailTitle = selection.topic === "机构联系人" ? record.organizationName ?? record.title : selection.topic === "缴费订单" ? record.billName ?? record.title : record.title;
  const detailLabel = isScheduleLessons ? "课时详情" : selection.mode === "refund-application" ? "申请退课" : topicDisplayName(selection.topic);
  return (
    <div className="detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`detail-sheet ${isLearningCourse ? "compact-course" : ""} ${isScheduleLessons ? "schedule-lessons-sheet" : ""}`} role="dialog" aria-modal="true" aria-labelledby="detail-sheet-title">
        <div className="sheet-handle" />
        <header><div><small>{detailLabel}</small><h2 id="detail-sheet-title">{detailTitle}</h2></div><button onClick={onClose} aria-label="关闭详情"><X size={20} /></button></header>
        <div className="detail-scroll">{isScheduleLessons ? <ScheduleLessonsDetail course={record} /> : <RecordDetail topic={selection.topic} recordId={selection.recordId} student={student} refundApplication={selection.mode === "refund-application"} onRefundSubmit={onRefundSubmit} />}</div>
      </section>
    </div>
  );
}

function RecordDetail({ topic, recordId, student, refundApplication = false, onRefundSubmit }: { topic: Topic; recordId: string; student?: StudentProfile; refundApplication?: boolean; onRefundSubmit?: (record: ServiceRecord) => void }) {
  const [actionDone, setActionDone] = useState(false);
  const [refundConfirming, setRefundConfirming] = useState(false);
  const record = serviceRecords[topic].find((item) => item.id === recordId);
  if (!record) return null;
  const paid = record.status === "已支付";
  const refunded = record.status === "已退款";
  const refunding = record.status === "退款中";
  const isLearningCourse = topic === "课程" && record.status === "学习中";
  if (refundApplication) {
    return (
      <article className="refund-application-detail" data-order-id={record.id}>
        <section className="refund-application-summary">
          <div className="refund-application-course"><small>退课课程</small><strong>{record.title}</strong><span>{record.className ?? "班级信息以实际订单为准"}</span></div>
          <div className="refund-application-amount"><small>预计退款</small><strong>{record.amount}</strong></div>
          <dl>
            <div><dt>订单编号</dt><dd>{record.id}</dd></div>
            <div><dt>支付时间</dt><dd>{record.paidAt}</dd></div>
            <div><dt>退款方式</dt><dd>原路退回原支付账户</dd></div>
          </dl>
        </section>
        <div className="refund-application-notice">
          <strong>提交前请确认</strong>
          <p>提交后课程名额将进入退课审核。审核通过后，款项按实际可退金额原路退回。</p>
        </div>
        {refundConfirming ? (
          <div className="refund-confirm-actions">
            <p>确定要提交「{record.title}」的退课申请吗？</p>
            <div><button type="button" onClick={() => setRefundConfirming(false)}>再想想</button><button type="button" onClick={() => onRefundSubmit?.(record)}>确认提交</button></div>
          </div>
        ) : (
          <button type="button" className="detail-primary-action refund-submit-button" onClick={() => setRefundConfirming(true)}><span>申请退课</span><b>›</b></button>
        )}
      </article>
    );
  }
  return (
    <article className={`record-detail ${isLearningCourse ? "learning-detail" : ""}`} data-topic={topic} data-status={record.status}>
      {!isLearningCourse && topic !== "机构联系人" && topic !== "订单缴费" && topic !== "研学订单" && topic !== "报名记录" && topic !== "缴费订单" && <div className="detail-head"><span>编号 {record.id}</span><b data-status={record.status}>{record.status}</b></div>}

      {topic === "订单缴费" && (
        <section className={`payment-panel ${paid ? "paid" : refunded ? "refunded" : refunding ? "refunding" : "pending"}`}>
          <div className="order-info">
            <dl>
              <div><dt>课程名称</dt><dd>{record.title}</dd></div>
              {record.amount && <div><dt>订单金额</dt><dd>{record.amount}</dd></div>}
              <div><dt>订单编号</dt><dd>{record.id}</dd></div>
              <div className="order-student">
                <dt>学生信息</dt>
                <dd>
                  <strong>{student?.name ?? "—"}</strong>
                  <span>{[student?.grade, student?.className].filter(Boolean).join(" ") || "—"}</span>
                  <small>{student?.school ?? "—"}</small>
                </dd>
              </div>
              <div><dt>下单时间</dt><dd>{record.createdAt ?? record.paidAt ?? "—"}</dd></div>
              <div><dt>订单状态</dt><dd><span className="record-status" data-status={record.status}>{record.status}</span></dd></div>
            </dl>
          </div>
          {refunded || refunding ? (
            <div className="refund-route-line">
              <span>退款方式</span>
              <strong>{record.refundMethod} · {record.refundAccount}</strong>
            </div>
          ) : (
            <>
              {record.paidAt && <div className="info-line"><span>支付时间</span><strong>{record.paidAt}</strong></div>}
              {!paid && <div className="pending-note">{record.detail}</div>}
            </>
          )}
        </section>
      )}

      {topic === "研学订单" && (
        <section className="payment-panel study-trip-order">
          <div className="order-info">
            <dl>
              <div><dt>活动名称</dt><dd>{record.title}</dd></div>
              <div><dt>订单编号</dt><dd>{record.id}</dd></div>
              <div><dt>下单时间</dt><dd>{record.createdAt ?? "—"}</dd></div>
              <div><dt>订单金额</dt><dd>{record.amount ?? "—"}</dd></div>
              <div><dt>订单状态</dt><dd><span className="record-status" data-status={record.status}>{record.status}</span></dd></div>
              <div className="order-student">
                <dt>学生信息</dt>
                <dd>
                  <strong>{student?.name ?? record.participant ?? "—"}</strong>
                  <span>{[student?.grade, student?.className].filter(Boolean).join(" ") || "—"}</span>
                  <small>{student?.school ?? "—"}</small>
                </dd>
              </div>
            </dl>
          </div>
          {record.paidAt && <div className="info-line"><span>支付时间</span><strong>{record.paidAt}</strong></div>}
          {record.detail && <p className="pending-note">{record.detail}</p>}
          {record.classCode && <JoinGroupCard record={record} groupLabel="活动群" compact />}
        </section>
      )}

      {topic === "报名记录" && (
        <section className="enrollment-detail">
          <div className="enrollment-basic">
            <dl>
              <div><dt>商品名称</dt><dd>{record.title}</dd></div>
              <div><dt>报名班级</dt><dd>{record.className ?? "—"}</dd></div>
              <div><dt>报名编号</dt><dd>{record.id}</dd></div>
              <div><dt>报名时间</dt><dd>{record.createdAt ?? "—"}</dd></div>
              <div><dt>报名状态</dt><dd><span className="record-status" data-status={record.status}>{record.status}</span></dd></div>
            </dl>
          </div>
          <section className="enrollment-block">
            <h4>学生信息</h4>
            <dl>
              <div className="order-student">
                <dt>学生信息</dt>
                <dd>
                  <strong>{student?.name ?? "—"}</strong>
                  <span>{[student?.grade, student?.className].filter(Boolean).join(" ") || "—"}</span>
                  <small>{student?.school ?? "—"}</small>
                </dd>
              </div>
            </dl>
          </section>
          <section className="enrollment-block">
            <h4>商品信息</h4>
            <dl>
              <div><dt>课程名称</dt><dd>{record.title}</dd></div>
              <div><dt>课时数</dt><dd>{record.hours ?? "—"}</dd></div>
              <div><dt>课时费小计金额</dt><dd>{record.courseSubtotal ?? record.amount ?? "—"}</dd></div>
              {record.materialName && <div><dt>物料名称</dt><dd>{record.materialName}</dd></div>}
              {record.materialSubtotal && <div><dt>物料费小计金额</dt><dd>{record.materialSubtotal}</dd></div>}
            </dl>
            {record.amount && <div className="enrollment-total"><span>预计金额</span><strong>{record.amount}</strong></div>}
          </section>
          {record.detail && <p className="enrollment-note">{record.detail}</p>}
        </section>
      )}

      {topic === "缴费订单" && <PaymentOrderDetail record={record} student={student} />}

      {topic === "课程预览" && (
        <section className="preview-panel">
          {/* 2. 课程名称 */}
          <div className="preview-title-row">
            <h3>{record.title}</h3>
            {record.subtitle && <small>{record.subtitle}</small>}
          </div>

          {/* 3. 价格 */}
          <div className="preview-price">
            <div><small>课程费用</small><strong>{record.amount}</strong></div>
          </div>

          {/* 4-6. 课时数 / 上课时间 / 上课地点 */}
          <section className="preview-section preview-class-info" aria-labelledby="preview-class-title">
            <small className="preview-kicker" id="preview-class-title">课程信息</small>
            <dl>
              {record.hours && <div><dt>课时数</dt><dd>{record.hours}</dd></div>}
              <div><dt>上课时间</dt><dd>{record.schedule}</dd></div>
              <div><dt>上课地点</dt><dd>{record.location}</dd></div>
            </dl>
          </section>

          {/* 7. 课程亮点 */}
          <section className="preview-section" aria-labelledby="preview-features-title">
            <small className="preview-kicker" id="preview-features-title">课程亮点</small>
            <div className="preview-feature-list">
              {(record.featureDetails ?? record.features?.map((title) => ({ title, description: "" })) ?? []).map((feature, index) => (
                <article key={feature.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><strong>{feature.title}</strong>{feature.description && <p>{feature.description}</p>}</div>
                </article>
              ))}
            </div>
          </section>

          {/* 8. 课程详情信息 */}
          <section className="preview-section preview-intro" aria-labelledby="preview-intro-title">
            <small className="preview-kicker" id="preview-intro-title">课程详情信息</small>
            <p>{record.detail}</p>
          </section>

          {/* 9. 名额 / 报名状态 */}
          <section className="preview-section preview-class-info preview-quota-status" aria-labelledby="preview-quota-title">
            <small className="preview-kicker" id="preview-quota-title">名额 / 报名状态</small>
            <dl>
              <div><dt>名额</dt><dd>{formatQuota(record)}</dd></div>
              <div><dt>报名状态</dt><dd><span className="record-status" data-status={record.status}>{record.status}</span></dd></div>
            </dl>
          </section>
        </section>
      )}

      {topic === "机构联系人" && (
        <section className="organization-panel">
          <div className="organization-contact">
            <span>{record.contact?.name.slice(0, 1)}</span>
            <div><small>课程联系人</small><strong>{record.contact?.name}</strong></div>
            {record.contact && <a href={`tel:${record.contact.phone.replace(/\s/g, "")}`} aria-label={`拨打${record.contact.name}电话`}>{record.contact.phone}</a>}
          </div>
          <dl className="organization-course-info">
            <div><dt>负责课程</dt><dd>{record.title}</dd></div>
            <div><dt>上课时间</dt><dd>{record.schedule}</dd></div>
          </dl>
          {record.classCode && <JoinGroupCard record={record} compact />}
        </section>
      )}

      {isLearningCourse && (
        <section className="learning-schedule">
          <header>
            <div><strong>近期课表</strong><small>{record.className ?? record.title} · {record.id}</small></div>
            <span>共 {record.lessons?.length ?? 0} 节</span>
          </header>
          <div className="lesson-list">
            {record.lessons?.map((lesson, index) => (
              <article className={index === 0 ? "next" : ""} key={`${lesson.date}-${lesson.time}`}>
                <div className="lesson-time"><strong>{lesson.date}</strong><span>{lesson.time}</span></div>
                <div className="lesson-main">
                  <strong>{index === 0 && <i>下一节</i>}{lesson.subject}</strong>
                  <span>{lesson.location}<b>·</b>{lesson.teacher}</span>
                </div>
              </article>
            ))}
          </div>
          {record.serviceContact && (
            <div className="course-contact">
              <small>课程咨询</small>
              <strong>{record.serviceContact.name}</strong>
              <span>{record.serviceContact.phone}</span>
            </div>
          )}
        </section>
      )}

      {topic === "课程" && record.status !== "学习中" && (
        <section className="course-panel">
          <div className="course-visual">
            <img src={record.cover ?? "/course-data.jpg"} alt={`${record.title}课程封面`} />
            <span>{record.status}</span>
          </div>
          <div className="course-intro"><strong>课程介绍</strong><p>{record.intro ?? record.detail}</p></div>
          <div className="feature-row">{record.features?.map((feature) => <span key={feature}>{feature}</span>)}</div>
          <div className="course-progress-head"><span>学习进度</span><strong>{record.progress ?? 0}%</strong></div>
          <div className="course-progress"><i style={{ width: `${record.progress ?? 0}%` }} /></div>
          <div className="course-info-grid">
            <div><small>班级</small><strong>{record.className ?? "待分班"}</strong></div>
            <div><small>授课老师</small><strong>{record.teacher ?? "待安排"}</strong></div>
            <div className="wide"><small>下次课程</small><strong>{record.schedule ?? "暂无课程安排"}</strong></div>
          </div>
          {record.classCode && <JoinGroupCard record={record} compact />}
        </section>
      )}

      {topic === "活动报名" && (
        <section className="activity-registration">
          <div className="activity-status"><span>{record.status === "已报名" ? "✓" : "报"}</span><div><small>报名状态</small><strong>{record.status}</strong></div>{record.amount && <b>{record.amount}</b>}</div>
          <div className="activity-fields">
            <div><small>价格</small><strong>{record.amount ?? "—"}</strong></div>
            <div><small>活动时间</small><strong>{record.date ?? "待确认"}</strong></div>
            <div className="wide"><small>报名起止时间</small><strong>{record.signUpStart && record.signUpEnd ? `${record.signUpStart} – ${record.signUpEnd}` : "待公布"}</strong></div>
          </div>
          {(record.courseName || record.provider) && (
            <div className="activity-course">
              <small>课程信息</small>
              <div className="activity-course-body">
                {record.courseCover && <img src={record.courseCover} alt={`${record.courseName ?? record.title}课程封面`} />}
                <div>
                  <strong>{record.courseName ?? record.title}</strong>
                  {record.provider && <span>资源提供方：{record.provider}</span>}
                </div>
              </div>
            </div>
          )}
          {record.goal && (
            <div className="activity-goal">
              <small>活动目标</small>
              <p>{record.goal}</p>
            </div>
          )}
          {record.richDetail ? (
            <div className="activity-rich-detail">
              <small>活动详情</small>
              <div dangerouslySetInnerHTML={{ __html: record.richDetail }} />
            </div>
          ) : record.detail ? (
            <p>{record.detail}</p>
          ) : null}
        </section>
      )}

      {topic === "活动行程" && (
        <section className="trip-itinerary">
          <div className="trip-summary"><div><small>活动日期</small><strong>{record.date}</strong></div><div><small>目的地</small><strong>{record.location}</strong></div></div>
          <div className="leader-line"><span>带队老师</span><strong>{record.leader} · {record.leaderPhone}</strong></div>
          <ol>{record.itinerary?.map((item) => <li key={`${item.time}-${item.content}`}><time>{item.time}</time><span>{item.content}</span></li>)}</ol>
        </section>
      )}

      {topic === "出行服务" && (
        <section className="travel-service">
          <div className="meeting-card"><small>集合安排</small><strong>{record.meeting ?? "待通知"}</strong><span>{record.date}</span></div>
          {record.leader && <div className="leader-line"><span>带队老师</span><strong>{record.leader} · {record.leaderPhone}</strong></div>}
          {record.checklist && <div className="travel-checklist"><small>出行物品</small><div>{record.checklist.map((item) => <span key={item}>✓ {item}</span>)}</div></div>}
          <p>{record.detail}</p>
        </section>
      )}

      {(topic === "退费退款" || topic === "活动退款") && (
        <section className="refund-panel">
          <div><span className="done"><i />提交申请</span><span className="done"><i />平台审核</span><span className={record.status === "退款中" ? "current" : "done"}><i />原路退款</span><span className={record.status === "已到账" ? "done" : ""}><i />到账完成</span></div>
          <small>{record.status === "退款中" ? "预计 7 月 24 日前原路退回" : record.detail}</small>
        </section>
      )}

      {!(topic === "课程" && record.status === "学习中") && !(topic === "订单缴费" && ["已退款", "退款中"].includes(record.status)) && topic !== "机构联系人" && !["查看学习权益", "查看退款凭证"].includes(record.action) && record.action && (
        <>
          {actionDone && <div className="action-feedback"><span>✓</span><p><strong>操作已受理</strong><small>测试流程已记录，正式接入后将在这里返回真实处理结果。</small></p></div>}
          <button className="detail-primary-action" disabled={actionDone || record.status === "已报满"} onClick={() => setActionDone(true)}><span>{actionDone ? "已提交" : record.status === "已报满" ? "已报满" : record.action}</span><b>{actionDone ? "✓" : "›"}</b></button>
        </>
      )}
    </article>
  );
}

function JoinGroupCard({ record, compact = false, groupLabel = "班级群" }: { record: ServiceRecord; compact?: boolean; groupLabel?: string }) {
  const qrImage = record.classCode ? classQrImages[record.classCode] : undefined;
  if (!qrImage) return null;
  return (
    <div className={`join-group ${compact ? "compact" : ""}`}>
      <img src={qrImage} alt={`${record.className ?? record.title}入群二维码`} />
      <div><small>{groupLabel} · 入群码</small><strong>{record.className ?? record.title}</strong><p>使用微信扫描二维码加入{groupLabel === "活动群" ? "活动通知群" : "班级群"}</p></div>
    </div>
  );
}
