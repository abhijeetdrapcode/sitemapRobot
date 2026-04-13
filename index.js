import mongoose from "mongoose";
import { generateSeoFiles } from "./seoGenerator.js";

const pageSchema = new mongoose.Schema({
  employeeUuid: String,
  name: String,
  slug: String,
  title: String,
  description: String,
  path: String,
  uuid: String,
});

const blogSchema = new mongoose.Schema({
  employeeUuid: String,
  path: String,
  title: String,
  description: String,
  topic: String,
  slug: String,
  tone: String,
  audience: String,
  extraInfo: Array,
  uuid: String,
});

const sitemapSchema = new mongoose.Schema({
  baseUrl: String,
  content: String,
  updatedAt: Date,
});

const robotSchema = new mongoose.Schema({
  baseUrl: String,
  content: String,
  updatedAt: Date,
});

const Page = mongoose.model("Page", pageSchema);
const Blog = mongoose.model("Blog", blogSchema);
const Sitemap = mongoose.model("Sitemap", sitemapSchema);
const Robot = mongoose.model("Robot", robotSchema);

const run = async () => {
  await mongoose.connect("mongodb://127.0.0.1:27017/rangerOs");

  const pages = await Page.find().lean();
  const blogs = await Blog.find().lean();

  await generateSeoFiles({
    pages,
    blogs,
    baseUrl: "https://yourdomain.com",
    outputDir: "./",
    Sitemap,
    Robot,
  });

  await mongoose.disconnect();
};

run();