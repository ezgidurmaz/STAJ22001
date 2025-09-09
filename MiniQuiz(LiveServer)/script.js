const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const resultEl = document.getElementById("result");
const scoreEl = document.getElementById("score");
const answersList = document.getElementById("answersList");
const restartBtn = document.getElementById("restart");
const progressBar = document.getElementById("progressBar");
const themeSelect = document.getElementById("themeSelect");
const startQuizBtn = document.getElementById("startQuiz");
const difficultySelect = document.getElementById("difficulty");
const categorySelect = document.getElementById("category");
const timerEl = document.getElementById("timer");

let questions = [];
let currentQuestions = [];
let currentQuestion = 0;
let score = 0;
let userAnswers = [];
let timer;
let timeLeft = 10;

// Tema değiştirme
themeSelect.addEventListener("change", ()=>{ document.body.className = themeSelect.value + "-theme"; });

// JSON soruları çek
fetch("questions.json")
  .then(res=>res.json())
  .then(data=>{ questions = data; })
  .catch(err=>console.error("Sorular yüklenemedi", err));

// Quiz başlat
startQuizBtn.addEventListener("click", ()=>{
  const difficulty = difficultySelect.value;
  const category = categorySelect.value;

  // Filtreleme
  currentQuestions = questions.filter(q=>{
    const diffMatch = !difficulty || q.difficulty === difficulty;
    const catMatch = !category || q.category === category;
    return diffMatch && catMatch;
  });

  if(currentQuestions.length < 5){
    currentQuestions = shuffleArray(questions).slice(0,5);
  } else {
    currentQuestions = shuffleArray(currentQuestions).slice(0,5);
  }

  startGame();
});

function shuffleArray(array){
  for(let i=array.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [array[i],array[j]]=[array[j],array[i]];
  }
  return array;
}

function startGame(){
  document.getElementById("settings").style.display="none";
  document.getElementById("quiz").style.display="block";
  currentQuestion=0; score=0; userAnswers=[];
  progressBar.style.width="0%";
  loadQuestion();
}

function startTimer() {
  clearInterval(timer);
  timeLeft = 10;
  timerEl.textContent = timeLeft;
  timerEl.style.color = '#333';
  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft;
    progressBar.style.width = `${((10 - timeLeft) / 10) * 100}%`;
    if(timeLeft <= 3) timerEl.style.color = '#e74c3c';
    if(timeLeft <= 0){
      clearInterval(timer);
      userAnswers.push({question: currentQuestions[currentQuestion].question, selected:null, correct: currentQuestions[currentQuestion].answer});
      nextQuestion();
    }
  },1000);
}

function loadQuestion(){
  startTimer();
  const current = currentQuestions[currentQuestion];

  // Seçenekleri karıştır
  const shuffledOptions = shuffleArray([...current.options]);

  questionEl.innerHTML = `<div class="question-card">${current.question}</div>`;
  optionsEl.innerHTML = "";

  shuffledOptions.forEach((opt, i)=>{
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.classList.add("option-btn");
    optionsEl.appendChild(btn);

    setTimeout(()=>btn.classList.add("show"), i*120);

    btn.addEventListener("click", ()=>{
      clearInterval(timer);
      if(opt===current.answer){ 
        btn.classList.add("correct"); score++; 
      } else { 
        btn.classList.add("wrong"); 
      }
      userAnswers.push({question: current.question, selected: opt, correct: current.answer});
      setTimeout(nextQuestion, 800);
    });
  });
}

function nextQuestion(){
  currentQuestion++;
  if(currentQuestion<currentQuestions.length) loadQuestion();
  else showResult();
}

function showResult(){
  document.getElementById("quiz").style.display="none";
  resultEl.style.display="block";
  progressBar.style.width="100%";
  scoreEl.textContent=`Doğru cevap sayısı: ${score} / ${currentQuestions.length}`;
  answersList.innerHTML="";
  userAnswers.forEach(ans=>{
    const li=document.createElement("li");
    li.textContent=`${ans.question} → Seçilen: ${ans.selected??"Zaman doldu"} / Doğru: ${ans.correct}`;
    answersList.appendChild(li);
  });
  updateHighScore();
}

function updateHighScore(){
  const stored=localStorage.getItem("quizHighScore")||0;
  if(score>stored) localStorage.setItem("quizHighScore",score);
  document.getElementById("highScore").textContent=localStorage.getItem("quizHighScore");
}

restartBtn.addEventListener("click", ()=>{
  resultEl.style.display="none";
  document.getElementById("settings").style.display="block";
});
