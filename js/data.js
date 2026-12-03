/* SHIVA data: roles, subjects, bridge skills, projects, programmes and semester lists. */
var ROLES={
  web:{name:'Web Development',short:'web'},
  ml:{name:'AI / ML',short:'AI/ML'},
  sec:{name:'Cybersecurity',short:'security'},
  data:{name:'Data & Product',short:'data'},
  iot:{name:'Embedded & IoT',short:'embedded'}
};
var STAGES=[
  {id:1,name:'Beginner',pace:'About 3 hours a week. Start with the "Start now" skills and keep exam weeks free.'},
  {id:2,name:'Exploring basics',pace:'About 4 hours a week. Finish the "Start now" skills while you begin the week 1 tasks.'},
  {id:3,name:'Building small projects',pace:'About 5 hours a week. Run the four-week project and the bridge skills side by side.'}
];
var SUBJ={
 web:{short:'Web Tech',name:'Web Technology',topics:'HTML, CSS, JavaScript basics, forms',re:/web|html|internet prog/,uses:{
  web:'This is the front end of the job already. Push it from classroom pages to a deployed site people can open.',
  ml:'Wrap a model in a simple web page so anyone can try it without installing anything.',
  sec:'Learn how pages and forms work first, then how they get attacked (XSS, CSRF).',
  data:'Dashboards are web pages with charts. Knowing the basics lets you ship your own.',
  iot:'Device dashboards are web pages that read live sensor values.'}},
 oop:{short:'OOP',name:'Object Oriented Programming',topics:'Classes, inheritance, interfaces, polymorphism',re:/object[\s-]*oriented|\boop\b|java|c\+\+/,uses:{
  web:'Component frameworks and backend services model everything as classes and interfaces.',
  ml:'PyTorch layers, datasets and trainers are classes. You extend them constantly.',
  sec:'Auditing a real codebase means reading inheritance, interfaces and access control.',
  data:'Reusable pipelines and SDKs are built as clean classes and modules.',
  iot:'Device drivers and embedded C++ wrap hardware in classes.'}},
 python:{short:'Python',name:'Python Programming',topics:'Syntax, lists, dictionaries, files, functions',re:/python/,uses:{
  web:'Flask and FastAPI turn Python functions into web APIs.',
  ml:'Python is the main ML language: NumPy, pandas, scikit-learn, PyTorch.',
  sec:'Most security scripts (scanners, log parsers, automation) are written in Python.',
  data:'pandas and Jupyter are the standard tools for cleaning and exploring data.',
  iot:'MicroPython and Raspberry Pi scripts read sensors and send data to the cloud.'}},
 discrete:{short:'Discrete Maths',name:'Discrete Mathematics',topics:'Sets, logic, graphs, relations, combinatorics',re:/discrete|graph theory|set theory|combinatori/,uses:{
  web:'Graph theory powers routing and dependency trees. Logic drives validation and conditional rendering.',
  ml:'Graphs and combinatorics feed knowledge graphs, decision trees and search spaces.',
  sec:'Modular arithmetic and number theory are the base of RSA and Diffie-Hellman.',
  data:'Set theory is SQL. Joins, unions and intersections are set operations.',
  iot:'Boolean logic and finite state machines decide what firmware does next.'}},
 linalg:{short:'Linear Algebra',name:'Linear Algebra',topics:'Vectors, matrices, eigenvalues, transformations',re:/linear algebra|matri|vector/,uses:{
  web:'CSS transforms and WebGL scenes are matrix multiplications.',
  ml:'Data is vectors and models are matrices. Embeddings, PCA and every neural net layer are linear algebra.',
  sec:'Several ciphers (Hill cipher, AES MixColumns) are matrix operations over finite fields.',
  data:'Recommendation and ranking systems factor large user-item matrices.',
  iot:'Sensor fusion and robot orientation use rotation matrices and Kalman filters.'}},
 prob:{short:'Probability',name:'Probability & Statistics',topics:'Distributions, expectation, hypothesis tests, regression',re:/probab|statist|random/,uses:{
  web:'A/B tests decide which page variant ships. You need confidence intervals to read them.',
  ml:'Loss functions, Bayes classifiers and model evaluation are applied probability.',
  sec:'Entropy measures password and key strength. Anomaly detection flags statistical outliers in logs.',
  data:'Sampling, distributions and hypothesis tests are the daily toolkit of analysts.',
  iot:'Sensor noise is a distribution. Filtering decides what counts as signal.'}},
 calc:{short:'Calculus',name:'Calculus / Engineering Maths',topics:'Derivatives, integrals, series, differential equations',re:/calculus|differential|integral|math/,uses:{
  web:'Animation easing curves and canvas graphics are built from derivatives and parametric curves.',
  ml:'Gradients are derivatives. Gradient descent is how every neural network learns.',
  sec:'Growth rates tell you how long brute force takes as key length rises.',
  data:'Rates of change appear as growth, churn and trend lines in product dashboards.',
  iot:'Sensor signals are continuous. Integration gives distance from speed, differentiation gives speed from position.'}},
 physics:{short:'Physics',name:'Physics',topics:'Mechanics, waves, optics, electromagnetism',re:/physic|optics|quantum|thermodynamic/,uses:{
  web:'Browser games and scroll inertia use real kinematics.',
  ml:'Simulation data and physics-informed models are used in robotics and climate ML.',
  sec:'Side-channel attacks read power draw and timing, which are physical signals.',
  data:'Measurement error and units discipline carry over to any instrumented dataset.',
  iot:'Sensors turn heat, light, motion and pressure into voltages you can read.'}},
 ds:{short:'DSA',name:'Data Structures & Algorithms',topics:'Arrays, linked lists, trees, graphs, sorting, Big-O',re:/data structure|algorithm|\bdsa\b/,uses:{
  web:'Hash maps back caches and sessions, trees are the DOM, queues run background jobs, and Big-O decides if a page feels instant.',
  ml:'Heaps, graphs and efficient search show up in nearest-neighbour lookup, beam search and data loaders.',
  sec:'Hash tables and trees sit behind password storage, Merkle trees and malware signature matching.',
  data:'The right structure is the difference between a query that takes seconds and one that takes minutes.',
  iot:'Ring buffers and queues handle sensor streams on devices with a few kilobytes of RAM.'}},
 dbms:{short:'DBMS',name:'DBMS / SQL',topics:'ER models, normalisation, SQL, transactions',re:/dbms|database|\bsql\b/,uses:{
  web:'Every real web app is a database behind an API. Schema design and indexes decide speed.',
  ml:'Training sets and feature tables usually start as SQL queries.',
  sec:'SQL injection is a top web vulnerability. Understanding queries is how you defend against it.',
  data:'SQL is the first skill on nearly every analyst and product-data job listing.',
  iot:'Time-series databases store readings from thousands of devices.'}},
 os:{short:'OS',name:'Operating Systems',topics:'Processes, threads, scheduling, memory, file systems',re:/operating system|\bos\b|linux|unix/,uses:{
  web:'Deployment, process management, ports and file permissions on a Linux server are OS concepts.',
  ml:'GPU scheduling, memory and process limits explain why training jobs crash.',
  sec:'Privilege escalation, permissions and process isolation are core OS security topics.',
  data:'Understanding processes and memory helps you tune jobs that crawl or run out of RAM.',
  iot:'RTOS scheduling, interrupts and semaphores run real devices.'}},
 cn:{short:'Networks',name:'Computer Networks',topics:'OSI/TCP-IP, routing, HTTP, DNS, sockets',re:/computer network|data comm|networking/,uses:{
  web:'HTTP, DNS, TLS and caching are what happens between typing a URL and seeing a page.',
  ml:'Serving a model means an API over HTTP, with latency and batching limits.',
  sec:'Packet analysis, ports and the TCP handshake are the first things a pentester reads.',
  data:'APIs and webhooks feed most data sources. HTTP knowledge helps you debug missing data.',
  iot:'MQTT, Bluetooth and Wi-Fi are how devices send data to the cloud.'}},
 digital:{short:'Digital & Electronics',name:'Digital Logic / Electronics / Architecture',topics:'Gates, flip-flops, circuits, CPU design, memory',re:/digital|electronic|electrical|circuit|logic design|computer (organi[sz]ation|architecture)|\bcoa\b|microprocessor|microcontroller|embedded|signals|analog/,uses:{
  web:'Knowing how a CPU executes instructions explains why some code is slower than other code.',
  ml:'GPUs and TPUs are parallel hardware. Architecture knowledge explains why matrices run fast there.',
  sec:'Hardware attacks like Spectre and fault injection need an understanding of CPU design.',
  data:'Cache and memory hierarchy explain why data-heavy jobs are slow or fast.',
  iot:'Gates, flip-flops, ADCs and timers are the actual building blocks of a microcontroller board.'}},
 comm:{short:'Communication',name:'Communication / Professional English',topics:'Reports, presentations, email, technical writing',re:/english|communicat|professional|soft skill|technical writing|ethic|presentation/,uses:{
  web:'Clear READMEs, commit messages and bug reports are daily developer work.',
  ml:'Explaining model results to non-technical people is half the job.',
  sec:'Vulnerability reports and incident write-ups are judged on clarity.',
  data:'Presenting an insight is the part that gets a decision made.',
  iot:'Datasheets and documentation are how you learn every part you use.'}},
 cprog:{short:'C',name:'C / Programming Fundamentals',topics:'Variables, loops, functions, pointers, memory',re:/programming|problem solving|\bc\b/,uses:{
  web:'The browser and Node.js runtime are written in C/C++. Pointers explain memory and why leaks happen.',
  ml:'NumPy and PyTorch run C/C++ kernels underneath. Memory layout explains why some code is fast.',
  sec:'Buffer overflows, use-after-free and format-string bugs come from C memory handling. This is exploit and defence ground.',
  data:'Understanding types and memory helps you reason about performance in data tools.',
  iot:'Firmware for microcontrollers is mostly C: registers, pointers and bit operations.'}}
};
var ORDER=['web','oop','python','discrete','linalg','prob','calc','physics','ds','dbms','os','cn','digital','comm','cprog'];

