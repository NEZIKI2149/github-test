"use strict";

const WrittenAI = (() => {
  const origin = "https://ap-written-answer-grader.minorchameleon.chatgpt.site";
  const grades = ["正解相当", "部分正解", "要見直し", "判定保留"];
  const labels = {strength:"合っている点", missing:"足りない点", revision:"改善のヒント"};
  const errors = {
    passphrase:"合言葉が違います。確認して、もう一度入力してください。",
    version:"教材と採点基準の版が一致しません。ページを再読み込みしてください。",
    limit:"今月の共有予算の残りでは、今回の採点分を確保できません。時間をおくか、日本時間の翌月1日以降にお試しください。",
    duplicate:"同じ採点リクエストをすでに受け付けました。講評が届いているか確認してください。",
    too_long:"採点できる分量を超えています。",
    input:"送信する答案と設問を確認してください。",
    unavailable:"現在、AI採点を利用できません。時間をおいてお試しください。",
    provider:"AIの講評を取得できませんでした。時間をおいてお試しください。"
  };
  let passphrase = "";
  let availability = "idle";
  const requests = new Map();
  let refreshVisible;

  async function checkAvailability() {
    if (availability === "checking" || availability === "ready") return;
    availability = "checking";
    refreshVisible?.();
    try {
      const response = await fetch(origin+"/grading-info",{
        method:"GET",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",
        cache:"no-store",signal:AbortSignal.timeout(8000)
      });
      if (response.status === 404 || response.status === 410) {
        availability = "preparing";
      } else {
        if (!response.ok) throw Error("Capability check failed");
        const info = await response.json();
        availability = info?.dbGrading === true && info.monthlyBudgetUsd === 50 && info.timeZone === "Asia/Tokyo" ? "ready" : "preparing";
      }
    } catch {
      availability = "error";
    }
    refreshVisible?.();
  }

  function valid(feedback) {
    return feedback && grades.includes(feedback.grade) && Object.keys(labels).every(k =>
      typeof feedback[k] === "string" && feedback[k].trim() && feedback[k].length <= 700);
  }

  function create({c,index,mode,answer,storedAnswer}) {
    const q = c.questions[index];
    const key = c.id + ":ai-q" + (index + 1);
    const {el} = Written;
    const root = el("section",undefined,"ai-grading");
    root.setAttribute("aria-label","AI採点");
    const notice = el("p","採点時に答案をOpenAIに送ります。AI採点の予算は応用情報版と合わせて月50米ドルです（日本時間）。","muted");
    const form = el("form",undefined,"ai-grading-actions");
    const auth = el("label","採点用の合言葉（応用情報版と共通）");
    auth.dataset.aiAuth = "";
    const password = el("input");
    password.type = "password"; password.autocomplete = "off";
    password.maxLength = 160;
    auth.append(password); auth.hidden = true;
    const submit = el("button","AIで採点する","secondary");
    submit.type = "submit"; submit.dataset.aiSubmit = "";
    form.append(auth,submit);
    const status = el("p",undefined,"muted");
    status.dataset.aiMessage = ""; status.setAttribute("role","status");
    const retry = el("button","公開状態を再確認する","secondary");
    retry.type = "button";
    retry.addEventListener("click",checkAvailability);
    const output = el("div",undefined,"ai-feedback");
    output.dataset.aiFeedback = ""; output.setAttribute("aria-live","polite");
    const earlier = el("details",undefined,"ai-feedback");
    earlier.dataset.aiPrevious = "";
    root.append(notice,form,status,retry,output,earlier);

    function matches(record, value) {
      return record && record.answer === value && record.prompt === q.prompt && record.version === c.gradingVersion;
    }

    function comments(feedback) {
      const list = el("dl");
      for (const [k,label] of Object.entries(labels)) list.append(el("dt",label),el("dd",feedback[k]));
      return list;
    }

    function refresh() {
      const value = answer(), size = [...value].length;
      const request = requests.get(key);
      const saved = Written.get(key);
      const sameAnswer = saved.answer === value && valid(saved.feedback);
      const feedback = sameAnswer && WrittenRubrics.currentFeedback(c,index,saved) ? saved.feedback : null;
      const pending = Boolean(request?.pending);
      const error = matches(request,value) ? request.error : "";
      const exceedsLimit = mode === "lesson" && q.limit && size > q.limit;
      const supported = /^[0-9a-f]{10}$/.test(c.gradingVersion);
      const ready = availability === "ready";
      notice.hidden = !ready;
      form.hidden = !ready;
      retry.hidden = availability !== "error" && availability !== "preparing";
      submit.disabled = !ready || !supported || !value.trim() || size > 1200 || exceedsLimit || pending || Boolean(feedback);
      submit.textContent = pending ? "採点中…" : feedback ? "採点済み" : "AIで採点する";
      auth.hidden = submit.disabled || Boolean(passphrase);
      if (auth.hidden) password.value = "";
      status.textContent = !supported ? errors.version : size > 1200 ? "AI採点は1,200字まで利用できます。" :
        exceedsLimit ? "設問の字数以内にすると採点できます。" : pending ? "採点結果を待っています。" :
        error || "";
      if (!ready) {
        if (availability === "preparing") status.textContent = "AI採点は公開準備中です。解答例で自己照合できます。";
        else if (availability === "error") status.textContent = "AI採点の公開状態を確認できません。解答例で自己照合できます。";
        else status.textContent = "AI採点の公開状態を確認しています。";
      }
      status.hidden = !status.textContent;
      earlier.hidden = !sameAnswer || Boolean(feedback);
      earlier.replaceChildren();
      if (!earlier.hidden) {
        earlier.append(el("summary","以前の採点基準による講評を読む"),
          el("p","この答案を以前の教材で採点した結果です。"),el("p","当時の設問　"+saved.prompt),
          el("h3","以前の判定　"+saved.feedback.grade),comments(saved.feedback));
      }
      output.replaceChildren(); output.hidden = !feedback;
      if (!feedback) return;
      output.append(el("h3","AIの講評　"+feedback.grade),comments(feedback));
    }

    function askForPassphrase(message) {
      auth.hidden = false;
      status.hidden = false; status.textContent = message;
      password.focus();
    }
    form.addEventListener("submit",async event => {
      event.preventDefault();
      refresh();
      if (submit.disabled) return;
      const code = password.value.trim() || passphrase;
      if (!/^[!-~]{1,160}$/.test(code)) {
        askForPassphrase("採点用の合言葉を入力して「AIで採点する」を押してください。");
        return;
      }
      const value = answer();
      const record = {answer:value,prompt:q.prompt,version:c.gradingVersion};
      const request = {...record,pending:true,error:""};
      requests.set(key,request); refresh();
      let askAgain = false;
      try {
        const reply = await fetch(origin+"/grade",{
          method:"POST",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",
          headers:{"Content-Type":"application/json","X-Grading-Passphrase":code},
          body:JSON.stringify({...record,lesson:c.id,index,requestId:crypto.randomUUID()}),
          signal:AbortSignal.timeout(42000)
        });
        const data = await reply.json();
        if (!reply.ok) {
          if (reply.status === 401) {
            if (passphrase === code) passphrase = "";
            askAgain = true;
          }
          request.error = errors[data?.error] || errors.unavailable;
        } else if (valid(data?.feedback)) {
          passphrase = code;
          if (storedAnswer() === value) Written.put(key,{...record,inputHash:WrittenRubrics.input(c,index),feedback:data.feedback});
        } else request.error = errors.provider;
      } catch {
        request.error = "採点結果を受信できませんでした。通信状態を確認してください。";
      } finally {
        request.pending = false;
        if (!request.error) requests.delete(key);
        refreshVisible?.();
        if (askAgain && root.isConnected && answer() === value) askForPassphrase(request.error);
      }
    });
    refreshVisible = refresh;
    refresh();
    if (availability === "idle") checkAvailability();
    return {root,refresh};
  }
  return {create};
})();
