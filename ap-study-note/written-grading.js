(() => {
  const endpoint = "https://ap-written-answer-grader.minorchameleon.chatgpt.site/grade";
  const labels = { strength: "合っている点", missing: "足りない点", revision: "どう直すか" };
  const errors = {
    passphrase: "合言葉が違います。確認して入力してください。",
    limit: "共有予算の残りでは今回の採点分を確保できません。時間をおくか、日本時間の翌月1日以降にお試しください。",
    duplicate: "同じ採点リクエストは受付済みです。",
    version: "教材が更新されました。答案を控えてからページを再読み込みしてください。",
    too_long: "答案を短くして、もう一度採点してください。",
    provider: "AIの講評を取得できませんでした。答案はこの画面に残っています。",
    unavailable: "現在、AI採点は利用できません。解答例で振り返ることができます。"
  };
  let passphrase = "";
  let monthlyBudget;

  async function requestJson(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      return { ok: response.ok, status: response.status, data: await response.json() };
    } finally { clearTimeout(timer); }
  }

  function checkMonthlyBudget() {
    if (!monthlyBudget) {
      monthlyBudget = requestJson(new URL("/grading-info", endpoint), {
        credentials: "omit", redirect: "error", referrerPolicy: "no-referrer"
      }, 5000).then(({ ok, data }) => ok && data.monthlyBudgetUsd === 50 && data.timeZone === "Asia/Tokyo")
        .catch(() => false);
    }
    return monthlyBudget;
  }

  function attach(area, note) {
    const button = area.querySelector("[data-ai-submit]");
    const auth = area.querySelector("[data-ai-auth]");
    const password = auth.querySelector("input");
    const message = area.querySelector("[data-ai-message]");
    const output = area.querySelector("[data-ai-feedback]");
    const notice = area.querySelector("small");
    let budgetActive = false;
    if (notice) checkMonthlyBudget().then(active => {
      budgetActive = active;
      if (active) notice.textContent = "採点時に答案をOpenAIに送信します。講評は学習用です。応用情報版とデスペ版で月50米ドルの予算を共有し、日本時間の毎月1日に更新します。";
    });
    let response, question;

    function draw() {
      const answer = note.value.trim();
      const state = response.ai;
      const matches = state?.answer === answer;
      const feedback = matches && state.feedback;
      const tooLong = [...answer].length > 1200;
      button.disabled = !answer || tooLong || !!state?.pending || !!feedback;
      button.textContent = state?.pending ? "採点中…" : "AIで採点する";
      message.textContent = tooLong ? "AI採点には1,200字までの答案を送れます。" :
        state?.pending ? "答案を採点しています。" : matches && state.error ? state.error : "";
      output.replaceChildren();
      if (!feedback) return;
      const heading = document.createElement("strong");
      heading.textContent = "AIの講評　" + feedback.grade;
      const list = document.createElement("dl");
      for (const [key, label] of Object.entries(labels)) {
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = feedback[key];
        list.append(term, description);
      }
      output.append(heading, list);
    }

    async function submit() {
      if (button.disabled || area.hidden) return;
      const code = password.value.trim() || passphrase;
      if (!code || !/^[!-~]{1,160}$/.test(code)) {
        auth.hidden = false;
        message.textContent = "採点用の合言葉を入力してください。";
        password.focus();
        return;
      }
      const target = response;
      const answer = note.value.trim();
      const state = target.ai = { answer, pending: true };
      auth.hidden = true;
      password.value = "";
      draw();
      try {
        const { ok, status, data } = await requestJson(endpoint, {
          method: "POST", credentials: "omit", referrerPolicy: "no-referrer", redirect: "error",
          headers: { "Content-Type": "application/json", "X-Grading-Passphrase": code },
          body: JSON.stringify({ ...question, answer, requestId: crypto.randomUUID() })
        }, 42000);
        if (!ok) {
          if (status === 401) {
            if (code === passphrase) passphrase = "";
            if (target === response && !area.hidden) { auth.hidden = false; password.focus(); }
          }
          state.error = data.error === "limit" && !budgetActive
            ? "共有の採点枠を現在利用できません。解答例で振り返れます。"
            : errors[data.error] || errors.unavailable;
        } else {
          state.feedback = data.feedback;
          passphrase = code;
        }
      } catch {
        state.error = "採点結果を受信できませんでした。答案はこの画面に残っています。";
      } finally {
        state.pending = false;
        if (target === response && !area.hidden) draw();
      }
    }

    button.addEventListener("click", submit);
    password.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.isComposing) { event.preventDefault(); submit(); }
    });
    note.addEventListener("input", draw);
    return {
      show(next, metadata) {
        if (next !== response) { auth.hidden = true; password.value = ""; }
        response = next;
        question = metadata;
        draw();
      }
    };
  }
  window.APWrittenGrading = { attach };
})();
