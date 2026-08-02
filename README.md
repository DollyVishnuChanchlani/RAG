It is still incomplete and error-prone

RAG System using Gemini + Pinecone + LangChain
Setup and usage guide for indexing PDFs, storing embeddings in Pinecone, and querying with Gemini.
Prerequisites
Node.js 18+
Gemini API Key
Pinecone Account and Index
Environment Variables
GEMINI_API_KEY=your_key
PINECONE_API_KEY=your_key
PINECONE_INDEX_NAME=your_index
Install Dependencies
npm install @langchain/pinecone @langchain/core @pinecone-database/pinecone @langchain/community @google/genai @langchain/google-genai @langchain/textsplitters dotenv pdf-parse readline-sync
Important Notes
Use model gemini-embedding-001
This model returns 3072-dimensional embeddings by default
Create Pinecone index with dimension 3072 and metric cosine
Indexing Flow
Load PDF
Chunk Documents
Generate Embeddings
Store Vectors in Pinecone
Query Flow
Embed User Query
Search Pinecone
Build Context
Generate Answer with Gemini
Common Errors
404 text-embedding-004 not found: use gemini-embedding-001
Vector dimension mismatch: Pinecone index dimension must match embedding dimension
RAG Pipeline
PDF -> Chunking -> Embeddings -> Pinecone -> Retrieval -> Gemini -> Answer
