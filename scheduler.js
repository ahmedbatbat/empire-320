import { CURRICULUM_2026 } from "@/data/curriculum";

export function generateSmartSchedule({ track, startDate, endDate, ratings = {}, postponed = {} }) {
  const trackData = CURRICULUM_2026[track] || CURRICULUM_2026.oloum;
  const subjects = trackData.subjects;

  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  if (totalDays <= 0) return [];
  if (totalDays > 150) totalDays = 150;

  // تحديد المواد الضعيفة (تقييم 1 أو 2 نجوم) لتكثيف ظهورها
  const weakKeys = subjects
    .filter((s) => (ratings[s.key] || 3) <= 2)
    .map((s) => s.key);

  const daysList = [];

  for (let i = 0; i < totalDays; i++) {
    const curDate = new Date(start);
    curDate.setDate(start.getDate() + i);
    const dateKey = curDate.toISOString().split("T")[0];
    const displayDate = `${curDate.getDate()} / ${curDate.getMonth() + 1}`;
    const isToday = curDate.getTime() === today.getTime();
    const isFriday = curDate.getDay() === 5;

    const tasks = [];

    if (isFriday) {
      tasks.push({
        id: `t-${i}-rev`,
        subjectKey: "rev",
        subjectName: "مراجعة شاملة",
        color: "#334155",
        title: "مراجعة تراكمية لأهم أفكار الأسبوع + حل امتحان شامل",
        youtubeQuery: `مراجعة شاملة ${trackData.label} ثانوية عامة 2026`,
        isPostponed: false,
      });
    } else {
      // اختيار 3 إلى 4 مواد يومياً مع إعطاء أولوية للمواد الأضعف
      subjects.forEach((subj, sIdx) => {
        const isWeak = weakKeys.includes(subj.key);
        const shouldInclude = isWeak || (i + sIdx) % 2 === 0 || subj.key === "arb";

        if (shouldInclude && tasks.length < 4) {
          const lessonIdx = Math.min(
            Math.floor((i / totalDays) * subj.lessons.length),
            subj.lessons.length - 1
          );
          const lessonTitle = subj.lessons[lessonIdx];

          tasks.push({
            id: `t-${i}-${subj.key}`,
            subjectKey: subj.key,
            subjectName: subj.name,
            color: subj.color,
            title: lessonTitle,
            youtubeQuery: `شرح ${subj.name} ${lessonTitle} ثانوية عامة`,
            isPostponed: false,
          });
        }
      });
    }

    // إضافة المهام المرحّلة لهذا اليوم
    const dayPostponed = postponed[i] || [];
    dayPostponed.forEach((item, idx) => {
      tasks.push({
        id: `p-${i}-${idx}-${item.origId}`,
        subjectKey: item.subjectKey,
        subjectName: `${item.subjectName} (مُرحّل)`,
        color: item.color,
        title: item.title,
        youtubeQuery: item.youtubeQuery,
        isPostponed: true,
      });
    });

    daysList.push({
      dayIndex: i,
      dateKey,
      displayDate,
      isToday,
      isFriday,
      tasks,
    });
  }

  return daysList;
}
