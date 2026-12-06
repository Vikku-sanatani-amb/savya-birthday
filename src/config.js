/**
 * Savya ka birthday site — saara content yahin.
 * Photos `public/media/` me daalo aur neeche file name badal do.
 */
export const CONFIG = {
  herName: 'Savya',
  fullName: 'Savya Pal',
  fromName: 'Mamu',

  /* Jab site apne aap khule: 25 December 2026, 00:00 IST */
  birthday: { year: 2026, month: 12, day: 25 },

  /* Preview link: site/key=savya-2026 (ya ?key=savya-2026) */
  previewKey: 'savya-2026',

  tagline: 'Ek chhoti si duniya, sirf tumhare liye.',

  wish: {
    heading: 'Tumhare liye, chhoti si jaan',
    paragraphs: [
      'Savya, tum aayi aur ghar ki har cheez thodi si pyaari ho gayi. Tumhari hansi, tumhari masti, tumhari neend — sab kuch hum sab ka favourite hai.',
      'Is birthday par humari ek hi dua hai: tum hamesha itni hi khush raho, itni hi muskao. Aur haan — mamu ke paas tumhare liye hamesha ek extra toffee hai.',
    ],
    sign: '— Mamu',
  },

  gallery: [
    { file: 'savya-1.jpg', caption: 'pink frock wali pari' },
    { file: 'savya-2.jpg', caption: 'helmet wali heroine' },
    { file: 'savya-3.jpg', caption: 'papa ke saath' },
    { file: 'savya-4.jpg', caption: 'chhoti si gudda' },
    { file: 'savya-5.jpg', caption: 'red dress me masti' },
    { file: 'savya-6.jpg', caption: 'cake, balloons aur pura parivaar' },
  ],

  game: {
    hint: 'Har balloon par tap karo — saare phoot gaye to ek surprise milega.',
    reward: 'Yay! Saare balloon phoot gaye — ab Savya ke liye ek wish maango!',
  },

  letter: {
    heading: 'Jab tum badi ho jao',
    button: 'Chitthi kholo',
    greeting: 'Pyari Savya,',
    paragraphs: [
      'Ye chitthi tab ke liye hai jab tum badi ho jaogi aur ye sab khud padh sakogi. Tab tak ye site tumhare mama-papa ke phone me safe rahegi.',
      'Tumse milne se pehle humein nahi pata tha ki itna chhota sa insaan itni badi khushi de sakta hai. Badi ho kar jo banna chaho, bano — bas khush rehna.',
    ],
    sign: '— Mamu',
  },

  cake: {
    hint: 'Cake par tap karo aur candles bujhao.',
    done: 'Wish granted! Happy Birthday, Savya!',
  },
}
