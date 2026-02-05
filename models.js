const mongoose = require("mongoose");

// Grocery Item Schema (subdocument)
const groceryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    category: {
      type: String,
      default: "Other",
    },
    purchased: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// List Schema
const listSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    items: [groceryItemSchema],
  },
  {
    timestamps: true,
  },
);

const List = mongoose.model("List", listSchema);

module.exports = List;
