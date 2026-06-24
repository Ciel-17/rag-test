import "dotenv/config"
// cheerio 是一个用于服务端（Node.js）的 HTML 解析库
import "cheerio"
import {ChatOpenAI, OpenAIEmbeddings} from "@langchain/openai";
import {MemoryVectorStore} from "@langchain/classic/vectorstores/memory";
import {CheerioWebBaseLoader} from "@langchain/community/document_loaders/web/cheerio";
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";
import chalk from "chalk";

const model = new ChatOpenAI({
    model: process.env.MODEL_NAME,
    apiKey: process.env.OPENAI_API_KEY,
    configuration: {
        baseURL: process.env.OPENAI_BASE_URL,
    }
})

const embeddings = new OpenAIEmbeddings({
    model: process.env.EMBEDDINGS_MODEL_NAME,
    apiKey: process.env.OPENAI_API_KEY,
    configuration: {
        baseURL: process.env.OPENAI_BASE_URL,
    }
})

// 使用CheerioWebBaseLoader加载网页内容
const cheerioLoader = new CheerioWebBaseLoader(
    "https://cpc.people.com.cn/n1/2026/0616/c462253-40741311.html",
    {
        selector: ".show_text p",
        // selectorTag: "p",
    }
)
const documents = await cheerioLoader.load()

// 使用RecursiveCharacterTextSplitter将加载的文档分割成多个chunk
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500, // 每个chunk的最大字符数
    chunkOverlap: 50, // 每个chunk之间的重叠字符数
    separators: ["。", "！", "？"], // 分隔符，按顺序使用
})
const splitDocuments = await splitter.splitDocuments(documents)
console.log(`文档分割完成，共 ${splitDocuments.length} 个分块\n`);
console.log("【内容】\n")
splitDocuments.forEach((doc, i) => {
    console.log(`【分块${i + 1}】\n${doc.pageContent}\n`)
    console.log(`【元数据】\n${JSON.stringify(doc.metadata)}\n`)
})


console.log("正在创建向量存储...");
const vectorStore = await MemoryVectorStore.fromDocuments(
    splitDocuments,
    embeddings
)
console.log("向量存储创建完成\n");

const retriever = vectorStore.asRetriever({k:2})

const questions = [
    "李晨茜几岁开始讲解？",
    "为什么想继续做讲解员？",
    "她印象最深的一次经历是什么？"
]

for(const question of questions){
    console.log(chalk.cyan(`【问题】${question}\n`))
    const retrievedDocs = await retriever.invoke(question)

    const scoreResults = await vectorStore.similaritySearchWithScore(question, 2)
    console.log(chalk.magenta("【检索到的文档 & 相似度评分】:"))
    retrievedDocs.forEach((doc, i) => {
        const scoreResult = scoreResults.find(([scoreDoc, score])=>{
            return doc.pageContent === scoreDoc.pageContent
        })
        // 获取相似度评分
        const score = scoreResult ? scoreResult[1] : 0
        console.log(chalk.yellow(`\n【文档${i + 1}】 相似度评分：${score.toFixed(4)}`))
        console.log(chalk.green(`\n【内容】 ${doc.pageContent}`))
        console.log(chalk.blue(`\n【元数据】 ${JSON.stringify(doc.metadata)}`))
    })

    // 创建提示语（prompt）
    const context = retrievedDocs
        .map((doc, i) => `【片段${i + 1}】：\n${doc.pageContent}`)
        .join("\n------------\n")
    const prompt = `你是一个文章辅助阅读助手，根据文章内容来解答：

            文章内容：
            ${context}
            
            问题: ${question}
            
            你的回答:`;

    const response = await model.invoke(prompt)
    console.log(chalk.bgGreen(`【回答】${response.content}\n`))
}
