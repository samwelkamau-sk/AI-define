const wordInput = document.getElementById('wordInput');
const resultWrapper = document.getElementById('resultWrapper');
const initialState = document.getElementById('initialState');
const meaningText = document.getElementById('meaningText');
const saveBtn = document.getElementById('saveBtn');
const bookOverlay = document.getElementById('bookOverlay');
const book = document.querySelector('.book');
const writingWord = document.getElementById('writingWord');
const defTab = document.getElementById('defTab');
const exTab = document.getElementById('exTab');
const synTab = document.getElementById('synTab');
const errorMessage = document.getElementById('errorMessage');

let currentWordData = null;
let savedWords = JSON.parse(localStorage.getItem('myWords')) || [];

wordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchDefinition(wordInput.value.trim());
});

async function fetchDefinition(word) {
    errorMessage.innerText = "";

    try {
        const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        
        if (!res.ok) {
            errorMessage.innerText = "Word not found. Please check the spelling and try again.";
            return; 
        }

        const data = await res.json();
        currentWordData = data[0];
        displayResult();
    } catch (err) {
        errorMessage.innerText = "Something went wrong. Check your connection.";
    }
}
function displayResult() {
    initialState.classList.add('hidden');
    resultWrapper.classList.remove('hidden');
    saveBtn.classList.remove('hidden');
    
    document.getElementById('displayWord').innerText = currentWordData.word;
    document.getElementById('partOfSpeech').innerText = `(${currentWordData.meanings[0].partOfSpeech})`;
    document.getElementById('phonetic').innerText = `| ${currentWordData.phonetic || ''} |`;
    
    showDefinition();
    updateBookmarkIcon();
}

function showDefinition() {
    defTab.classList.add('active');
    exTab.classList.remove('active');
    const definition = currentWordData.meanings[0].definitions[0].definition;
    triggerFade(definition);
}

function showExample() {
    exTab.classList.add('active');
    defTab.classList.remove('active');
    const example = currentWordData.meanings[0].definitions[0].example;
    const content = example ? `<span style="color: #888; font-style: italic;">" ${example} "</span>` : `<span style="color: #ccc;">No example available.</span>`;
    triggerFade(content, true);
}


function showSynonyms(){
    synTab.classList.add('active');
    exTab.classList.remove('active');
    defTab.classList.remove('active');
    const synonyms = currentWordData.meanings[0].definitions[0].synonyms;
    const content = (synonyms && synonyms.length > 0) ? `<span style="color: #888;">${synonyms.join(', ')}</span>` : `<span style="color: #ccc;">No synonyms available.</span>`;
    triggerFade(content, true);
}
function triggerFade(content, isHTML = false) {
    meaningText.classList.remove('fade-in-text');
    void meaningText.offsetWidth;
    meaningText.classList.add('fade-in-text');
    if(isHTML) meaningText.innerHTML = content;
    else meaningText.innerText = content;
}

defTab.addEventListener('click', showDefinition);
exTab.addEventListener('click', showExample);
synTab.addEventListener('click',showSynonyms);

function updateBookmarkIcon() {
    const isSaved = savedWords.some(w => w.word.toLowerCase() === currentWordData.word.toLowerCase());
    saveBtn.classList.toggle('saved', isSaved);
}

saveBtn.addEventListener('click', () => {
    const wordIndex = savedWords.findIndex(w => w.word.toLowerCase() === currentWordData.word.toLowerCase());
    const isRemoving = wordIndex !== -1;

    writingWord.innerText = isRemoving ? `Removing...\n"${currentWordData.word.toUpperCase()}"` : `Saving...\n"${currentWordData.word.toUpperCase()}"`;
    
    bookOverlay.classList.remove('hidden');
    setTimeout(() => book.classList.add('open'), 100);

    setTimeout(() => {
        book.classList.remove('open');
        if (isRemoving) {
            savedWords.splice(wordIndex, 1);
        } else {
            savedWords.push({
                word: currentWordData.word,
                definition: currentWordData.meanings[0].definitions[0].definition
            });
        }
        localStorage.setItem('myWords', JSON.stringify(savedWords));
        updateBookmarkIcon();
    }, 1800);

    setTimeout(() => {
        bookOverlay.classList.add('hidden');
    }, 2500);
});

function renderLibrary() {
    document.getElementById('displayWord').innerText = "My Library";
    document.getElementById('partOfSpeech').innerText = "";
    document.getElementById('phonetic').innerText = `${savedWords.length} words collected`;
    saveBtn.classList.add('hidden');

    if (savedWords.length === 0) {
        meaningText.innerHTML = "<p style='text-align:center; color:#888;'>Your book is empty.</p>";
    } else {
        meaningText.innerHTML = savedWords.map((w, index) => `
            <div class="saved-item">
                <div>
                    <h4>${w.word}</h4>
                    <small style="color:#777">${w.definition.substring(0, 40)}...</small>
                </div>
                <i class="fa-solid fa-trash-can delete-btn" onclick="deleteFromLibrary(${index})"></i>
            </div>
        `).join('');
    }
}

window.deleteFromLibrary = (index) => {
    savedWords.splice(index, 1);
    localStorage.setItem('myWords', JSON.stringify(savedWords));
    renderLibrary();
};

document.getElementById('myWordsBtn').addEventListener('click', () => {
    document.getElementById('homeBtn').classList.remove('active');
    document.getElementById('myWordsBtn').classList.add('active');
    initialState.classList.add('hidden');
    resultWrapper.classList.remove('hidden');
    renderLibrary();
});

document.getElementById('homeBtn').addEventListener('click', () => location.reload());

document.getElementById('audioBtn').addEventListener('click', () => {
    const audioSrc = currentWordData.phonetics.find(p => p.audio)?.audio;
    if (audioSrc) new Audio(audioSrc).play();
});