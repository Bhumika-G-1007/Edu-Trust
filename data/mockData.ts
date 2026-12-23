// ─────────────────────────────────────────────────────────────
//  EduTrust — Mock Data
//  Replace these exports with real API calls when the backend
//  is ready. Each export matches a future API response shape.
// ─────────────────────────────────────────────────────────────

export type GroundednessStatus = "confirmed" | "unconfirmed" | "partial" | "unable_to_answer";

export interface Document {
  id: string;
  name: string;
  pages: number;
  uploadedAt: string; // ISO date string
  size: string; // human-readable e.g. "1.2 MB"
  subject: string;
}

export interface Citation {
  documentId: string;
  documentName: string;
  page: number;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  groundedness?: GroundednessStatus;
  citation?: Citation;
  groundednessNote?: string;
  similarityScore?: number;
}

export interface Conversation {
  id: string;
  documentId: string;
  messages: ChatMessage[];
}

export interface VerificationItem {
  id: string;
  question: string;
  answer: string;
  status: "unconfirmed" | "verified" | "excluded";
  documentName: string;
  askedAt: string;
}

export interface Stats {
  documentsCount: number;
  questionsAsked: number;
  verifiedAnswers: number;
}

// ─── Documents ────────────────────────────────────────────────

export const mockDocuments: Document[] = [
  {
    id: "doc-1",
    name: "Data Mining Unit 1.pdf",
    pages: 48,
    uploadedAt: "2026-09-10",
    size: "2.3 MB",
    subject: "Data Mining",
  },
  {
    id: "doc-2",
    name: "Web Technology Notes.pdf",
    pages: 62,
    uploadedAt: "2026-09-08",
    size: "1.8 MB",
    subject: "Web Technology",
  },
  {
    id: "doc-3",
    name: "Computer Networks Unit 2.pdf",
    pages: 35,
    uploadedAt: "2026-09-05",
    size: "1.1 MB",
    subject: "Computer Networks",
  },
];

// ─── Stats ────────────────────────────────────────────────────

export const mockStats: Stats = {
  documentsCount: 3,
  questionsAsked: 24,
  verifiedAnswers: 18,
};

// ─── Mock Excerpts ────────────────────────────────────────────

const excerpts: Record<string, string> = {
  "doc-1-p12":
    "Normalization is a preprocessing technique used to scale numerical data into a specific range, typically [0,1] or [−1,1]. It ensures that no single attribute dominates the distance calculations in algorithms such as k-NN or k-means. Common methods include Min-Max Normalization and Z-score standardization.",
  "doc-1-p7":
    "Data preprocessing is the first and often the most important step in any data mining workflow. It involves cleaning, transforming, and reducing the data to prepare it for analysis. A well-preprocessed dataset can significantly improve the performance and accuracy of mining algorithms.",
  "doc-1-p22":
    "Association rule mining is a technique for discovering interesting relations between variables in large datasets. The Apriori algorithm uses a breadth-first search strategy to count item-set frequencies and identify frequent item-sets before generating association rules.",
  "doc-2-p4":
    "Hypertext Markup Language (HTML) is the standard markup language used to create web pages. HTML defines the structure and layout of a web document using a variety of tags and attributes. The latest version, HTML5, introduces semantic elements such as <article>, <section>, and <nav>.",
  "doc-3-p18":
    "The OSI (Open Systems Interconnection) model is a conceptual framework that describes how data communication occurs between two systems. It divides the communication process into seven distinct layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application.",
};

// ─── Conversations ────────────────────────────────────────────

export const mockConversations: Record<string, ChatMessage[]> = {
  "doc-1": [
    {
      id: "msg-1",
      role: "user",
      content: "What is normalization in data mining?",
      timestamp: "10:14 AM",
    },
    {
      id: "msg-2",
      role: "assistant",
      content:
        "Normalization is a data preprocessing technique used to scale numerical attribute values into a specific range — typically [0,1] or [−1,1] — so that attributes with larger values do not dominate the analysis. Common methods include Min-Max Normalization and Z-score standardization.",
      timestamp: "10:14 AM",
      groundedness: "confirmed",
      citation: {
        documentId: "doc-1",
        documentName: "Data Mining Unit 1.pdf",
        page: 12,
        excerpt: excerpts["doc-1-p12"],
      },
    },
    {
      id: "msg-3",
      role: "user",
      content: "Which normalization technique is best for every dataset?",
      timestamp: "10:16 AM",
    },
    {
      id: "msg-4",
      role: "assistant",
      content:
        "Your uploaded material does not specify that one normalization technique is universally best for every dataset. The choice depends on the data distribution, the algorithm being used, and the specific use case.",
      timestamp: "10:16 AM",
      groundedness: "unconfirmed",
      groundednessNote:
        "This answer cannot be directly supported by the uploaded material.",
    },
    {
      id: "msg-5",
      role: "user",
      content: "What is the role of data preprocessing in data mining?",
      timestamp: "10:18 AM",
    },
    {
      id: "msg-6",
      role: "assistant",
      content:
        "Data preprocessing is the first and most important step in any data mining workflow. It involves cleaning, transforming, and reducing data to prepare it for analysis. A well-preprocessed dataset significantly improves the performance and accuracy of mining algorithms.",
      timestamp: "10:18 AM",
      groundedness: "confirmed",
      citation: {
        documentId: "doc-1",
        documentName: "Data Mining Unit 1.pdf",
        page: 7,
        excerpt: excerpts["doc-1-p7"],
      },
    },
    {
      id: "msg-7",
      role: "user",
      content: "Explain the Apriori algorithm.",
      timestamp: "10:21 AM",
    },
    {
      id: "msg-8",
      role: "assistant",
      content:
        "The Apriori algorithm is used for association rule mining. It uses a breadth-first search strategy to count item-set frequencies and identify frequent item-sets. It applies the Apriori principle: any subset of a frequent item-set must also be frequent.",
      timestamp: "10:21 AM",
      groundedness: "confirmed",
      citation: {
        documentId: "doc-1",
        documentName: "Data Mining Unit 1.pdf",
        page: 22,
        excerpt: excerpts["doc-1-p22"],
      },
    },
  ],
  "doc-2": [
    {
      id: "msg-w1",
      role: "user",
      content: "What is HTML5 and its semantic elements?",
      timestamp: "9:30 AM",
    },
    {
      id: "msg-w2",
      role: "assistant",
      content:
        "HTML5 is the latest version of the HyperText Markup Language. It introduces semantic elements such as <article>, <section>, <nav>, <aside>, and <footer> that clearly describe the meaning of the content they contain, making pages more accessible and better structured.",
      timestamp: "9:30 AM",
      groundedness: "confirmed",
      citation: {
        documentId: "doc-2",
        documentName: "Web Technology Notes.pdf",
        page: 4,
        excerpt: excerpts["doc-2-p4"],
      },
    },
  ],
  "doc-3": [
    {
      id: "msg-n1",
      role: "user",
      content: "Describe the OSI model layers.",
      timestamp: "11:05 AM",
    },
    {
      id: "msg-n2",
      role: "assistant",
      content:
        "The OSI model divides data communication into seven layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application. Each layer has a specific function and communicates with the layers directly above and below it.",
      timestamp: "11:05 AM",
      groundedness: "confirmed",
      citation: {
        documentId: "doc-3",
        documentName: "Computer Networks Unit 2.pdf",
        page: 18,
        excerpt: excerpts["doc-3-p18"],
      },
    },
  ],
};

