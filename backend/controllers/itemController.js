import Item from "../models/Item.js";

const memoryItems = [];
let memoryCounter = 1;

const isMongoConnected = () => Item.db.readyState === 1;

const buildMemoryItem = (payload) => {
  const now = new Date();
  return {
    _id: String(memoryCounter++),
    name: payload.name?.trim() || "",
    category: payload.category?.trim() || "",
    supplierName: payload.supplierName?.trim() || "",
    price: Number(payload.price),
    description: payload.description?.trim() || "",
    imageUrl: payload.imageUrl?.trim() || "",
    createdAt: now,
    updatedAt: now,
  };
};

const validatePayload = (payload) => {
  if (!payload.name?.trim()) {
    return "Item name is required";
  }
  if (!payload.category?.trim()) {
    return "Category is required";
  }
  if (!payload.supplierName?.trim()) {
    return "Supplier name is required";
  }
  if (!payload.description?.trim()) {
    return "Description is required";
  }
  if (Number.isNaN(Number(payload.price))) {
    return "Price is required";
  }
  if (Number(payload.price) < 0) {
    return "Price cannot be negative";
  }
  return null;
};

export const getItems = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(200).json([...memoryItems].reverse());
    }
    const items = await Item.find().sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch items" });
  }
};

export const getItemById = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const item = memoryItems.find((entry) => entry._id === req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      return res.status(200).json(item);
    }

    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch item" });
  }
};

export const createItem = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const validationError = validatePayload(req.body);
      if (validationError) {
        return res.status(400).json({ message: "Failed to create item", error: validationError });
      }

      const newItem = buildMemoryItem(req.body);
      memoryItems.push(newItem);
      return res.status(201).json(newItem);
    }

    const newItem = await Item.create(req.body);
    res.status(201).json(newItem);
  } catch (error) {
    res.status(400).json({
      message: "Failed to create item",
      error: error.message,
    });
  }
};

export const updateItem = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const index = memoryItems.findIndex((entry) => entry._id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ message: "Item not found" });
      }

      const merged = { ...memoryItems[index], ...req.body };
      const validationError = validatePayload(merged);
      if (validationError) {
        return res.status(400).json({ message: "Failed to update item", error: validationError });
      }

      memoryItems[index] = {
        ...memoryItems[index],
        ...req.body,
        supplierName: merged.supplierName?.trim() || "",
        price: Number(merged.price),
        updatedAt: new Date(),
      };

      return res.status(200).json(memoryItems[index]);
    }

    const updatedItem = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json(updatedItem);
  } catch (error) {
    res.status(400).json({
      message: "Failed to update item",
      error: error.message,
    });
  }
};

export const deleteItem = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const index = memoryItems.findIndex((entry) => entry._id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ message: "Item not found" });
      }

      memoryItems.splice(index, 1);
      return res.status(200).json({ message: "Item deleted successfully" });
    }

    const deletedItem = await Item.findByIdAndDelete(req.params.id);

    if (!deletedItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete item" });
  }
};