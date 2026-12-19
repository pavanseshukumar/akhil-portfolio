// Everything on the page comes from here. Edit facts in one place.

export const profile = {
  name: "Akhil Ram",
  role: "Machine Learning Engineer",
  location: "Chennai, India",
  email: "g.akhilram@gmail.com",
  resume: "/Akhil_Ram_Resume.pdf",
  // Fill these in to show the links on the page. Empty ones are hidden.
  links: {
    LinkedIn: "",
    GitHub: "",
    Kaggle: "",
  } as Record<string, string>,
};

export type Job = {
  company: string;
  role: string;
  place: string;
  start: string;
  end: string;
  points: string[];
};

export const jobs: Job[] = [
  {
    company: "Larsen & Toubro Technology Services",
    role: "Machine Learning Engineer",
    place: "Chennai",
    start: "Jul 2019",
    end: "Present",
    points: [
      "Built an OCR-based Material Test Report validation system that cut lookup time from 20 minutes to 2.",
      "Implemented knowledge graphs that help subject-matter experts retrieve facts about windmill parts.",
      "Developed a BERT-based executive summarizer and question answering system over the organization’s lessons learned.",
      "Designed and implemented the microservices that connect ML models to the existing application, leading a team of 5 interns.",
    ],
  },
  {
    company: "Larsen & Toubro Technology Services",
    role: "Data Science Intern, R&D Division",
    place: "Chennai",
    start: "Jun 2018",
    end: "Oct 2018",
    points: [
      "Developed an information retrieval system for the organization’s knowledge library.",
      "Extracted 10 TB of knowledge from many file formats with Apache Tika and OCR, ran it through an NLP pipeline and stored it in Elasticsearch with GloVe embeddings for each document.",
      "Reduced the mean time spent finding relevant information by 60%, measured with A/B testing.",
    ],
  },
  {
    company: "Aricent Technologies",
    role: "Research Intern, Home Automation",
    place: "Chennai",
    start: "Dec 2016",
    end: "Dec 2017",
    points: [
      "Researched IoT technologies, IoT protocols and cloud platforms.",
      "Built a 6LoWPAN mesh networking prototype that reduced the energy and data footprint of the existing home automation network.",
    ],
  },
];

export type Project = {
  title: string;
  kind: "Prediction" | "Recommendation" | "Analysis" | "Sensors";
  summary: string;
  detail: string;
  tools: string[];
  file: string;
  plot: "roc" | "scatter" | "series" | "rules" | "matrix" | "geo" | "kalman";
  metric?: [string, string];
};

export const projects: Project[] = [
  {
    title: "Telecom churn prediction",
    file: "telecom_churn.ipynb",
    plot: "roc",
    metric: ["recall", "0.98"],
    kind: "Prediction",
    summary: "98% recall on customers about to leave.",
    detail:
      "Dimensionality reduction and hyperparameter tuning to reach 98% recall when predicting churn, then strategies to manage churn built on the features that mattered most.",
    tools: ["Scikit-learn", "PCA", "Pandas"],
  },
  {
    title: "House price prediction",
    file: "house_prices.ipynb",
    plot: "scatter",
    kind: "Prediction",
    summary: "Where to focus for the highest returns.",
    detail:
      "A strategy for concentrating on the areas likely to yield high returns, based on the features that matter most for price.",
    tools: ["Regression", "Feature selection"],
  },
  {
    title: "Bike sharing demand",
    file: "bike_demand.ipynb",
    plot: "series",
    kind: "Prediction",
    summary: "Meeting demand before it arrives.",
    detail:
      "A regression model behind a business strategy for meeting demand levels and customer expectations.",
    tools: ["Linear regression", "Statsmodels"],
  },
  {
    title: "Market basket analysis",
    file: "market_basket.ipynb",
    plot: "rules",
    kind: "Recommendation",
    summary: "Which products sell together.",
    detail:
      "Association rules between retail store products with the Apriori algorithm, plus exploratory analysis and visualizations.",
    tools: ["Apriori", "Seaborn"],
  },
  {
    title: "Book recommendations",
    file: "book_recsys.ipynb",
    plot: "matrix",
    kind: "Recommendation",
    summary: "Collaborative filtering by matrix factorization.",
    detail:
      "A recommendation system that uses matrix factorization to implement collaborative filtering for books.",
    tools: ["Matrix factorization", "NumPy"],
  },
  {
    title: "COVID tweets across place and time",
    file: "covid_tweets_geo.ipynb",
    plot: "geo",
    kind: "Analysis",
    summary: "Geospatial and temporal spread, live.",
    detail:
      "Exploratory analysis of the geospatial and temporal distribution of COVID tweets, with a real-time dashboard of infographics.",
    tools: ["EDA", "Dashboards"],
  },
  {
    title: "Connected cars",
    file: "obd_kalman.py",
    plot: "kalman",
    kind: "Sensors",
    summary: "Sensor fusion for pre-collision estimates.",
    detail:
      "Read sensor data from a car’s OBD interface and fused it with a Kalman filter to estimate pre-collision conditions.",
    tools: ["OBD-II", "Kalman filter"],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "C/C++", "SQL", "MATLAB", "Verilog", "JavaScript", "HTML/CSS"] },
  {
    group: "Machine learning",
    items: ["TensorFlow", "Keras", "Scikit-learn", "Transformers", "NumPy", "Pandas", "Matplotlib", "Seaborn"],
  },
  { group: "Language & vision", items: ["spaCy", "NLTK", "Gensim", "OpenCV", "Apache Tika", "Elasticsearch"] },
  { group: "Building & shipping", items: ["Flask", "Django", "Microservices", "Docker", "Kubernetes", "AWS", "Azure DevOps", "Git", "MySQL"] },
];

export const education = [
  {
    school: "IIIT Bangalore",
    degree: "Post Graduate Diploma in Machine Learning and Artificial Intelligence",
    when: "Expected Sep 2021",
    grade: "CGPA 3.8 / 4",
    note: "Statistics and EDA, machine learning, natural language processing, deep learning, reinforcement learning.",
  },
  {
    school: "IIIT D&M Kancheepuram",
    degree: "M.Tech in VLSI and Electronics System Design",
    when: "2014 – 2019",
    grade: "CGPA 8.5 / 10",
    note: "Teaching assistant for undergraduate product design and VLSI design courses.",
  },
  {
    school: "IIIT D&M Kancheepuram",
    degree: "B.Tech in Electronics and Communication Engineering",
    when: "2014 – 2019",
    grade: "Merit scholarship",
    note: "Fee exemption with an additional stipend.",
  },
];
