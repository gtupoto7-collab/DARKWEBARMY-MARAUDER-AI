document.getElementById('marauderForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var input = document.getElementById('marauderPromptInput');
  var apiUrlEl = document.getElementById('marauderApiUrlInput');
  var apiKeyEl = document.getElementById('marauderApiKeyInput');
  var prompt = input.value.replace(/^\s+|\s+$/g, '');
  if (!prompt) return;

  var apiUrl = (apiUrlEl && apiUrlEl.value ? apiUrlEl.value : 'http://127.0.0.1:11434/api/chat').replace(/^\s+|\s+$/g, '');
  var apiKey = apiKeyEl && apiKeyEl.value ? apiKeyEl.value : '';
  var log = document.getElementById('marauderLog');

  log.innerHTML += '<div class="text-white">&gt; ' + escapeHtml(prompt) + '</div>';
  var pendingId = 'ai-pending-' + (new Date().getTime());
  log.innerHTML += '<div id="' + pendingId + '" class="text-amber-300">[' + escapeHtml(state.selectedModel) + '] Свързва се с ' + escapeHtml(apiUrl) + '...</div>';
  log.scrollTop = log.scrollHeight;
  input.value = '';

  var headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;

  var isOllamaChat = /\/api\/chat/i.test(apiUrl);
  var payload = isOllamaChat
    ? {
        model: state.selectedModel,
        stream: false,
        messages: [{ role: 'user', content: prompt }]
      }
    : {
        model: state.selectedModel,
        prompt: prompt,
        stream: false
      };

  var timedOut = false;
  var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  var timerId = setTimeout(function () {
    timedOut = true;
    if (controller) controller.abort();
  }, 15000);

  var fetchOpts = {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(payload)
  };
  if (controller) fetchOpts.signal = controller.signal;

  fetch(apiUrl, fetchOpts)
    .then(function (res) {
      clearTimeout(timerId);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      var reply = '';
      if (data && data.message && typeof data.message.content === 'string') reply = data.message.content;
      else if (data && typeof data.response === 'string') reply = data.response;
      else if (data && data.choices && data.choices[0] && data.choices[0].message && typeof data.choices[0].message.content === 'string') {
        reply = data.choices[0].message.content;
      } else {
        reply = JSON.stringify(data);
      }

      var pendingEl = document.getElementById(pendingId);
      if (pendingEl) {
        pendingEl.className = 'text-emerald-300';
        pendingEl.innerHTML = '<strong>[' + escapeHtml(state.selectedModel) + ']</strong> ' + escapeHtml(reply);
      }
      log.scrollTop = log.scrollHeight;
    })
    .catch(function (err) {
      clearTimeout(timerId);
      var reason = timedOut ? 'Timeout (15s)' : (err && err.message ? err.message : 'Network error');
      var pendingEl = document.getElementById(pendingId);
      if (pendingEl) {
        pendingEl.className = 'text-rose-300';
        pendingEl.innerHTML = '[' + escapeHtml(state.selectedModel) + '] Няма връзка с ' + escapeHtml(apiUrl) + ' (' + escapeHtml(reason) + '). Провери дали локалният сървър е пуснат и позволява CORS.';
      }
      log.scrollTop = log.scrollHeight;
    });
});
