/* ============================================================
   Content data — single source of truth for projects, skills
   and the About chapters. Everything here is taken from the
   original portfolio or from the brief supplied by Sowmya.
   Nothing is invented: skills are "areas", not proficiency scores.
   ============================================================ */
window.SK = window.SK || {};

SK.projects = [
  {
    id: "conference",
    num: "01",
    kicker: "AGENTIC AI · CLOUD",
    title: "Conference Room Booking Agent",
    blurb: "Multi-agent booking workflow using AWS Strands, Bedrock AgentCore and DynamoDB.",
    visual: "agents",
    sub: "Multi-agent orchestration deployed around AWS Bedrock AgentCore.",
    flow: ["USER", "AGENT", "REASONING", "TOOL", "DYNAMODB", "BOOKING"],
    problem: "A real booking workflow needs more than an answer: availability must be checked, tools must be called correctly and state must persist.",
    approach: "Built a multi-agent workflow using the AWS Strands Agents SDK where the agent interprets requests, interacts with booking tools and persists state.",
    architecture: "Request → agent reasoning → tool interaction → DynamoDB availability/state → booking result, with the system deployed to a real AWS runtime.",
    tech: ["Python", "AWS Strands Agents SDK", "Amazon Bedrock", "Bedrock AgentCore", "DynamoDB", "IAM", "ECR", "CodeBuild", "CloudWatch"],
    outcome: "An end-to-end agent workflow demonstrating the transition from an agent prototype to a deployed cloud system.",
    lesson: "Agent reliability depends heavily on tool contracts, state handling and the infrastructure around the model.",
    link: "https://github.com/sowmya13531/conference.git"
  },
  {
    id: "truthx",
    num: "02",
    kicker: "MULTIMODAL AI · FORENSICS",
    title: "TRUTHX",
    blurb: "Agentic multimodal digital-media forensics console combining multiple evidence signals into a single risk assessment.",
    visual: "forensics",
    sub: "Agentic multimodal digital-media forensics console.",
    flow: ["VISION", "AUDIO", "LIP-SYNC", "METADATA", "PROVENANCE", "FUSION", "RISK"],
    problem: "Manipulated media is rarely captured reliably by a single signal. Different modalities reveal different evidence.",
    approach: "Designed a multimodal architecture that analyzes visual, audio, lip-sync, metadata and provenance signals before combining them into a risk assessment.",
    architecture: "Independent modality analysis → signal normalization → evidence fusion → combined risk assessment.",
    tech: ["Computer Vision", "Audio Analysis", "Lip-Sync", "Metadata", "Provenance", "Agentic AI"],
    outcome: "A multimodal console concept demonstrating how multiple imperfect signals can be combined into a more useful forensic assessment.",
    lesson: "The strength of a multimodal system often comes from combining weak signals intelligently rather than searching for one perfect detector.",
    link: "https://github.com/sowmya13531/TRUTHX.git"
  },
  {
    id: "openworker",
    num: "03",
    kicker: "AGENT RUNTIME · GOVERNANCE",
    title: "Mini-OpenWorker",
    blurb: "Hand-built agent execution loop, tool registry, risk governance and human-in-the-loop controls.",
    visual: "runtime",
    sub: "A hand-built agentic AI runtime and tool-orchestration loop.",
    flow: ["LLM", "EXECUTION", "TOOLS", "RISK", "SECURITY", "HITL", "ACTION"],
    problem: "Using agent SDKs is useful, but understanding the execution loop underneath them creates stronger engineering intuition.",
    approach: "Built a lightweight implementation of an agent loop, LLM-driven tool calling, modular tool registry and multi-step execution.",
    architecture: "LLM reasoning → tool selection → risk governance → security checks → human approval → tool execution → result feedback → next reasoning step.",
    tech: ["Python", "LLMs", "Agentic AI", "Tool Orchestration", "Risk Governance", "Security"],
    outcome: "A small runtime that makes the abstractions inside commercial agent frameworks concrete and inspectable.",
    lesson: "Building the loop directly clarified why tool contracts, governance and feedback are central to reliable agents.",
    link: "https://github.com/sowmya13531/Mini-OpenWorker.git"
  },
  {
    id: "itticket",
    num: "04",
    kicker: "AZURE AI · WORKFLOWS",
    title: "IT Support Ticket Intelligence Agent",
    blurb: "Current build combining knowledge retrieval, durable workflows, Blob Storage and containerized Azure services.",
    visual: "azure",
    sub: "Current implementation combining knowledge retrieval, durable workflows and containerized Azure services.",
    flow: ["TICKET", "INGEST", "KNOWLEDGE", "REASON", "WORKFLOW", "ACTION"],
    problem: "Support tickets often require retrieving the right organizational knowledge, coordinating multiple steps and producing consistent outcomes.",
    approach: "Working with Azure knowledge/retrieval components, Blob Storage, Durable Functions, Durable Task Scheduler and Container Apps as part of an end-to-end ticket intelligence system.",
    architecture: "Ticket/data ingestion → knowledge retrieval → agent reasoning → durable orchestration → service action, with cloud components separated by responsibility.",
    tech: ["Azure AI", "Knowledge Base", "Azure Blob Storage", "Durable Functions", "Durable Task Scheduler", "Container Apps"],
    outcome: "A hands-on Azure implementation focused on understanding how AI retrieval, durable orchestration and cloud services work together.",
    lesson: "Useful AI applications depend as much on workflow architecture and infrastructure boundaries as on the model itself.",
    link: "https://github.com/sowmya13531/Azure-AI.git"
  },
  {
    id: "voiceai",
    num: "05",
    kicker: "OFFLINE VOICE AI",
    title: "LLaMA-Powered Offline Voice AI Assistant",
    blurb: "A privacy-first voice assistant running LLaMA 3.2 locally through Ollama.",
    visual: "voice",
    sub: "Privacy-first voice assistant running a local LLaMA model.",
    flow: ["SPEECH", "STT", "MEMORY", "LLAMA", "RESPONSE", "TTS", "VOICE"],
    problem: "A voice assistant can be useful without sending user interaction to a remote inference service.",
    approach: "Built an offline voice pipeline around local speech processing, LLaMA 3.2 through Ollama and text-to-speech.",
    architecture: "Speech input → transcription → local model inference → response generation → speech synthesis.",
    tech: ["Python", "LLaMA 3.2", "Ollama", "STT", "TTS", "Local Inference"],
    outcome: "A privacy-oriented local assistant demonstrating an end-to-end voice AI pipeline.",
    lesson: "Local inference makes latency, privacy and model-resource tradeoffs tangible at the application layer.",
    link: "https://github.com/sowmya13531/LLaMA-powered-VoiceAI.git"
  },
  {
    id: "yolo",
    num: "06",
    kicker: "COMPUTER VISION",
    title: "Object Detection with YOLOv4",
    blurb: "Real-time multi-object detection using YOLOv4 and OpenCV.",
    visual: "vision",
    sub: "Real-time multi-object detection using YOLOv4 and OpenCV.",
    flow: ["IMAGE", "PREPROCESS", "YOLOv4", "DETECTION", "BOXES", "LABELS"],
    problem: "Real-time vision systems need a practical balance between detection capability and inference speed.",
    approach: "Implemented object detection using YOLOv4 and OpenCV for image/video processing and bounding-box visualization.",
    architecture: "Image/video frame → preprocessing → YOLOv4 inference → bounding boxes → class labels.",
    tech: ["Python", "YOLOv4", "OpenCV", "NumPy", "Computer Vision"],
    outcome: "A working computer-vision pipeline for real-time multi-object detection.",
    lesson: "Model selection is only one part of a usable vision system; preprocessing and inference flow matter as well.",
    link: "https://github.com/sowmya13531/Object-Detection-Yolo.git"
  }
];

