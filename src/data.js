import cookie1Jpg from "./assets/cookies/cookie1.jpg";
import cookie2Jpg from "./assets/cookies/cookie2.jpg";
import cookie3Jpg from "./assets/cookies/cookie3.jpg";
import cookie4Jpg from "./assets/cookies/cookie4.jpg";
import cookie5Jpg from "./assets/cookies/cookie5.jpg";
import paddlePng from "./assets/luzz-paddle.png";
import ballPng from "./assets/pickleball-ball.png";
import laptopLatteJpg from "./assets/coffee/laptop-latte.jpg";
import icedCoffeeJpg from "./assets/coffee/iced-coffee.jpg";
import rosettaJpg from "./assets/coffee/rosetta.jpg";
import swanJpg from "./assets/coffee/swan.jpg";
import tulipJpg from "./assets/coffee/tulip.jpg";
import fernJpg from "./assets/coffee/fern.jpg";
import bouquetJpg from "./assets/crochet/bouquet.jpg";
import bowBagJpg from "./assets/crochet/bow-bag.jpg";
import flowerJpg from "./assets/crochet/flower.jpg";
import carrotJpg from "./assets/crochet/carrot-toy.jpg";
import yarnPupJpg from "./assets/crochet/yarn-pup.jpg";
import dogBibJpg from "./assets/crochet/dog-bib.jpg";
import sleepyCatJpg from "./assets/crochet/sleepy-cat.jpg";
import catCollarJpg from "./assets/crochet/cat-collar.jpg";
import cheongsamJpg from "./assets/photos/cheongsam.jpg";
import poutJpg from "./assets/photos/selfie-pout.jpg";
import carJpg from "./assets/photos/car-window.jpg";
import balconyJpg from "./assets/photos/cafe-balcony.jpg";
import spookyJpg from "./assets/photos/spooky-doll.jpg";

// Fill these in — empty links are hidden from the contact panel.
export const LINKS = {
  github: "https://github.com/shinnie221",
  instagram: "https://www.instagram.com/shinnie05_/",
  crochetInstagram:
    "https://www.instagram.com/eighthday_knitch?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
  linkedin: "https://www.linkedin.com/in/shin-nie-cheng-a71417306/",
  email: "shinniecheng221@gmail.com",
};

