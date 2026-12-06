import type { collisions as english } from '../en/collisions';

export const collisions: Record<keyof typeof english, string> = {
  'collisions.title': 'ট্র্যাকে সংঘর্ষ',
  'collisions.nav': 'সংঘর্ষ',
  'collisions.summary': 'দুটি গাড়ি, কোনো ঘর্ষণ নেই। ধাক্কার পর কী টিকে থাকে, কী থাকে না?',
  'collisions.canvasLabel':
    'ট্র্যাকে দুটি গাড়ি, সাথে সংঘর্ষের আগে ও পরে ভরবেগ ও গতিশক্তির তুলনামূলক দণ্ড। কি-বোর্ড দিয়ে বেগ ঠিক করতে বেগের নিয়ন্ত্রণ ব্যবহার করো।',
  'collisions.dragHint': 'গাড়িকে পাশে টেনে তার বেগ ঠিক করো',
  'collisions.restitution': 'স্থিতিস্থাপকতা, e',
  'collisions.elastic': 'স্থিতিস্থাপক',
  'collisions.inelastic': 'অস্থিতিস্থাপক',
  'collisions.perfectlyInelastic': 'সম্পূর্ণ অস্থিতিস্থাপক',
  'collisions.massA': 'A-এর ভর',
  'collisions.vA': 'A-এর বেগ',
  'collisions.massB': 'B-এর ভর',
  'collisions.vB': 'B-এর বেগ',
  'collisions.cartA': 'গাড়ি A',
  'collisions.cartB': 'গাড়ি B',
  'collisions.graphX': 'অবস্থান, x (m)',
  'collisions.graphV': 'বেগ, v (m/s)',
  'collisions.graphA': 'ত্বরণ, a (m/s²)',
  'collisions.before': 'আগে',
  'collisions.after': 'পরে',
  'collisions.momentum': 'ভরবেগ',
  'collisions.energy': 'গতিশক্তি',
  'collisions.lost': 'হারানো গতিশক্তি',
  'collisions.totalMomentum': 'এখন মোট ভরবেগ',
  'collisions.totalEnergy': 'এখন মোট গতিশক্তি',
  'collisions.measuredVA': 'পরে A-এর বেগ',
  'collisions.measuredTogether': 'জোড়া লাগার পর বেগ',
  'collisions.measuredLeft': 'অবশিষ্ট গতিশক্তি',

  'collisions.q.forward': 'A ধীরে সামনে চলতে থাকে',
  'collisions.q.stops': 'A থেমে যায়',
  'collisions.q.back': 'A পেছনে ফিরে আসে',

  'collisions.equal.prompt':
    'গাড়ি A এসে স্থির থাকা হুবহু একই রকম গাড়ি B-কে ধাক্কা দিল। সংঘর্ষটি স্থিতিস্থাপক, তাই কোনো গতিশক্তি হারায় না। A কী করবে?',
  'collisions.equal.why': 'দুটি গাড়ি অর্ধেক বেগে একসাথে চলতে পারে না কেন?',
  'collisions.equal.why1': 'তাতে ভরবেগ সংরক্ষিত হয়, কিন্তু গতিশক্তি হারায়',
  'collisions.equal.reply1': 'ঠিক। অর্ধেক গতিশক্তি হারিয়ে যেত, তাহলে আর স্থিতিস্থাপক থাকত না।',
  'collisions.equal.why2': 'তাতে ভরবেগ সংরক্ষিত হয় না',
  'collisions.equal.reply2':
    'হয়: অর্ধেক বেগে দুটি গাড়ির মোট ভরবেগ একই। এবার শক্তি যাচাই করো, যেখানে v² আছে।',
  'collisions.equal.why3': 'B স্থির ছিল, তাই তাকেই সবটা নিতে হবে',
  'collisions.equal.reply3':
    'শুধু স্থির থাকা যথেষ্ট নয়। B ভারী বা হালকা হলে A চলতে থাকত। অর্ধেক বেগের ধারণাটির শক্তি যাচাই করো।',
  'collisions.equal.explanation':
    'ভরবেগ আর গতিশক্তি দুটিই একই থাকতে হবে। সমান ভরের ক্ষেত্রে শুধু একটি ফলাফলই দুটি শর্ত মানে: গাড়ি দুটি বেগ অদলবদল করে। A থেমে যায়, B চলে যায় A-এর আগের বেগে। সোজা বিলিয়ার্ড শটে বা নিউটনের দোলনায় একই জিনিস দেখা যায়।',

  'collisions.heavy.prompt':
    'এবার B, A-এর চেয়ে পাঁচ গুণ ভারী এবং স্থির। A ২ m/s বেগে স্থিতিস্থাপক সংঘর্ষে ধাক্কা দিল। A কী করবে?',
  'collisions.heavy.why': 'ধাক্কার পর B-এর ভরবেগ A-এর শুরুর ভরবেগের তুলনায় কেমন?',
  'collisions.heavy.why1': 'কম, কারণ B ধীরে চলে',
  'collisions.heavy.reply1':
    'B ধীর, কিন্তু ভারী। ভরবেগের দণ্ড দেখো: B-এর দণ্ড মোটের কতটা বাইরে শুরু হয়?',
  'collisions.heavy.why2': 'সমান, কারণ ভরবেগ সংরক্ষিত',
  'collisions.heavy.reply2':
    'মোট ভরবেগ সংরক্ষিত, কিন্তু এখন A-ও কিছু বহন করে, আর তা পেছনের দিকে। তাহলে B-কে কত বহন করতে হবে?',
  'collisions.heavy.why3': 'বেশি, কারণ A-এর ভরবেগ এখন পেছনের দিকে',
  'collisions.heavy.reply3': 'ঠিক। B বহন করে ৩.৩৩ kg·m/s আর A বহন করে −১.৩৩, যোগফল ২।',
  'collisions.heavy.explanation':
    'ভরবেগের দিক আছে। A শুরু করে ২ kg·m/s নিয়ে, শেষ করে −১.৩৩ kg·m/s নিয়ে, অর্থাৎ বদলায় ৩.৩৩। B ঠিক ততটাই পায়। স্পর্শের সময় গাড়ি দুটি একে অপরকে সমান জোরে ঠেলে, যেমনটা নিউটনের তৃতীয় সূত্র বলে, কিন্তু হালকা গাড়ির বেগ বদলায় পাঁচ গুণ বেশি।',

  'collisions.stick.prompt':
    '১.৫ m/s বেগে চলা ২ kg-এর একটি গাড়ি স্থির ১ kg-এর গাড়িকে ধাক্কা দিল, আর দুটি জোড়া লেগে গেল। এরপর তারা কত বেগে চলবে?',
  'collisions.stick.why': 'কোন নিয়ম থেকে শেষ বেগ পাওয়া যায়?',
  'collisions.stick.why1': 'আগের গতিশক্তি = পরের গতিশক্তি',
  'collisions.stick.reply1':
    'তাহলে আসত ১.২২ m/s, ল্যাবের মাপের সাথে মেলে না। জোড়া লাগলে সবসময় গতিশক্তি হারায়।',
  'collisions.stick.why2': 'আগের ভরবেগ = পরের ভরবেগ',
  'collisions.stick.reply2': 'ঠিক। ২ × ১.৫ = ৩ kg·m/s, এখন তা ৩ kg-এর মধ্যে ভাগ হয়।',
  'collisions.stick.why3': 'শেষ বেগ দুটি বেগের গড়',
  'collisions.stick.reply3':
    'সাধারণ গড় ০.৭৫ m/s। ভারী গাড়ির গুরুত্ব বেশি হওয়া উচিত। কোন রাশি সেটা করে?',
  'collisions.stick.explanation':
    'ট্র্যাক বরাবর বাইরের কোনো বল নেই, তাই মোট ভরবেগ ৩ kg·m/s-ই থাকে। জোড়া গাড়ির ভর ৩ kg, তাই বেগ ৩/৩ = ১ m/s। এখানকার প্রতিটি সংঘর্ষে ভরবেগ সংরক্ষিত, স্থিতিস্থাপক হোক বা না হোক।',

  'collisions.loss.prompt':
    'গাড়ি A স্থির থাকা একই রকম একটি গাড়িকে ধাক্কা দিল, আর দুটি জোড়া লেগে গেল। গতিশক্তির কতটুকু অবশিষ্ট থাকবে?',
  'collisions.loss.all': 'পুরোটাই',
  'collisions.loss.half': 'অর্ধেক',
  'collisions.loss.none': 'কিছুই না',
  'collisions.loss.why': 'ভরবেগ পুরোপুরি সংরক্ষিত। হারানো গতিশক্তি কোথায় গেল?',
  'collisions.loss.why1': 'ভরবেগে রূপান্তরিত হয়েছে',
  'collisions.loss.reply1':
    'ভরবেগ আর শক্তি আলাদা রাশি, তাদের এককও আলাদা। একটি আরেকটিতে রূপান্তরিত হতে পারে না।',
  'collisions.loss.why2': 'ধ্বংস হয়ে গেছে',
  'collisions.loss.reply2': 'শক্তি কখনো ধ্বংস হয় না। তবে তা গতিশক্তি না-ও থাকতে পারে।',
  'collisions.loss.why3': 'তাপ, শব্দ আর জোড়া লাগা অংশ বাঁকাতে',
  'collisions.loss.reply3': 'ঠিক। মোট শক্তি সংরক্ষিত, কিন্তু তার সবটা আর গতিশক্তি নয়।',
  'collisions.loss.explanation':
    'জোড়া গাড়ির ভর দ্বিগুণ, বেগ অর্ধেক। গতিশক্তি ½mv², তাই তা হয় আগের ২ × (½)² = ½ অংশ। লক্ষ্য ভারী হলে বেশি হারায়, হালকা হলে কম। সমান দুটি গাড়ি সমান বেগে মুখোমুখি এসে জোড়া লাগলে সবটাই হারায়।',

  'collisions.exam.stem':
    '{mA} kg ভরের গাড়ি A {vA} m/s বেগে এবং {mB} kg ভরের গাড়ি B {vB} m/s বেগে একই সরল ট্র্যাকে চলছে। গাড়ি দুটির সংঘর্ষ হলো।',
  'collisions.exam.momentum': 'সংঘর্ষের আগে মোট ভরবেগ নির্ণয় করো।',
  'collisions.exam.stick': 'গাড়ি দুটি জোড়া লেগে গেলে তাদের সাধারণ বেগ ও হারানো গতিশক্তি নির্ণয় করো।',
  'collisions.exam.elastic': 'সংঘর্ষটি স্থিতিস্থাপক হলে পরে প্রতিটি গাড়ির বেগ নির্ণয় করো।',
  'collisions.exam.tryStick': 'ল্যাবে যাচাই করতে অনুসন্ধানে "সম্পূর্ণ অস্থিতিস্থাপক" বেছে চালাও।',
  'collisions.exam.tryElastic': 'ল্যাবে যাচাই করতে অনুসন্ধানে "স্থিতিস্থাপক" বেছে চালাও।',
  'collisions.exam.noImpact':
    'এই বেগে গাড়ি দুটি কখনো মিলিত হবে না। সংঘর্ষের জন্য A-কে B-এর চেয়ে দ্রুত করো।',
  'collisions.exam.total': 'মোট ভরবেগ',
  'collisions.exam.common': 'সাধারণ বেগ',
  'collisions.exam.lostEnergy': 'হারানো গতিশক্তি',
  'collisions.exam.vA': 'পরে A',
  'collisions.exam.vB': 'পরে B',
};
