export const YAQIN_TOPICS = ["benefit_1017", "inson", "status"] as const;

export type YaqinTopic = (typeof YAQIN_TOPICS)[number];

const TOPIC_PATTERNS: Record<YaqinTopic, RegExp> = {
  benefit_1017:
    /nafaqa|nafaqasi|bola\s*puli|bolalar\s*nafaqasi|moddiy yordam|пособи|детск\w* выплат|материальн\w* помощ|соц\w* выплат/i,
  inson: /\binson\b|инсон|ijtimoiy markaz|социальн\w* центр|соцработник|соцработниц/i,
  status: /baraka|ariza\w* status|status\w* ariza|заявк\w* статус|статус\w* заявк/i,
};

export function classifyYaqinOffline(text: string): YaqinTopic[] {
  return YAQIN_TOPICS.filter((topic) => TOPIC_PATTERNS[topic].test(text));
}
