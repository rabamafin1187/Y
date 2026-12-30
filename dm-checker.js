// Re:Mind 文章チェックエンジン v3
// ローカルルールは問題箇所の検出のみ。文章の削除・書き換えは行わない。
// 意味を維持する添削は、明示操作時のAI詳細分析でのみ行う。
// 「会いたい」「寂しい」だけでは警告しない。長さだけで問題扱いしない。

const RULES = [
  {
    id: "催促・詰問",
    patterns: [/なんで返(してくれない|事ない|信ない)/, /既読.*(なのに|ついてる)/, /返事(ちょうだい|くれない|まだ)/, /無視(してる|しないで)/],
    weight: 30,
    advice: "返信を急かす表現は、相手が返信に困る印象を与えやすい表現です",
  },
  {
    id: "相手への感情的負担",
    patterns: [/寂しいから(電話|会い|来て|返事|連絡)/, /忘れないで(ね)?$/, /俺のこと(考えて|思って)/, /会いたい.*(今すぐ|お願い)/],
    weight: 25,
    advice: "自分の寂しさを相手に解消してもらう形に受け取られる可能性があります",
  },
  {
    id: "過度な謝罪",
    patterns: [/(ごめん|申し訳).*(ごめん|申し訳)/s, /本当に(ごめん|申し訳ない).{0,20}(許して|怒ってない)/s],
    weight: 20,
    advice: "謝罪が重いと、相手が慰めなければいけないと感じる可能性があります",
  },
  {
    id: "気持ちの確認・比較",
    patterns: [/前は(もっと|よく)/, /もう好きじゃない/, /どう思ってる/, /可能性(ある|ない)/, /戻りたい/, /復縁/],
    weight: 25,
    advice: "気持ちの確認や昔との比較は、相手が答えに困る可能性があります",
  },
  {
    id: "断りにくい要求",
    patterns: [/絶対(に)?(来て|やって|返して)/, /今すぐ/, /お願いだから/, /じゃないと(嫌|無理)/],
    weight: 20,
    advice: "断る余地が少ない言い方に受け取られる可能性があります",
  },
];

function checkMessage(text) {
  const t = (text || "").trim();
  if (!t) return { score: 0, level: "ok", issues: [] };
  const issues = [];
  let score = 0;
  for (const rule of RULES) {
    if (rule.patterns.some((p) => p.test(t))) {
      issues.push({ type: rule.id, advice: rule.advice });
      score += rule.weight;
    }
  }
  if (t.length > 200) score += 5;
  if (/[!！]{2,}|[？?]{2,}/.test(t)) score += 5;
  score = Math.min(100, score);
  const level = score >= 40 ? "heavy" : score >= 15 ? "caution" : "ok";
  return { score, level, issues };
}

if (typeof module !== "undefined") module.exports = { checkMessage, RULES };
