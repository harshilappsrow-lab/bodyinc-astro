const fs = require("fs");
const h = fs.readFileSync(process.env.TEMP + "/bi-post.html", "utf8");
const i = h.indexOf("Frequently asked questions");
console.log(h.slice(i, i + 2500).replace(/></g, ">\n<"));
