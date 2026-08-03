# RAG System - Data Structure & Algorithm Expert Chatbot

A **Retrieval-Augmented Generation (RAG)** system that combines the power of LLMs with your custom knowledge base. Ask questions about Data Structures and Algorithms, and get accurate answers based on your PDF documents.

## 📋 What is RAG?

**RAG (Retrieval-Augmented Generation)** solves a critical problem with standard LLMs:

- **Standard LLM Problem**: Models have a knowledge cutoff, hallucinate, and can't access private/specific data
- **RAG Solution**: Retrieves relevant documents from your knowledge base and augments the prompt with that context before generating answers

Think of it like an **open-book exam** where the AI can look up information in real-time before answering.

### How RAG Works:
1. **Indexing Phase**: Convert PDF chunks into vectors and store them in a vector database
2. **Query Phase**: When a user asks a question:
   - Transform the query into a vector
   - Search the vector database for relevant chunks
   - Augment the prompt with retrieved context
   - Generate an answer based on that context

## 🚀 Prerequisites

- **Node.js** 16+ 
- **API Keys**:
  - [Google Gemini API Key](https://aistudio.google.com/app/apikey)
  - [Pinecone API Key](https://www.pinecone.io/)
- **PDF File**: `dsa.pdf` (place in the project root)

## 📦 Installation

### 1. Install Dependencies
```bash
npm install @langchain/pinecone @langchain/core @pinecone-database/pinecone \
  @langchain/community @google/genai @langchain/google-genai \
  @langchain/textsplitters dotenv pdf-parse readline-sync
```

### 2. Create `.env` File
Create a `.env` file in the project root with your API credentials:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX_NAME=your_index_name_here
PINECONE_ENVIRONMENT=us-east-1
```

**Where to get these:**
- **GEMINI_API_KEY**: https://aistudio.google.com/app/apikey
- **PINECONE_API_KEY**: https://app.pinecone.io/ → API Keys section
- **PINECONE_INDEX_NAME**: Create an index in Pinecone dashboard (e.g., `dsa-knowledge-base`)

### 3. Prepare Your PDF
- Place your PDF file as `dsa.pdf` in the project root
- Ensure the PDF is readable and contains the knowledge you want to query

## 🎯 Project Structure

```
RAG/
├── index.js              # Main application file
├── package.json          # Dependencies
├── .env                  # Configuration (create this)
├── dsa.pdf              # Your knowledge base PDF
└── README.md            # This file
```

## 🏃 How to Use

### Step 1: Index Your PDF (One-Time Setup)
This creates embeddings and stores them in Pinecone:

```bash
node index.js index
```

**Output:**
```
🚀 Starting indexing phase...

✓ PDF loaded: 25 pages
✓ Chunking completed: 145 chunks
✓ Embedding model configured
✓ Vector database configured
✓ Total vectors generated: 145
✓ Embedding dimension: 768
⏳ Uploading to Pinecone...
✓ Vectors stored successfully to Pinecone

✅ Indexing complete! You can now start chatting.
```

### Step 2: Start Chatting
Interactive mode to ask questions:

```bash
node index.js
```

**Usage:**
```
🚀 Starting chat mode... Type your questions!

📌 Ask me anything: What is a binary search tree?
📝 Transformed query: What is a binary search tree?
✓ Query converted to vector
✓ Retrieved 5 relevant documents

🤖 Answer:
A binary search tree (BST) is a data structure that maintains sorted data...

📌 Ask me anything: How does it differ from a regular tree?
🤖 Answer:
Based on the context, a BST differs from a regular tree by...

📌 Ask me anything: exit
👋 Goodbye!
```

## 🔧 Configuration

### Chunk Size & Overlap
Adjust in `index.js` line 21-24:
```javascript
const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,        // Size of each chunk
  chunkOverlap: 200,      // Overlap between chunks
});
```

### Top-K Results
Adjust relevant documents retrieved (line 106):
```javascript
const searchResults = await pineconeIndex.query({
  topK: 5,  // Number of relevant documents to retrieve
  vector: queryVector,
  includeMetadata: true,
});
```

## 🎓 Features

✅ **Two-Phase Architecture**
- Phase 1: Efficient PDF indexing and vectorization
- Phase 2: Real-time query processing with context retrieval

✅ **Conversation History**
- Maintains chat history for context-aware follow-up questions
- Automatically rewrites queries based on conversation

✅ **Semantic Search**
- Finds contextually relevant documents, not just keyword matches
- Uses advanced vector similarity search

✅ **Error Handling**
- Graceful error messages with detailed logging
- Safe metadata handling

✅ **Expert Responses**
- System-prompted to behave as a DSA Expert
- Provides citations from retrieved documents
- Refuses to answer questions outside document context

## 🐛 Troubleshooting

### Error: "Cannot find module '@langchain/pinecone'"
**Solution**: Make sure all dependencies are installed
```bash
npm install
```

### Error: "Invalid API key"
**Solution**: Check your `.env` file:
- Verify `GEMINI_API_KEY` is correct
- Verify `PINECONE_API_KEY` is correct
- Keys should not have extra spaces or quotes

### Error: "ENOENT: no such file or directory './dsa.pdf'"
**Solution**: Ensure `dsa.pdf` exists in the project root directory

### Error: "Embedding dimension mismatch"
**Solution**: This happens when vectors have different dimensions. Re-run indexing:
```bash
node index.js index
```

### Slow Response Times
**Solution**: 
- Reduce `topK` value in the query phase
- Decrease `chunkSize` for faster processing
- Ensure stable internet connection to Pinecone

### No Relevant Results
**Solution**:
- Verify the PDF contains content related to your query
- Increase `topK` to retrieve more documents
- Check if chunks are too large/small (adjust `chunkSize`)

## 📊 How It Works: Detailed Flow

### Indexing Phase
```
PDF File
   ↓