// ─── Mock Responses (for new questions in chat) ───────────────

export const mockResponses: ChatMessage[] = [
  {
    id: "",
    role: "assistant",
    content:
      "Based on your uploaded material, classification in data mining is a supervised learning technique that assigns items to predefined categories. The model is trained on a labelled dataset and then used to classify new, unseen instances.",
    timestamp: "",
    groundedness: "confirmed",
    citation: {
      documentId: "doc-1",
      documentName: "Data Mining Unit 1.pdf",
      page: 15,
      excerpt:
        "Classification is a supervised learning technique in which the model learns from labelled examples to assign new instances to predefined class labels.",
    },
  },
  {
    id: "",
    role: "assistant",
    content:
      "Your uploaded material does not contain a direct explanation of that concept. Consider looking up additional sources or asking your instructor for clarification.",
    timestamp: "",
    groundedness: "unconfirmed",
    groundednessNote:
      "This answer cannot be directly supported by the uploaded material.",
  },
  {
    id: "",
    role: "assistant",
    content:
      "According to your uploaded notes, clustering is an unsupervised learning method that groups similar data points together without predefined labels. The k-means algorithm is one of the most widely used clustering methods.",
    timestamp: "",
    groundedness: "confirmed",
    citation: {
      documentId: "doc-1",
      documentName: "Data Mining Unit 1.pdf",
      page: 19,
      excerpt:
        "Clustering groups data points into clusters based on their similarity. Unlike classification, clustering is unsupervised — no predefined class labels are used.",
    },
  },
];

// ─── Verification Items ───────────────────────────────────────

export const mockVerificationItems: VerificationItem[] = [
  {
    id: "ver-1",
    question: "Which normalization technique is best for every dataset?",
    answer:
      "Your uploaded material does not specify that one normalization technique is universally best. The choice depends on data distribution and the algorithm used.",
    status: "unconfirmed",
    documentName: "Data Mining Unit 1.pdf",
    askedAt: "Today, 10:16 AM",
  },
  {
    id: "ver-2",
    question: "Is Z-score normalization always preferred over Min-Max?",
    answer:
      "The uploaded material does not make a definitive preference between Z-score and Min-Max normalization. Both are presented as valid techniques for different scenarios.",
    status: "unconfirmed",
    documentName: "Data Mining Unit 1.pdf",
    askedAt: "Today, 10:32 AM",
  },
  {
    id: "ver-3",
    question: "Can data mining be used for real-time fraud detection?",
    answer:
      "Your uploaded material discusses data mining applications generally, but does not specifically address real-time fraud detection use cases.",
    status: "unconfirmed",
    documentName: "Data Mining Unit 1.pdf",
    askedAt: "Yesterday, 3:45 PM",
  },
];

export const mockVerifiedItems: VerificationItem[] = [
  {
    id: "ver-4",
    question: "What is normalization in data mining?",
    answer:
      "Normalization scales numerical values into a specific range so no attribute dominates the analysis. Methods include Min-Max and Z-score.",
    status: "verified",
    documentName: "Data Mining Unit 1.pdf",
    askedAt: "Today, 10:14 AM",
  },
  {
    id: "ver-5",
    question: "What is the Apriori algorithm?",
    answer:
      "Apriori is an association rule mining algorithm that identifies frequent item-sets using breadth-first search and the Apriori principle.",
    status: "verified",
    documentName: "Data Mining Unit 1.pdf",
    askedAt: "Today, 10:21 AM",
  },
  {
    id: "ver-6",
    question: "What are HTML5 semantic elements?",
    answer:
      "HTML5 introduced semantic tags like <article>, <section>, and <nav> that describe content meaning clearly.",
    status: "verified",
    documentName: "Web Technology Notes.pdf",
    askedAt: "Yesterday, 9:30 AM",
  },
];
