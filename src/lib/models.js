import mongoose from "mongoose";

// Category Model
const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  colorClass: {
    type: String,
    default: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white"
  },
  borderClass: {
    type: String,
    default: "hover:border-indigo-500 hover:shadow-indigo-50/50"
  },
  svgIcon: {
    type: String,
    default: ""
  }
}, { timestamps: true });

// Product Model
const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  image: {
    type: String,
    default: "/assets/tshirt1.png"
  },
  backImage: {
    type: String,
    default: ""
  },
  category: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  }
}, { timestamps: true });

// User Model
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordSalt: {
    type: String,
    required: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  role: {
    type: String,
    default: "customer"
  }
}, { timestamps: true });

// Session Model
const SessionSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  }
}, { timestamps: true });

// Design Model
const DesignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  image: {
    type: String,
    required: true
  }
}, { timestamps: true });

// Prevent mongoose compilation errors when reloading Next.js dev server
export const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
export const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
export const User = mongoose.models.User || mongoose.model("User", UserSchema);
export const Session = mongoose.models.Session || mongoose.model("Session", SessionSchema);
export const Design = mongoose.models.Design || mongoose.model("Design", DesignSchema);

// Order Model
const OrderItemSchema = new mongoose.Schema({
  cartId: String,
  productId: String,
  productName: String,
  productImage: String,
  productBackImage: String,
  category: String,
  price: Number,
  quantity: Number,
  size: String,
  designName: String,
  designImage: String,
  customText: String,
  textColor: String,
  textFont: String,
  textSize: Number,
  textPosX: Number,
  textPosY: Number,
  textSide: String,
  positionX: Number,
  positionY: Number,
  printWidth: Number,
  rotation: Number,
  placedDesigns: [mongoose.Schema.Types.Mixed]
});

const OrderSchema = new mongoose.Schema({
  userId: { type: String, default: "" },
  userEmail: { type: String, default: "" },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerAddress: { type: String, required: true },
  items: [OrderItemSchema],
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true },
  shipping: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered'],
    default: 'Pending'
  }
}, { timestamps: true });

export const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);
