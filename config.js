/* ============================================================
   CONFIG: ei ekta file bodlalei shob lekha, chobi ar gaan bodlay.
   Everything you may want to edit is here.

   GAAN: ekhon "Love Story x Golden Brown (Piano Cover)" boshano ache. Bodlate chaile notun mp3 ta
   assets folder-e rakho, naam dao:  background-song.mp3
   ============================================================ */
const CONFIG = {
  name: 'Sifty Sarowar',
  heading: 'For Sifty Sarowar',
  subtitle: 'A midnight surprise for 2027',

  songPath: './assets/background-song.mp3',
  volume: 0.40, // gaan-er shuru-r awaj: 0 theke 1 (website-er slider diye-o kom beshi kora jay)
  coverPortrait: './assets/sifty-portrait-sketch.jpg',
  coverFocus: { x: 0.47, y: 0.40, zoom: 1.22 }, // cover-er oval-e chobir kon jayga dekhabe
  coverTitle: 'Sifty',
  insidePortrait: './assets/diary/sifty-left.webp', // diary khulle bam pasher portrait
  diaryPortraits: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `./assets/diary/sifty-${n}.webp`), // protita page-er pechone ekta kore portrait

  // prothom photo-r age ei line ta bheshe othe (khali '' rakhle dekhabe na)
  photosIntro: 'Every picture holds a moment. Every moment holds a feeling.',

  // title = photo-r nam, caption = nicher lekha, date = tarikh (khali '' rakhle dekhabe na)
  showTitles: false, // true korle photo-r nicher nam-o dekhabe
  photos: [
    { src: './assets/photos/1.jpg', title: '01. The Beginning',
      caption: `Somewhere between ordinary days a beautiful soul caught my attention.`, date: '' },
    { src: './assets/photos/2.jpg', title: '02. A Beautiful Distraction',
      caption: `I never knew a simple glimpse could make an ordinary day feel so special.`, date: '' },
    { src: './assets/photos/3.jpg', title: '03. Her Elegance',
      caption: `Elegance is your natural language and beauty seems to follow wherever you go.`, date: '' },
    { src: './assets/photos/4.jpg', title: '04. Those Eyes',
      caption: `Perhaps the stars found a home in your eyes and decided to stay there forever.`, date: '' },
    { src: './assets/photos/5.jpg', title: '05. Her Smile',
      caption: `Your smile has a way of making the world feel a little softer and brighter.`, date: '' },
    { src: './assets/photos/6.jpg', title: '06. A Little Magic',
      caption: `Some people carry magic without knowing it. You happen to be one of them.`, date: '' },
    { src: './assets/photos/7.jpg', title: '07. Beyond Beauty',
      caption: `It's not just your beauty; it's the little details that make you unforgettable.`, date: '' },
    { src: './assets/photos/8.jpg', title: '08. A Work of Art',
      caption: `If beauty were a painting, I think the world would admire yours forever.`, date: '' },
    { src: './assets/photos/9.jpg', title: '09. The Little Things',
      caption: `Even the smallest details about you have a way of becoming beautiful memories.`, date: '' },
    { src: './assets/photos/10.jpg', title: '10. A Rare Kind',
      caption: `In a world full of faces, yours holds a charm that words cannot explain.`, date: '' },
    { src: './assets/photos/11.jpg', title: '11. A Poetic Soul',
      caption: `You look like a poem that someone wrote with all the beautiful words they knew.`, date: '' },
    { src: './assets/photos/12.jpg', title: '12. Timeless Beauty',
      caption: `Some beauties fade from memory but some remain like poetry between the pages of time.`, date: '' },
    { src: './assets/photos/13.jpg', title: '13. No Perfect Words',
      caption: `I could write a thousand lines, yet I would still fall short of describing your beauty.`, date: '' },
    { src: './assets/photos/14.jpg', title: '14. The Final Page',
      caption: `And if this little story ever reaches you, I hope you know that every word was written with admiration.`, date: '' },
  ],

  // Diary: protita `...` ekta page. Notun line er jonno Enter dao. Bangla-o lekha jay.
  diaryPages: [
    `Dear Sifty Sarowar,
I hope these little pages bring a beautiful smile to your face.

This little world is dedicated to you.`,
    `কখনো কখনো মনে হয় আপনি বুঝি পূর্ণিমার রাতের এক টুকরো জ্যোৎস্না।
নীরব অথচ কী অপূর্ব এক মায়ায় চারপাশ ভরিয়ে রাখেন।
আপনার সৌন্দর্যে কোনো কোলাহল নেই, আছে এক অনাবিল প্রশান্তি।
যেন শরতের আকাশে ভেসে থাকা একখণ্ড শুভ্র মেঘ।
আপনাকে দেখলে কবিতার প্রতি বিশ্বাস আরও বেড়ে যায়।
মনে হয়, প্রকৃতি কিছু সৌন্দর্য নিজের কাছেই যত্ন করে রেখে দেয়।`,
    `আপনি যেন সেই কবিতা, যার সৌন্দর্য একবার পড়লে শেষ হয় না বরং প্রতিবার পড়লে নতুন করে মুগ্ধ হতে হয়। ❤️`,
    `If the moon could smile, perhaps it would look like yours.
If flowers could speak, perhaps they would tell stories of your elegance.
There is something wonderfully rare about your presence.
Something that makes ordinary moments feel extraordinary.
You are not just a beautiful sight.
You are a beautiful feeling.`,
    `May this year become one of the most beautiful chapters of your life.`,
    `আপনার সরল মুখখানিতে এমন এক মায়া আছে, যা কোনো অলংকারের প্রয়োজন অনুভব করে না।`,
    `সৌন্দর্য শুধু রূপে নয়, কখনো তা একটি হাসিতে, কখনো একটি মায়াবী চাহনিতে।`,
    `আপনার একটা সমস্যা আছে। আপনাকে একবার দেখলে দ্বিতীয়বার দেখার ইচ্ছেটা বেড়ে যায়।`,
    `Dear Sifty Sarowar,
Thank you for gifting me such a beautiful year.
Thank you for the very first hello.
Thank you for the long talks that never felt long.
Thank you for fourteen photographs I will always keep.
Thank you for the smile that made every day lighter.`,
  ],
  signature: 'Sajeeb Howlader', // diary-r shesh page-er niche kolom-er signature

  newYearTitle: 'Happy New Year 2027',
  newYearMessage: 'Whatever this year brings, I hope it brings you closer to everything you love.',
  finalQuestion: '', // shobar sheshe ashe; khali '' rakhle dekhabe na
  targetDate: '2027-01-01T00:00:00',
};