// Every object on the desk opens one of these. Order = prev/next order.
export const ITEMS = [
  {
    id: "about",
    label: "Profile",
    menu: "Profile",
    title: "hi, i'm shinnie.",
    meta: "Pisces Girl · INFP-T",
    body: [
      "Yoooo guys!",
      "I'm a Data Science student at TARUMT, always down to learn, explore and try new things.",
      "A little bit of everything, master of nothing (yet) HAHAHA.",
      "When I'm not sleeping, you'll probably find me crocheting, chasing a pickleball, hunting for a good latte, or picking up yet another random hobby.",
      "Too many random ideas, too many interests, 三分钟热度queen👑 乱七八糟girl but in cute way hehe.",
      "Introvert by default, extroverts' favourite toy by force. Wuwuwu 😭",
    ],
    // x / y / w are % of the collage board; alt is screen-reader text only.
    photos: [
      { src: cheongsamJpg, alt: "Shinnie in a cheongsam", x: 1, y: 4, w: 35, rotate: -6 },
      { src: poutJpg, alt: "Shinnie pouting at the camera", x: 36, y: 0, w: 30, rotate: 4, square: true },
      { src: balconyJpg, alt: "Shinnie on a café balcony", x: 67, y: 5, w: 32, rotate: 6 },
      { src: spookyJpg, alt: "Shinnie with a spooky nurse doll", x: 9, y: 50, w: 33, rotate: 4 },
      { src: carJpg, alt: "Shinnie by a car window", x: 50, y: 47, w: 33, rotate: -4 },
    ],
  },
  {
    id: "projects",
    label: "Projects",
    menu: "Projects",
    title: "projects.",
    meta: "",
    body: [
      "Too lazy to list everything here lah. Just check my resume",
    ],
    link: { href: "https://one-bite-cookie.vercel.app/", text: "Visit One Bite Cookie" },
    note: "</> more brewing...",
  },
  {
    id: "crochet",
    label: "Crochet",
    menu: "Crochet",
    title: "crochet.",
    body: [
      "Handmade crochet stuff — bouquets, bags, pet collars, toys and whatever else I randomly feel like making. Every stitch made with love.",
      "Especially for my four-legged customers. 🐾",
    ],
    link: { href: LINKS.crochetInstagram, text: "See them on Instagram" },
    collageAspect: "1 / 1.3",
    photos: [
      { src: bouquetJpg, alt: "Crochet bouquet of purple and white flowers", x: 1, y: 2, w: 31, rotate: -5 },
      { src: bowBagJpg, alt: "Cream crochet bag with red bows", x: 34, y: 0, w: 30, rotate: 4, square: true },
      { src: flowerJpg, alt: "Giant crochet flower plush", x: 66, y: 3, w: 32, rotate: 6 },
      { src: carrotJpg, alt: "Dog sniffing a crochet carrot toy", x: 3, y: 35, w: 30, rotate: 4, square: true },
      { src: yarnPupJpg, alt: "Fluffy white dog with a ball of yarn", x: 35, y: 31, w: 31, rotate: -3 },
      { src: dogBibJpg, alt: "Dog wearing a red and white crochet bib", x: 68, y: 36, w: 30, rotate: -6, square: true },
      { src: sleepyCatJpg, alt: "Cat asleep hugging a crochet toy, wearing a crochet collar", x: 14, y: 64, w: 33, rotate: -4 },
      { src: catCollarJpg, alt: "Cat wearing a crochet ruffle collar with a blue bow", x: 52, y: 66, w: 33, rotate: 5 },
    ],
  },
  {
    id: "coffee",
    label: "Coffee",
    menu: "Coffee",
    title: "coffee.",
    body: [
      "Powered by coffee and random café hopping. A good latte can fix (almost) anything",
      "Latte art skills? Tulip only :( Any sifu wanna teach me? Handsome ones get priority ：）",
      "Got a café recommendation? Share share lah hehe.",
    ],
    collageAspect: "1 / 1",
    photos: [
      { src: laptopLatteJpg, alt: "Latte next to a laptop on a wooden café table", x: 1, y: 3, w: 33, rotate: -5 },
      { src: rosettaJpg, alt: "Latte with rosetta latte art", x: 35, y: 0, w: 30, rotate: 4, square: true },
      { src: icedCoffeeJpg, alt: "Iced coffee with cream foam", x: 66, y: 4, w: 32, rotate: 6 },
      { src: swanJpg, alt: "Latte with swan latte art", x: 4, y: 52, w: 30, rotate: 5, square: true },
      { src: tulipJpg, alt: "Latte with tulip latte art", x: 36, y: 48, w: 30, rotate: -4, square: true },
      { src: fernJpg, alt: "Latte with fern latte art", x: 67, y: 53, w: 30, rotate: -6, square: true },
    ],
  },
  {
    id: "pickleball",
    label: "Pickleball",
    menu: "Pickleball",
    title: "pickleball.",
    body: [
      "Been playing for almost a year, but still happily joining beginner games hehe. A noob noob pickleball girl",
      "No competitions, no pressure, just social games and good vibes. Ask me to join a competition I'll cry :(",
      "Social battery magically recharges when pickleball is involved， maybe too excited kuttttt",
    ],
    // drag the paddle into the ball to hit it, or grab and throw the ball
    play: { paddle: paddlePng, ball: ballPng },
  },
  {
    id: "cookies",
    label: "Cookie",
    menu: "Cookie",
    title: "cookies.",
    body: [
      "From mixing the dough to packing every order, everything is made with love (and probably a little bit of stress).",
      "Typical MBTI P behaviour — started a business first, planning later. If can make it, then success! If cannot... close shop lor HAHAHA 😭",
      "You wouldn't wanna see a cute girl crying because she has to close her little cookie business, rightttt?",
      "Buy cookies, save a small business owner. Win-win whatttt! 🍪🤎",
    ],
    link: { href: "https://one-bite-cookie.vercel.app/", text: "Visit One Bite Cookie" },
    collageAspect: "1 / 1.3",
    photos: [
      { src: cookie1Jpg, alt: "Cookie gift bag tied with twine and a cookie tag", x: 2, y: 3, w: 29, rotate: -5, aspectRatio: "3 / 4" },
      { src: cookie2Jpg, alt: "Tray of cookies topped with Biscoff biscuits and white chocolate chips", x: 34, y: 1, w: 31, rotate: 3, aspectRatio: "3 / 4" },
      { src: cookie3Jpg, alt: "Individually wrapped cookies beside branded paper gift bags", x: 68, y: 5, w: 29, rotate: 5, aspectRatio: "718 / 1280" },
      { src: cookie4Jpg, alt: "Four cookies on a baking tray beside a bowl of cookie dough", x: 10, y: 46, w: 31, rotate: -4, aspectRatio: "718 / 1280" },
      { src: cookie5Jpg, alt: "Cookie promotional poster: This is the only +4 I will accept", x: 51, y: 48, w: 37, rotate: 4, aspectRatio: "902 / 1280" },
    ],
  },
  {
    id: "contact",
    label: "Let's connect",
    menu: "Let's connect",
    title: "let's connect.",
    body: [
      "Say hi if you want! I don't bite, but there's a 90% chance I'll see your message, mentally reply, and never actually type it. My social battery runs on its own mysterious schedule.",
    ],
    contact: true,
    note: "Feel free to write, don't feel free to expect a reply",
  },
];