var GAPS={
 web:[
  {n:'Git & GitHub',why:'Every team and internship uses it, and your commit history is visible proof of work.',from:['cprog','python','oop','ds'],lvl:1},
  {n:'HTML, CSS and responsive layout',why:'The browser is the product. Flexbox and grid are rarely taught in class.',from:['web','comm'],lvl:1},
  {n:'JavaScript fundamentals',why:'Your loops and functions carry over. DOM events and async code are new.',from:['cprog','oop'],lvl:1},
  {n:'REST APIs and JSON',why:'How front ends and back ends talk. You design endpoints, not just call functions.',from:['cn','dbms'],lvl:2},
  {n:'A backend framework (Express or FastAPI)',why:'Turns your programming course into something other people can call.',from:['python','os'],lvl:2},
  {n:'Deployment and environment variables',why:'A project on your laptop is not a portfolio. A live link is.',from:['os','cn'],lvl:2},
  {n:'Authentication and web security basics',why:'Real apps need logins. Hashing and sessions connect to your networks and DBMS classes.',from:['dbms','cn'],lvl:3},
  {n:'Testing and code review',why:'Teams expect tests. Reviewing a peer\'s pull request builds the habit.',from:['oop'],lvl:3}],
 ml:[
  {n:'The Python data stack (NumPy, pandas)',why:'Class Python rarely covers arrays and dataframes, which every ML task starts with.',from:['python','linalg'],lvl:1},
  {n:'Git and Jupyter notebooks',why:'Notebooks on GitHub are the standard way to show ML work.',from:['python'],lvl:1},
  {n:'Classical ML with scikit-learn',why:'Regression, trees and clustering before deep learning. Uses your maths directly.',from:['prob','linalg'],lvl:2},
  {n:'Train/test discipline and evaluation',why:'Knowing why a 99% score can be wrong is what separates a project from a demo.',from:['prob'],lvl:2},
  {n:'Data cleaning',why:'Most real time goes here. Missing values and bad formats are not in textbooks.',from:['dbms','prob'],lvl:2},
  {n:'PyTorch basics',why:'Autograd is your calculus course running on a computer.',from:['calc','linalg'],lvl:3},
  {n:'Serving a model behind an API',why:'A model nobody can call is a notebook. This is where networks meets ML.',from:['cn','python'],lvl:3},
  {n:'Experiment write-ups',why:'Recruiters read your results note before they read your code.',from:['comm'],lvl:3}],
 sec:[
  {n:'Linux command line',why:'Almost every security tool runs there. Your OS course explains why it behaves as it does.',from:['os'],lvl:1},
  {n:'Packet inspection with Wireshark',why:'See the TCP handshake and DNS lookups from class on your own traffic.',from:['cn'],lvl:1},
  {n:'Git and scripting for automation',why:'You will write small tools constantly, and share them.',from:['python'],lvl:1},
  {n:'Web vulnerabilities (OWASP Top 10)',why:'SQL injection and XSS are the DBMS and web classes seen from the attacker side.',from:['dbms','cn','web'],lvl:2},
  {n:'Cryptography in practice',why:'Hashing, salting and TLS applied, not just the number theory.',from:['discrete','prob'],lvl:2},
  {n:'Capture-the-flag practice',why:'Timed puzzles that build a portfolio of solved challenges.',from:['cprog','os'],lvl:2},
  {n:'Debugging memory bugs with gdb',why:'Understand a buffer overflow by watching the stack change.',from:['cprog','digital'],lvl:3},
  {n:'Writing vulnerability reports',why:'Finding a bug is half the work. Explaining impact and fix is the rest.',from:['comm'],lvl:3}],
 data:[
  {n:'SQL beyond textbook queries',why:'Window functions and joins on messy data are what interviews test.',from:['dbms','discrete'],lvl:1},
  {n:'Spreadsheets and pandas',why:'Fast exploration in Sheets, repeatable analysis in Python.',from:['python','prob'],lvl:1},
  {n:'Charts and dashboards',why:'A good chart answers one question. Learn to pick the right one.',from:['prob'],lvl:2},
  {n:'Metrics and A/B testing',why:'Defines success for a feature. Uses your statistics course directly.',from:['prob'],lvl:2},
  {n:'Problem framing and user research',why:'Product roles start from the question, not the data.',from:['comm'],lvl:2},
  {n:'Writing a one-page product brief',why:'Problem, metric, proposal and test plan on one page.',from:['comm'],lvl:3},
  {n:'Storytelling with data',why:'The insight only counts if someone acts on it.',from:['comm','prob'],lvl:3}],
 iot:[
  {n:'Arduino or ESP32 basics',why:'Your C course becomes blinking lights and readings within an hour.',from:['digital','cprog'],lvl:1},
  {n:'Reading datasheets and schematics',why:'Every part you use comes with one. Nobody teaches this explicitly.',from:['digital','physics'],lvl:1},
  {n:'Sensor interfacing (ADC, I2C, SPI)',why:'Where physics meets code: converting a voltage into a reading.',from:['digital','physics'],lvl:2},
  {n:'MQTT and cloud dashboards',why:'Get readings off the device and onto a screen anywhere.',from:['cn','python'],lvl:2},
  {n:'Git for firmware',why:'Hardware projects break often. Version history is how you recover.',from:['cprog'],lvl:2},
  {n:'RTOS and power management',why:'Run several tasks on one chip and make a battery last.',from:['os','digital'],lvl:3},
  {n:'PCB and enclosure basics',why:'Turns a breadboard prototype into a thing you can hand to someone.',from:['physics','digital'],lvl:3}]
};