/* Skill constellation. `key` marks the stars called out in the brief.
   `note` explains what the area means — these are interests and
   capabilities, never percentage scores. */
SK.skills = [
  {
    "id": "ai",
    "name": "AI & Machine Learning",
    "blurb": "Models that learn — from classical ML to deep neural networks.",
    "groups": [
      {
        "label": "Core",
        "items": [
          "Machine Learning",
          "Deep Learning",
          "ANN",
          "CNN",
          "NLP",
          "Multimodal AI",
          "Data Science"
        ]
      },
      {
        "label": "Frameworks & libraries",
        "items": [
          "Scikit-learn",
          "PyTorch",
          "TensorFlow",
          "Hugging Face Transformers",
          "NLTK",
          "SpaCy",
          "Pandas",
          "NumPy"
        ]
      }
    ]
  },
  {
    "id": "cv",
    "name": "Computer Vision",
    "blurb": "Machines that see — detection and visual analysis.",
    "groups": [
      {
        "label": "Techniques",
        "items": [
          "Computer Vision",
          "Object Detection",
          "CNNs"
        ]
      },
      {
        "label": "Tools & models",
        "items": [
          "OpenCV",
          "YOLO (v4 · v8)"
        ]
      }
    ]
  },
  {
    "id": "genai",
    "name": "Generative AI & RAG",
    "blurb": "Language models grounded in knowledge.",
    "groups": [
      {
        "label": "Foundations",
        "items": [
          "Generative AI",
          "LLMs",
          "Prompt Engineering",
          "RAG",
          "Embeddings",
          "Vector Search"
        ]
      },
      {
        "label": "Frameworks & stores",
        "items": [
          "LangChain",
          "FAISS",
          "ChromaDB",
          "Qdrant",
          "Neo4j"
        ]
      },
      {
        "label": "Interfaces",
        "items": [
          "Streamlit",
          "Gradio",
          "Hugging Face Spaces"
        ]
      }
    ]
  },
  {
    "id": "agentic",
    "name": "Agentic AI",
    "blurb": "Systems that plan, call tools and collaborate.",
    "groups": [
      {
        "label": "Concepts",
        "items": [
          "AI Agents",
          "Agentic AI",
          "Multi-Agent Systems",
          "Agent Orchestration",
          "Tool Calling",
          "Agent Runtime Architecture"
        ]
      },
      {
        "label": "Platforms",
        "items": [
          "Strands Agents SDK",
          "Amazon Bedrock AgentCore"
        ]
      }
    ]
  },
  {
    "id": "security",
    "name": "AI Security",
    "blurb": "Keeping autonomous systems inside the limits they were designed for.",
    "key": true,
    "groups": [
      {
        "label": "Practices",
        "items": [
          "AI Guardrails",
          "AI Safety",
          "Human-in-the-Loop",
          "Agent governance patterns"
        ]
      },
      {
        "label": "Platforms",
        "items": [
          "Bedrock Guardrails",
          "AWS IAM"
        ]
      }
    ]
  },
  {
    "id": "mcp",
    "name": "Model Context Protocol",
    "blurb": "Standardised tool access for agents.",
    "key": true,
    "groups": [
      {
        "label": "MCP",
        "items": [
          "MCP",
          "MCP tool registries",
          "Agent-governance patterns"
        ]
      },
      {
        "label": "MCP servers",
        "items": [
          "GitHub",
          "Dynatrace",
          "Datadog"
        ]
      }
    ]
  },
  {
    "id": "fullstack",
    "name": "Full-Stack Engineering",
    "blurb": "From interface to API to database.",
    "groups": [
      {
        "label": "Languages",
        "items": [
          "Python",
          "JavaScript",
          "SQL",
          "C/C++"
        ]
      },
      {
        "label": "Frontend",
        "items": [
          "HTML5",
          "CSS3",
          "JavaScript",
          "React",
          "Vite",
          "React Router",
          "Tailwind CSS"
        ]
      },
      {
        "label": "Backend",
        "items": [
          "FastAPI",
          "Pydantic",
          "Mangum"
        ]
      },
      {
        "label": "API development",
        "items": [
          "REST APIs",
          "HTTP methods",
          "Endpoint development"
        ]
      },
      {
        "label": "Server & HTTP",
        "items": [
          "Uvicorn",
          "Gunicorn",
          "HTTPX",
          "Request / response handling"
        ]
      },
      {
        "label": "Databases",
        "items": [
          "PostgreSQL",
          "SQL",
          "Vector DBs"
        ]
      }
    ]
  },
  {
    "id": "cloud",
    "name": "Cloud Platforms",
    "blurb": "Cloud-native delivery on AWS and Azure.",
    "key": true,
    "groups": [
      {
        "label": "AWS",
        "items": [
          "Amazon Bedrock",
          "Bedrock Guardrails",
          "Bedrock AgentCore",
          "AWS Lambda",
          "Amazon S3",
          "Amazon DynamoDB",
          "Amazon ECR",
          "AWS CodeBuild",
          "Amazon CloudWatch",
          "AWS IAM",
          "Amazon API Gateway",
          "Amazon OpenSearch",
          "AWS CLI"
        ]
      },
      {
        "label": "Microsoft Azure",
        "items": ["Microsoft Foundry (Azure AI Foundry)", "Azure OpenAI", "Azure AI Search", "Azure Durable Functions", "Azure Functions", "Azure Blob Storage", "Azure Key Vault", "Azure Container Apps", "Azure Container Registry (ACR)", "Azure Kubernetes Service (AKS)", "Azure Identity & Managed Identities", "Azure Resource Manager (ARM)", "Azure AI Agent Service", "Azure Monitor", "Azure Application Insights", "Azure Storage"],
        "learning": false
      },
      {
        "label": "AI & Cloud Architecture",
        "items": ["Retrieval-Augmented Generation (RAG)", "Vector Search & Indexing", "Embedding Models", "Serverless Architecture", "Containerized Application Deployment", "Identity & Access Management (IAM)", "Secrets Management", "Agentic AI Workflows", "Model Integration & Deployment"],
        "learning": false
      }
    ]
  },
  {
    "id": "observability",
    "name": "AI Observability",
    "blurb": "Making system behaviour visible.",
    "key": true,
    "groups": [
      {
        "label": "Platforms",
        "items": [
          "Dynatrace",
          "Grafana",
          "Datadog",
          "Amazon CloudWatch"
        ]
      },
      {
        "label": "Practice",
        "items": [
          "Tracing",
          "Evaluation",
          "Monitoring"
        ]
      }
    ]
  },
  {
    "id": "tools",
    "name": "Developer Tools & DevOps",
    "blurb": "Everyday engineering tooling.",
    "groups": [
      {
        "label": "Tooling",
        "items": [
          "Git",
          "GitHub",
          "Docker",
          "VS Code",
          "Jupyter Notebook",
          "Google Colab"
        ]
      },
      {
        "label": "Notebooks & hosting",
        "items": [
          "Streamlit",
          "Gradio",
          "Hugging Face Spaces"
        ]
      }
    ]
  }
];
SK.observability = [
  { name: "Dynatrace", tag: "TRACES · DEPENDENCIES", text: "Auto-discovers services and the paths between them — shows which hop in a request is slow." },
  { name: "Grafana", tag: "DASHBOARDS · ALERTS", text: "Dashboards and alert rules over metrics and logs, for watching system behaviour over time." },
  { name: "Datadog", tag: "METRICS · LOGS · TRACES", text: "Correlates metrics, logs and traces in one place to explain why a request behaved as it did." }
];

