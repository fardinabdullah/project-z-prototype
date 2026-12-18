import type { TextKey } from '.';
import { collisions } from './bn/collisions';
import { computer } from './bn/computer';
import { mentor } from './bn/mentor';
import { play } from './bn/play';
import { pendulum } from './bn/pendulum';
import { projectile } from './bn/projectile';

/**
 * বাংলা লেখা। Every key in en.ts must be here too: TypeScript refuses to build
 * otherwise. Physics terms follow the NCTB textbooks.
 */
export const bn: Record<TextKey, string> = {
  'app.name': 'Project Z',
  'app.tagline': 'বিজ্ঞান ল্যাব',
  'app.nav': 'ল্যাবসমূহ',
  'app.switchLanguage': 'English',
  'app.switchLabel': 'ইংরেজিতে দেখো',

  'common.gravity': 'অভিকর্ষজ ত্বরণ',
  'common.earth': 'পৃথিবী',
  'common.moon': 'চাঁদ',
  'common.mars': 'মঙ্গল',
  'common.jupiter': 'বৃহস্পতি',
  'common.time': 'সময়',

  'mode.label': 'কী দেখাবে',
  'mode.explore': 'অনুসন্ধান',
  'mode.predict': 'অনুমান',
  'mode.graphs': 'লেখচিত্র',
  'mode.exam': 'অঙ্ক',

  'controls.title': 'সেটআপ',
  'controls.play': 'চালাও',
  'controls.pause': 'থামাও',
  'controls.restart': 'আবার শুরু',
  'controls.step': 'এক ধাপ',
  'controls.defaults': 'শুরুর মানে ফেরো',
  'controls.speed': 'চালানোর গতি',
  'controls.exactValue': '{name}, নির্দিষ্ট মান ({unit})',

  'readouts.title': 'পরিমাপ',
  'readouts.pending': 'মাপা হচ্ছে',

  'graphs.title': 'গতির ক্যালকুলাস',
  'graphs.secret': 'পরীক্ষণ চালালে লেখচিত্র দেখা যাবে।',
  'graphs.channel': 'কোন গতির লেখচিত্র',
  'graphs.slopes': 'ঢাল দেখাও',
  'graphs.slopesOff': 'ঢাল চালু করো: দেখবে প্রতিটি লেখচিত্র তার উপরেরটি থেকে কীভাবে তৈরি হয়।',
  'graphs.slopesOn': 'অবস্থানের ঢাল = বেগ: {v} m/s। বেগের ঢাল = ত্বরণ: {a} m/s²।',
  'graphs.impact': 'সংঘর্ষ: বেগ মুহূর্তেই {dv} m/s বদলে গেল',
  'graphs.timeAxis': 'সময় (s)',
  'graphs.canvasLabel': 'সময়ের সাথে অবস্থান, বেগ ও ত্বরণের চলমান লেখচিত্র',

  'predict.steps': 'অগ্রগতি',
  'predict.step.predict': 'অনুমান',
  'predict.step.run': 'চালানো',
  'predict.step.compare': 'মিলানো',
  'predict.step.explain': 'ব্যাখ্যা',
  'predict.answer': 'তোমার অনুমান ({unit})',
  'predict.run': 'পরীক্ষণ চালাও',
  'predict.skip': 'অন্য প্রশ্ন',
  'predict.running': 'চলছে। কী ঘটে লক্ষ করো।',
  'predict.runningOf': 'চালানো {n}/{total}: {label}',
  'predict.right': 'ল্যাব তোমার সাথে একমত।',
  'predict.wrong': 'ল্যাব একমত নয়। শেখা এখান থেকেই শুরু।',
  'predict.close': 'খুব কাছাকাছি: মাত্র {error}% পার্থক্য।',
  'predict.far': 'পার্থক্য {error}%। চলো কারণটা খুঁজি।',
  'predict.yours': 'তোমার অনুমান',
  'predict.lab': 'ল্যাবে মাপা',
  'predict.why': 'কেন, ব্যাখ্যা করো',
  'predict.next': 'পরের প্রশ্ন',
  'predict.showExplanation': 'ব্যাখ্যা দেখাও',
  'predict.explanation': 'পুরো ব্যাখ্যা',

  'exam.title': 'বোর্ড পরীক্ষার ধাঁচে অঙ্ক',
  'exam.hint':
    'সংখ্যাগুলো তোমার এখনকার সেটআপ থেকে নেওয়া। অনুসন্ধানে মান বদলাও বা ল্যাবে টেনে দেখো, সমাধানও বদলে যাবে।',
  'exam.part.0': '(ক)',
  'exam.part.1': '(খ)',
  'exam.part.2': '(গ)',
  'exam.part.3': '(ঘ)',
  'exam.quantity': 'রাশি',
  'exam.book': 'সূত্রে',
  'exam.lab': 'ল্যাবে',
  'exam.runToCompare': 'চালিয়ে মিলাও',
  'exam.notInSetup': 'এই সেটআপে নেই',
  'exam.difference': '{value}% পার্থক্য',
  'exam.answer': 'উত্তর',

  ...pendulum,
  ...projectile,
  ...collisions,
  ...computer,
  ...mentor,
  ...play,
};