[PDFLoader] → Extract text from pages
   ↓
[TextSplitter] → Break into chunks (1000 chars, 200 overlap)
   ↓
[Embedding Model] → Convert each chunk to vector (768-dim)
   ↓
[Pinecone] → Store vectors + metadata in vector DB
```

### Query Phase
```
User Question
   ↓
[Query Rewriter] → Transform using chat history
   ↓
[Embedding Model] → Convert query to vector
   ↓
[Pinecone Search] → Find top 5 similar vectors
   ↓
[Context Extraction] → Combine chunk texts
   ↓
[System Prompt] → Add context + instructions
   ↓
[Gemini LLM] → Generate answer with context
   ↓
[Chat History] → Store for follow-up questions
```

## 🔐 Security Notes

- ⚠️ Never commit `.env` file with real API keys
- ⚠️ Keep API keys private - use environment variables
- ⚠️ Be cautious with sensitive PDF documents
- Add `.env` to `.gitignore`:
```
echo ".env" >> .gitignore
```

## 📈 Performance Tips

1. **For Large PDFs**: Increase chunk overlap for better context
2. **For Better Retrieval**: Adjust `topK` between 3-10
3. **For Faster Indexing**: Reduce `chunkSize` (but may affect quality)
4. **For Accuracy**: Use system prompts to guide the AI's behavior

## 🤝 Example Queries

Try asking:
- "What is a linked list?"
- "Explain the time complexity of merge sort"
- "How does quicksort work?"
- "What are the advantages of binary search trees?"
- "Compare arrays and linked lists"

## 📝 API Reference

### indexDocument()
Loads PDF, creates chunks, generates embeddings, and stores in Pinecone.

```javascript
node index.js index
```

### transformQuery(question)
Rewrites a follow-up question into a standalone query using conversation history.

**Returns:** Transformed question string

### chatting(question)
Main chat function that retrieves relevant documents and generates answers.

**Parameters:**
- `question` (string): User's question

**Returns:** Promise that logs the AI's answer

## 🎉 Next Steps

1. ✅ Set up API keys
2. ✅ Install dependencies
3. ✅ Prepare your PDF
4. ✅ Run indexing: `node index.js index`
5. ✅ Start chatting: `node index.js`
6. 🚀 Deploy or extend with custom features!

## 📚 Learn More

- [LangChain Documentation](https://js.langchain.com/)
- [Pinecone Documentation](https://docs.pinecone.io/)
- [Google Generative AI](https://ai.google.dev/)
- [RAG System Design](https://www.pinecone.io/learn/retrieval-augmented-generation/)

## 📄 License

This project is open source and available under the MIT License.

---

**Happy Learning! 🚀**

For questions or issues, check the troubleshooting section or review the code comments.