var PLAN={
 web:{capstone:'Semester Tracker (full stack)',
  weekend:{title:'Exam Countdown Page',brief:'One responsive page listing your papers with a live countdown to each. Host it free on GitHub Pages.'},
  weeks:[
   {t:'Static foundation',tasks:['Create a GitHub repo with a README','Build the layout in HTML and CSS: one card per subject','Make it work at phone width'],ship:'A live page on GitHub Pages.',from:['web','comm']},
   {t:'Make it interactive',tasks:['Add and remove subjects with JavaScript','Save them in localStorage','Add sorting and search using your own algorithm from class'],ship:'A working tracker with saved data.',from:['ds','cprog','oop']},
   {t:'Add a backend',tasks:['Create GET and POST endpoints for subjects','Design a two-table schema','Store data in SQLite or Postgres'],ship:'An API with documented endpoints.',from:['dbms','python','cn']},
   {t:'Deploy and document',tasks:['Deploy to Render or Vercel','Add input validation and a simple login','Record a 60-second demo and add screenshots to the README'],ship:'A portfolio link you can paste into a resume.',from:['os','comm']}]},
 ml:{capstone:'Student Marks Predictor',
  weekend:{title:'Study Hours vs Marks',brief:'Collect hours and marks from 20 classmates, fit a line, and plot it with Matplotlib.'},
  weeks:[
   {t:'Data in hand',tasks:['Pick a dataset (Kaggle student performance works)','Load it with pandas and check missing values','Plot the main distributions'],ship:'A notebook that loads and describes the data.',from:['python','prob']},
   {t:'First model',tasks:['Split into train and test sets','Fit a linear or logistic regression with scikit-learn','Report the error on the test set'],ship:'A baseline model with a score.',from:['linalg','calc','prob']},
   {t:'Improve and compare',tasks:['Try two more models','Use cross-validation','Show which features mattered'],ship:'A results table comparing three models.',from:['prob','ds']},
   {t:'Share it',tasks:['Wrap the model in a small Streamlit or Flask page','Write a one-page note with results and limits','Push the notebook to GitHub'],ship:'A demo link and a short write-up.',from:['cn','comm']}]},
 sec:{capstone:'Vulnerability Lab Report',
  weekend:{title:'Password Strength Checker',brief:'A Python script that scores passwords by entropy and checks them against a list of common ones.'},
  weeks:[
   {t:'Lab setup',tasks:['Install a Linux VM and learn 20 commands','Capture your own browsing in Wireshark','Find the DNS lookup and the TCP handshake in the capture'],ship:'A working lab and an annotated capture.',from:['os','cn']},
   {t:'Crypto hands-on',tasks:['Implement a Vigenere cipher','Hash and salt passwords with hashlib','Time a brute force against short and long passwords'],ship:'A script comparing hashing choices.',from:['discrete','python','prob']},
   {t:'Break your own app',tasks:['Run DVWA or Juice Shop locally','Exploit one SQL injection','Write down the fix'],ship:'One reproduced exploit with its fix.',from:['dbms','cn','web']},
   {t:'Report it',tasks:['Write a one-page report: steps, impact, fix','Publish it as a GitHub write-up','Sign up for a beginner CTF'],ship:'A public write-up.',from:['comm','cprog']}]},
 data:{capstone:'Campus Time Study',
  weekend:{title:'Where My Study Time Goes',brief:'Log a week of study hours in Sheets and answer three questions with one chart each.'},
  weeks:[
   {t:'Question first',tasks:['Write three questions about campus or study life','Build a survey form','Collect at least 30 responses'],ship:'A raw dataset with a clear question.',from:['comm','prob']},
   {t:'Clean and query',tasks:['Load the data into SQLite','Write five queries (join, group by, filter)','Note what each query shows'],ship:'A query file with findings.',from:['dbms','discrete']},
   {t:'Show it',tasks:['Build three charts in Sheets, Looker Studio or Python','Write one finding under each chart','Check one result with a basic significance test'],ship:'A three-chart dashboard.',from:['prob','python']},
   {t:'Recommend something',tasks:['Write a one-page brief: problem, metric, change','Describe how you would test it','Present it to two friends and note their questions'],ship:'A product brief.',from:['prob','comm']}]},
 iot:{capstone:'Room Climate Logger',
  weekend:{title:'Temperature Logger',brief:'An ESP32 or Arduino that reads a temperature sensor once a minute and prints it.'},
  weeks:[
   {t:'Blink and read',tasks:['Set up the board and blink an LED','Read an analog sensor','Read the sensor datasheet'],ship:'A board printing live readings.',from:['digital','cprog']},
   {t:'Sense properly',tasks:['Connect a temperature or light sensor','Calibrate against a real thermometer','Plot readings on the serial plotter'],ship:'A calibrated sensor.',from:['physics','calc','prob']},
   {t:'Send it out',tasks:['Connect to Wi-Fi','Publish readings over MQTT to a free broker','Subscribe from your laptop'],ship:'Readings arriving on your laptop.',from:['cn','python']},
   {t:'Show and document',tasks:['Build a small dashboard page','Draw the wiring diagram','Write a README with the circuit and parts list'],ship:'A documented device and dashboard.',from:['comm','digital']}]}
};



/* ---------- Programmes, branches and semester presets ---------- */
/* Semester lists are typical syllabus patterns, not any one university's official scheme.
   Edit the strings below (subjects are separated by "|") to match your own university. */
var BTECH={name:'B.Tech',max:8,branches:{cse:'CSE',it:'IT',aids:'AI & Data Science',ece:'ECE',eee:'EEE',mech:'Mechanical',civil:'Civil'}};
var BCA_P={name:'BCA',max:8,branches:{bgen:'General',bai:'AI & Machine Learning',bds:'Data Science & Analytics',bcy:'Cyber Security',bcl:'Cloud Computing',bweb:'Full Stack Web & Mobile',bgame:'Game Design & Multimedia'}};

/* First year is common to every B.Tech branch */
var COMMON=[
 'Engineering Mathematics I (Calculus)|Engineering Physics|Engineering Chemistry|Programming for Problem Solving (C)|Basic Electrical Engineering|Engineering Graphics|Professional Communication',
 'Engineering Mathematics II (Linear Algebra and Differential Equations)|Python Programming|Basic Electronics Engineering|Engineering Mechanics|Technical Communication|Workshop Practice'
];

/* Semesters 3 to 8, in order */
var BT_SEMS={
 cse:[
  'Discrete Mathematics|Data Structures|Digital Logic and Computer Organization|Object Oriented Programming (Java)|Probability and Statistics',
  'Operating Systems|Database Management Systems|Design and Analysis of Algorithms|Theory of Computation|Software Engineering',
  'Computer Networks|Compiler Design|Artificial Intelligence|Web Technology|Computer Graphics',
  'Machine Learning|Cloud Computing|Information Security|Mobile Application Development|Big Data Analytics',
  'Deep Learning|Distributed Systems|Internet of Things|Natural Language Processing|Major Project Phase I',
  'Computer Vision|Blockchain Technology|Software Testing|Major Project Phase II|Industrial Internship'],
 it:[
  'Discrete Mathematics|Data Structures|Computer Organization and Architecture|Object Oriented Programming (Java)|Probability and Statistics',
  'Operating Systems|Database Management Systems|Design and Analysis of Algorithms|Software Engineering|Web Technology',
  'Computer Networks|Theory of Computation|Artificial Intelligence|Information Security|Data Mining',
  'Machine Learning|Cloud Computing|Mobile Application Development|Compiler Design|Human Computer Interaction',
  'Big Data Analytics|Internet of Things|DevOps|Deep Learning|Major Project Phase I',
  'Blockchain Technology|Software Testing|Natural Language Processing|Major Project Phase II|Industrial Internship'],
 aids:[
  'Discrete Mathematics|Data Structures|Python for Data Science|Probability and Statistics|Object Oriented Programming',
  'Database Management Systems|Design and Analysis of Algorithms|Linear Algebra|Operating Systems|Data Visualization',
  'Machine Learning|Data Mining|Computer Networks|Artificial Intelligence|Big Data Analytics',
  'Deep Learning|Natural Language Processing|Cloud Computing|Computer Vision|Time Series Analysis',
  'Reinforcement Learning|Information Security|Internet of Things|Generative AI|Major Project Phase I',
  'Business Intelligence|Blockchain Technology|Major Project Phase II|Industrial Internship'],
 ece:[
  'Signals and Systems|Analog Electronics|Network Analysis and Synthesis|Digital System Design|Probability and Random Processes',
  'Electromagnetic Field Theory|Analog Communication|Linear Integrated Circuits|Microprocessors and Microcontrollers|Control Systems',
  'Digital Communication|Digital Signal Processing|VLSI Design|Computer Networks|Antenna and Wave Propagation',
  'Embedded Systems|Wireless Communication|Optical Fibre Communication|Microwave Engineering|Digital Image Processing',
  'Internet of Things|Machine Learning|Satellite Communication|Radar Systems|Major Project Phase I',
  'Wireless Sensor Networks|5G and Mobile Communication|Major Project Phase II|Industrial Internship'],
 eee:[
  'Network Analysis|Analog Electronics|Electrical Machines I|Electromagnetic Field Theory|Digital Electronics',
  'Electrical Machines II|Control Systems|Signals and Systems|Power Systems I|Measurements and Instrumentation',
  'Power Electronics|Power Systems II|Microprocessors and Microcontrollers|Electric Drives|Renewable Energy Systems',
  'Switchgear and Protection|Digital Signal Processing|Embedded Systems|High Voltage Engineering|Smart Grid',
  'Electric Vehicles|Industrial Automation|Internet of Things|Machine Learning|Major Project Phase I',
  'Flexible AC Transmission Systems|Energy Management|Major Project Phase II|Industrial Internship'],
 mech:[
  'Thermodynamics|Fluid Mechanics|Strength of Materials|Manufacturing Processes|Material Science and Engineering',
  'Kinematics of Machines|Heat and Mass Transfer|Machine Drawing and CAD|Metrology and Measurements|Engineering Mathematics III',
  'Dynamics of Machines|Machine Design I|IC Engines|Fluid Machinery|Industrial Engineering',
  'Machine Design II|Refrigeration and Air Conditioning|Finite Element Analysis|Mechatronics|Operations Research',
  'CAD/CAM|Robotics|Automobile Engineering|Power Plant Engineering|Major Project Phase I',
  'Additive Manufacturing|Industrial Automation|Major Project Phase II|Industrial Internship'],
 civil:[
  'Strength of Materials|Fluid Mechanics|Surveying|Building Materials and Construction|Engineering Geology',
  'Structural Analysis I|Hydraulics and Hydraulic Machines|Concrete Technology|Geotechnical Engineering I|Engineering Mathematics III',
  'Structural Analysis II|Design of RCC Structures|Transportation Engineering|Environmental Engineering I|Geotechnical Engineering II',
  'Design of Steel Structures|Hydrology and Water Resources|Remote Sensing and GIS|Construction Management|Estimation and Costing',
  'Foundation Engineering|Earthquake Resistant Design|Bridge Engineering|Pavement Design|Major Project Phase I',
  'Prestressed Concrete|Smart Cities and BIM|Major Project Phase II|Industrial Internship']
};

