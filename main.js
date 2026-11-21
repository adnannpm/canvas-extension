// dom
const forms_create_node = document.getElementById("forms_create_node");
const node_name = document.getElementById("node-name");
const node_create = document.getElementById("node-create");
const save = document.getElementById("save");
const connect = document.getElementById("connect");
const choose = document.getElementById("choose");
const distance_range = document.getElementById("distance_range");
const distance_range_input = document.getElementById("distance_range_input");
const distance_btn = document.getElementById("distance_btn");
const deleteBtn = document.getElementById("delete");
const clearBtn = document.getElementById("clear");

// canvas logic
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d");

let posX = 0;
let posY = 0;
let circlesSaved = JSON.parse(localStorage.getItem("circles") ?? "[]");

let zoom = 1;
let selectedCircle = null;
let connectingFrom = null;
let connectionsSaved = JSON.parse(localStorage.getItem("connections") ?? "[]");
let connectingTo = null;

const window_width = window.innerWidth;
const window_height = window.innerHeight;

canvas.width = window_width;
canvas.height = window_height;

// mengambar node
class Circle {
  constructor(xpos, ypox, radius, text) {
    this.xpos = xpos;
    this.ypos = ypox;
    this.radius = radius;
    this.text = text;
    this.selected = false;
  }

  draw(ctx) {
    ctx.beginPath();

    ctx.strokeStyle = this.selected ? "blue" : "black";
    ctx.lineWidth = 2;
    ctx.arc(this.xpos, this.ypos, this.radius, 0, Math.PI * 2, false);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 15px arial";
    ctx.fillStyle = this.selected ? "blue" : "black";
    ctx.fillText(this.text, this.xpos, this.ypos);
    ctx.closePath();
  }
}

connect.addEventListener("click", () => {
  if (!selectedCircle) return;

  connectingFrom = selectedCircle;
  choose.style.display = "block";
});

// menghapus node
deleteBtn.addEventListener("click", () => {
  if (!selectedCircle) return;
  const node = selectedCircle;
  circles.splice(circles.indexOf(node), 1);

  for (let i = connections.length - 1; i >= 0; i--) {
    const { from, to } = connections[i];
    if (from === node || to === node) {
      connections.splice(i, 1);
    }
  }

  if (connectingFrom === node || connectingTo === node) {
    connectingFrom = null;
    connectingTo = null;
    choose.style.display = "none";
    distance_range.style.display = "none";
  }

  selectedCircle = null;
  connect.disabled = true;
  render();
});

// clear semua node
clearBtn.addEventListener("click", () => {
  circles.length = 0;
  connections.length = 0;

  selectedCircle = null;
  connectingFrom = null;
  connectingTo = null;

  deleteBtn.disabled = true;
  connect.disabled = true;

  render();
});

save.addEventListener("click", () => {
  const dataURL = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.download = "node-export.png";
  link.href = dataURL;
  link.click();
});

function render() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  context.save();
  context.scale(zoom, zoom);

  for (const connect of connections) {
    context.beginPath();
    context.moveTo(connect.from.xpos, connect.from.ypos);
    context.lineTo(connect.to.xpos, connect.to.ypos);
    context.strokeStyle = "black";
    context.lineWidth = 2;
    context.stroke();

    const midX = (connect.from.xpos + connect.to.xpos) / 2;
    const midY = (connect.from.ypos + connect.to.ypos) / 2;
    context.textAlign = "center";
    context.font = "bold 15px arial";
    context.fillText(connect.range, midX, midY - 6);
  }

  for (const circle of circles) {
    circle.draw(context);
  }

  context.restore();
}

canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();

    if (e.deltaY < 0) {
      zoom *= 1.1;
    } else {
      zoom /= 1.1;
    }
    zoom = Math.max(0.25, Math.min(zoom, 4));
    render();
  },
  { passive: true },
);

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);

  const clickedCircle = circles.find((c) => {
    const range = Math.hypot(x - c.xpos, y - c.ypos);
    return range <= c.radius;
  });

  if (connectingFrom) {
    if (connectingTo || !clickedCircle || clickedCircle === connectingFrom) return;

    connectingTo = clickedCircle;
    choose.style.display = "none";

    distance_range.style.display = "block";
    distance_range.style.left = `${clickedCircle.xpos}px`;
    distance_range.style.top = `${clickedCircle.ypos}px`;
    distance_range_input.value = "";
    distance_range_input.focus();
    return;
  }

  for (const circle of circles) {
    circle.selected = circle === clickedCircle;
  }
  selectedCircle = clickedCircle || null;
  connect.disabled = !selectedCircle;
  deleteBtn.disabled = !selectedCircle;
  render();
});

distance_btn.addEventListener("click", () => {
  if (!connectingFrom || !connectingTo) return;

  const input = distance_range_input.value.trim();
  const range = Number(input);

  connections.push({
    from: connectingFrom,
    to: connectingTo,
    range: range,
  });

  localStorage.setItem("connections", JSON.stringify(connections));

  connectingFrom = null;
  connectingTo = null;
  distance_range.style.display = "none";

  render();
});

// membuat node
node_create.addEventListener("click", () => {
  if (node_name.value) {
    const c = new Circle(posX, posY, 50, node_name.value);

    circles.push(c);
    localStorage.setItem("circles", JSON.stringify(circles));
    render();

    forms_create_node.style.display = "none";
    node_name.value = "";
  }
});

// logic form node
document.addEventListener("dblclick", (e) => {
  forms_create_node.style.display = "block";
  forms_create_node.style.left = `${e.clientX + 10}px`;
  forms_create_node.style.top = `${e.clientY}px`;
  posX = e.clientX;
  posY = e.clientY;
});

// logic form node
document.addEventListener("click", (e) => {
  if (!forms_create_node.contains(e.target)) {
    forms_create_node.style.display = "none";
  }
});

let circles = circlesSaved.map(({ xpos, ypos, radius, text }) => new Circle(xpos, ypos, radius, text));
let connections = connectionsSaved;
render();
