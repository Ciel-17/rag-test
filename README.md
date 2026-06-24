# RAG Test - LangChain 检索增强生成示例

一个基于 LangChain 的 RAG（Retrieval-Augmented Generation）测试项目，使用向量存储和相似度搜索来实现智能文档检索和问答。

## 📋 项目简介

本项目演示了如何使用 LangChain 框架构建 RAG 系统，通过以下步骤实现智能问答：

1. **文档嵌入**：将文档转换为向量表示
2. **向量存储**：使用内存向量存储管理文档
3. **相似度检索**：基于问题检索最相关的文档片段
4. **智能回答**：结合检索到的上下文生成回答

## 🚀 技术栈

- **Node.js** - 运行时环境
- **LangChain.js** - LLM 应用开发框架
  - `@langchain/openai` - OpenAI/兼容 API 集成
  - `@langchain/classic` - 经典向量存储组件
  - `@langchain/core` - 核心文档和链式组件
  - `@langchain/community` - 社区集成（网页加载器等）
  - `@langchain/textsplitters` - 文本分割器
- **cheerio** - 服务端 HTML 解析库
- **chalk** - 终端字符串样式库
- **dotenv** - 环境变量管理
- **pnpm** - 包管理器

## 📦 安装

### 前置要求

- Node.js >= 18.0.0
- pnpm（或其他 npm/yarn）

### 安装依赖

```bash
pnpm install
```

## ⚙️ 环境配置

1. 复制 `.env` 文件并根据需要修改：

```bash
# 如果还没有 .env 文件，手动创建
```

2. 配置以下环境变量：

```env
# OpenAI 兼容 API 配置
OPENAI_API_KEY=your-api-key-here
OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# 模型配置
MODEL_NAME=qwen-plus
EMBEDDINGS_MODEL_NAME=text-embedding-v3
```

**支持的 API 提供商：**
- 阿里云 DashScope（通义千问）
- OpenAI
- 其他 OpenAI 兼容的 API

## 🎯 使用方法

### 运行 RAG 测试

```bash
pnpm run rag-test
```

或直接运行：

```bash
node src/rag-test/rag-test.mjs
```

### 运行网页加载与分割测试

```bash
pnpm run loader-test
```

或直接运行：

```bash
node src/loader-splitter-test/loader-splitter-test.mjs
```

### 功能说明

#### RAG 测试 (rag-test)

程序会：

1. 加载预设的文档（关于"光光和东东"的友情故事）
2. 创建向量存储和检索器
3. 对预设问题进行检索和问答
4. 输出：
   - 检索到的相关文档
   - 相似度评分
   - AI 生成的回答

#### 网页加载与分割测试 (loader-test)

程序会：

1. 使用 `CheerioWebBaseLoader` 从网页抓取内容
2. 使用 `RecursiveCharacterTextSplitter` 按中文标点分割文档
3. 创建向量存储并执行相似度检索
4. 对预设问题进行检索和问答
5. 输出：
   - 文档分割结果（分块数量和元数据）
   - 检索到的相关文档及相似度评分
   - AI 生成的回答

## 📁 项目结构

```
rag-test/
├── src/
│   ├── rag-test/
│   │   └── rag-test.mjs              # RAG 测试主程序
│   └── loader-splitter-test/
│       └── loader-splitter-test.mjs  # 网页加载与分割测试
├── .env                               # 环境变量配置（不提交到 Git）
├── .gitignore                        # Git 忽略规则
├── package.json                      # 项目配置和依赖
├── pnpm-lock.yaml                    # pnpm 锁定文件
└── README.md                         # 项目说明文档
```

## 🔍 核心功能

### 1. 网页内容加载

使用 `CheerioWebBaseLoader` 从网页抓取内容：

```javascript
import {CheerioWebBaseLoader} from "@langchain/community/document_loaders/web/cheerio";

const loader = new CheerioWebBaseLoader(
    "https://example.com/article.html",
    {
        selector: ".content p",  // CSS 选择器提取特定内容
    }
)
const documents = await loader.load()
```