/* BCA: semesters 1 and 2 are common to every specialisation. Semesters 3 to 6 are the three-year degree,
   semesters 7 and 8 apply to the four-year BCA (Honours). */
var BCA_COMMON=[
 'Programming in C|Computer Fundamentals and Office Automation|Digital Electronics and Computer Organization|Mathematics I|Business Communication|Financial Accounting',
 'Data Structures using C|Python Programming|Database Management Systems|Mathematics II (Discrete)|Web Technologies (HTML and CSS)'
];
var BCA_BR={
 bgen:[
  'Object Oriented Programming (Java)|Operating Systems|Computer Networks|Software Engineering|Statistics and Numerical Methods',
  'Advanced Java and Web Programming|Design and Analysis of Algorithms|Data Analytics with Python|Computer Graphics|Principles of Management',
  'Android Application Development|Cloud Computing|Artificial Intelligence|Information Security|Software Testing',
  'Machine Learning|Big Data Analytics|E-Commerce|Major Project|Internship',
  'Advanced Database Management|Data Mining|Internet of Things|Human Computer Interaction|Research Methodology',
  'Deep Learning|Distributed Systems|Honours Project|Industrial Internship'],
 bai:[
  'Object Oriented Programming (Java)|Operating Systems|Probability and Statistics|Python for Data Science|Computer Networks',
  'Design and Analysis of Algorithms|Linear Algebra for Machine Learning|Machine Learning|Software Engineering|Data Visualization',
  'Deep Learning|Natural Language Processing|Artificial Intelligence|Big Data Analytics|Mini Project',
  'Computer Vision|Reinforcement Learning|Generative AI|Major Project|Internship',
  'Time Series Analysis|MLOps and Cloud Deployment|Information Security|Honours Project Phase I|Research Methodology',
  'Business Intelligence|Ethics in AI|Honours Project Phase II|Industrial Internship'],
 bds:[
  'Statistical Methods|Python for Data Science|Operating Systems|Object Oriented Programming (Java)|Computer Networks',
  'Database Management Systems II (Advanced SQL)|Data Visualization|Design and Analysis of Algorithms|Machine Learning|Software Engineering',
  'Big Data Analytics|Data Mining|Cloud Computing|Time Series Analysis|Mini Project',
  'Business Intelligence|Natural Language Processing|Data Warehousing|Major Project|Internship',
  'Deep Learning|Marketing and Customer Analytics|Information Security|Honours Project Phase I|Research Methodology',
  'Financial Data Analytics|MLOps and Cloud Deployment|Honours Project Phase II|Industrial Internship'],
 bcy:[
  'Object Oriented Programming (Java)|Operating Systems|Computer Networks|Fundamentals of Cyber Security|Discrete Mathematics',
  'Cryptography and Network Security|Linux System Administration|Database Security|Web Application Security|Software Engineering',
  'Ethical Hacking and Penetration Testing|Digital Forensics|Malware Analysis|Cloud Security|Mini Project',
  'Incident Response and SOC Operations|Mobile and IoT Security|Cyber Laws and Ethics|Major Project|Internship',
  'Blockchain Security|Network Forensics|Cloud Computing|Honours Project Phase I|Research Methodology',
  'Threat Intelligence|Secure Software Development|Honours Project Phase II|Industrial Internship'],
 bcl:[
  'Object Oriented Programming (Java)|Operating Systems|Computer Networks|Cloud Computing Fundamentals|Statistics and Numerical Methods',
  'Virtualization and Containers|Linux System Administration|Database Management Systems II|Software Engineering|Design and Analysis of Algorithms',
  'DevOps and CI/CD|Cloud Architecture and Services|Web Services and Microservices|Cloud Security|Mini Project',
  'Serverless Computing|Big Data Analytics|Distributed Systems|Major Project|Internship',
  'Site Reliability Engineering|Infrastructure as Code|Internet of Things|Honours Project Phase I|Research Methodology',
  'Edge and Fog Computing|Cloud Cost and Governance|Honours Project Phase II|Industrial Internship'],
 bweb:[
  'Object Oriented Programming (Java)|JavaScript and Front End Development|Operating Systems|Computer Networks|Statistics and Numerical Methods',
  'Advanced Java and Web Programming|Backend Development with Node.js|Database Management Systems II|Software Engineering|UI and UX Design',
  'Android Application Development|Full Stack Development with React|Web Services and REST APIs|Cloud Computing|Mini Project',
  'Progressive Web Apps|Cross Platform Apps with Flutter|Information Security|Major Project|Internship',
  'Microservices Architecture|DevOps for Developers|E-Commerce|Honours Project Phase I|Research Methodology',
  'Web Performance and Accessibility|Software Testing|Honours Project Phase II|Industrial Internship'],
 bgame:[
  'Object Oriented Programming (C++)|Computer Graphics|Mathematics for Graphics (Linear Algebra)|Computer Networks|Principles of Animation',
  'Game Design Fundamentals|2D Game Development|Data Structures and Algorithms|Database Management Systems|Digital Audio and Video Editing',
  '3D Modelling and Texturing|Game Engine Programming (Unity)|Artificial Intelligence for Games|Software Engineering|Mini Project',
  'Augmented and Virtual Reality|Multiplayer Game Networking|Game Monetization and Marketing|Major Project|Internship',
  'Shader Programming and Real-Time Rendering|Motion Capture and Rigging|Cloud Gaming|Honours Project Phase I|Research Methodology',
  'Game Production and Publishing|Interactive Storytelling|Honours Project Phase II|Industrial Internship']
};

/* Roles suggested per branch (marked with a dot in the role list) */
var SUGGEST={cse:['web','ml','sec','cloud'],it:['web','sec','data','cloud'],aids:['ml','data'],ece:['iot','rob','ml'],eee:['rob','iot'],mech:['sim','rob'],civil:['sim','data'],bgen:['web','data','ml'],bai:['ml','data'],bds:['data','ml'],bcy:['sec','web'],bcl:['cloud','sec','web'],bweb:['web','cloud'],bgame:['game','web']};

function lines(s){return s.split('|').join('\n');}
function presetFor(prog,branch,sem){
  if(prog==='bca'){
    if(sem<=2)return lines(BCA_COMMON[sem-1]);
    var bb=BCA_BR[branch];
    return (bb&&bb[sem-3])?lines(bb[sem-3]):null;
  }
  if(prog==='btech'){
    if(sem<=2)return lines(COMMON[sem-1]);
    var b=BT_SEMS[branch];
    return (b&&b[sem-3])?lines(b[sem-3]):null;
  }
  return null;
}

/* ---------- Two extra roles ---------- */
ROLES.rob={name:'Robotics & Automation',short:'robotics'};
ROLES.sim={name:'CAD & Simulation',short:'simulation'};

/* ---------- Updated matching rules for existing subjects ---------- */
SUBJ.digital.re=/digital|electronic|electrical|circuit|logic design|computer (organi[sz]ation|architecture)|\bcoa\b|microprocessor|microcontroller|analog|network (analysis|theory|synthesis)/;
SUBJ.cprog.re=/computer fundamental|programming|problem solving|\bc\b/;

