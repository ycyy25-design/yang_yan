import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the customer-service mini-program", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>在线客服｜服务咨询<\/title>/i);
  assert.match(html, /aria-label="在线客服工具"/);
  assert.match(html, /请选择咨询业务/);
  assert.match(html, /集体研学活动/);
  assert.match(html, /课后服务/);
  assert.match(html, /托管\/其他活动/);
  assert.match(html, /service-avatar-warm\.webp/);
});

test("keeps the selected warm editorial design and core interactions in source", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    access(new URL("../public/service-avatar-warm.webp", import.meta.url)),
    access(new URL("../public/course-writing-warm.webp", import.meta.url)),
    access(new URL("../public/course-ai-warm.webp", import.meta.url)),
    access(new URL("../public/qr-human-service.png", import.meta.url)),
  ]);

  assert.match(page, /@phosphor-icons\/react/);
  assert.match(page, /课程报名/);
  assert.match(page, /订单查询/);
  assert.match(page, /机构联系人/);
  assert.match(page, /集体研学活动/);
  assert.match(page, /托管\/其他活动/);
  assert.match(page, /custody/);
  assert.match(page, /托管报名/);
  assert.match(page, /课时数/);
  assert.match(page, /已报满/);
  assert.match(page, /record\.hours/);
  assert.match(page, /<span>\{activeBusiness\?\.title\}<\/span>/);
  assert.match(page, /ArrowsClockwise/);
  assert.doesNotMatch(page, /服务中/);
  assert.match(page, /切换为语音输入/);
  assert.match(page, /转人工客服/);
  assert.match(page, /人工客服 · 李悦/);
  assert.match(page, /返回智能客服/);
  assert.match(page, /HumanContactCard/);
  assert.match(page, /180 8623 2368/);
  assert.match(page, /qr-human-service\.png/);
  assert.match(page, /FeedbackPromptCard/);
  assert.match(page, /FeedbackSheet/);
  assert.match(page, /提交反馈单/);
  assert.match(page, /反馈已提交，我们将在 3 个工作日内联系您，请耐心等待/);
  assert.match(page, /StudentSelector/);
  assert.match(page, /切换学生，当前为/);
  assert.match(page, /林一诺/);
  assert.match(page, /林小满/);
  assert.match(page, /8月20日 10:00/);
  assert.match(page, /目前没有课后服务订单/);
  assert.match(page, /不会生成课表/);
  assert.match(page, /你好，我在/);
  assert.match(page, /我还没定位到具体问题/);
  assert.match(page, /请用一句话告诉我/);
  assert.match(page, /不客气，有其他问题继续告诉我就好/);
  assert.match(page, /这个问题不在我能查询的范围里/);
  assert.match(page, /怕给你错误答案，我就不乱说了/);
  assert.match(page, /抱歉，刚才没有帮到你/);
  assert.match(page, /听起来你现在挺着急的/);
  assert.match(page, /我理解你现在比较着急/);
  assert.match(page, /直到能准确查询/);
  assert.match(page, /请选择要退的课程/);
  assert.match(page, /当前有 \$\{refundableOrders\.length\} 门课程可以申请退课/);
  assert.match(page, /退款中、已退款和已结课的订单不会显示/);
  assert.match(page, /mode: "refund-application"/);
  assert.match(page, /申请退课/);
  assert.match(page, /确认提交/);
  assert.match(page, /原路退回原支付账户/);
  assert.match(page, /退课申请已提交/);
  assert.match(page, /ClarificationContext/);
  assert.doesNotMatch(page, /OR20260722003[^\n]+待支付/);
  assert.match(page, /OR20260722003[^\n]+退款中/);
  assert.match(page, /refundExpectedAt/);
  assert.match(page, /\["已退款", "退款中"\]\.includes/);
  assert.match(page, /\["查看学习权益", "查看退款凭证"\]\.includes/);

  assert.match(css, /Warm editorial system/);
  assert.match(css, /--accent:\s*#df5d43/);
  assert.match(css, /--green:\s*#6f8f6a/);
  assert.match(css, /\.detail-sheet/);
  assert.match(css, /\.record-thumb/);
  assert.match(css, /\.agent-business-switch/);
  assert.match(css, /\.header-student-switch/);
  assert.match(css, /\.student-picker/);
  assert.match(css, /topics-custody/);
  assert.match(css, /course-meta/);
});
