/* =========================================================
   VoiceBridge — speech.js
   Live Speech-to-Text demo powered by the Web Speech API
   ========================================================= */

(() => {
  'use strict';

  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const clearBtn = document.getElementById('clearBtn');
  const output = document.getElementById('demoOutput');
  const statusEl = document.getElementById('demoStatus');
  const warningEl = document.getElementById('browserWarning');

  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ----- Browser fallback -----
  if (!SpeechRecognitionAPI) {
    warningEl.hidden = false;
    startBtn.disabled = true;
    stopBtn.disabled = true;
    statusEl.innerHTML = '<span class="status-dot"></span> Speech recognition unavailable in this browser';
    return;
  }

  const recognition = new SpeechRecognitionAPI();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  let finalTranscript = '';
  let isListening = false;

  const setStatus = (text, live = false) => {
    statusEl.innerHTML = `<span class="status-dot ${live ? 'live' : ''}"></span> ${text}`;
  };

  const renderOutput = (interim) => {
    if (!finalTranscript && !interim) {
      output.innerHTML = '<span class="placeholder-text">Click "Start Listening" and begin speaking — your words will appear here in real time…</span>';
      return;
    }
    output.innerHTML =
      finalTranscript +
      (interim ? `<span class="interim">${interim}</span>` : '');
    output.scrollTop = output.scrollHeight;
  };

  /* ----- Recognition event handlers ----- */
  recognition.onresult = (event) => {
    let interimTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcriptPiece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcriptPiece + ' ';
      } else {
        interimTranscript += transcriptPiece;
      }
    }
    renderOutput(interimTranscript);
  };

  recognition.onerror = (event) => {
    let message = 'An error occurred during recognition.';
    if (event.error === 'not-allowed' || event.error === 'permission-denied') {
      message = 'Microphone access was denied. Please allow microphone permissions and try again.';
    } else if (event.error === 'no-speech') {
      message = 'No speech detected. Try again and speak clearly into your microphone.';
    }
    setStatus(message, false);
  };

  recognition.onend = () => {
    isListening = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    setStatus('Idle — microphone not active', false);
  };

  /* ----- Button controls ----- */
  startBtn.addEventListener('click', () => {
    try {
      recognition.start();
      isListening = true;
      startBtn.disabled = true;
      stopBtn.disabled = false;
      setStatus('Listening… speak now', true);
    } catch (err) {
      // start() throws if called while already started
      setStatus('Recognition already running.', true);
    }
  });

  stopBtn.addEventListener('click', () => {
    if (isListening) {
      recognition.stop();
    }
  });

  clearBtn.addEventListener('click', () => {
    finalTranscript = '';
    renderOutput('');
    setStatus(isListening ? 'Listening… speak now' : 'Idle — microphone not active', isListening);
  });

})();
