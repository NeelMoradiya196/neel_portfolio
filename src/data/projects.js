export const projects = [
  {
    title: 'RehabTrack',
    description: 'Wearable rehabilitation device built in collaboration with KJ Somaiya Medical College and HOD. Real-time motion tracking for physiotherapy patients using IMU sensors and ML-based progress analysis.',
    stack: ['IoT', 'Python', 'ML', 'Wearable'],
    status: 'live',
    featured: true,
  },
  {
    title: 'Deepfake Detector',
    description: 'Deep learning pipeline to detect manipulated media using frame-level analysis with PyTorch and OpenCV. Trained on FaceForensics++ dataset.',
    stack: ['Python', 'PyTorch', 'OpenCV'],
    featured: true,
  },
  {
    title: 'Sawal Jawab',
    description: 'Campus FAQ agent that answers from college documents using retrieval-augmented generation. It cites the file and page behind every answer and says "I don\'t know" when the documents don\'t cover the question. Answered 34 of 35 test questions and refused all 5 unanswerable ones.',
    stack: ['Python', 'TypeScript', 'RAG', 'Gemini'],
    repo: 'https://github.com/NeelMoradiya196/sawal_jawab',
    demo: 'https://sawal-jawab-rzn7.onrender.com/',
    featured: true,
  },
  {
    title: 'Review Sifter',
    description: 'Turns piles of customer reviews into themes, sentiment, urgent issues and reply drafts. Just copy and paste the reviews in any language or format. Personal data is masked before it reaches the AI. 100% sentiment accuracy on the labelled test set.',
    stack: ['Python', 'Gemini', 'NLP', 'k-means'],
    repo: 'https://github.com/NeelMoradiya196/review-summariser',
    demo: 'https://review-sifter.onrender.com/',
    featured: true,
  },
  {
    title: 'Path-Finder',
    description: 'Interactive visualization of graph traversal algorithms including Dijkstra, A*, BFS, and DFS with real-time animation on a grid canvas.',
    stack: ['TypeScript', 'React'],
  },
  {
    title: 'Chatroom',
    description: 'Real-time messaging application with authentication, message persistence, and push notifications built natively for Android.',
    stack: ['Kotlin', 'Jetpack Compose', 'Firebase'],
  },
  {
    title: 'QTextEditor',
    description: 'Feature-rich text editor with syntax highlighting, find-and-replace, and tabbed editing built from scratch using Qt framework.',
    stack: ['C++17', 'Qt'],
  },
  {
    title: 'RC Car',
    description: 'Computer vision-controlled RC car with lane detection and obstacle avoidance using OpenCV image processing pipeline.',
    stack: ['Python', 'OpenCV'],
  },
  {
    title: 'Finance Tracker',
    description: 'Personal finance management tool with transaction categorization, budget tracking, and visual analytics dashboard.',
    stack: ['SQL', 'FastAPI', 'Python'],
  },
]
