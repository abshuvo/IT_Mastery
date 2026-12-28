// The order is the syllabus. A review refers to earlier lesson numbers, not calendar dates.
const studyPlan = (() => {
  const days = [];
  function lesson(title, ids, task, check) {
    const notes = ids.split(' ').map(id => 'qb' + id);
    days.push({title, notes, task, check, count:10, quizMinutes:25, writingMinutes:30});
  }
  function review(title, from, count, task, check, writingMinutes = 35) {
    const quizMinutes = count === 40 ? 55 : count === 30 ? 45 : 35;
    days.push({title, from, count, task, check, quizMinutes, writingMinutes});
  }

  // 1 • Networking
  lesson('OSI ও TCP/IP', '2-1-q1 2-1-q2 2-1-q3 2-1-q4',
    'একটি ওয়েব অনুরোধ ব্রাউজার থেকে সার্ভারে যায়। OSI-এর সাত স্তর আঁকো। কোন স্তরে switch, router ও port কাজ করে দেখাও।',
    'উপর থেকে Application, Presentation, Session, Transport, Network, Data Link, Physical। TCP port L4, router L3, সাধারণ Ethernet switch L2। নিচে নামলে data → segment → packet → frame → bits।');
  lesson('IPv4 ও subnet', '2-2-q11 2-2-q10 2-2-q3 2-2-q8',
    '192.168.8.0/24-কে চার ভাগ করো। দ্বিতীয় subnet-এর mask, network, usable range ও broadcast লেখো।',
    'দুই বিট ধার নিলে /26 বা 255.255.255.192। দ্বিতীয়টির network .64, usable .65–.126, broadcast .127। প্রতি ভাগে ৬২টি usable IP।');
  lesson('VLSM, NAT ও IPv6', '2-2-q4 2-2-q7 2-3-q4 2-3-q1',
    '10.0.0.0/24 থেকে ১০০, ৫০ ও ২০ host-এর তিনটি LAN বানাও। এক public IP ভাগ করতে কী লাগবে?',
    'বড় থেকে ছোট সাজালে 10.0.0.0/25, 10.0.0.128/26, 10.0.0.192/27। PAT-এ translated port দিয়ে session আলাদা হয়। IPv6 unique local address চেনার সূত্র fc00::/7।');
  lesson('DHCP, DNS ও শাখার সংযোগ', '2-3-q5 2-3-q6 2-3-q7 2-10-q1',
    'শাখার PC থেকে server-এর IP-তে পৌঁছানো যায়, নাম দিয়ে যায় না। সম্ভাব্য কারণ ও যাচাইয়ের ক্রম লেখো।',
    'DNS সন্দেহ করো। Client-এর DNS ঠিকানা, resolver-এর উত্তর ও প্রত্যাশিত record মিলিয়ে দেখো। নাম ঠিক থাকলে service ও port যাচাই করো। Ping সফল হলেই application চলছে বলা যায় না।');
  lesson('TCP, UDP ও port', '2-7-q1 2-7-q2 2-7-q4 2-3-q8',
    'TCP handshake আঁকো। টাকা পাঠানোর অনুরোধ আর live voice-এ transport-এর চাহিদা আলাদা কেন?',
    'SYN → SYN-ACK → ACK। নির্ভরযোগ্য ক্রমের জন্য TCP, কম দেরির voice-এ প্রায়ই UDP। TCP একাই দ্বৈত লেনদেন ঠেকায় না। DNS 53, HTTPS 443, SSH 22।');
  lesson('Switch, VLAN ও routing', '2-6-q1 2-6-q3 2-6-q4 2-9-q2',
    'দুই বিভাগকে আলাদা VLAN-এ রেখে star topology আঁকো। অতিরিক্ত switch link থাকলে STP কেন? RIP ও OSPF তুলনা করো।',
    'কেন্দ্রীয় switch, দুই VLAN, inter-VLAN routing ও policy দেখাও। STP Layer 2 loop আটকায়। RIP hop count, OSPF link cost ও Dijkstra ব্যবহার করে।');
  review('সপ্তাহ ১ · নেটওয়ার্ক', [1,2,3,4,5,6],20,
    '172.16.5.142/28-এর network ও broadcast বের করো। Gateway চলে কিন্তু server চলে না, এমন তিনটি কারণ লেখো।',
    'Network .128, broadcast .143, host .129–.142। Route, firewall policy ও server/service-এর অবস্থা আলাদাভাবে যাচাই করো।');

  // 2 • Database and SQL
  lesson('ER diagram ও key', '7-1-q6 7-1-q10 7-1-q11 7-2-q2',
    'এক গ্রাহকের একাধিক account এবং এক account-এর একাধিক মালিক থাকতে পারে। ER diagram থেকে তিনটি table বানাও।',
    'Customer(id), Account(id), Ownership(customer_id, account_id)। মাঝের table-এ দুটি foreign key ও জোড়াটি primary key। M:N-কে দুটি 1:N সম্পর্কে ভাঙো।');
  lesson('SQL filtering ও aggregate', '7-1-q3 7-2-q3 7-2-q4 7-2-q6',
    'Accounts(branch, balance, status) থেকে active account-এর মোট balance ১০ লাখের বেশি এমন শাখা বড় থেকে ছোট সাজাও।',
    "SELECT branch, SUM(balance) AS total FROM Accounts WHERE status='active' GROUP BY branch HAVING SUM(balance)>1000000 ORDER BY total DESC");
  lesson('JOIN ও subquery', '7-2-q5 7-2-q8 7-2-q9 7-2-q7',
    'Employees(name, dept, salary) থেকে নিজ বিভাগের গড়ের চেয়ে বেশি বেতন পাওয়া কর্মীদের নাম বের করো।',
    'SELECT e.name FROM Employees e WHERE e.salary > (SELECT AVG(t.salary) FROM Employees t WHERE t.dept=e.dept) । ভেতরের শর্ত বাদ দিলে পুরো প্রতিষ্ঠানের গড় আসবে।');
  lesson('Normalization', '7-3-q1 7-3-q2 7-3-q3 7-3-q5',
    'Enrollment(student, course, studentName, grade)-এ key (student, course)। student একাই নাম নির্ধারণ করে। কোন সমস্যা? কীভাবে ভাঙবে?',
    'Partial dependency, তাই 2NF লঙ্ঘিত। Student(student, studentName) ও Enrollment(student, course, grade) করো। 3NF-এ non-key attribute-এর transitive dependency-ও দেখো।');
  lesson('ACID, locking ও rollback', '7-4-q2 7-4-q3 7-4-q5 7-4-q6',
    'একই transaction-এ debit হলো, credit ব্যর্থ। কোন গুণটি জরুরি? পাশাপাশি চলা transaction-এর জন্য 2PL ব্যাখ্যা করো।',
    'Atomicity অনুযায়ী দুটোই সফল হবে অথবা rollback। 2PL-এর growing phase-এ lock নেওয়া, shrinking phase-এ ছাড়া হয়। প্রথম release-এর পর নতুন lock নয়। Deadlock তবু হতে পারে।');
  lesson('Index, NoSQL ও নিরাপদ SQL', '7-5-q1 7-5-q6 7-2-q13 7-2-q14',
    'অডিটরের read-only report-এ account number দিয়ে দ্রুত খোঁজার ব্যবস্থা করো। Access ও input-এর ঝুঁকি কীভাবে কমাবে?',
    'উপযুক্ত index, প্রয়োজনীয় column-এর view, শুধু SELECT অনুমতি ও parameter binding। Index পড়া দ্রুত করতে পারে, পরিবর্তনের সময় অতিরিক্ত খরচ লাগে।');
  review('সপ্তাহ ২ · SQL ও DBMS', [8,9,10,11,12,13],20,
    'Branches(id) ও Accounts(id, branch_id) থেকে শূন্য account-সহ প্রতি শাখার account সংখ্যা দেখাও। COUNT(*) কেন সমস্যা করবে?',
    'SELECT b.id, COUNT(a.id) FROM Branches b LEFT JOIN Accounts a ON a.branch_id=b.id GROUP BY b.id । COUNT(*) unmatched row-ও গুনে ফেলে।');

  // 3 • OS and administration
  lesson('Process ও thread', '1-6-q1 1-6-q2 1-6-q4 1-6-q5',
    'একই browser process-এর দুই thread কী ভাগ করে? I/O-এর অপেক্ষা থেকে CPU পাওয়া পর্যন্ত অবস্থাগুলো আঁকো।',
    'Code, data ও heap ভাগ হয়। Stack, register, program counter আলাদা। Running → Waiting → Ready → Running। I/O শেষ হলেই CPU নিশ্চিত হয় না।');
  lesson('CPU scheduling', '1-4-q2 1-4-q4 1-4-q3 1-4-q5',
    'একই সময়ে আসা A, B, C-এর burst ৬, ২, ৪ ms। দেওয়া ক্রমে FCFS ও non-preemptive SJF-এর গড় waiting time হিসাব করো।',
    'FCFS-এ ০, ৬, ৮ অর্থাৎ ১৪/৩ ms। SJF-এ B, C, A ক্রমে ০, ২, ৬ অর্থাৎ ৮/৩ ms। Gantt chart দিয়ে দেখাও।');
  lesson('Paging ও virtual memory', '1-1-q1 1-1-q2 1-1-q3 1-2-q1',
    '32-bit byte address এবং 4 KiB page হলে offset, page number ও single-level page table-এর আকার কত? Entry 4 bytes।',
    '4 KiB = 2¹² bytes। Offset ১২ bit, page number ২০ bit। সব virtual page-এর জন্য 2²⁰ × 4 bytes = 4 MiB।');
  lesson('Page fault ও replacement', '1-2-q2 1-2-q3 1-3-q1 1-3-q2',
    'তিনটি খালি frame-এ 1,2,3,1,4,1,2 চালিয়ে FIFO ও LRU-এর fault গুনো।',
    'FIFO-তে ৬, LRU-তে ৫। প্রথম ১ আবার পড়লে LRU-তে ১ সাম্প্রতিক হয়ে যায়। ৪ ঢোকাতে FIFO সরায় ১, LRU সরায় ২।');
  lesson('Deadlock ও synchronization', '1-5-q1 1-5-q3 1-5-q4 1-7-q4',
    'দুটি process উল্টো ক্রমে দুটি resource চায়। চক্র আঁকো, deadlock-এর শর্ত ও একটি প্রতিরোধ দেখাও।',
    'Mutual exclusion, hold and wait, no preemption, circular wait। সব process একই ক্রমে resource নিলে চক্র ভাঙে। Banker’s algorithm আগে safe state যাচাই করে।');
  lesson('Linux ও Windows প্রশাসন', '1-7-q11 1-7-q12 1-7-q13 2-gap-q1',
    'chmod 640 বুঝিয়ে লেখো। সার্ভারের disk, চলমান process এবং শাখার কেন্দ্রীয় user policy কীভাবে যাচাই করবে?',
    'Owner rw, group r, others কিছুই পাবে না। df -h দিয়ে জায়গা, du দিয়ে ব্যবহার, top দিয়ে process। AD-তে OU ও GPO দিয়ে policy প্রয়োগ করা যায়।');
  review('সপ্তাহ ৩ · OS ও Linux', [15,16,17,18,19,20],20,
    'A ও B-এর burst ৫ ও ৩, দুজনই সময় ০-তে এসেছে। Quantum ২ ধরে Round Robin-এর Gantt chart ও waiting time লেখো।',
    '০–২ A, ২–৪ B, ৪–৬ A, ৬–৭ B, ৭–৮ A। Waiting = completion − arrival − burst। A-এর ৩ ও B-এর ৪ একক।');

  // 4 • Programming and data structures
  lesson('OOP ও polymorphism', '11-q2 11-q3 11-q5 11-q8',
    'গাড়ি ও বাইকের ভাড়ার সূত্র আলাদা। একই fare(distance) call দিয়ে দুটো চালানোর class diagram আঁকো।',
    'Vehicle interface, Car ও Bike-এ নিজস্ব implementation। একই signature-এর overriding এবং runtime dispatch দেখাও। Overload-এ parameter list বদলায়।');
  lesson('C pointer ও memory', '15-1-q1 15-1-q7 15-1-q8 15-1-q9',
    'int a[]={4,9}, *p=a; এরপর int x=*p++; তারপর (*p)++; প্রতিটি statement শেষে x, p ও array-এর অবস্থা লেখো।',
    'প্রথমে x=4, p দ্বিতীয় element-এর ঠিকানায়। তারপর দ্বিতীয় মান বেড়ে 10 হয়। শেষে a={4,10}। *p++ মানে *(p++), আর (*p)++ pointed value বদলায়।');
  lesson('Recursion ও complexity', '11-q20 11-q14 11-q13 16-3-q2',
    'f(0) সঙ্গে সঙ্গে ফেরে। n>0 হলে f(n) দুবার f(n−1) ডাকে। f(3)-এ মোট call ও সর্বোচ্চ একসঙ্গে সক্রিয় call গুনো।',
    'স্তরভেদে ১+২+৪+৮ = ১৫টি call, এর মধ্যে ৮টি base case। একই সময়ে সর্বোচ্চ ৪টি। সময় Θ(2ⁿ), stack Θ(n)।');
  lesson('Sorting, list ও hash', '11-q11 11-q12 11-q16 11-q18',
    'বড় লেনদেনের তালিকায় নির্দিষ্ট ID খোঁজা এবং তারিখ অনুযায়ী stable sort করতে কী বেছে নেবে?',
    'ID-র জন্য hash table, ভালো বণ্টনে গড় O(1), collision সামলাতে হবে। Stable merge sort-এ O(n log n) সময়, array-এ সাধারণত O(n) অতিরিক্ত স্থান।');
  lesson('Stack, BST ও heap', '11-q15 11-q17 16-1-q3 16-2-q1',
    'BST-তে 8,3,10,1,6,14 বসিয়ে inorder ও preorder লেখো। এরপর 2 3 4 * + 5 − postfix হিসাব করো।',
    'Inorder 1,3,6,8,10,14। Preorder 8,3,1,6,10,14। Stack-এ 3×4=12, 2+12=14, 14−5=9।');
  lesson('Graph ও algorithm নির্বাচন', '11-q19 16-2-q3 16-2-q4 16-3-q1',
    'Unweighted ও non-negative weighted graph-এর shortest path আলাদা করো। ১, ৩, ৪ টাকার কয়েনে ৬ টাকা দিতে greedy কেন হারে?',
    'Unweighted-এ BFS, non-negative weight-এ Dijkstra। MST-এর লক্ষ্য মোট সংযোগ খরচ কমানো। Greedy নেয় ৪+১+১, সেরা ৩+৩।');
  review('সপ্তাহ ৪ · Code tracing', [22,23,24,25,26,27],20,
    'C-তে s=0; for(int i=1;i<=5;i++){ if(i%2==0) continue; s+=i; } হাতে trace করো। এরপর একটি loop আর recursion-এর space cost তুলনা করো।',
    'প্রতি ধাপে s = ১, ১, ৪, ৪, ৯। continue পরের iteration-এ যায়। এই loop-এ স্থির অতিরিক্ত স্থান। সাধারণ recursive call-এ গভীরতা অনুযায়ী stack লাগে।');

  // 5 • Bank security and web
  lesson('CIA, MFA ও access control', '4-1-q1 4-5-q2 4-5-q8 4-7-q4',
    'একজন teller কেন নিজের তৈরি বড় লেনদেন নিজেই অনুমোদন করতে পারবে না? দুটি factor ও audit trail দিয়ে flow আঁকো।',
    'পরিচয় যাচাইয়ে password ও possession factor। Role ও সীমা দেখে অনুমতি। Maker ও checker আলাদা ব্যক্তি। কাজের সময়, actor ও ফল log করো।');
  lesson('ডেটা সুরক্ষা ও পরিচয়', '4-2-q1 4-2-q6 4-2-q7 4-2-q11',
    'ব্যাংকের website-এর পরিচয়, পাঠানো নথির অখণ্ডতা ও গ্রাহকের password সংরক্ষণের জন্য আলাদা ব্যবস্থা লেখো।',
    'Website-এর certificate chain ও hostname যাচাই, নথির digital signature যাচাই, password-এর জন্য unique salt সহ প্রতিষ্ঠিত password hashing পদ্ধতি। গোপন তথ্য log করা এড়াও।');
  lesson('ঘটনা শনাক্ত ও পুনরুদ্ধার', '4-4-q4 4-4-q9 4-4-q13 4-6-q2',
    'একটি শাখায় সন্দেহজনক ইমেইলের পর ফাইল খোলা যাচ্ছে না। কর্মকর্তা হিসেবে প্রথম পদক্ষেপ থেকে সেবা ফেরানো পর্যন্ত লেখো।',
    'সংশ্লিষ্ট ডিভাইস বিচ্ছিন্ন, দায়িত্বপ্রাপ্ত দলকে জানানো, প্রমাণ সংরক্ষণ ও পরিধি যাচাই। অনুমোদিত প্রক্রিয়ায় কারণ দূর করে পরীক্ষিত backup থেকে restore, পর্যবেক্ষণ ও পর্যালোচনা।');
  lesson('Firewall, VPN ও Wi-Fi', '2-8-q1 2-8-q5 2-8-q6 4-8-q4',
    'শাখা ও বাসা থেকে কাজ করা কর্মীর জন্য দুই ধরনের VPN দেখাও। Firewall, IDS ও IPS-এর ভূমিকা আলাদা করো।',
    'শাখায় site-to-site, কর্মীর জন্য remote access ও MFA। Firewall নীতিভিত্তিক নিয়ন্ত্রণ করে, IDS সতর্ক করে, inline IPS অনুমোদিত নীতিতে traffic থামাতে পারে।');
  lesson('HTTP, HTTPS ও status code', '9-1-q3 9-1-q4 9-1-q5 9-1-q10',
    'Account তৈরি হয়েছে, processing বাকি, login হয়নি, অনুমতি নেই, অতিরিক্ত request এসেছে। প্রতিটির HTTP status ও কারণ লেখো।',
    '201 Created, 202 Accepted, 401 Unauthorized, 403 Forbidden, 429 Too Many Requests। HTTPS-এ TLS যোগাযোগ রক্ষা করে, user permission আলাদাভাবে যাচাই হয়।');
  lesson('Session ও web নিরাপত্তা', '9-2-q2 9-2-q3 4-4-q6 4-4-q8',
    'একটি banking application-এ query, session cookie ও টাকা পাঠানোর request কীভাবে সুরক্ষিত রাখবে?',
    'Parameterized query, server-side session expiry, Secure ও HttpOnly, উপযুক্ত SameSite, CSRF token এবং প্রতিটি লেনদেনে server-side authorization দেখাও।');
  review('সপ্তাহ ৫ · ব্যাংকিং কেস', [29,30,31,32,33,34],20,
    'কর্মী লগইন করতে পারছেন, কিন্তু অনুমোদিত report খুলতে গিয়ে 403 পাচ্ছেন। তিনটি যাচাই ও নিরাপদ সমাধান লেখো।',
    'প্রথমে সঠিক পরিচয় ও session, তারপর role ও resource policy, শেষে audit log মিলিয়ে দেখো। অনুমোদিত পরিবর্তনের পর retest করো। অপ্রয়োজনীয় admin access দেবে না।');

  // 6 • Systems, hardware and recovery
  lesson('Number system ও logic', '3-1-q1 3-1-q3 3-2-q2 3-4-q2',
    '৮ বিটে −১৩ লেখো। A + A′B সরল করো। শুধু NAND ব্যবহার করে NOT ও AND দেখাও।',
    '১৩ = 00001101, invert করে ১ যোগে 11110011। (A+A′)(A+B)=A+B। NOT A = A NAND A। A NAND B-এর ফলকে আবার invert করলে AND।');
  lesson('CPU, cache ও memory', '5-4-q1 5-3-q7 5-2-q4 5-2-q6',
    'Hit rate ৯০%, cache lookup ৫ ns। Miss হলে অতিরিক্ত ৮০ ns লাগে। গড় সময় বের করে direct ও fully associative mapping তুলনা করো।',
    '৫ + ০.১ × ৮০ = ১৩ ns। Direct-এ নির্দিষ্ট line, fully associative-এ যেকোনো line। Miss time-এ lookup আগে থেকেই ধরলে সূত্রের খরচ বদলাবে।');
  lesson('Hardware ও boot সমস্যা', '6-8-q3 6-8-q5 6-9-q1 6-9-q3',
    'PC-তে power আছে, display নেই। আরেকটিতে POST সফল কিন্তু OS চালু হয় না। দুই ক্ষেত্রে পর্যবেক্ষণের ক্রম লেখো।',
    'প্রথমে monitor, cable, POST indicator, RAM ও display adapter। দ্বিতীয়টিতে boot order, drive detection ও boot files। ডিস্কে পরিবর্তনের আগে ডেটা সুরক্ষা নিশ্চিত করো।');
  lesson('RAID ও backup', '6-4-q3 6-4-q7 6-4-q10 6-7-q1',
    'চারটি ২ TB disk-এ RAID 5 ও RAID 10-এর usable space বের করো। মধ্যরাতের একমাত্র backup থেকে বিকেল ৩টার failure-এ কতটা পরিবর্তন হারাতে পারে?',
    'RAID 5-এ ৬ TB, RAID 10-এ ৪ TB। ১৫ ঘণ্টার পরিবর্তন ঝুঁকিতে। RPO হলো গ্রহণযোগ্য ক্ষতির লক্ষ্য, RTO সেবা ফেরানোর সময়সীমা। RAID দিয়ে আগের version ফেরানো নিশ্চিত হয় না।');
  lesson('Data center ও availability', '6-1-q3 6-2-q2 6-5-q5 6-7-q2',
    'MTBF ৯৯০ ঘণ্টা, MTTR ১০ ঘণ্টা। Availability ও বছরে আনুমানিক downtime বের করো। UPS ও hot site কোন ঝুঁকি কমায়?',
    '৯৯০/১০০০ = ৯৯%। ৩৬৫ দিনের বছরে ৮৭.৬ ঘণ্টা downtime। UPS সাময়িক বিদ্যুৎ ঘাটতি সামলায়, hot site বড় বিপর্যয়ে দ্রুত সেবা ফিরতে সাহায্য করে।');
  lesson('Cloud ও virtualization', '6-7-q5 6-7-q6 6-7-q12 6-7-q18',
    'ব্যাংক তার পুরোনো অ্যাপ অল্প পরিবর্তনে cloud-এ নেবে। Service model ও migration path বেছে VM এবং container তুলনা করো।',
    'নিজের OS পরিচালনা করতে চাইলে IaaS ও rehost প্রাসঙ্গিক। VM-এ guest OS, container সাধারণত host kernel ভাগ করে। Persistent data আলাদা volume-এ রাখো।');
  review('সপ্তাহ ৬ · Storage হিসাব', [36,37,38,39,40,41],20,
    'প্রতিদিন ২০ লাখ request, প্রতিটি ১ KB। ৩০ দিনের ডেটায় ২০% overhead এবং মোট ৩টি copy থাকলে প্রয়োজনীয় storage বের করো। দশমিক একক ধরো।',
    '২০ লাখ × ১ KB × ৩০ = ৬০ GB। Overhead-সহ ৭২ GB, তিন কপিতে ২১৬ GB। মূল কপিটি তিনটির মধ্যেই আছে।');

  // 7 • Software, AI and applications
  lesson('SDLC ও maintenance', '14-1-q2 14-1-q3 14-1-q5 14-1-q6',
    'ব্যাংকে ভুল সুদ ঠিক করা, নতুন করবিধি মানা, report দ্রুত করা ও ভবিষ্যৎ ত্রুটি কমানোর জন্য refactor করা কোন ধরনের maintenance?',
    'যথাক্রমে corrective, adaptive, perfective ও preventive। প্রতিটির উদ্দেশ্য, change approval ও regression test যুক্ত করো।');
  lesson('Design, UML ও microservices', '14-2-q1 14-2-q4 14-2-q6 14-3-q1',
    'নতুন discount এলে পুরোনো গণনা বদলাতে হচ্ছে। একটি interface দিয়ে সমাধান আঁকো। আলাদা service-এ নিলে একটি সুবিধা ও একটি খরচ বলো।',
    'DiscountPolicy-এর বিভিন্ন implementation বেছে নেওয়া যায়। Open–Closed মানে বিদ্যমান logic না ভেঙে আচরণ বাড়ানো। স্বাধীন scaling সম্ভব, কিন্তু network failure ও consistency সামলাতে হয়।');
  lesson('Testing ও quality metrics', '14-4-q1 14-4-q3 14-4-q4 14-4-q6',
    'একটি সংযুক্ত control-flow graph-এ ১৪ edge ও ১১ node। Cyclomatic complexity কত? Release-এর আগে ২৪টি defect সরানো ও পরে ৬টি পাওয়া গেলে DRE কত?',
    'V(G)=E−N+2=৫। DRE=২৪/(২৪+৬)=৮০%। Integration test-এ component-এর interface আর acceptance test-এ ব্যবহারকারীর প্রয়োজন দেখো।');
  lesson('AI, learning ও F1', '8-ai-q1 8-ai-q2 8-ai-q3 8-ai-q4',
    '৫০টি সত্য fraud-এর মধ্যে ৪০টি ধরা পড়েছে। মোট alert ৬০টি। Precision, recall ও F1 বের করো। Test data আলাদা কেন?',
    'TP=৪০, FP=২০, FN=১০। Precision=৪০/৬০≈৬৬.৭%, recall=৪০/৫০=৮০%, F1=৮০/১১০≈৭২.৭%। Test set নতুন ডেটায় ফল মাপে।');
  lesson('LLM, RAG ও agent', '8-ai-q6 8-ai-q7 8-ai-q8 8-ai-q9',
    'একজন কর্মী বর্তমান loan circular জানতে চান। RAG pipeline আঁকো। Tool ব্যবহারকারী agent-এর দুটি ঝুঁকি ও প্রতিরোধ লেখো।',
    'নথি → chunk ও embedding → অনুমতিভিত্তিক retrieval → LLM → সূত্র যাচাই। পুরোনো নথির জন্য তারিখ যাচাই, অননুমোদিত কাজ ঠেকাতে সীমিত অধিকার ও আলাদা অনুমোদন।');
  lesson('Banking IT ও system design', '10-q5 10-q13 9-4-q3 9-4-q4',
    '১,২০,০০০ ব্যবহারকারীর ২০% সক্রিয়। প্রত্যেকে মিনিটে ৫টি request করেন। প্রতি request-এ ২টি query। App server ৮০০ req/s, DB server ১,০০০ query/s সামলায়। ন্যূনতম কয়টি লাগবে?',
    '২৪,০০০ × ৫/৬০ = ২,০০০ req/s। App server ceil(২০০০/৮০০)=৩, DB server ceil(৪০০০/১০০০)=৪। বাস্তবে বাড়তি capacity ও failover ধরো।');
  review('সপ্তাহ ৭ · লিখিতের প্রস্তুতি', [43,44,45,46,47,48],20,
    'ব্যাংকের loan risk model যাচাইয়ের জন্য একটি test plan লেখো। Training, evaluation, approval ও monitoring আলাদা রাখো।',
    'সময়ের ক্রমে data split, leakage রোধ, ভুল অনুমোদন ও ভুল প্রত্যাখ্যানের খরচ, মানুষের পর্যালোচনা, audit log এবং drift monitoring।');

  // 8 • Practice only. No new chapters in the last eleven days.
  review('মিশ্র মক ১ · Network ও SQL', [1,2,3,4,5,6,8,9,10,11,12,13],30,
    'একটি /24 থেকে ৬টি সমান subnet দরকার। ক্ষুদ্রতম কত bit ধার করবে? তারপর Accounts থেকে শাখাভিত্তিক সর্বোচ্চ balance-এর SQL লেখো।',
    '৩ bit দিলে ৮টি /27, প্রতিটিতে ৩০ usable host। SELECT branch, MAX(balance) FROM Accounts GROUP BY branch');
  review('OS ও Linux পুনরাবৃত্তি', [15,16,17,18,19,20],20,
    '৮ KiB page ও ৩২ bit byte address-এর offset ও page number বের করো। chmod 750-এর অর্থ ও অনুমতি বাছার কারণ লেখো।',
    'Offset ১৩ bit, page ১৯ bit। Owner rwx, group r-x, others কোনো অনুমতি পায় না। কাজ অনুযায়ী প্রয়োজনীয় ন্যূনতম অধিকার দাও।');
  review('AP · Code ও software', [22,23,24,25,26,27,43,44,45],30,
    'একটি O(n²) কাজ ১০০০ input-এ ৩০ সেকেন্ড নেয়। ১২০ সেকেন্ডে কত input? একই উদাহরণে O(n) হলে কত? SOLID থেকে দুটি নীতি লেখো।',
    'প্রধান পদ ধরে সময় চার গুণ হলে quadratic-এ input দ্বিগুণ, ২০০০। Linear-এ ৪০০০। একটি class-এর এক দায়িত্ব, subtype বসালেও মূল contract অক্ষুণ্ণ থাকবে।');
  review('ANE · শাখা ও নেটওয়ার্ক', [1,2,3,4,5,6,31,32],30,
    '২০ km fibre-এ প্রতি km-তে ০.৫ dB loss, input ১০ mW। Output কত? VoIP-তে jitter বাড়লে কী দেখবে?',
    'মোট loss ১০ dB। Output ১০ × ১০^(−১০/১০) = ১ mW। Congestion, packet loss, queue ও QoS যাচাই করো।');
  review('AME · Hardware ও DR', [36,37,38,39,40,41],30,
    'একটি bank দিনে ৫ GB করে ১৪ দিন data রাখে, overhead ১০%, মোট দুই কপি। প্রয়োজনীয় storage ও recovery test-এর ধাপ লেখো।',
    '৫ × ১৪ × ১.১০ × ২ = ১৫৪ GB। আলাদা পরিবেশে restore, অখণ্ডতা ও লেনদেন মেলানো, recovery সময় এবং data gap লক্ষ্য অনুযায়ী যাচাই।');
  review('Officer · SQL, web ও নিরাপত্তা', [8,9,10,12,29,30,33,34,48],30,
    'Funds transfer API-তে অনুরোধ timeout হলে গ্রাহক একই অনুরোধ পাঠান। দ্বিতীয়বার debit আটকানোর নকশা লেখো।',
    'একই লেনদেনের জন্য একই idempotency key, database-এ unique constraint, atomic update এবং পূর্বের ফল ফেরানোর পথ। Permission ও audit log রাখো।');
  review('AI ও Cloud পুনরাবৃত্তি', [41,44,46,47,48],20,
    'দুটি embedding (1,2,2) ও (2,1,2)-এর cosine similarity বের করো। কাছাকাছি ফল পেলেও কেন circular-এর তারিখ যাচাই করবে?',
    'Dot product ৮, দুই norm-ই ৩। Cosine ৮/৯। অর্থে কাছাকাছি পুরোনো নথি বর্তমান নিয়মের পক্ষে বৈধ প্রমাণ নাও হতে পারে।');
  review('পূর্ণ রিভিশন · মিশ্র মক ২', 'all',40,
    'একটি ATM টাকা দেয়নি অথচ balance কমেছে। Transaction status, reconciliation, reversal ও গ্রাহকের অভিযোগের ধাপ লেখো।',
    'Reference ও journal মিলিয়ে যাচাই, সংশ্লিষ্ট system-এর status পরীক্ষা, অনুমোদিত reversal একবারই প্রয়োগ, গ্রাহককে ফল জানানো ও audit trail।');
  review('লিখিত মক · দুটি উত্তর', 'all',20,
    '১. 10.1.2.0/24 থেকে ৬০ ও ৩০ host-এর দুটি subnet বানাও। ২. Transfer-এর ACID ও ব্যর্থতার পর পুনরুদ্ধার বুঝিয়ে লেখো।',
    'যেমন 10.1.2.0/26 ও 10.1.2.64/27। Broadcast .63 ও .95। দ্বিতীয় উত্তরে চার গুণ, debit–credit উদাহরণ, commit/rollback ও log-এর ভূমিকা রাখো।', 60);
  review('শেষ মিশ্র মক', 'all',40,
    'সাম্প্রতিক ভুল থেকে একটি অঙ্ক ও একটি case বেছে প্রশ্ন না দেখে সমাধান লেখো। উত্তর মেলার পর প্রতিটির ভুলের কারণ এক লাইনে লেখো।',
    'অঙ্কে সূত্র, একক ও ফল। Case-এ সমস্যা, কারণ, পদক্ষেপ ও যাচাই। ভুলটি তথ্য মনে না থাকা, প্রশ্ন ভুল পড়া, প্রয়োগ নাকি সময়ের সমস্যা ছিল তা চিহ্নিত করো।');
  review('শেষ দিন · হালকা রিভিশন', [2,5,12,16,20,33,39,46],10,
    'মনে করে DNS ও HTTPS port, /27 host সংখ্যা, 2PL-এর ধাপ, RPO ও RTO এবং recall-এর সূত্র লেখো। বাকি সময়ে নিজের ভুলের খাতা দেখো।',
    '53 ও 443, ৩০ usable host, growing ও shrinking। RPO সহনীয় data loss, RTO সেবা ফেরানোর সময়সীমা। Recall = TP/(TP+FN)। নতুন অধ্যায় খুলবে না।');
  return days;
})();

// Spread each quiz across its modules. Within a module, try unseen items first,
// then previous mistakes, then correct answers. Preserve the original scoring keys.
function drawStudyQuiz(pool, modules, count, answers, shuffle) {
  const groups = new Map(shuffle([...modules]).map(id => [id, []]));
  for (const entry of shuffle(pool)) groups.get(entry.modId)?.push(entry);
  function rank({modId, origIdx, item}) {
    const pick = answers[modId]?.[origIdx];
    return pick == null ? 0 : pick === item.a ? 2 : 1;
  }
  const ranked = [];
  for (const group of groups.values()) {
    group.sort((a, b) => rank(a) - rank(b));
    group.forEach((entry, round) => ranked.push({entry, round}));
  }
  return shuffle(ranked.sort((a,b) => a.round - b.round).slice(0,count).map(row => row.entry));
}
