let questionBank = { "Science": [], "Math": [] };
let currentQuestionIndex = 0;
let score = 0;
let selectedCategory = '';
let quizQuestions = [];
let timerInterval;
let timeLeft = 300; // 5 minutes

// Load questions from text file
fetch('questions.txt')
.then(res => res.text())
.then(data => {
    const lines = data.split('\n');
    lines.forEach(line => {
        const parts = line.trim().split('|');
        if(parts.length === 7){
            const category = parts[0];
            const questionObj = {
                q: parts[1],
                options: [parts[2], parts[3], parts[4], parts[5]],
                answer: parts[6]
            };
            questionBank[category].push(questionObj);
        }
    });
})
.catch(err => console.error("Error loading questions:", err));

// Start Quiz
function startQuiz(category){
    selectedCategory = category;
    currentQuestionIndex = 0;
    score = 0;
    timeLeft = 300; // 5 minutes
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('quiz-screen').classList.remove('hidden');
    document.getElementById('category-title').innerText = category + " Quiz";

    quizQuestions = pickRandomQuestions(10);
    showQuestion();
    startTimer();
}

// Pick 10 unique random questions
function pickRandomQuestions(count){
    const bank = [...questionBank[selectedCategory]];
    const selected = [];
    while(selected.length < count && bank.length > 0){
        const randIndex = Math.floor(Math.random() * bank.length);
        selected.push(bank[randIndex]);
        bank.splice(randIndex,1);
    }
    return selected;
}

// Show question
function showQuestion(){
    const questionObj = quizQuestions[currentQuestionIndex];
    document.getElementById('question-text').innerText = questionObj.q;
    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';
    questionObj.options.forEach(opt=>{
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.onclick = ()=>selectAnswer(opt);
        optionsDiv.appendChild(btn);
    });
}

// Select answer
function selectAnswer(selected){
    const questionObj = quizQuestions[currentQuestionIndex];
    const optionButtons = document.querySelectorAll('#options button');
    optionButtons.forEach(btn=>{
        btn.disabled = true;
        if(btn.innerText === questionObj.answer) btn.classList.add('correct');
        else if(btn.innerText === selected) btn.classList.add('wrong');
    });
    if(selected === questionObj.answer) score++;
}

// Next Question
function nextQuestion(){
    currentQuestionIndex++;
    if(currentQuestionIndex < quizQuestions.length) showQuestion();
    else endQuiz();
}

// Timer
function startTimer(){
    timerInterval = setInterval(()=>{
        timeLeft--;
        document.getElementById('timer').innerText = timeLeft;
        if(timeLeft <=0){
            clearInterval(timerInterval);
            endQuiz();
        }
    },1000);
}

// End Quiz
function endQuiz(){
    clearInterval(timerInterval);
    document.getElementById('quiz-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');
    const percent = (score/quizQuestions.length)*100;
    let grade='';
    if(percent>=90) grade='A+';
    else if(percent>=80) grade='A';
    else if(percent>=70) grade='B';
    else if(percent>=60) grade='C';
    else grade='D';
    document.getElementById('score-text').innerText = `Score: ${score}/${quizQuestions.length} (${percent.toFixed(2)}%)`;
    document.getElementById('grade-text').innerText = `Grade: ${grade}`;
    saveHighScore(percent);
    showHighScores();
}

// Restart Quiz
function restartQuiz(){
    document.getElementById('result-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
}

// High Score
function saveHighScore(percent){
    let highScores = JSON.parse(localStorage.getItem('quizHighScores')||'[]');
    highScores.push({category:selectedCategory,score:percent});
    highScores.sort((a,b)=>b.score-a.score);
    if(highScores.length>5) highScores.pop();
    localStorage.setItem('quizHighScores',JSON.stringify(highScores));
}

function showHighScores(){
    const highScores = JSON.parse(localStorage.getItem('quizHighScores')||'[]');
    const ul = document.getElementById('high-scores');
    ul.innerHTML='';
    highScores.forEach(entry=>{
        const li = document.createElement('li');
        li.innerText = `${entry.category} : ${entry.score.toFixed(2)}%`;
        ul.appendChild(li);
    });
}