/* ---------- Robotics and simulation views of the existing subjects ---------- */
var EXTRA={
 calc:{rob:'Kinematics, control loops and motion planning are calculus applied to moving parts.',sim:'Every simulation solves differential equations numerically. Calculus tells you what the solver is doing.'},
 linalg:{rob:'Robot arm positions and rotations are matrices. Inverse kinematics solves linear systems.',sim:'Finite element methods turn a structure into one large matrix equation.'},
 prob:{rob:'Sensor noise and state estimation (Kalman filters) are probability at work.',sim:'Tolerances and safety factors come from statistics on material and load variation.'},
 discrete:{rob:'State machines decide what a robot does next.',sim:'Mesh connectivity is a graph problem.'},
 physics:{rob:'Torque, friction and inertia decide whether a motor can move your arm.',sim:'Simulation is physics written as equations. You check results against it.'},
 cprog:{rob:'Microcontroller code that drives motors and reads encoders is C.',sim:'Many solvers are written in C, C++ or Fortran. Reading them helps when results look wrong.'},
 python:{rob:'ROS, OpenCV and quick control experiments are Python-friendly.',sim:'NumPy and SciPy automate calculations and post-process simulation output.'},
 oop:{rob:'ROS nodes and robot libraries are classes you extend.',sim:'Simulation toolkits expose parts and materials as objects you script.'},
 ds:{rob:'Path planning (A*, trees) is graph search.',sim:'Sparse matrices and mesh structures decide solver speed.'},
 dbms:{rob:'Robots log sensor and run data that you later query.',sim:'Keep results from many runs in tables instead of folders of files.'},
 os:{rob:'ROS runs on Linux. Processes, topics and timing all rely on OS basics.',sim:'Heavy simulations need job scheduling and memory control on Linux machines.'},
 cn:{rob:'Robots talk over serial, CAN and Wi-Fi. Latency affects control.',sim:'Remote clusters run big simulation jobs over SSH.'},
 digital:{rob:'Motor drivers, encoders and microcontroller timers are digital electronics.',sim:'Circuit and control simulation uses the same gate and signal ideas.'},
 comm:{rob:'A demo video and a clear README decide whether anyone looks at your build.',sim:'Engineering reports are judged on assumptions and clarity.'},
 web:{rob:'A browser dashboard can show live robot status.',sim:'Interactive result viewers are web pages.'}
};
Object.keys(EXTRA).forEach(function(id){Object.keys(EXTRA[id]).forEach(function(r){SUBJ[id].uses[r]=EXTRA[id][r];});});

/* ---------- New subjects (software side) ---------- */
SUBJ.ai={short:'AI',name:'Artificial Intelligence',topics:'Search, knowledge, planning, agents',re:/artificial intelligence|\bai\b/,
 uses:{ml:'Search, heuristics and agents are the foundation under modern ML systems.',rob:'Planning and decision-making for robots use AI search.',data:'Rules and learned decisions power recommendations and automation.'},
 gen:'Search and reasoning ideas show up in games, planning tools and assistants.'};
SUBJ.ml={short:'ML',name:'Machine Learning',topics:'Regression, classification, clustering, evaluation',re:/machine learning|pattern recognition|soft computing/,
 uses:{ml:'This is the core of the role. Build each model once on a small dataset before reaching for a library.',data:'Predictive models turn analysis into forecasts and rankings.',sec:'Spam, fraud and intrusion detection are classification problems.',rob:'Learned perception and control start from these models.'},
 gen:'Models learn patterns from past data. Useful wherever you have history and a decision to make.'};
SUBJ.dl={short:'Deep Learning',name:'Deep Learning, NLP & Vision',topics:'Neural nets, CNNs, transformers, language and image tasks',re:/deep learning|natural language|\bnlp\b|computer vision|reinforcement|generative|neural/,
 uses:{ml:'Most current ML job listings ask for this: PyTorch, CNNs, transformers.',rob:'Cameras and perception in robots rely on CNNs.',sec:'Deep models detect malware, phishing text and deepfakes.',web:'Chatbots and image features in apps call these models through APIs.'},
 gen:'Neural networks handle images, text and sound. Best learned through small projects.'};
SUBJ.bigdata={short:'Big Data',name:'Big Data, Mining & Analytics',topics:'Spark, data mining, warehousing, visualisation',re:/big data|data analytic|data visuali|business intelligence|data warehous|time series|data science|data mining/,
 uses:{data:'Analyst and BI roles live here: warehouses, dashboards and pipelines.',ml:'Training data comes from pipelines like these.',web:'Large apps need analytics on usage logs.',sim:'Large simulation runs produce data you must summarise and chart.'},
 gen:'Large datasets need tools that clean, store and summarise them.'};
SUBJ.cloud={short:'Cloud',name:'Cloud, Distributed Systems & DevOps',topics:'VMs, containers, scaling, CI/CD',re:/cloud|distributed (system|comput)|devops|virtuali[sz]ation|parallel (comput|process)|high performance/,
 uses:{web:'Deploying and scaling apps is cloud and DevOps work.',ml:'Training and serving models happens on cloud GPUs and containers.',sec:'Cloud misconfiguration is a leading cause of breaches.',data:'Warehouses and pipelines run in the cloud.',iot:'Device data lands on cloud platforms.'},
 gen:'Running software across many machines. Deployment skills carry over to any software role.'};
SUBJ.infosec={short:'InfoSec',name:'Information Security & Cryptography',topics:'Ciphers, hashing, attacks, blockchain basics',re:/security|cryptograph|blockchain|forensic|ethical hacking/,
 uses:{sec:'This is the core subject. Pair it with hands-on labs, not only theory.',web:'Login, sessions and HTTPS are applied security.',iot:'Connected devices need secure boot and encrypted links.',data:'Data privacy and access control matter in every analytics job.',ml:'Adversarial attacks and model privacy are active research areas.'},
 gen:'Protecting data and systems from misuse. A useful habit in any technical role.'};
SUBJ.se={short:'Software Eng',name:'Software Engineering',topics:'SDLC, requirements, UML, testing, agile',re:/software engineering|software project|software testing|software design|agile|requirement engineering|\buml\b/,
 uses:{web:'Teams ship with tickets, reviews, tests and sprints. This is how internships work.',ml:'ML projects fail without version control, tests and clear requirements.',sec:'Secure design and testing find bugs before attackers do.',data:'Product roles write requirements and measure what shipped.',rob:'Robot software needs tests and clear interfaces between parts.'},
 gen:'How teams plan, build and test software together.'};
SUBJ.toc={short:'TOC & Compilers',name:'Theory of Computation & Compilers',topics:'Automata, grammars, parsing, code generation',re:/theory of computation|automata|compiler|formal language/,
 uses:{web:'Linters, bundlers and template engines parse and transform code.',sec:'Parsers and regular expressions are where many injection bugs hide.',ml:'Tokenisers and grammars appear in NLP pipelines.'},
 gen:'What computers can and cannot compute, and how code becomes machine instructions.'};
SUBJ.mobile={short:'Mobile Dev',name:'Mobile Application Development',topics:'Android, activities, layouts, APIs',re:/mobile (app|computing)|android|\bios\b|flutter|app development/,
 uses:{web:'Mobile apps call the same APIs as websites. Many teams need both.',iot:'Phones are the usual remote control and display for devices.',data:'Mobile analytics shape product decisions.'},
 gen:'Building apps for phones. Good proof of work in any software role.'};
SUBJ.graphics={short:'Graphics & HCI',name:'Computer Graphics & HCI',topics:'Rendering, transforms, animation, interface design',re:/computer graphics|multimedia|animation|\bgames?\b|human computer|\bhci\b/,
 uses:{web:'Canvas, WebGL and good interface design all start here.',ml:'Rendering and vision pipelines share the same math.',data:'Good charts follow interface and perception rules.',sim:'Visualising results needs the same transform and rendering ideas.'},
 gen:'How images are drawn and how people use interfaces.'};
SUBJ.iot={short:'Embedded & IoT',name:'Embedded Systems & IoT',topics:'Microcontrollers, sensors, protocols, edge devices',re:/internet of things|\biot\b|embedded|sensor/,
 uses:{iot:'This is the role. Build every concept on a real board.',rob:'Robot controllers are embedded systems.',sec:'IoT devices are a major attack surface.',data:'Sensor streams are a growing data source.',web:'Device dashboards are web apps.'},
 gen:'Small computers that read sensors and control things.'};
SUBJ.project={short:'Project',name:'Projects & Internships',topics:'Major project, seminar, industry training',re:/project|internship|seminar|dissertation|thesis|industrial training|viva/,
 uses:{web:'Make your project the portfolio piece: live link, README, demo video.',ml:'A project with a clean notebook and a results note beats another certificate.',sec:'Publish a write-up of what you broke and how you fixed it.',data:'Frame the project around a question and a decision.',iot:'Bring a working device and a wiring diagram to the viva.',rob:'A moving demo with a short video is the best proof.',sim:'Show a result checked against a hand calculation.'},
 gen:'Your best chance to show finished work. Plan it around the role you want.'};

/* ---------- New subjects (electronics, electrical, mechanical, civil, business) ---------- */
SUBJ.em={short:'Electromagnetics',name:'Electromagnetics & Antennas',topics:'Fields, waves, transmission lines, antennas, microwaves',re:/electromagnetic|antenna|wave propagation|microwave|transmission line|field theory/,
 uses:{iot:'Antenna and RF behaviour decide range and reliability of wireless devices.',sec:'RF analysis underlies wireless attacks such as jamming and sniffing.',sim:'Field problems are solved with the same numerical methods as structures.'},
 gen:'How fields and waves carry energy and signals.'};
