require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const path = require("path");
const List = require("./models");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static("public"));

// MongoDB Connection
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://awumbila08_db_user:0P0fXj5zZSUtewsh@cluster0.1lyjv7v.mongodb.net/?appName=Cluster0";

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    console.log(
      "💡 Make sure MongoDB is running or set MONGODB_URI in .env file",
    );
  });

// ========== LIST ENDPOINTS ==========

// GET all lists
app.get("/api/lists", async (req, res) => {
  try {
    const lists = await List.find().sort({ createdAt: -1 });

    const listSummaries = lists.map((list) => ({
      id: list._id.toString(),
      name: list.name,
      createdAt: list.createdAt,
      itemCount: list.items.length,
      purchasedCount: list.items.filter((item) => item.purchased).length,
    }));

    res.json(listSummaries);
  } catch (error) {
    console.error("Error fetching lists:", error);
    res.status(500).json({ error: "Failed to fetch lists" });
  }
});

// GET single list by ID
app.get("/api/lists/:listId", async (req, res) => {
  try {
    const list = await List.findById(req.params.listId);

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    res.json({
      id: list._id.toString(),
      name: list.name,
      createdAt: list.createdAt,
      items: list.items.map((item) => ({
        id: item._id.toString(),
        name: item.name,
        quantity: item.quantity,
        price: item.price || 0,
        category: item.category,
        purchased: item.purchased,
      })),
    });
  } catch (error) {
    console.error("Error fetching list:", error);
    res.status(500).json({ error: "Failed to fetch list" });
  }
});

// POST create new list
app.post("/api/lists", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "List name is required" });
    }

    const newList = new List({
      name: name.trim(),
      items: [],
    });

    await newList.save();

    res.status(201).json({
      id: newList._id.toString(),
      name: newList.name,
      createdAt: newList.createdAt,
      itemCount: 0,
      purchasedCount: 0,
    });
  } catch (error) {
    console.error("Error creating list:", error);
    res.status(500).json({ error: "Failed to create list" });
  }
});

// PUT update list name
app.put("/api/lists/:listId", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "List name is required" });
    }

    const list = await List.findByIdAndUpdate(
      req.params.listId,
      { name: name.trim() },
      { new: true },
    );

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    res.json({
      id: list._id.toString(),
      name: list.name,
      createdAt: list.createdAt,
    });
  } catch (error) {
    console.error("Error updating list:", error);
    res.status(500).json({ error: "Failed to update list" });
  }
});

// DELETE list
app.delete("/api/lists/:listId", async (req, res) => {
  try {
    const list = await List.findByIdAndDelete(req.params.listId);

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    res.json({
      message: "List deleted",
      list: {
        id: list._id.toString(),
        name: list.name,
      },
    });
  } catch (error) {
    console.error("Error deleting list:", error);
    res.status(500).json({ error: "Failed to delete list" });
  }
});

// ========== GROCERY ITEM ENDPOINTS ==========

// GET all groceries in a list
app.get("/api/lists/:listId/groceries", async (req, res) => {
  try {
    const list = await List.findById(req.params.listId);

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    const items = list.items.map((item) => ({
      id: item._id.toString(),
      name: item.name,
      quantity: item.quantity,
      price: item.price || 0,
      category: item.category,
      purchased: item.purchased,
    }));

    res.json(items);
  } catch (error) {
    console.error("Error fetching groceries:", error);
    res.status(500).json({ error: "Failed to fetch groceries" });
  }
});

// GET single grocery by ID
app.get("/api/lists/:listId/groceries/:id", async (req, res) => {
  try {
    const list = await List.findById(req.params.listId);

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    const item = list.items.id(req.params.id);

    if (!item) {
      return res.status(404).json({ error: "Grocery item not found" });
    }

    res.json({
      id: item._id.toString(),
      name: item.name,
      quantity: item.quantity,
      price: item.price || 0,
      category: item.category,
      purchased: item.purchased,
    });
  } catch (error) {
    console.error("Error fetching grocery:", error);
    res.status(500).json({ error: "Failed to fetch grocery" });
  }
});

// POST create new grocery in a list
app.post("/api/lists/:listId/groceries", async (req, res) => {
  try {
    const { name, quantity, price, category, purchased } = req.body;

    if (!name || quantity === undefined) {
      return res.status(400).json({ error: "Name and quantity are required" });
    }

    const list = await List.findById(req.params.listId);

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    const newItem = {
      name,
      quantity: parseInt(quantity),
      price: price ? parseFloat(price) : 0,
      category: category || "Other",
      purchased: purchased || false,
    };

    list.items.push(newItem);
    await list.save();

    const addedItem = list.items[list.items.length - 1];

    res.status(201).json({
      id: addedItem._id.toString(),
      name: addedItem.name,
      quantity: addedItem.quantity,
      price: addedItem.price,
      category: addedItem.category,
      purchased: addedItem.purchased,
    });
  } catch (error) {
    console.error("Error creating grocery:", error);
    res.status(500).json({ error: "Failed to create grocery" });
  }
});

// PUT update grocery
app.put("/api/lists/:listId/groceries/:id", async (req, res) => {
  try {
    const { name, quantity, price, category, purchased } = req.body;

    const list = await List.findById(req.params.listId);

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    const item = list.items.id(req.params.id);

    if (!item) {
      return res.status(404).json({ error: "Grocery item not found" });
    }

    if (name !== undefined) item.name = name;
    if (quantity !== undefined) item.quantity = parseInt(quantity);
    if (price !== undefined) item.price = parseFloat(price);
    if (category !== undefined) item.category = category;
    if (purchased !== undefined) item.purchased = purchased;

    await list.save();

    res.json({
      id: item._id.toString(),
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      category: item.category,
      purchased: item.purchased,
    });
  } catch (error) {
    console.error("Error updating grocery:", error);
    res.status(500).json({ error: "Failed to update grocery" });
  }
});

// DELETE grocery
app.delete("/api/lists/:listId/groceries/:id", async (req, res) => {
  try {
    const list = await List.findById(req.params.listId);

    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }

    const item = list.items.id(req.params.id);

    if (!item) {
      return res.status(404).json({ error: "Grocery item not found" });
    }

    const deletedItem = {
      id: item._id.toString(),
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      category: item.category,
      purchased: item.purchased,
    };

    item.deleteOne();
    await list.save();

    res.json({
      message: "Grocery item deleted",
      grocery: deletedItem,
    });
  } catch (error) {
    console.error("Error deleting grocery:", error);
    res.status(500).json({ error: "Failed to delete grocery" });
  }
});

// Serve the main HTML file
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`🚀 Grocery CRUD app running on http://localhost:${PORT}`);
});
