// Selezioniamo gli elementi principali dalla pagina HTML
const textInput = document.getElementById('text-input');
const outputContainer = document.getElementById('output-container');
const printButton = document.getElementById('print-button');
const newRowButton = document.getElementById('new-row-button');

// Nuovi elementi per le immagini e allineamento
const imageUrlInput = document.getElementById('image-url-input');
const addImageButton = document.getElementById('add-image-button');
const alignLeftButton = document.getElementById('align-left-button');
const alignCenterButton = document.getElementById('align-center-button');
const alignRightButton = document.getElementById('align-right-button');

// Variabile per tenere traccia dell'elemento attualmente selezionato per l'allineamento
// Al momento, allineeremo l'intero outputContainer.
// Se volessimo allineare singole righe o immagini, dovremmo gestire la selezione.
let currentAlignmentTarget = outputContainer; 

// Funzione per aggiungere una NUOVA RIGA di riquadri di testo
function addNewRow() {
    const text = textInput.value.trim();
    if (text === '') {
        return;
    }

    const rowDiv = document.createElement('div');
    rowDiv.classList.add('word-row');

    const words = text.split(/\s+/);
    words.forEach(wordText => {
        if (wordText) {
            const wordBox = document.createElement('div');
            wordBox.classList.add('word-box');
            wordBox.textContent = wordText;
            wordBox.addEventListener('click', () => replaceWordWithImage(wordBox));
            rowDiv.appendChild(wordBox);
        }
    });

    outputContainer.appendChild(rowDiv);
    textInput.value = '';
    textInput.focus();
}

// Funzione per sostituire una PAROLA con un'immagine (come prima, solo rinominata per chiarezza)
function replaceWordWithImage(box) {
    if (box.querySelector('img')) {
        alert("Questo riquadro contiene già un'immagine.");
        return;
    }

    const imageUrl = prompt("Inserisci l'URL dell'immagine:");
    if (imageUrl) {
        const img = document.createElement('img');
        img.src = imageUrl;
        const lineBreak = document.createElement('br');
        img.onerror = () => {
            alert("Impossibile caricare l'immagine. Controlla l'URL.");
        };
        img.onload = () => {
            box.prepend(lineBreak);
            box.prepend(img);
        };
    }
}

// NUOVA FUNZIONE: Aggiunge un'immagine come riga separata all'output
function addImageToOutput() {
    const imageUrl = imageUrlInput.value.trim();
    if (!imageUrl) {
        alert("Inserisci un URL per l'immagine.");
        return;
    }

    const imageRowDiv = document.createElement('div');
    imageRowDiv.classList.add('image-row'); // Classe per lo stile della riga immagine

    const img = document.createElement('img');
    img.src = imageUrl;
    img.classList.add('standalone-image'); // Classe per lo stile dell'immagine singola

    img.onerror = () => {
        alert("Impossibile caricare l'immagine. Controlla l'URL.");
        imageRowDiv.textContent = "Errore nel caricamento dell'immagine.";
    };

    img.onload = () => {
        imageRowDiv.appendChild(img);
        outputContainer.appendChild(imageRowDiv);
        imageUrlInput.value = ''; // Svuota l'input dell'URL dopo l'aggiunta
    };
}

// NUOVA FUNZIONE: Gestisce l'allineamento del contenuto
function alignContent(alignment) {
    // Rimuovi tutte le classi di allineamento esistenti
    outputContainer.classList.remove('align-left', 'align-center', 'align-right');
    // Aggiungi la classe di allineamento desiderata
    outputContainer.classList.add(`align-${alignment}`);
}


// La funzione per stampare in PDF rimane IDENTICA
function printToPDF() {
    // Temporaneamente rimuoviamo i bordi tratteggiati del container per una stampa più pulita
    outputContainer.style.border = 'none'; 
    outputContainer.style.padding = '0'; // Rimuovi il padding per evitare spazi bianchi indesiderati

    html2canvas(outputContainer, {
        scale: 2, // Aumenta la risoluzione per una migliore qualità del PDF
        useCORS: true // Importante se le immagini provengono da domini esterni
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4'); // 'p' per portrait, 'mm' per millimetri, 'a4' per il formato

        const imgWidth = 210; // Larghezza A4 in mm
        const pageHeight = 295; // Altezza A4 in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        pdf.save('documento-visuale.pdf');

        // Ripristina gli stili originali del container dopo la stampa
        outputContainer.style.border = '2px dashed #ccc';
        outputContainer.style.padding = '15px';
    });
}


// Eventi principali dell'applicazione
newRowButton.addEventListener('click', addNewRow);
addImageButton.addEventListener('click', addImageToOutput); // Evento per il pulsante aggiungi immagine

// Eventi per i pulsanti di allineamento
alignLeftButton.addEventListener('click', () => alignContent('left'));
alignCenterButton.addEventListener('click', () => alignContent('center'));
alignRightButton.addEventListener('click', () => alignContent('right'));

printButton.addEventListener('click', printToPDF);