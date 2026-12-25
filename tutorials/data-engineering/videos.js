// Add your YouTube videos here. No rebuild is needed.
//
// 1. Open the video on YouTube and copy its link.
// 2. Paste the link between the quotes, next to the right title.
// 3. Save this file and upload it.
//
// A video with no link is not shown on the page.

const VIDEOS = {
  // Lesson 1: The world before databases
  1: [
    { title: "Why do databases exist?", link: '' },
  ],
  // Lesson 2: Inside the machine: What files really are
  2: [
    { title: "What happens when you save a file?", link: '' },
  ],
  // Lesson 3: Meeting the database
  3: [
    { title: "How do you talk to a database?", link: '' },
  ],
  // Lesson 4: Joins: Where SQL becomes truly relational
  4: [
    { title: "What is a SQL join?", link: '' },
  ],
  // Lesson 5: Inside the database: The machine behind the curtain
  5: [
    { title: "How does a database find things so fast?", link: '' },
    { title: "What happens if a database crashes?", link: '' },
  ],
  // Lesson 6: NoSQL: When the relational world wasn't enough
  6: [
    { title: "What is NoSQL?", link: '' },
  ],
  // Lesson 7: The great divide: OLTP vs OLAP
  7: [
    { title: "Why do companies use two databases?", link: '' },
  ],
  // Lesson 8: Data warehouses in the real world
  8: [
    { title: "Redshift, Snowflake or BigQuery?", link: '' },
    { title: "How does data get into the warehouse?", link: '' },
  ],
  // Lesson 9: Data lakes and the lakehouse
  9: [
    { title: "What is a data lakehouse?", link: '' },
  ],
  // Lesson 10: Distributed processing and Apache Spark
  10: [
    { title: "What is Apache Spark?", link: '' },
    { title: "Why is a Spark job slow?", link: '' },
  ],
  // Lesson 11: Streaming systems and Apache Kafka
  11: [
    { title: "What is Apache Kafka?", link: '' },
    { title: "What is stream processing?", link: '' },
  ],
  // Lesson 12: Orchestration: The hidden backbone
  12: [
    { title: "What is Apache Airflow?", link: '' },
    { title: "What makes a data pipeline reliable?", link: '' },
  ],
  // Lesson 13: Architecture and trade-offs
  13: [
    { title: "How do you design a data platform?", link: '' },
    { title: "Why do data platforms go wrong?", link: '' },
  ],
  // Lesson 14: Dimensional modelling in depth
  14: [
    { title: "How do you design a star schema?", link: '' },
    { title: "What kinds of fact tables are there?", link: '' },
  ],
  // Lesson 15: Slowly changing dimensions and history
  15: [
    { title: "How do you keep history when data changes?", link: '' },
    { title: "Which SCD type should you use?", link: '' },
  ],
  // Lesson 16: Warehouse SQL patterns
  16: [
    { title: "What are SQL window functions?", link: '' },
    { title: "Which SQL patterns should you know?", link: '' },
  ],
  // Lesson 17: Incremental loading and merge patterns
  17: [
    { title: "How do you load only new data?", link: '' },
    { title: "How do you load data safely?", link: '' },
  ],
  // Lesson 18: dbt properly
  18: [
    { title: "What is dbt?", link: '' },
    { title: "How do you build a dbt project you can trust?", link: '' },
  ],
  // Lesson 19: Tuning warehouses in production
  19: [
    { title: "Why is your query slow?", link: '' },
    { title: "How do you tune Redshift, Snowflake and BigQuery?", link: '' },
  ],
  // Lesson 20: Two full warehouse designs end to end
  20: [
    { title: "How do you design a warehouse for a trading app?", link: '' },
    { title: "How do you design a warehouse for an online shop?", link: '' },
  ],
  // Lesson 21: Security, access control and governance
  21: [
    { title: "How do you keep data safe?", link: '' },
    { title: "How do you look after personal data?", link: '' },
  ],
  // Lesson 22: Data quality and observability as a discipline
  22: [
    { title: "How do you know your data is right?", link: '' },
    { title: "What do you do when your data breaks?", link: '' },
  ],
  // Lesson 23: Data contracts
  23: [
    { title: "What is a data contract?", link: '' },
    { title: "How do you change data without breaking things?", link: '' },
  ],
  // Lesson 24: Cost engineering and FinOps for data
  24: [
    { title: "Why is your data bill so high?", link: '' },
    { title: "How do you cut your data bill?", link: '' },
  ],
  // Lesson 25: Databricks and the lakehouse in depth
  25: [
    { title: "What is Databricks?", link: '' },
    { title: "What is Delta Lake?", link: '' },
  ],
  // Lesson 26: ML and AI data engineering
  26: [
    { title: "How do you prepare data for machine learning?", link: '' },
    { title: "What is RAG?", link: '' },
  ],
  // Lesson 27: Streaming, search and specialised stores
  27: [
    { title: "Which database should you use?", link: '' },
    { title: "How does Kafka keep messages safe?", link: '' },
  ],
  // Lesson 28: Infrastructure as code and Kubernetes for data
  28: [
    { title: "What is infrastructure as code?", link: '' },
    { title: "What is Kubernetes?", link: '' },
  ],
  // Lesson 29: The senior craft: Design docs, code review, mentoring
  29: [
    { title: "How do you write a design document?", link: '' },
    { title: "What do senior data engineers do?", link: '' },
  ],
  // Lesson 30: Advanced SQL reference
  30: [
    { title: "How do you read JSON with SQL?", link: '' },
    { title: "Why does your SQL give the wrong answer?", link: '' },
  ],
  // Lesson 31: Deep internals reference
  31: [
    { title: "What does Spark do with your query?", link: '' },
    { title: "What is inside a Parquet file?", link: '' },
  ],
  // Lesson 32: Advanced modelling: Data Vault, Inmon, OBT, hierarchies
  32: [
    { title: "Which data model should you use?", link: '' },
    { title: "How do you model hierarchies and time?", link: '' },
  ],
};

// You don't need to change anything below this line.
(() => {
  const lesson = location.pathname.match(/\/data-engineering\/(\d\d)-/);
  const content = document.querySelector('.sl-markdown-content');
  if (!lesson || !content) return;
  const box = document.createElement('div');
  box.className = 'lesson-videos';
  for (const v of VIDEOS[Number(lesson[1])] || []) {
    const id = (v.link.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/) || [])[1];
    if (!id) continue;
    const fig = document.createElement('figure');
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
    frame.title = v.title;
    frame.loading = 'lazy';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const cap = document.createElement('figcaption');
    cap.textContent = 'Watch: ' + v.title;
    fig.append(frame, cap);
    box.append(fig);
  }
  if (box.children.length) content.prepend(box);
})();
