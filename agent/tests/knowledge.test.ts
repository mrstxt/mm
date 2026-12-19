import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import {
  loadKnowledgeBase,
  searchArticles,
  findArticleById,
  findArticlesByDirection,
  loadArticle,
} from "../src/knowledge.ts";

const KNOWLEDGE_DIR = path.resolve(import.meta.dirname!, "..", "knowledge");

test("загружает все статьи из базы знаний", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  assert.ok(articles.length >= 14, `Expected ≥14 articles, got ${articles.length}`);
});

test("каждая статья имеет обязательные поля", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  for (const article of articles) {
    assert.ok(article.id, `Article missing id: ${JSON.stringify(article)}`);
    assert.ok(article.direction, `Article ${article.id} missing direction`);
    assert.ok(article.title, `Article ${article.id} missing title`);
    assert.ok(article.keywords.length > 0, `Article ${article.id} has no keywords`);
    assert.ok(article.summary.length > 0, `Article ${article.id} has no summary`);
  }
});

test("поиск находит статьи по запросу «детское пособие»", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const results = searchArticles(articles, "детское пособие");
  assert.ok(results.length > 0);
  assert.ok(results[0].article.id.includes("child-benefits") || results[0].article.id.includes("benefits"));
});

test("поиск находит медицинские статьи по запросу «аптека»", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const results = searchArticles(articles, "аптека лекарства");
  assert.ok(results.length > 0);
  assert.equal(results[0].article.direction, "medical");
});

test("поиск находит статьи по образованию", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const results = searchArticles(articles, "школа ребёнок записать");
  assert.ok(results.length > 0);
  assert.equal(results[0].article.direction, "education");
});

test("поиск по узбекскому языку находит статьи", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const results = searchArticles(articles, "bola nafaqasi");
  assert.ok(results.length > 0);
});

test("findArticleById возвращает нужную статью", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = findArticleById(articles, "child-benefits");
  assert.ok(article);
  assert.equal(article.id, "child-benefits");
  assert.equal(article.direction, "social");
});

test("findArticleById возвращает undefined для несуществующего ID", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = findArticleById(articles, "non-existent");
  assert.equal(article, undefined);
});

test("findArticlesByDirection фильтрует по направлению", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);

  const medical = findArticlesByDirection(articles, "medical");
  assert.ok(medical.length >= 3);
  assert.ok(medical.every((a) => a.direction === "medical"));

  const education = findArticlesByDirection(articles, "education");
  assert.ok(education.length >= 3);

  const community = findArticlesByDirection(articles, "community");
  assert.ok(community.length >= 3);
});

test("статьи есть во всех 5 направлениях", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const directions = new Set(articles.map((a) => a.direction));
  assert.ok(directions.has("legal"));
  assert.ok(directions.has("social"));
  assert.ok(directions.has("medical"));
  assert.ok(directions.has("education"));
  assert.ok(directions.has("community"));
});

test("loadArticle корректно парсит один файл", () => {
  const filePath = path.join(KNOWLEDGE_DIR, "social", "child-benefits.md");
  const article = loadArticle(filePath);
  assert.equal(article.id, "child-benefits");
  assert.equal(article.direction, "social");
  assert.ok(article.summary.length > 50);
});
