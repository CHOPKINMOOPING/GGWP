// [คำถาม, ตัวเลือก (ข้อแรกคือคำตอบที่ถูก), คำอธิบาย] เรียงจากเหนือลงใต้
const questions = [
  ["เกาะที่ใหญ่ที่สุดในโลกคือเกาะใด", ["กรีนแลนด์","คิวบา","ไอซ์แลนด์","มาดากัสการ์"], "กรีนแลนด์เป็นดินแดนปกครองตนเองของเดนมาร์ก"],
  ["ทะเลสาบใดในกลุ่มเกรตเลกส์มีพื้นที่มากที่สุด", ["สุพีเรียร์","มิชิแกน","อิรี","ออนแทรีโอ"], "อยู่ระหว่างสหรัฐอเมริกากับแคนาดา"],
  ["เทือกเขาสำคัญทางตะวันตกของอเมริกาเหนือคือข้อใด", ["ร็อกกี","แอปพาเลเชียน","อูราล","แอตลาส"], "แอปพาเลเชียนอยู่ทางตะวันออก"],
  ["แม่น้ำสายสำคัญที่ไหลผ่านที่ราบภาคกลางของสหรัฐฯ คือข้อใด", ["มิสซิสซิปปี","แอมะซอน","ดานูบ","คองโก"], "ไหลลงอ่าวเม็กซิโก"],
  ["คลองใดเชื่อมมหาสมุทรแอตแลนติกกับแปซิฟิก", ["คลองปานามา","คลองสุเอซ","คลองคีล","คลองคอรินท์"], "เรือไม่ต้องอ้อมทวีปอเมริกาใต้"],
  ["แม่น้ำที่มีปริมาณน้ำมากที่สุดในโลกคือข้อใด", ["แอมะซอน","ไนล์","มิสซิสซิปปี","แยงซี"], "อยู่ในทวีปอเมริกาใต้"],
  ["ลุ่มแม่น้ำแอมะซอนส่วนใหญ่มีภูมิอากาศแบบใด", ["ป่าฝนเขตร้อน","ทะเลทราย","ทุนดรา","เมดิเตอร์เรเนียน"], "ใกล้เส้นศูนย์สูตร ร้อนชื้นฝนชุก"],
  ["ประเทศที่มีพื้นที่มากที่สุดในอเมริกาใต้คือข้อใด", ["บราซิล","อาร์เจนตินา","เปรู","โคลอมเบีย"], "มีพื้นที่เกือบครึ่งทวีป"],
  ["เทือกเขาที่ทอดยาวด้านตะวันตกของอเมริกาใต้คือข้อใด", ["แอนดีส","ร็อกกี","แอลป์","หิมาลัย"], "ทอดยาวเลียบชายฝั่งแปซิฟิก"],
  ["ทะเลทรายที่แห้งแล้งมากในประเทศชิลีคือข้อใด", ["อาตากามา","โกบี","ซาฮารา","คาลาฮารี"], "เกิดจากกระแสน้ำเย็นและเงาฝน"]
];

const $ = id => document.getElementById(id);
let index, score, lives, combo, correctCount, time, timer, audio;

function beep(...notes) {
  try {
    audio = audio || new AudioContext();
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .12;
      o.frequency.value = f; g.gain.value = .1;
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .12);
    });
  } catch (e) {}
}

function readBest() { try { return +localStorage.getItem("bestGeo") || 0; } catch (e) { return 0; } }

function screen(id) { ["intro","play","end"].forEach(s => $(s).hidden = s !== id); }

function start() {
  index = score = combo = correctCount = 0; lives = 3;
  $("half").disabled = $("more").disabled = false;
  screen("play"); show();
}

function hud() {
  $("lives").textContent = "❤️".repeat(lives) + "🖤".repeat(3 - lives);
  $("combo").textContent = combo > 1 ? "🔥 x" + combo : "";
  $("score").textContent = score;
}

function show() {
  const [q, c] = questions[index];
  hud();
  $("map").innerHTML = questions.map((_, i) =>
    `<span class="${i === index ? "now" : ""}">${i < index ? "🚩" : i === index ? "🧗" : i + 1}</span>`).join("");
  $("question").textContent = q;
  $("feedback").textContent = "";
  $("next").hidden = true;
  const shuffled = c.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  $("choices").replaceChildren(...shuffled.map(text => {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = () => answer(b);
    return b;
  }));
  time = 20; tick(0);
  clearInterval(timer);
  timer = setInterval(() => tick(.1), 100);
}

function tick(step) {
  time -= step;
  $("timebar").style.width = Math.min(100, time * 5) + "%";
  $("timebar").style.background = time > 6 ? "#5ee07a" : "#ff5d5d";
  if (time <= 0) answer(null);
}

function answer(picked) {
  clearInterval(timer);
  const [, c, why] = questions[index];
  const ok = picked !== null && picked.textContent === c[0];
  for (const b of $("choices").children) {
    b.disabled = true;
    if (b.textContent === c[0]) b.className = "right";
  }
  let message;
  if (ok) {
    combo++; correctCount++;
    const points = 100 + Math.ceil(time) * 5 + (combo - 1) * 20;
    score += points; message = `🎉 ถูกต้อง! +${points}`;
    beep(523, 659, 784); confetti(20);
  } else {
    combo = 0; lives--;
    message = picked ? "💥 ยังไม่ถูก" : "⏰ หมดเวลา";
    beep(220, 160);
    const box = document.querySelector("main");
    box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
  }
  hud();
  $("feedback").textContent = message + " — " + why;
  const over = lives === 0 || index === questions.length - 1;
  $("next").textContent = over ? "ดูผลการสำรวจ 🏆" : "ไปด่านต่อไป ➡️";
  $("next").onclick = () => { if (over) finish(); else { index++; show(); } };
  $("next").hidden = false;
}

function finish() {
  screen("end");
  const [medal, rank] = lives === 0 ? ["🏕️", "พักก่อน แล้วลุยใหม่!"]
    : correctCount >= 9 ? ["🏆", "สุดยอดนักสำรวจ"]
    : correctCount >= 8 ? ["🥈", "นักเดินทางมือฉมัง"] : ["🥉", "นักสำรวจฝึกหัด"];
  $("medal").textContent = medal;
  $("rank").textContent = rank;
  $("result").textContent = `ตอบถูก ${correctCount} ข้อ ได้ ${score} คะแนน`;
  try { localStorage.setItem("bestGeo", Math.max(score, readBest())); } catch (e) {}
  if (lives > 0) confetti(60);
}

function confetti(n) {
  for (let i = 0; i < n; i++) {
    const e = document.createElement("span");
    e.className = "confetti";
    e.textContent = ["🎊","⭐","🌎","✨"][i % 4];
    e.style.left = Math.random() * 95 + "vw";
    e.style.animationDelay = Math.random() * .5 + "s";
    document.body.append(e);
    setTimeout(() => e.remove(), 3200);
  }
}

$("half").onclick = () => {
  if (!$("next").hidden) return;
  const right = questions[index][1][0];
  [...$("choices").children].filter(b => b.textContent !== right).slice(0, 2).forEach(b => b.disabled = true);
  $("half").disabled = true;
};
$("more").onclick = () => {
  if (!$("next").hidden) return;
  time += 10; tick(0); $("more").disabled = true;
};
$("start").onclick = $("again").onclick = start;
if (readBest()) $("best").textContent = "🏅 คะแนนสูงสุด: " + readBest();