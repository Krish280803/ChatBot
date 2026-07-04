import { type Model } from '../types';

export function getMockAIResponse(prompt: string, model: Model): string {
  const query = prompt.toLowerCase().trim();

  // Handle specific standard tech queries
  if (query.includes('pgvector') || query.includes('vector') || query.includes('rag')) {
    return `### PostgreSQL pgvector Setup in Spring Boot 3

To implement Vector Search and RAG in your Spring Boot application using \`pgvector\`, follow these steps:

#### 1. Database Entity Definition
Create an Entity mapping to your postgres table with vector support:

\`\`\`java
@Entity
@Table(name = "document_embeddings")
public class DocumentEmbedding {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(name = "embedding", columnDefinition = "vector(1536)")
    private double[] embedding;
}
\`\`\`

#### 2. Vector Similarity Query
Run a native similarity query using cosine distance (\`<=>\`):

\`\`\`java
@Repository
public interface EmbeddingRepository extends JpaRepository<DocumentEmbedding, Long> {
    
    @Query(value = "SELECT * FROM document_embeddings " +
                   "ORDER BY embedding <=> cast(?1 as vector) " +
                   "LIMIT ?2", nativeQuery = true)
    List<DocumentEmbedding> findSimilarDocuments(double[] queryVector, int limit);
}
\`\`\`

You can now use this repository method to fetch the most contextually relevant documents and inject them into your LLM prompt context.`;
  }

  if (query.includes('rust') || query.includes('go') || query.includes('compare')) {
    return `### Rust vs Go for Microservices: Concurrency Model Comparison

Both Rust and Go are exceptional choices for microservice development, but they approach concurrency and performance differently:

#### Go: Communicating Sequential Processes (CSP)
Go focuses on high developer velocity and utilizes lightweight green threads (\`goroutines\`) communicating via \`channels\`.

\`\`\`go
package main
import (
    "fmt"
    "time"
)

func worker(id int, jobs <-chan int, results chan<- int) {
    for j := range jobs {
        fmt.Printf("worker:%d started job:%d\\n", id, j)
        time.Sleep(time.Millisecond * 500)
        results <- j * 2
    }
}

func main() {
    jobs := make(chan int, 100)
    results := make(chan int, 100)

    for w := 1; w <= 3; w++ {
        go worker(w, jobs, results)
    }

    for j := 1; j <= 5; j++ {
        jobs <- j
    }
    close(jobs)

    for a := 1; a <= 5; a++ {
        <-results
    }
}
\`\`\`

#### Rust: Fearless Concurrency
Rust focuses on raw execution speed and resource efficiency, guaranteeing memory safety at compile-time without a garbage collector.

\`\`\`rust
use std::thread;
use std::sync::mpsc;
use std::time::Duration;

fn main() {
    let (tx, rx) = mpsc::channel();

    for i in 1..4 {
        let tx_clone = tx.clone();
        thread::spawn(move || {
            println!("Thread {} performing task...", i);
            thread::sleep(Duration::from_millis(500));
            tx_clone.send(format!("Result from thread {}", i)).unwrap();
        });
    }
    
    drop(tx);

    for received in rx {
        println!("Received: {}", received);
    }
}
\`\`\`

Choose **Go** if you prioritize developer efficiency and simple concurrency, or **Rust** if you require maximum performance, low-level control, and absolute safety.`;
  }

  if (query.includes('css') || query.includes('glassmorphism')) {
    return `### CSS Glassmorphic Card Styling

To achieve a premium glassmorphic visual style inspired by macOS and iOS, add this CSS selector:

\`\`\`css
.glass-panel {
  background: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), 
              border-color 0.2s ease;
}

.glass-panel:hover {
  transform: translateY(-2px);
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 15px 35px rgba(99, 102, 241, 0.15);
}
\`\`\`

This styling leverages CSS blur filters combined with semi-transparent borders to create a layered glass effect.`;
  }

  // Handle conversational queries
  if (query === 'hi' || query === 'hello' || query === 'hey') {
    return `Hello! I am ${model.name}. How can I assist you with your project today?`;
  }

  if (query.includes('how are you') || query.includes('how is it going') || query.includes("how's it going")) {
    return `I'm doing well, thank you for asking! How are things going on your end? How can I help you today?`;
  }

  if (query.includes('who are you') || query.includes('your name')) {
    return `I am Antigravity AI, a multi-model development assistant powered by **${model.name}**.`;
  }

  if (query.includes('who created you') || query.includes('who made you')) {
    return `I am built by Google DeepMind.`;
  }

  if (query.includes('react') && (query.includes('what') || query.includes('explain'))) {
    return `React is a popular open-source JavaScript library developed by Meta for building user interfaces, especially for single-page web applications. 

Key concepts include:
- **Component-Based Architecture**: Build encapsulated components that manage their own state.
- **Virtual DOM**: React updates only the changed elements in the browser, offering high performance.
- **Declarative Views**: Design simple views for each state in your application, making your code predictable and easy to debug.`;
  }

  // Fallback direct mock response
  return `I'd be happy to help you with that! As **${model.name}**, I can assist with writing clean code, designing architectures, debugging database queries, and setting up environments. 

Could you please share more details or context about what you're working on? That way I can give you a precise solution.`;
}
