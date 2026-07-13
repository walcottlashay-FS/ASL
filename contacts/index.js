const express = require("express");
const contactsRouter = require("./routes/contacts");

const app = express();
const PORT = 8080;

app.use(express.json());

app.use("/v1/contacts", contactsRouter);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Contacts API is running"
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});