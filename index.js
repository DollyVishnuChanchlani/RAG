import * as dotenv from 'dotenv';
dotenv.config();

import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { Pinecone } from '@pinecone-database/pinecone';
import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';

const ai = new GoogleGenAI({});
let History = [];

// ===================== PHASE 1: INDEXING =====================
async function indexDocument(){
  try {
    const PDF_PATH = './dsa.pdf';
    const pdfLoader = new PDFLoader(PDF_PATH);
    const rawDocs = await pdfLoader.load();
    console.log(`✓ PDF loaded: ${rawDocs.length} pages`);

    // Chunking
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const chunkedDocs = await textSplitter.splitDocuments(rawDocs);
    console.log(`✓ Chunking completed: ${chunkedDocs.length} chunks`);

    // Vector embedding
    const embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: process.env.GEMINI_API_KEY,
      model: 'gemini-embedding-001',
    });
    console.log("✓ Embedding model configured");

    // Database configuration
    const pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
    console.log("✓ Vector database configured");

    // Create vectors and prepare records
    console.log("⏳ Generating embeddings...");
    const vectors = [];
    for (const doc of chunkedDocs) {
      const embedding = await embeddings.embedQuery(doc.pageContent);
      vectors.push(embedding);
    }

    const records = vectors.map((vector, index) => ({
      id: `doc-${index}`,
      values: vector,
      metadata: {
        text: chunkedDocs[index].pageContent,
      },
    }));

    console.log(`✓ Total vectors generated: ${vectors.length}`);
    console.log(`✓ Embedding dimension: ${vectors[0].length}`);

    // Upsert to Pinecone
    console.log("⏳ Uploading to Pinecone...");
    await pineconeIndex.upsert(records);
    console.log("✓ Vectors stored successfully to Pinecone");

  } catch (error) {
    console.error("❌ Error in indexing:", error.message);
    process.exit(1);
  }
}

// ===================== PHASE 2: QUERYING =====================
async function transformQuery(question) {
  try {
    History.push({
      role: 'user',
      parts: [{ text: question }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: History,
      config: {
        systemInstruction: `You are a query rewriting expert. Based on the provided chat history, rephrase the "Follow Up user Question" into a complete, standalone question that can be understood without the chat history.
    Only output the rewritten question and nothing else.`,
      },
    });

    History.pop();
    return response.text();
  } catch (error) {
    console.error("Error transforming query:", error.message);
    return question;
  }
}

async function chatting(question) {
  try {
    // Transform the question based on chat history
    const transformedQuestion = await transformQuery(question);
    console.log(`\n📝 Transformed query: ${transformedQuestion}`);

    // Convert question to vector
    const embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: process.env.GEMINI_API_KEY,
      model: 'gemini-embedding-001',
    });

    const queryVector = await embeddings.embedQuery(transformedQuestion);
    console.log("✓ Query converted to vector");

    // Query Pinecone
    const pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);

    const searchResults = await pineconeIndex.query({
      topK: 5,
      vector: queryVector,
      includeMetadata: true,
    });

    // Build context from search results
    const context = searchResults.matches
      .filter(match => match.metadata && match.metadata.text)
      .map(match => match.metadata.text)
      .join("\n\n---\n\n");

    if (!context) {
      console.log("⚠️ No relevant documents found");
    } else {
      console.log(`✓ Retrieved ${searchResults.matches.length} relevant documents`);
    }

    // Add question to history
    History.push({
      role: 'user',
      parts: [{ text: transformedQuestion }]
    });

    // Get response from Gemini
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: History,
      config: {
        systemInstruction: `You are a Data Structure and Algorithm Expert.
You will be given a context of relevant information and a user question.
Your task is to answer the user's question based ONLY on the provided context.
If the answer is not in the context, you must say "I could not find the answer in the provided document."
Keep your answers clear, concise, and educational.

Context: ${context}`,
      },
    });

    const answer = response.text();
    History.push({
      role: 'model',
      parts: [{ text: answer }]
    });

    console.log("\n🤖 Answer:");
    console.log(answer);
  } catch (error) {
    console.error("❌ Error in chatting:", error.message);
  }
}

// ===================== MAIN =====================
async function main() {
  const mode = process.argv[2];

  if (mode === 'index') {
    console.log("🚀 Starting indexing phase...\n");
    await indexDocument();
    console.log("\n✅ Indexing complete! You can now start chatting.\n");
    process.exit(0);
  } else {
    console.log("🚀 Starting chat mode... Type your questions!\n");
    const askQuestion = () => {
      const userProblem = readlineSync.question("📌 Ask me anything: ");
      if (userProblem.toLowerCase() === 'exit') {
        console.log("👋 Goodbye!");
        process.exit(0);
      }
      chatting(userProblem).then(() => askQuestion());
    };
    askQuestion();
  }
}

main();