SUBJ.dsp={short:'DSP',name:'Signals, DSP & Image Processing',topics:'Fourier, filters, sampling, image operations',re:/signal|image processing/,
 uses:{iot:'Filtering noisy sensor data is DSP.',ml:'Audio and image features start with Fourier transforms and filters.',rob:'Sensor filtering and vision pipelines use DSP.',data:'Time-series smoothing uses filter ideas.',sec:'Signal analysis helps in side-channel and radio work.'},
 gen:'Analysing and cleaning signals such as sound, images and sensor data.'};
SUBJ.ctrl={short:'Control',name:'Control Systems & Instrumentation',topics:'Feedback, PID, stability, sensors, measurement',re:/control (system|engineering)|automatic control|process control|\bpid\b|instrumentation/,
 uses:{rob:'PID loops keep robot joints and wheels where you tell them to be.',iot:'Closed-loop control is how smart thermostats and drones behave.',sim:'Block diagrams and transfer functions are simulated before hardware is built.',ml:'Reinforcement learning is control with learning added.'},
 gen:'Using feedback to keep a system on target.'};
SUBJ.vlsi={short:'VLSI',name:'VLSI & Semiconductor Devices',topics:'MOSFETs, CMOS, ICs, FPGA design',re:/vlsi|cmos|\bfpga\b|semiconductor|device physics|integrated circuit|\bic design|solid state/,
 uses:{iot:'Chip choice, power and speed limits come from this subject.',ml:'Accelerator chips for ML are VLSI designs.',sec:'Hardware security and fault attacks depend on circuit-level knowledge.'},
 gen:'How chips are built from transistors.'};
SUBJ.power={short:'Power & Energy',name:'Power Systems, Machines & Energy',topics:'Machines, drives, grids, power electronics, renewables',re:/power (system|electronic)|electrical machine|electric (drive|machine|vehicle)|transformer|switchgear|protection|renewable|high voltage|smart grid|energy|power transmission|\bfacts\b|flexible ac|distribution|\bmotor/,
 uses:{rob:'Motors and drives are what make robots move.',iot:'Battery, power conversion and energy harvesting limit device life.',sim:'Power systems are studied through simulation before they are built.',data:'Smart meters and grids produce large time-series datasets.'},
 gen:'Generating, moving and converting electrical energy.'};
SUBJ.wireless={short:'Wireless Comm',name:'Communication Systems & Wireless',topics:'Modulation, coding, antennas, mobile and satellite links',re:/communication systems?|digital communication|analog communication|wireless|mobile communication|information theory|satellite|radar|optical (fib|comm)|telecom/,
 uses:{iot:'LoRa, Wi-Fi, Bluetooth and cellular are how devices reach the internet.',sec:'Wireless protocols are attacked and defended at this layer.',ml:'Signal classification and channel prediction are ML problems.'},
 gen:'How information travels over radio, cable and fibre.'};
SUBJ.thermo={short:'Thermo & Fluids',name:'Thermodynamics, Fluids & Heat',topics:'Energy, fluid flow, heat transfer, engines',re:/thermodynamic|heat (and|&) mass|heat transfer|fluid|hydraulic|ic engine|refrigerat|turbo|combustion|gas dynamics|boiler|power plant/,
 uses:{sim:'CFD and thermal simulation start from these equations. Check results against hand calculations.',rob:'Heat limits motors and batteries in robots.',data:'Sensor data from engines and plants is analysed with these models.'},
 gen:'How energy and fluids behave. Foundation for simulation and design work.'};
SUBJ.mech={short:'Mechanics',name:'Mechanics & Machine Design',topics:'Statics, strength of materials, kinematics, machine elements',re:/engineering mechanics|strength of materials|solid mechanics|mechanics of (solids|materials)|theory of machines|kinematics|dynamics|machine design|vibration|machine elements|material science|engineering materials|mechanics|automobile/,
 uses:{rob:'Links, joints, torque and gears are machine design. Your arm has to carry its own weight.',sim:'FEA checks stress and deflection. You need the hand method to trust the result.',iot:'Enclosures and mounts need strength and vibration checks.'},
 gen:'Forces, stresses and motion in machines and structures.'};
SUBJ.mfg={short:'Manufacturing',name:'Manufacturing & Industrial Engineering',topics:'Processes, metrology, quality, operations research',re:/manufactur|production|industrial engineering|metrology|workshop|welding|machining|operations research|quality|supply chain|\blean\b/,
 uses:{rob:'Robots live in factories. Process knowledge tells you what to automate.',data:'Quality control and operations research are data problems.',sim:'Process simulation and tolerance analysis come from this subject.'},
 gen:'How products are made, measured and scheduled.'};
SUBJ.cad={short:'CAD & FEA',name:'CAD, Drawing & FEA',topics:'Drawing, 3D modelling, CAD/CAM, finite elements, BIM',re:/engineering graphics|engineering drawing|machine drawing|\bcad\b|finite element|\bfea\b|\bfem\b|geometric model|\bbim\b|autocad/,
 uses:{sim:'Your core tool: model the part, mesh it, run it, check it.',rob:'You design the arm in CAD before printing or cutting it.',iot:'Enclosures and mounts start as CAD models.',web:'Three.js and WebGL show CAD-style models in browsers.'},
 gen:'Drawing and modelling parts in software before building them.'};
SUBJ.mechatronics={short:'Robotics',name:'Mechatronics, Robotics & Automation',topics:'Sensors, actuators, PLCs, robot arms, automation',re:/mechatronic|robot|industrial automation|\bplc\b/,
 uses:{rob:'This is the role. Build one real joint before designing the whole arm.',iot:'Actuators and sensors under software control.',ml:'Perception and control for robots use ML.'},
 gen:'Combining mechanics, electronics and software.'};
SUBJ.struct={short:'Structures',name:'Structures & Concrete',topics:'Structural analysis, RCC and steel design, materials, earthquake',re:/structur|concrete|\brcc\b|\bsteel\b|building (material|construction)|prestress|bridge|earthquake|foundation/,
 uses:{sim:'Structural analysis software automates the matrix method you learn by hand.',data:'Sensors on buildings and bridges produce health-monitoring data.'},
 gen:'How buildings and bridges carry loads.'};
SUBJ.geo={short:'Geo & Surveying',name:'Geotechnical, Surveying & Water',topics:'Soil, surveying, transport, GIS, hydrology',re:/geotechnical|soil|surveying|transportation|highway|pavement|remote sensing|\bgis\b|geology|water resources|irrigation|hydrolog/,
 uses:{data:'GIS and remote sensing are data analysis on maps.',sim:'Flow and settlement modelling uses numerical simulation.',iot:'Field sensors collect soil, water and weather data.',ml:'Satellite imagery classification is a computer-vision problem.'},
 gen:'Soil, land, roads and water from the ground up.'};
SUBJ.cmgmt={short:'Construction & Env',name:'Construction & Environmental Engineering',topics:'Planning, estimation, costing, environmental impact',re:/construction (management|planning)|estimat|costing|quantity survey|project planning|environmental|\bevs\b|waste|sanitation|air pollution/,
 uses:{data:'Cost and schedule data drive project decisions.',sim:'BIM and scheduling tools model projects before construction.'},
 gen:'Planning and costing projects and managing their environmental impact.'};
SUBJ.chem={short:'Chemistry',name:'Chemistry',topics:'Bonding, materials, electrochemistry, polymers',re:/chemistry|chemical|polymer|corrosion/,
 uses:{iot:'Batteries and sensors depend on electrochemistry.'},
 gen:'Rarely used directly in this role. Material and battery knowledge matters if you move toward hardware or energy.'};
SUBJ.biz={short:'Business',name:'Business, Accounting & Management',topics:'Accounting, management, economics, e-commerce',re:/financial accounting|accounting|principles of management|business (economics|communication|environment)|marketing|entrepreneur|e-commerce|managerial|organi[sz]ational/,
 uses:{data:'Product and analyst roles need to read financial and business metrics.',web:'E-commerce sites are business processes first, then code.'},
 gen:'How organisations run and measure themselves. Valuable for product and startup work.'};

/* Matching order matters: the first rule that fits a subject line wins */
ORDER=['dl','ml','ai','bigdata','web','oop','python','mobile','cloud','infosec','se','toc','graphics','wireless','dsp','vlsi','power','em','ctrl','mechatronics','iot','discrete','ds','linalg','prob','calc','thermo','physics','mech','struct','geo','cmgmt','mfg','cad','dbms','os','cn','digital','biz','comm','chem','project','cprog'];