/* About chapters (second dimension) */
SK.chapters = [
  {
    "id": "making",
    "label": "The Making",
    "index": "I",
    "title": "From curiosity to intelligent systems",
    "body": [
      "My journey into AI began with a question: How does technology make the seemingly impossible possible? I wanted to understand the intelligence behind it, the engineering that makes it work, and the security required to make it dependable. That curiosity evolved into a larger ambition: to build useful, product-oriented systems that solve real problems, scale to serve people and earn trust through thoughtful engineering."
    ],
    "lists": [
      {
        "label": "",
        "items": [
          [
            "Foundations",
            "machine learning with data, patterns and how models learn, through internships at InternshipStudio and Talent-Trek; expanded into deep learning, NLP and computer vision, with AI/ML specialization through TiHAN, IIT Hyderabad."
          ],
          [
            "Software systems",
            "Python, FastAPI and REST APIs led to backend engineering, application architecture and integrating intelligent capabilities into functional software."
          ],
          [
            "At Tachyon Technologies",
            "AI engineering, cloud applications and agentic systems across Microsoft Azure and AWS — connecting models, agents, tools, APIs, cloud infrastructure and security into cohesive applications."
          ]
        ]
      }
    ],
    "closing": {
      "label": "THE DIRECTION AHEAD",
      "text": "Engineering intelligent systems that are not only capable, but useful, secure, reliable and built with real-world scale in mind."
    }
  },
  {
    "id": "deepdive",
    "label": "The Deep Dive",
    "index": "II",
    "title": "Understanding what makes intelligent systems work",
    "body": [
      "I’m drawn to the layers beneath the interface — how systems are architected, how components and dependencies interact, where limitations emerge and what becomes possible when technologies work together."
    ],
    "lists": [
      {
        "label": "",
        "items": [
          [
            "AI agents",
            "how they reason, orchestrate tools, operate within identity and permission boundaries, and become more reliable through evaluation, tracing and observability."
          ],
          [
            "Breadth",
            "AI and machine learning, agentic systems and MCP, AI security and cybersecurity, full-stack engineering, and cloud-native architecture across Microsoft Azure and AWS."
          ],
          [
            "Computer vision",
            "image processing with OpenCV, deep learning architectures such as CNNs, and object detection with YOLO."
          ],
          [
            "What interests me most",
            "understanding underlying mechanisms, engineering trade-offs and integration points, and how they form intelligent, secure and dependable applications."
          ]
        ]
      }
    ]
  },
  {
    "id": "logic",
    "label": "The Inner Logic",
    "index": "III",
    "title": "Think beyond the abstraction. Understand the system.",
    "body": [
      "I’m naturally inclined to look beneath the surface — to understand what happens internally in a new framework, technology or architectural pattern, why design decisions were made and what trade-offs they introduce."
    ],
    "lists": [
      {
        "label": "",
        "items": [
          [
            "Learn by building",
            "experimenting, testing assumptions, examining failures, refining what I create and asking where alternative approaches might work better."
          ],
          [
            "Guiding principle",
            "progress is measured by better solutions, not more code."
          ],
          [
            "Engineering values",
            "questioning defaults, reducing unnecessary complexity, choosing technologies with intent and accounting for security, reliability, failure scenarios and architectural trade-offs."
          ],
          [
            "Belief",
            "strong engineering combines technical depth with independent thinking — staying curious, challenging assumptions and continuously improving how systems are designed and built."
          ]
        ]
      }
    ]
  },
  {
    "id": "beyond",
    "label": "What Lies Beyond",
    "index": "IV",
    "title": "Expanding the boundaries of how I build and engineer",
    "body": [
      "My next direction is to strengthen the ability to take an idea from concept to a dependable application — bringing together models, interfaces, backend systems, security and cloud infrastructure."
    ],
    "lists": [
      {
        "label": "",
        "items": [
          [
            "Better ways of building",
            "AI-assisted development, intelligent automation and evolving workflows can reduce complexity, accelerate execution and improve quality — progress is recognising what genuinely adds value and applying it with purpose, not adopting every new technology."
          ],
          [
            "Beyond software",
            "cybersecurity, finance, economics, design and emerging technologies — and how innovation influences businesses, transforms markets and changes the way people interact with technology."
          ]
        ]
      },
      {
        "label": "AREAS I’M ACTIVELY EXPLORING",
        "items": [
          [
            "Secure Agentic Systems",
            "agent governance, identity, permissions and controlled tool execution."
          ],
          [
            "MCP Ecosystems",
            "secure integrations, tool discovery, access control and interoperability."
          ],
          [
            "Application Security",
            "secure architecture, authentication, authorization and protection across application layers."
          ],
          [
            "Azure AI Architecture",
            "cloud-native AI services, agent infrastructure and enterprise integration patterns."
          ],
          [
            "Full-Stack AI Applications",
            "connecting models, APIs, interfaces, data and infrastructure."
          ],
          [
            "AI-Assisted Engineering",
            "development automation, intelligent workflows and engineering productivity."
          ],
          [
            "LLM Observability & Evaluation",
            "tracing, monitoring, performance analysis and systematic evaluation."
          ]
        ]
      }
    ],
    "closing": {
      "label": "THE AMBITION",
      "text": "Keep moving from understanding technology to engineering systems that make a meaningful difference — with greater depth, stronger judgment and an increasingly thoughtful approach to building."
    }
  }
];
