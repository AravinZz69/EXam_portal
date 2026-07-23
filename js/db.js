/* ============================================
   ExamVault — MongoDB-Simulated Database Layer
   Uses localStorage as persistent storage,
   mimicking MongoDB collection operations.
   ============================================ */

const DB = {
    // Internal collection accessor
    _col(name) {
        try { return JSON.parse(localStorage.getItem(`ev_${name}`)) || []; }
        catch { return []; }
    },
    _save(name, data) {
        localStorage.setItem(`ev_${name}`, JSON.stringify(data));
    },

    // Seed default data if collections are empty
    init() {
        if (!localStorage.getItem('ev_initialized')) {
            this._save('users', [
                { id:'teacher1', name:'Dr. Sarah Mitchell', email:'teacher@examvault.com', password:'teacher123', role:'teacher', createdAt:new Date().toISOString() },
                { id:'student1', name:'Alex Johnson', email:'alex@student.com', password:'student123', role:'student', createdAt:new Date().toISOString() },
                { id:'student2', name:'Maria Garcia', email:'maria@student.com', password:'student123', role:'student', createdAt:new Date().toISOString() },
                { id:'student3', name:'James Wilson', email:'james@student.com', password:'student123', role:'student', createdAt:new Date().toISOString() }
            ]);
            const now = new Date();
            const past = new Date(now - 3*86400000);
            const future = new Date(now.getTime() + 86400000);
            const futureEnd = new Date(now.getTime() + 86400000 + 3600000);
            this._save('exams', [
                {
                    id:'exam1', teacherId:'teacher1', title:'Web Development Fundamentals',
                    description:'Covers HTML, CSS, JavaScript basics and modern web standards.',
                    duration:30, questionCount:5, status:'active',
                    startDate:past.toISOString(), endDate:futureEnd.toISOString(),
                    createdAt:past.toISOString(),
                    questions:[
                        { id:'q1', text:'What does HTML stand for?', options:['Hyper Text Markup Language','High Tech Modern Language','Hyper Transfer Markup Language','Home Tool Markup Language'], correctIndex:0 },
                        { id:'q2', text:'Which CSS property controls text size?', options:['text-style','font-size','text-size','font-style'], correctIndex:1 },
                        { id:'q3', text:'Which keyword declares a block-scoped variable in JavaScript?', options:['var','let','both let and const','function'], correctIndex:2 },
                        { id:'q4', text:'What does CSS stand for?', options:['Creative Style Sheets','Computer Style Sheets','Cascading Style Sheets','Colorful Style Sheets'], correctIndex:2 },
                        { id:'q5', text:'Which method adds an element to the end of a JavaScript array?', options:['append()','push()','add()','insert()'], correctIndex:1 }
                    ]
                },
                {
                    id:'exam2', teacherId:'teacher1', title:'Data Structures & Algorithms',
                    description:'Basic data structures, sorting, searching, and complexity analysis.',
                    duration:45, questionCount:5, status:'active',
                    startDate:future.toISOString(), endDate:new Date(future.getTime()+7200000).toISOString(),
                    createdAt:new Date(now - 86400000).toISOString(),
                    questions:[
                        { id:'q6', text:'What is the time complexity of binary search?', options:['O(n)','O(n²)','O(log n)','O(1)'], correctIndex:2 },
                        { id:'q7', text:'Which data structure uses LIFO principle?', options:['Queue','Stack','Array','Linked List'], correctIndex:1 },
                        { id:'q8', text:'What is the worst-case time complexity of quicksort?', options:['O(n log n)','O(n²)','O(n)','O(log n)'], correctIndex:1 },
                        { id:'q9', text:'Which traversal visits root, left, right?', options:['Inorder','Postorder','Preorder','Level order'], correctIndex:2 },
                        { id:'q10', text:'A balanced BST with n nodes has height?', options:['n','O(n)','O(log n)','O(n²)'], correctIndex:2 }
                    ]
                },
                {
                    id:'exam3', teacherId:'teacher1', title:'Database Management Systems',
                    description:'Relational databases, SQL queries, normalization, and transactions.',
                    duration:40, questionCount:5, status:'draft',
                    startDate:future.toISOString(), endDate:new Date(future.getTime()+7200000).toISOString(),
                    createdAt:new Date(now - 2*86400000).toISOString(),
                    questions:[
                        { id:'q11', text:'What does SQL stand for?', options:['Structured Query Language','Simple Query Language','Standard Query Language','Sequential Query Language'], correctIndex:0 },
                        { id:'q12', text:'Which normal form eliminates transitive dependencies?', options:['1NF','2NF','3NF','BCNF'], correctIndex:2 },
                        { id:'q13', text:'Which command retrieves data from a database?', options:['GET','FETCH','SELECT','RETRIEVE'], correctIndex:2 },
                        { id:'q14', text:'What does ACID stand for in transactions?', options:['Atomicity, Consistency, Isolation, Durability','Atomicity, Concurrency, Isolation, Durability','Atomicity, Consistency, Integration, Durability','Accuracy, Consistency, Isolation, Durability'], correctIndex:0 },
                        { id:'q15', text:'Which JOIN returns all rows from both tables?', options:['INNER JOIN','LEFT JOIN','RIGHT JOIN','FULL OUTER JOIN'], correctIndex:3 }
                    ]
                }
            ]);
            // Seed some results for demo
            this._save('results', [
                { id:'res1', studentId:'student2', examId:'exam1', answers:[0,1,2,2,1], score:5, total:5, submittedAt:new Date(now - 86400000).toISOString(), timeTaken:420 },
                { id:'res2', studentId:'student3', examId:'exam1', answers:[0,0,2,0,1], score:3, total:5, submittedAt:new Date(now - 3600000).toISOString(), timeTaken:560 }
            ]);
            localStorage.setItem('ev_initialized', 'true');
        }
    },

    /* ---- User Collection ---- */
    users: {
        find(query) {
            let data = DB._col('users');
            if (query) Object.keys(query).forEach(k => { data = data.filter(u => u[k] === query[k]); });
            return data;
        },
        findById(id) { return DB._col('users').find(u => u.id === id) || null; },
        insertOne(doc) {
            const data = DB._col('users');
            doc.id = doc.id || 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2,7);
            doc.createdAt = new Date().toISOString();
            data.push(doc);
            DB._save('users', data);
            return doc;
        }
    },

    /* ---- Exam Collection ---- */
    exams: {
        find(query) {
            let data = DB._col('exams');
            if (query) Object.keys(query).forEach(k => { data = data.filter(e => e[k] === query[k]); });
            return data;
        },
        findById(id) { return DB._col('exams').find(e => e.id === id) || null; },
        insertOne(doc) {
            const data = DB._col('exams');
            doc.id = 'exam_' + Date.now() + '_' + Math.random().toString(36).slice(2,7);
            doc.createdAt = new Date().toISOString();
            doc.questionCount = doc.questions ? doc.questions.length : 0;
            data.push(doc);
            DB._save('exams', data);
            return doc;
        },
        updateById(id, updates) {
            const data = DB._col('exams');
            const idx = data.findIndex(e => e.id === id);
            if (idx === -1) return null;
            if (updates.questions) updates.questionCount = updates.questions.length;
            Object.assign(data[idx], updates);
            DB._save('exams', data);
            return data[idx];
        },
        deleteById(id) {
            const data = DB._col('exams');
            const filtered = data.filter(e => e.id !== id);
            DB._save('exams', filtered);
            // Also delete related results
            const res = DB._col('results').filter(r => r.examId !== id);
            DB._save('results', res);
        }
    },

    /* ---- Result Collection ---- */
    results: {
        find(query) {
            let data = DB._col('results');
            if (query) Object.keys(query).forEach(k => { data = data.filter(r => r[k] === query[k]); });
            return data;
        },
        findOne(query) {
            return DB._col('results').find(r => Object.keys(query).every(k => r[k] === query[k])) || null;
        },
        insertOne(doc) {
            const data = DB._col('results');
            doc.id = 'res_' + Date.now() + '_' + Math.random().toString(36).slice(2,7);
            doc.submittedAt = new Date().toISOString();
            data.push(doc);
            DB._save('results', data);
            return doc;
        }
    },

    /* ---- Session (active exam attempts) ---- */
    sessions: {
        _data: {},
        set(examId, studentId, session) { this._data[`${examId}_${studentId}`] = session; },
        get(examId, studentId) { return this._data[`${examId}_${studentId}`] || null; },
        clear(examId, studentId) { delete this._data[`${examId}_${studentId}`]; }
    }
};

// Initialize on load
DB.init();