/* ---------- Bridge skills and projects for the two new roles ---------- */
GAPS.rob=[
 {n:'Git and Python scripting',why:'Version history is how you recover when a build breaks. Python is the quickest way to test ideas.',from:['python','cprog'],lvl:1},
 {n:'CAD basics (FreeCAD or Fusion)',why:'You design the part before you cut or print it. Drawing class rarely covers 3D modelling.',from:['cad','mech'],lvl:1},
 {n:'Arduino or ESP32 with motors and sensors',why:'Your C course becomes spinning shafts within an hour.',from:['digital','iot'],lvl:1},
 {n:'Kinematics in code',why:'Turn joint angles into a position, and back. Uses matrices you already study.',from:['linalg','mech','calc'],lvl:2},
 {n:'PID control tuning',why:'The loop that keeps a joint where you asked. Tuning it by hand teaches more than the equations.',from:['ctrl','calc'],lvl:2},
 {n:'Motor drivers and actuators',why:'A microcontroller pin cannot drive a motor. You need drivers, power rails and protection.',from:['power','digital'],lvl:2},
 {n:'ROS 2 basics',why:'The common framework for robot software. Runs on Linux and uses Python or C++.',from:['python','os','cn'],lvl:3},
 {n:'Computer vision basics (OpenCV)',why:'Lets a robot find an object instead of being told where it is.',from:['linalg','dsp','python'],lvl:3}];
PLAN.rob={capstone:'Pick-and-Place Arm',
 weekend:{title:'Servo Sweep',brief:'Control one servo from a potentiometer on an Arduino or ESP32, and log the angle over serial.'},
 weeks:[
  {t:'Model the arm',tasks:['Sketch a 2-link arm and list its parts','Model both links in FreeCAD or Fusion','Estimate the torque needed at the first joint'],ship:'A CAD model and a parts list.',from:['cad','mech']},
  {t:'Drive each joint',tasks:['Wire two servos or motors to the board','Write code that moves each joint to a set angle','Add limits so it cannot hit its own frame'],ship:'Both joints moving on command.',from:['digital','power','iot']},
  {t:'Control it',tasks:['Add an encoder or potentiometer feedback','Implement a PID loop for one joint','Log the response and tune the gains'],ship:'A step-response plot before and after tuning.',from:['ctrl','calc']},
  {t:'Reach a target',tasks:['Write inverse kinematics for the 2-link arm in Python','Simulate it, then run it on the arm','Record a 60-second demo and write the README'],ship:'A demo video of the arm reaching a point.',from:['linalg','mech','python']}]};

GAPS.sim=[
 {n:'Git and Python with NumPy',why:'Scripts make your calculations repeatable and easy to share.',from:['python','calc'],lvl:1},
 {n:'CAD or BIM basics',why:'Every simulation starts from a model. Free tools are enough to begin.',from:['cad','struct'],lvl:1},
 {n:'Engineering maths in code',why:'Solve a differential equation and a linear system numerically before using a solver.',from:['calc','linalg'],lvl:1},
 {n:'Matrix method and finite element intuition',why:'A structure becomes a large matrix equation. Seeing it once makes solver output less mysterious.',from:['mech','linalg','calc'],lvl:2},
 {n:'Meshing and a free solver',why:'FreeCAD FEM or OpenFOAM let you run a real simulation without a licence.',from:['thermo','mech','cad'],lvl:2},
 {n:'Validating results against theory',why:'Check each simulation against a hand calculation. This is what employers test.',from:['mech','struct','thermo'],lvl:2},
 {n:'Automating runs with scripts',why:'Sweep a parameter and compare many runs without clicking each one.',from:['python','os'],lvl:3},
 {n:'Writing a technical report',why:'State assumptions, show the error, explain the limits.',from:['comm'],lvl:3}];
PLAN.sim={capstone:'Beam and Truss Analyzer',
 weekend:{title:'Beam Deflection Calculator',brief:'A Python script that gives deflection and bending moment of a simply supported beam, plotted against your hand calculation.'},
 weeks:[
  {t:'Hand calculations first',tasks:['Pick one beam and one small truss','Solve both by hand with a clear sketch','Write down every assumption'],ship:'Two hand solutions with assumptions listed.',from:['mech','struct']},
  {t:'Code the method',tasks:['Write a NumPy solver for the beam','Write the matrix method for the truss','Compare both to your hand results'],ship:'A script that matches the hand answers.',from:['linalg','calc','python']},
  {t:'Simulate the same parts',tasks:['Model the beam in FreeCAD or similar','Mesh it and run a free solver','Compare stress and deflection with your code'],ship:'A comparison table of hand, code and solver.',from:['cad','mech','thermo']},
  {t:'Report it',tasks:['Write a two-page report with an error table','Explain where and why the methods differ','Push code and report to GitHub'],ship:'A public report you can link on a resume.',from:['comm']}]};

/* ---------- Wider matching for BCA specialisation subjects ---------- */
SUBJ.web.re=/web|html|internet prog|javascript|front[- ]?end|back[- ]?end|full[- ]?stack|react|node\.?js/;
SUBJ.graphics.re=/computer graphics|multimedia|animation|\bgames?\b|gaming|human computer|\bhci\b|\bux\b|ui and ux|user (interface|experience)|interaction design|video|audio|\b3d\b|texturing|rendering|shader|augmented|virtual reality|\bvr\b|motion capture|rigging|storytelling/;
SUBJ.infosec.re=/security|cryptograph|blockchain|forensic|ethical hacking|malware|penetration|vulnerab|incident response|intrusion|threat|secure (software|coding)/;
SUBJ.cloud.re=/cloud|distributed (system|comput)|devops|virtuali[sz]ation|parallel (comput|process)|high performance|serverless|kubernetes|container|microservice|site reliability|infrastructure as code|\bsre\b|edge (and fog )?computing|fog computing|ci\/cd/;
SUBJ.comm.re=/english|communicat|professional|soft skill|technical writing|ethic|presentation|research methodology|report writing|cyber law/;

/* ---------- Two more roles: Cloud & DevOps, Game & Creative Tech ---------- */
ROLES.cloud={name:'Cloud & DevOps',short:'cloud'};
ROLES.game={name:'Game & Creative Tech',short:'game'};

var ROLE_TXT={
 cloud:{
  web:'Every deployed website runs on a cloud or a server. Knowing how it gets there is the DevOps half of web work.',
  oop:'Infrastructure tools and cloud SDKs are used through code. Clean modules make your scripts reusable.',
  python:'Python is the common glue language for cloud automation, scripts and serverless functions.',
  discrete:'Dependency graphs and boolean rules sit under build pipelines and access policies.',
  linalg:'Rarely used directly. It matters if you later run machine learning workloads on cloud GPUs.',
  prob:'Uptime targets, error rates and capacity planning are statistics on logs and metrics.',
  calc:'Rarely used directly. Rates and growth explain how cost and load climb with traffic.',
  physics:'Rarely used directly. Power, cooling and latency limits explain why data centres are built as they are.',
  ds:'Queues, caches and hash rings are the data structures behind scalable services.',
  dbms:'Managed databases are one of the most used cloud services. Backups and replication are part of the job.',
  os:'Containers and virtual machines are built from OS features. Processes, memory and permissions are daily work.',
  cn:'DNS, load balancers, firewalls and subnets are applied networking. Most cloud outages trace back here.',
  digital:'Rarely used directly. It explains what a CPU, memory and disk are when you pick an instance size.',
  comm:'Runbooks, incident notes and architecture diagrams are how a team stays calm during an outage.',
  cprog:'Rarely used directly. Understanding memory and processes helps when a service leaks or crashes.',
  se:'Pipelines, code review and tests are software engineering practice turned into automation.',
  infosec:'Identity, secrets and network rules are the first line of cloud defence.',
  ai:'Rarely used directly. Cloud platforms offer ready-made AI services you can call.',
  ml:'Training and serving models on cloud GPUs is a growing DevOps specialty (MLOps).',
  cloud:'This is the role. Build every concept once on a free tier before reading the theory.',
  bigdata:'Data pipelines and warehouses run on the cloud. You provision and monitor them.',
  mobile:'Mobile apps need a cloud back end for logins, storage and push notifications.',
  iot:'Device fleets send data to cloud platforms that you secure and scale.',
  project:'Show a live deployment with a pipeline and a diagram. That beats a certificate.'},
 game:{
  web:'Browser games and game portfolios are web pages. Canvas and WebGL are the entry point.',
  oop:'Game objects, components and entities are object oriented design. Engines are built on it.',
  python:'Python is used for tools, level generation and quick prototypes around a game.',
  discrete:'Pathfinding graphs, state machines and procedural rules are discrete maths in play.',
  linalg:'Every move, rotation and camera is a vector or matrix. This is the maths behind 3D games.',
  prob:'Loot tables, spawn rates and balance tuning all use probability.',
  calc:'Smooth motion, easing and physics come from derivatives and integration.',
  physics:'Gravity, collisions and projectiles are physics. Games simulate it frame by frame.',
  ds:'Spatial grids, priority queues and object pools keep a game running at 60 frames a second.',
  dbms:'Player accounts, saves and leaderboards are stored in databases.',
  os:'Memory, threads and file systems affect load times and frame rate.',
  cn:'Multiplayer needs sockets, latency handling and sync. This subject is the foundation.',
  digital:'GPUs and consoles are hardware with real limits. Knowing them helps you optimise.',
  comm:'Pitching a game and writing clear patch notes matter as much as the code.',
  cprog:'C and C++ power most engines. Pointers and memory control give you speed.',
  se:'Version control, builds and bug tracking keep a game team from breaking each other.',
  infosec:'Cheating and account theft are real problems for online games.',
  ai:'Enemy behaviour, pathfinding and procedural content use game AI.',
  ml:'Learned opponents and procedural art are a fast-growing area.',
  cloud:'Game servers and live updates run on cloud infrastructure.',
  bigdata:'Studios analyse player behaviour to find where people quit.',
  graphics:'This is the role. Rendering, animation and interface design are the craft.',
  mobile:'Most games played today are on phones. Touch controls and small screens shape design.',
  iot:'Rarely used directly. Controllers and sensors are an input channel for creative projects.',
  project:'A finished, playable game with a trailer is the best portfolio piece you can have.'}
};
Object.keys(ROLE_TXT).forEach(function(r){Object.keys(ROLE_TXT[r]).forEach(function(id){if(SUBJ[id])SUBJ[id].uses[r]=ROLE_TXT[r][id];});});

