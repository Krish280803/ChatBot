package com.chatbot.backend.service;

import com.chatbot.backend.model.Conversation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class AIService {

    @Autowired
    private PromptTemplateManager promptTemplateManager;

    @Autowired
    private ChatMemoryService chatMemoryService;

    @Autowired
    private RAGService RAGService;

    public Map<String, Object> processQuery(String userQuery, String modelId, Conversation conversation, boolean useRAG) {
        String historyContext = "";
        if (conversation != null) {
            historyContext = chatMemoryService.getFormattedHistory(conversation);
        }

        String prompt;
        String retrievedDocs = "";
        
        if (useRAG) {
            retrievedDocs = RAGService.retrieveRelevantContext(userQuery, 3);
            prompt = promptTemplateManager.formatRagPrompt(userQuery, retrievedDocs);
        } else {
            prompt = promptTemplateManager.getDefaultSystemInstruction() + 
                     "\n\nConversation History:\n" + historyContext +
                     "\n\nUser Query: " + userQuery;
        }

        // Simulate AI output and latency based on model ID
        String responseContent = generateAIContent(userQuery, modelId, useRAG);
        long latencyMs = getModelLatency(modelId);
        double cost = calculateCost(responseContent.length() / 4, modelId); // approx tokens (4 chars per token)

        Map<String, Object> result = new HashMap<>();
        result.put("prompt", prompt);
        result.put("response", responseContent);
        result.put("latencyMs", latencyMs);
        result.put("cost", cost);
        result.put("modelId", modelId);
        result.put("retrievedContext", retrievedDocs);

        return result;
    }

    private String generateAIContent(String query, String modelId, boolean useRAG) {
        String q = query.toLowerCase().trim();
        if (useRAG) {
            return "Based on the database records, the vector embeddings are indexed using an HNSW index, which achieves faster similarity query results compared to IVFFlat indexes in pgvector.";
        }
        
        if (q.contains("pgvector") || q.contains("vector") || q.contains("rag")) {
            return "### PostgreSQL pgvector Setup in Spring Boot 3\n\n" +
                   "To implement Vector Search and RAG in your Spring Boot application using `pgvector`, follow these steps:\n\n" +
                   "#### 1. Database Entity Definition\n" +
                   "Create an Entity mapping to your postgres table with vector support:\n\n" +
                   "```java\n" +
                   "@Entity\n" +
                   "@Table(name = \"document_embeddings\")\n" +
                   "public class DocumentEmbedding {\n" +
                   "    @Id\n" +
                   "    @GeneratedValue(strategy = GenerationType.IDENTITY)\n" +
                   "    private Long id;\n\n" +
                   "    @Column(columnDefinition = \"TEXT\")\n" +
                   "    private String content;\n\n" +
                   "    @Column(name = \"embedding\", columnDefinition = \"vector(1536)\")\n" +
                   "    private double[] embedding;\n" +
                   "}\n" +
                   "```\n\n" +
                   "#### 2. Vector Similarity Query\n" +
                   "Run a native similarity query using cosine distance (`<=>`):\n\n" +
                   "```java\n" +
                   "@Repository\n" +
                   "public interface EmbeddingRepository extends JpaRepository<DocumentEmbedding, Long> {\n" +
                   "    \n" +
                   "    @Query(value = \"SELECT * FROM document_embeddings \" +\n" +
                   "                   \"ORDER BY embedding <=> cast(?1 as vector) \" +\n" +
                   "                   \"LIMIT ?2\", nativeQuery = true)\n" +
                   "    List<DocumentEmbedding> findSimilarDocuments(double[] queryVector, int limit);\n" +
                   "}\n" +
                   "```\n\n" +
                   "You can now use this repository method to fetch the most contextually relevant documents and inject them into your LLM prompt context.";
        }
        
        if (q.contains("rust") || q.contains("go") || q.contains("compare")) {
            return "### Rust vs Go for Microservices: Concurrency Model Comparison\n\n" +
                   "Both Rust and Go are exceptional choices for microservice development, but they approach concurrency and performance differently:\n\n" +
                   "#### Go: Communicating Sequential Processes (CSP)\n" +
                   "Go focuses on high developer velocity and utilizes lightweight green threads (`goroutines`) communicating via `channels`.\n\n" +
                   "```go\n" +
                   "package main\n" +
                   "import (\n" +
                   "    \"fmt\"\n" +
                   "    \"time\"\n" +
                   ")\n\n" +
                   "func worker(id int, jobs <-chan int, results chan<- int) {\n" +
                   "    for j := range jobs {\n" +
                   "        fmt.Printf(\"worker:%d started job:%d\\n\", id, j)\n" +
                   "        time.Sleep(time.Millisecond * 500)\n" +
                   "        results <- j * 2\n" +
                   "    }\n" +
                   "}\n\n" +
                   "func main() {\n" +
                   "    jobs := make(chan int, 100)\n" +
                   "    results := make(chan int, 100)\n\n" +
                   "    for w := 1; w <= 3; w++ {\n" +
                   "        go worker(w, jobs, results)\n" +
                   "    }\n\n" +
                   "    for j := 1; j <= 5; j++ {\n" +
                   "        jobs <- j\n" +
                   "    }\n" +
                   "    close(jobs)\n\n" +
                   "    for a := 1; a <= 5; a++ {\n" +
                   "        <-results\n" +
                   "    }\n" +
                   "}\n" +
                   "```\n\n" +
                   "#### Rust: Fearless Concurrency\n" +
                   "Rust focuses on raw execution speed and resource efficiency, guaranteeing memory safety at compile-time without a garbage collector.\n\n" +
                   "```rust\n" +
                   "use std::thread;\n" +
                   "use std::sync::mpsc;\n" +
                   "use std::time::Duration;\n\n" +
                   "fn main() {\n" +
                   "    let (tx, rx) = mpsc::channel();\n\n" +
                   "    for i in 1..4 {\n" +
                   "        let tx_clone = tx.clone();\n" +
                   "        thread::spawn(move || {\n" +
                   "            println!(\"Thread {} performing task...\", i);\n" +
                   "            thread::sleep(Duration::from_millis(500));\n" +
                   "            tx_clone.send(format!(\"Result from thread {}\", i)).unwrap();\n" +
                   "        });\n" +
                   "    }\n" +
                   "    \n" +
                   "    drop(tx);\n\n" +
                   "    for received in rx {\n" +
                   "        println!(\"Received: {}\", received);\n" +
                   "    }\n" +
                   "}\n" +
                   "```\n\n" +
                   "Choose **Go** if you prioritize developer efficiency and simple concurrency, or **Rust** if you require maximum performance, low-level control, and absolute safety.";
        }
        
        if (q.contains("css") || q.contains("glassmorphism")) {
            return "### CSS Glassmorphic Card Styling\n\n" +
                   "To achieve a premium glassmorphic visual style inspired by macOS and iOS, add this CSS selector:\n\n" +
                   "```css\n" +
                   ".glass-panel {\n" +
                   "  background: rgba(255, 255, 255, 0.45);\n" +
                   "  backdrop-filter: blur(20px);\n" +
                   "  -webkit-backdrop-filter: blur(20px);\n" +
                   "  border: 1px solid rgba(255, 255, 255, 0.6);\n" +
                   "  border-radius: 16px;\n" +
                   "  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);\n" +
                   "  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), \n" +
                   "              border-color 0.2s ease;\n" +
                   "}\n\n" +
                   ".glass-panel:hover {\n" +
                   "  transform: translateY(-2px);\n" +
                   "  border-color: rgba(99, 102, 241, 0.4);\n" +
                   "  box-shadow: 0 15px 35px rgba(99, 102, 241, 0.15);\n" +
                   "}\n" +
                   "```\n\n" +
                   "This styling leverages CSS blur filters combined with semi-transparent borders to create a layered glass effect.";
        }

        if (q.equals("hi") || q.equals("hello") || q.equals("hey")) {
            return "Hello! How can I assist you with your project today?";
        }

        if (q.contains("how are you") || q.contains("how is it going") || q.contains("how's it going")) {
            return "I'm doing well, thank you for asking! How are things going on your end? How can I help you today?";
        }

        if (q.contains("who are you") || q.contains("your name")) {
            return "I am Antigravity AI, a multi-model development assistant.";
        }

        if (q.contains("who created you") || q.contains("who made you")) {
            return "I am built by Google DeepMind.";
        }

        if (q.contains("react") && (q.contains("what") || q.contains("explain"))) {
            return "React is a popular open-source JavaScript library developed by Meta for building user interfaces, especially for single-page web applications. \n\n" +
                   "Key concepts include:\n" +
                   "- **Component-Based Architecture**: Build encapsulated components that manage their own state.\n" +
                   "- **Virtual DOM**: React updates only the changed elements in the browser, offering high performance.\n" +
                   "- **Declarative Views**: Design simple views for each state in your application, making your code predictable and easy to debug.";
        }

        if (q.contains("code") || q.contains("program")) {
            return "Here is a code snippet:\n\n```python\n# Quick sort implementation\ndef quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)\n```";
        }

        return "I'd be happy to help you with that! I can assist with writing clean code, designing architectures, debugging database queries, and setting up environments. \n\n" +
               "Could you please share more details or context about what you're working on? That way I can give you a precise solution.";
    }

    private long getModelLatency(String modelId) {
        switch (modelId) {
            case "gemini-1.5-flash": return 450;
            case "gpt-4o": return 950;
            case "llama-3-1-70b": return 800;
            case "claude-3-5-sonnet": return 1600;
            default: return 1200; // gemini-1.5-pro
        }
    }

    private double calculateCost(int tokens, String modelId) {
        double ratePer1k = 0.007; // default gemini-1.5-pro
        switch (modelId) {
            case "gemini-1.5-flash": ratePer1k = 0.0003; break;
            case "gpt-4o": ratePer1k = 0.005; break;
            case "llama-3-1-70b": ratePer1k = 0.0006; break;
            case "claude-3-5-sonnet": ratePer1k = 0.015; break;
        }
        return (tokens / 1000.0) * ratePer1k;
    }
}