### 2. 文档分割

使用 `RecursiveCharacterTextSplitter` 将长文档分割为小块：

```javascript
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,           // 每个 chunk 的最大字符数
    chunkOverlap: 50,         // chunk 之间的重叠字符数
    separators: ["。", "！", "？"],  // 分隔符，按顺序使用
})
const splitDocuments = await splitter.splitDocuments(documents)
```

### 3. 向量存储与检索

```javascript
// 创建向量存储
const vectorStore = await MemoryVectorStore.fromDocuments(documents, embeddings)

// 创建检索器（返回文档）
const retriever = await vectorStore.asRetriever({k: 3})

// 带分数的检索（返回 [文档, 分数]）
const scoredResults = await vectorStore.similaritySearchWithScore(question, 3)
```

### 4. 相似度评分

- 使用 `similaritySearchWithScore` 获取文档相似度
- 分数表示距离值，**越小越相似**
- 可用于结果排序和过滤

### 5. RAG 问答流程

```
问题 → 向量化 → 相似度搜索 → 检索相关文档 → 构建 Prompt → LLM 生成回答
```

## 📝 自定义使用

### 从网页加载内容

使用 `CheerioWebBaseLoader` 抓取网页：

```javascript
import {CheerioWebBaseLoader} from "@langchain/community/document_loaders/web/cheerio";

const loader = new CheerioWebBaseLoader("https://example.com", {
    selector: ".article-content",  // CSS 选择器
})
const docs = await loader.load()
```

### 使用不同的分割策略

调整分割参数以适应不同类型的文档：

```javascript
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,      // 增加 chunk 大小
    chunkOverlap: 100,    // 增加重叠
    separators: ["\n\n", "\n", " ", ""],  // 英文文档分隔符
})
```

### 添加自己的文档

在测试文件中修改文档来源：

**方式 1：手动添加文档**
```javascript
const documents = [
  new Document({
    pageContent: "你的文档内容",
    metadata: {
      source: "来源",
      category: "分类",
      // 其他元数据...
    }
  }),
  // 更多文档...
]
```

**方式 2：从网页加载**
```javascript
const loader = new CheerioWebBaseLoader("https://example.com")
const documents = await loader.load()
```

### 修改问题

```javascript
const questions = [
  "你的问题1？",
  "你的问题2？",
]
```

### 切换模型

在 `.env` 文件中修改：

```env
# 通义千问系列
MODEL_NAME=qwen-turbo
MODEL_NAME=qwen-plus
MODEL_NAME=qwen-max

# 或 OpenAI
MODEL_NAME=gpt-3.5-turbo
MODEL_NAME=gpt-4
```

## ⚠️ 注意事项

1. **API Key 安全**：`.env` 文件已加入 `.gitignore`，请勿提交到版本库
2. **模型兼容性**：确保使用的模型名称在对应的 API 提供商处有效
3. **向量维度**：不同的 embedding 模型可能产生不同维度的向量
4. **内存限制**：`MemoryVectorStore` 适用于小规模数据，大规模数据建议使用持久化向量存储

## 🐛 常见问题

### Q: 相似度分数为 null 或 NaN？

A: 确保使用 `similaritySearchWithScore` 而不是 `similaritySearchVectorWithScore`：
- `similaritySearchWithScore(query, k)` - 接受文本字符串 ✅
- `similaritySearchVectorWithScore(vector, k)` - 接受向量数组 ❌

### Q: API 请求报错 BadRequestError？

A: 检查：
1. 模型名称是否正确
2. API Key 是否有效
3. Base URL 是否正确配置

### Q: 如何更换向量存储？

A: LangChain 支持多种向量存储：
- Pinecone
- Chroma
- Weaviate
- Milvus
- PostgreSQL (pgvector)

## 📄 许可证

ISC

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题，请提交 Issue。
