const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const node_form = document.getElementById("nodeForm");
const submit_node = document.getElementById("submit_node");
const input_card = document.getElementById("input_card");
const connect = document.getElementById("connect");

const save = document.getElementById("save");
const clear = document.getElementById("clear");
const del = document.getElementById("delete");

const info = document.getElementById("info");

const width_window = window.innerWidth;
const heigh_window = window.innerHeight;

canvas.width = width_window;
canvas.height = heigh_window;

let x = 0;
let y = 0;
let circleSv = JSON.parse(localStorage.getItem("circles") ?? "[]");
let secteCircle = null;
let connectingFrom = null;
let connectingTo = null;
let connetings = JSON.parse(localStorage.getItem("connectings") ?? "[]");

class Circle {
  constructor(x, y, text) {
    this.x = x;
    this.y = y;
    this.selected = false;
    this.text = text;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, 50, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = this.selected ? "blue" : "#000";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.text, this.x, this.y);
    ctx.closePath();
  }
}

function grid() {
  ctx.beginPath();

  for (let i = 0; i < width_window; i += 32) {
    ctx.moveTo(i, width_window);
    ctx.lineTo(i, 0);
  }

  for (let i = 0; i < heigh_window; i += 32) {
    ctx.moveTo(width_window, i);
    ctx.lineTo(0, i);
  }
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1;
  ctx.stroke();
}

submit_node.addEventListener("click", (e) => {
  if (input_card.value !== "") {
    const c = new Circle(x, y, input_card.value);
    circles.push(c);
    localStorage.setItem("circles", JSON.stringify(circles));
    render();

    node_form.style.display = "none";
  }
});

save.addEventListener("click", (e) => {
  const img = canvas.toDataURL("img/png");
  const link = document.createElement("a");
  link.download = "export.png";
  link.href = img;
  link.click();
});

document.addEventListener("dblclick", (e) => {
  e.preventDefault();
  node_form.style.display = "block";
  node_form.style.left = `${e.x}px`;
  node_form.style.top = `${e.y}px`;
  x = e.x;
  y = e.y;
});

document.addEventListener("click", (e) => {
  e.preventDefault();
  if (!node_form.contains(e.target)) {
    node_form.style.display = "none";
  }
});

del.addEventListener("click", (e) => {
  if (!secteCircle) return;
  const node = secteCircle;
  circles.splice(circles.indexOf(node), 1);
  for (let i = connetings.length - 1; i >= 0; i--) {
    const { from, to } = connetings[i];
    if (from === node || to === node) {
      connetings.splice(i, 1);
    }
  }

  localStorage.setItem("circles", JSON.stringify(circles));
  localStorage.setItem("connectings", JSON.stringify(connetings));

  if (connectingFrom || connectingTo) {
    connectingTo = null;
    connectingFrom = null;
  }
  render();
});

connect.addEventListener("click", (e) => {
  if (!secteCircle) return;
  connectingFrom = secteCircle;
  info.style.display = "block";
});

canvas.addEventListener("click", (e) => {
  const react = canvas.getBoundingClientRect();
  const x = (e.clientX - react.x) * (canvas.width / react.width);
  const y = (e.clientY - react.y) * (canvas.height / react.height);

  const selectCircle = circles.find((e) => {
    const range = Math.hypot(x - e.x, y - e.y);
    return range <= 50;
  });

  if (selectCircle && connectingFrom) {
    connectingTo = selectCircle;
    connetings.push({
      from: connectingFrom,
      to: connectingTo,
    });

    localStorage.setItem("connectings", JSON.stringify(connetings));
    info.style.display = "none";

    render();
  }

  for (cirle of circles) {
    cirle.selected = cirle === selectCircle;
  }

  secteCircle = selectCircle || null;

  render();
});

clear.addEventListener("click", (e) => {
  circles = [];
  connetings = [];
  localStorage.removeItem("circles");
  localStorage.removeItem("connectings");
  render();
});

function render() {
  ctx.clearRect(0, 0, width_window, heigh_window);
  grid();

  for (const connect of connetings) {
    ctx.beginPath();
    ctx.moveTo(connect.from.x, connect.from.y);
    ctx.lineTo(connect.to.x, connect.to.y);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.closePath();
  }

  for (const cirle of circles) {
    cirle.draw(ctx);
  }
}

let circles = circleSv.map(({ x, y, text }) => new Circle(x, y, text));
render();
