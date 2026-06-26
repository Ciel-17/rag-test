import "dotenv/config";
import "cheerio";
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";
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
[2026-01-10 14:30:00] INFO: 系统开始执行大规模数据迁移任务，本次迁移涉及核心业务数据库中的用户表、订单表、商品库存表、物流信息表、支付记录表、评论数据表等共计十二个关键业务表，预计处理数据量约500万条记录，数据总大小预估为280GB，迁移过程将采用分批次增量更新策略以减少对生产环境的影响，同时启用双写机制确保数据一致性，任务预计总耗时约3小时15分钟，迁移完成后将自动触发全面的数据一致性校验流程以及性能基准测试，请相关运维人员和DBA团队密切关注系统资源使用情况、网络带宽占用率以及任务执行进度，如遇异常情况请立即启动应急预案并通知技术负责人
`
});

// 获取模型的编码名称
const modelName = 'gpt-4'
const encodingName = getEncodingNameForModel(modelName)
const enc = getEncoding(encodingName)

// 写法1 按照字符分割
// const logTextSplitter = new RecursiveCharacterTextSplitter({
//     separator: ["\n", "。", "，"],
//     chunkSize: 150,
//     chunkOverlap: 20,
// })

// 写法2 按照token分割
const logTextSplitter = new RecursiveCharacterTextSplitter({
    separator: ["\n", "。", "，"],
    chunkSize: 150, // 每个chunk的token数量
    chunkOverlap: 20, // chunk之间的重叠的token数量
    lengthFunction: (text) => enc.encode(text).length
})

const splitDocuments = await logTextSplitter.splitDocuments([logDocument])

// console.log(splitDocuments.map((s, i) => `「Chunk${i + 1}」: ${s.pageContent} \n`))



splitDocuments.forEach(document => {
    console.log(`Chunk: ${document.pageContent}\n`)
    console.log(`Character Length: ${document.pageContent.length}\n`)
    console.log(`Token count: ${enc.encode(document.pageContent).length}\n`)
})
/**  写法1
 * Chunk: [2024-01-15 10:00:00] INFO: Application started
 * [2024-01-15 10:00:05] DEBUG: Loading configuration file
 *
 * Character Length: 103
 *
 * Token count: 38
 *
 * Chunk: [2024-01-15 10:00:10] INFO: Database connection established
 * [2024-01-15 10:00:15] WARNING: Rate limit approaching
 *
 * Character Length: 113
 *
 * Token count: 39
 *
 * Chunk: [2024-01-15 10:00:20] ERROR: Failed to process request
 * [2024-01-15 10:00:25] INFO: Retrying operation
 *
 * Character Length: 101
 *
 * Token count: 40
 *
 * Chunk: [2024-01-15 10:00:30] SUCCESS: Operation completed
 *
 * Character Length: 50
 *
 * Token count: 18
 *
 * Chunk: [2026-01-10 14:30:00] INFO:
 *
 * Character Length: 27
 *
 * Token count: 16
 *
 * Chunk: 系统开始执行大规模数据迁移任务，本次迁移涉及核心业务数据库中的用户表、订单表、商品库存表、物流信息表、支付记录表、评论数据表等共计十二个关键业务表，预计处理数据量约500万条记录，数据总大 小预估为280GB，迁移过程将采用分批次增量更新策略以减少对生产环境的影响，同时启用双写机制确保数据一致性，任
 *
 * Character Length: 149
 *
 * Token count: 98
 *
 * Chunk: 影响，同时启用双写机制确保数据一致性，任务预计总耗时约3小时15分钟，迁移完成后将自动触发全面的数据一致性校验流程以及性能基准测试，请相关运维人员和DBA团队密切关注系统资源使用情况、网络带宽占用率以及任务执行进度，如遇异常情况请立即启动应急预案并通知技术负责人
 *
 * Character Length: 131
 *
 * Token count: 86
 */