GAPS.cloud=[
 {n:'Linux command line and Git',why:'Servers run Linux and teams share everything through Git. Your OS course explains why the commands behave as they do.',from:['os','python','cprog'],lvl:1},
 {n:'Networking in practice (DNS, ports, HTTP)',why:'Trace a request from browser to server with real tools. Most cloud problems are networking problems.',from:['cn'],lvl:1},
 {n:'Docker containers',why:'Package an app so it runs the same everywhere. The basic unit of modern deployment.',from:['os','cloud','python'],lvl:2},
 {n:'One public cloud (free tier)',why:'Pick AWS, Google Cloud or Azure and learn compute, storage and billing alerts by using them.',from:['cloud','cn'],lvl:2},
 {n:'CI/CD pipelines with GitHub Actions',why:'Tests and deployment that run on every push. This is where software engineering meets operations.',from:['se','oop'],lvl:2},
 {n:'Infrastructure as code (Terraform)',why:'Describe servers in files so they can be rebuilt in minutes instead of clicked together.',from:['cloud','python'],lvl:3},
 {n:'Monitoring and logging',why:'You cannot fix what you cannot see. Dashboards and alerts show a problem before users report it.',from:['os','dbms','prob'],lvl:3},
 {n:'Cloud security basics (IAM and secrets)',why:'Least-privilege access and kept-out secrets prevent the most common cloud breaches.',from:['infosec','cloud'],lvl:3}];
PLAN.cloud={capstone:'Auto-Deploy Pipeline',
 weekend:{title:'Containerised Hello API',brief:'Write a tiny web API and run it inside a Docker container on your laptop.'},
 weeks:[
  {t:'Containerise an app',tasks:['Write a small API in Python or Node','Write a Dockerfile and run it locally','Push the image to Docker Hub'],ship:'A public image that runs with one command.',from:['python','os','web']},
  {t:'Put it on the cloud',tasks:['Create a free-tier account and set a budget alert','Run the container on a small VM or a managed service','Open it to the internet with a public URL'],ship:'A live URL served from the cloud.',from:['cloud','cn']},
  {t:'Automate deployment',tasks:['Create a GitHub Actions workflow that runs tests','Build and push the image on every push','Deploy the new image automatically'],ship:'Push to main and watch it go live without touching the server.',from:['se','os']},
  {t:'Watch and secure it',tasks:['Add a health check and basic logs','Set an alert for downtime or errors','Close open ports and keep secrets out of the repo'],ship:'A short runbook and an architecture diagram in the README.',from:['infosec','comm','dbms']}]};

GAPS.game=[
 {n:'Git and a game engine editor',why:'Unity or Godot are free. Version control saves you when an experiment breaks the project.',from:['oop','cprog'],lvl:1},
 {n:'Engine scripting (C# or GDScript)',why:'Your programming course carries over. Learn how objects, scenes and signals work in an engine.',from:['oop','cprog','python'],lvl:1},
 {n:'Game loop, input and physics',why:'Update, draw, repeat. Gravity and collisions come from the maths and physics you already study.',from:['physics','calc','linalg'],lvl:2},
 {n:'Art and animation basics',why:'Sprites, rigging and a consistent look make a small game feel finished.',from:['graphics'],lvl:2},
 {n:'Game AI: pathfinding and state machines',why:'Enemies that chase and give up use graph search and finite states from your theory classes.',from:['ds','discrete','ai'],lvl:2},
 {n:'Optimisation and profiling',why:'Find what drops the frame rate and fix it. Data structures and memory knowledge pay off here.',from:['ds','os','cprog'],lvl:3},
 {n:'Sound, interface and game feel',why:'Screen shake, sound cues and clear menus separate a prototype from a game people finish.',from:['graphics','comm'],lvl:3},
 {n:'Shipping a build',why:'Export, test on another machine and publish a page with screenshots and a short trailer.',from:['comm','project'],lvl:3}];
PLAN.game={capstone:'Arcade Survival Game',
 weekend:{title:'Bouncing Ball Sandbox',brief:'A ball that bounces off walls under gravity, built in Godot or Unity.'},
 weeks:[
  {t:'Core loop',tasks:['Create a project and put it on GitHub','Move a player with keyboard or touch input','Add a score and a lose condition'],ship:'A playable grey-box prototype.',from:['oop','cprog','graphics']},
  {t:'Make it feel real',tasks:['Add gravity, collisions and a jump','Use vectors for movement and aiming','Add one animated sprite or model'],ship:'Movement that feels responsive.',from:['physics','linalg','calc']},
  {t:'Add opposition',tasks:['Add enemies that chase using simple pathfinding','Make difficulty grow over time','Add sound effects and a start screen'],ship:'A game with a goal and rising challenge.',from:['ds','discrete','ai']},
  {t:'Ship it',tasks:['Fix the three worst bugs found by friends playing it','Export a web or desktop build','Publish on itch.io with screenshots and a 30-second trailer'],ship:'A public game page with a link to play.',from:['comm','project']}]};

/* Semester-by-semester roadmap: what to focus on, build and apply for. */
var ROADMAP={
 1:{f:'Programming basics, maths and the habit of regular practice.',b:'A small command-line tool or calculator you actually use.',a:'Join one club or community; start a GitHub account.'},
 2:{f:'Data structures basics and clean problem solving.',b:'A mini project with a README, pushed to GitHub.',a:'Solve easy practice problems weekly; try a first hackathon as a team member.'},
 3:{f:'Core subjects of your branch: databases, OS or circuits, depending on your path.',b:'A project that stores real data and has a simple interface.',a:'Apply to college tech teams and open-source starter issues.'},
 4:{f:'Algorithms, networks and the first role-specific skills.',b:'Your weekend project for the target role, finished and public.',a:'Build a one-page resume; look for a summer mini-internship or a virtual programme.'},
 5:{f:'Depth in your chosen role with bridge skills ticked off.',b:'The four-week capstone for your role.',a:'Apply for summer internships; ask a senior for a resume review.'},
 6:{f:'Specialisation electives and real-world tools.',b:'A second project that uses a different tool or dataset.',a:'Internship season: apply widely, practise interviews, collect one referral.'},
 7:{f:'Placement preparation and one deep portfolio project.',b:'A polished flagship project with a demo video.',a:'Campus placements, off-campus applications and a tidy LinkedIn.'},
 8:{f:'Final-year project and interview readiness.',b:'Final project written up as a short case study.',a:'Offers, higher-study applications and a plan for the first 90 days.'}
};
var ROADMAP_BCA={
 5:{f:'Role depth plus the mini project most BCA schemes require.',b:'The four-week capstone, documented as a report.',a:'Apply for internships and MCA or job-prep communities.'},
 6:{f:'Final-year project and placement preparation (three-year BCA ends here).',b:'A flagship project with a demo video.',a:'Campus drives, off-campus applications, and MCA entrance prep if you plan to study further.'}
};
