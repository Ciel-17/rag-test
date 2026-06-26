import "dotenv/config";
import "cheerio";
import {TokenTextSplitter} from "@langchain/textsplitters";
import {Document} from "@langchain/core/documents";
import {getEncoding, getEncodingNameForModel} from "js-tiktoken";

const logDocument = new Document({
    pageContent: `[2024-01-15 10:00:00] INFO: Application started
[2024-01-15 10:00:05] DEBUG: Loading configuration file
[2024-01-15 10:00:10] INFO: Database connection established
[2024-01-15 10:00:15] WARNING: Rate limit approaching
[2024-01-15 10:00:20] ERROR: Failed to process request
[2024-01-15 10:00:25] INFO: Retrying operation
[2024-01-15 10:00:30] SUCCESS: Operation completed
`
});
const modelName = 'gpt-5'
const encodingName = getEncodingNameForModel(modelName)
const enc = getEncoding(encodingName)

const logTextSplitter = new TokenTextSplitter({
    chunkSize: 50, // 每个chunk最多50个token
    chunkOverlap: 10, // 每个chunk之间的重叠部分最多10个token
    encodingName: encodingName, // 使用的编码器名称
})

const splitDocuments = await logTextSplitter.splitDocuments([logDocument])

splitDocuments.forEach(document => {
    console.log(`Chunk: ${document.pageContent}\n`)
    console.log(`Character Length: ${document.pageContent.length}\n`)
    console.log(`Token count: ${enc.encode(document.pageContent).length}\n`)
})
/**
 *
 * Chunk: [2024-01-15 10:00:00] INFO: Application started
 * [2024-01-15 10:00:05] DEBUG: Loading configuration file
 * [2024-01-15 10:00
 *
 * Character Length: 121
 *
 * Token count: 50
 *
 * Chunk: 2024-01-15 10:00:10] INFO: Database connection established
 * [2024-01-15 10:00:15] WARNING: Rate limit approaching
 * [2024-01-15 10:00
 *
 * Character Length: 130
 *
 * Token count: 50
 *
 * Chunk: 2024-01-15 10:00:20] ERROR: Failed to process request
 * [2024-01-15 10:00:25] INFO: Retrying operation
 * [2024-01-15 10:
 *
 * Character Length: 116
 *
 * Token count: 50
 *
 * Chunk: [2024-01-15 10:00:30] SUCCESS: Operation completed
 *
 *
 * Character Length: 51
 *
 * Token count: 19
 */