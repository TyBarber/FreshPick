const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

console.log("Server starting...");

app.use(cors());
app.use(express.json());

const produce = [
  {
    id: 1,
    name: "Strawberry",
    type: "fruit",
    seasonStart: 4,
    seasonEnd: 6,
    image: "https://upload.wikimedia.org/wikipedia/commons/2/29/PerfectStrawberry.jpg"
  },
  {
    id: 2,
    name: "Apple",
    type: "fruit",
    seasonStart: 9,
    seasonEnd: 11,
    image: "https://upload.wikimedia.org/wikipedia/commons/1/15/Red_Apple.jpg"
  },
  {
    id: 3,
    name: "Tomato",
    type: "vegetable",
    seasonStart: 6,
    seasonEnd: 8,
    image: "https://upload.wikimedia.org/wikipedia/commons/8/88/Bright_red_tomato_and_cross_section02.jpg"
  },
  {
    id: 4,
    name: "Broccoli",
    type: "vegetable",
    seasonStart: 10,
    seasonEnd: 3,
    image: "https://upload.wikimedia.org/wikipedia/commons/0/03/Broccoli_and_cross_section_edit.jpg"
  }
];

app.get("/api/produce", (req, res) => {
  res.json(produce);
});

app.get("/", (req, res) => {
  res.send("FreshPick backend is running!");
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});