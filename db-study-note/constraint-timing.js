"use strict";

const initialShelves = ["変更前の確定値", 10, 20];
const rolledBackShelves = ["取消し後の確定値", 10, 20];
const swapControls = byId("timing-controls");
const nextSwap = byId("next-swap-step");
const resetSwap = byId("reset-swap");
let swapRows;
let swapStage;

function swapSteps(delayed, runSecond) {
  if (!delayed) return [{
    button: "文①のあとを見る",
    rows: [["文①で拒否された案", 20, 20], rolledBackShelves],
    message: "AもBも棚20なので文①で拒否されます。文②とCOMMITには進みません。更新を取り消し、確定値はAが10、Bが20です。"
  }];

  const beforeCommit = runSecond ? [20, 10] : [20, 20];
  return [
    {
      button: "文①のあとを見る",
      rows: [["文①のあと（未確定）", 20, 20]],
      message: "AもBも棚20です。検査はCOMMIT時なので、今は文①を受理します。まだ確定していません。"
    },
    {
      button: runSecond ? "文②のあとを見る" : "文②を省いた状態を見る",
      rows: [[runSecond ? "文②のあと（未確定）" : "文②を省略（未確定）", ...beforeCommit]],
      message: runSecond
        ? "Bを棚10へ移し、重複がなくなりました。COMMIT時にどの値を検査するか確かめます。"
        : "Bを変更しないので、棚20が2行に残っています。このままCOMMITできるか考えます。"
    },
    {
      button: "COMMITの結果を見る",
      rows: runSecond ? [["COMMIT後の確定値", 20, 10]] : [rolledBackShelves],
      message: runSecond
        ? "COMMIT時に棚20と棚10を見比べ、一意制約を満たすと判断します。Aが20、Bが10で確定します。"
        : "COMMIT時にAとBの棚20が重なり、確定を拒否します。更新を取り消し、確定値はAが10、Bが20です。"
    }
  ];
}

function resetShelfSwap() {
  const delayed = swapControls.elements.timing.value === "commit";
  const runSecond = swapControls.elements.second.value === "run";
  swapStage = {steps: swapSteps(delayed, runSecond), index: 0};
  swapRows = [initialShelves];
  fillTable("swap-trace", swapRows);
  byId("second-skipped").hidden = runSecond;
  const statements = [
    "BEGIN;",
    "SET CONSTRAINTS shelf_unique " + (delayed ? "DEFERRED;" : "IMMEDIATE;"),
    "UPDATE 棚割 SET 棚番号=20 WHERE 便='A';"
  ];
  if (runSecond) statements.push("UPDATE 棚割 SET 棚番号=10 WHERE 便='B';");
  byId("swap-sql").textContent = [...statements, "COMMIT;"].join("\n");
  byId("swap-result").textContent = "文①は通るでしょうか。AとBの棚番号を予想してください。";
  nextSwap.hidden = false;
  nextSwap.textContent = swapStage.steps[0].button;
  resetSwap.hidden = true;
}

nextSwap.addEventListener("click", () => {
  const step = swapStage.steps[swapStage.index];
  swapStage.index += 1;
  swapRows.push(...step.rows);
  fillTable("swap-trace", swapRows);
  byId("swap-result").textContent = step.message;
  const next = swapStage.steps[swapStage.index];
  if (next) {
    nextSwap.textContent = next.button;
  } else {
    resetSwap.hidden = false;
    resetSwap.focus({preventScroll: true});
    nextSwap.hidden = true;
  }
});
resetSwap.addEventListener("click", () => {
  resetShelfSwap();
  nextSwap.focus({preventScroll: true});
});
swapControls.addEventListener("change", resetShelfSwap);
resetShelfSwap();

const shelfTable = {caption: "更新前の棚割", headers: ["便", "棚番号"], rows: [["A", 10], ["B", 20]]};
const shelfReview = {href: "#lab", label: "AとBの棚番号を見比べ、どの段階で拒否されるかを確かめる"};

startQuiz([
  {
    purpose: "本文の確認",
    level: "文の終了時に検査",
    title: "最初に拒否されるのはどの操作？",
    context: "棚番号は各文の終了時に一意性を調べます。一つのトランザクションで、文①でAを20に、文②でBを10に変更してからCOMMITします。最初に拒否される操作を選んでください。",
    table: shelfTable,
    options: ["文①", "文②", "COMMIT", "拒否されない"],
    correct: 0,
    why: "文①の変更案はAもBも棚20です。文①の終了時に違反が分かるため、文②の交換は始まりません。例題と同じく更新を取り消すと、確定値はA=10、B=20です。",
    hints: [
      "",
      "文②を始める前に、文①でAを20にした案が検査されます。Bはまだ20です。",
      "各文の終了時に検査します。文①の終了時点で20が重複するため、COMMITまで進みません。",
      "最終的には20と10になる計画ですが、文①と文②は別々に実行されます。文①で生じる20の重複を確認します。"
    ],
    solutionTable: {caption: "拒否された案と確定値", headers: ["段階", "便A", "便B"], rows: [["文①の変更案", 20, 20], ["取消し後の確定値", 10, 20]]},
    revisit: shelfReview
  },
  {
    purpose: "本文の確認",
    level: "COMMIT時に検査",
    title: "2文目を省いてCOMMITすると？",
    context: "棚番号の一意性はCOMMIT時に調べます。文①でAを20に変更したあと、Bを変えずにCOMMITします。失敗したら全体を取り消します。どの操作が拒否されるかと、最後の確定値を選んでください。",
    table: shelfTable,
    options: ["文①で拒否、確定値はA=10・B=20", "COMMIT成功、確定値はA=20・B=20", "COMMITで拒否、確定値はA=10・B=20", "COMMIT成功、確定値はA=20・B=10"],
    correct: 2,
    why: "文①のあとはAもBも20です。検査を遅らせているため一時的に受理しますが、そのままCOMMITすると重複が見つかります。取消し後は変更前の値が残ります。",
    hints: [
      "文①で重複は発生しますが、この設定で検査するのはCOMMIT時です。",
      "COMMIT時には一意制約を満たす必要があります。AもBも20なので確定できません。",
      "",
      "文①が変更するのはAだけです。この手順にはBを10へ移す文がありません。"
    ],
    revisit: shelfReview
  },
  {
    purpose: "初見の条件",
    level: "更新順の設計",
    title: "一意性を守ったまま検査順を交換できるのは？",
    context: "検査機PとQの検査順を交換します。順番号は必須で、1・2・3が使えます。各文の終了時に一意性を検査し、各文で1台を更新します。全ての文を通過し、最後にP=2・Q=1になる順序を選んでください。",
    table: {caption: "交換前の順番号", headers: ["検査機", "順番号"], rows: [["P", 1], ["Q", 2]]},
    options: ["Pを2、次にQを1", "Qを1、次にPを2", "Pを3、次にQを2、最後にPを1", "Pを3、次にQを1、最後にPを2"],
    correct: 3,
    why: "空いている3へPを移すと、Qに1を割り当てられます。Qが離れた2へPを移せば交換が完了します。",
    hints: [
      "最初の文でPとQがともに2になり、そこで拒否されます。",
      "最初の文でPとQがともに1になり、そこで拒否されます。",
      "各文は通りますが、Qは2のままで、最後にPが1へ戻ります。目的の並びを確かめます。",
      ""
    ],
    solutionSteps: [
      ["1文目のあとを見る", "Pを空いている3へ移します。P=3、Q=2。1が空きます。"],
      ["2文目のあとを見る", "Qを1へ移します。P=3、Q=1。2が空きます。"],
      ["3文目のあとを見る", "Pを2へ移します。P=2、Q=1。交換できました。"]
    ],
    revisit: shelfReview
  },
  {
    purpose: "初見の条件",
    level: "外部キーの削除規則",
    title: "修理票T1を消すと、どの明細が残る？",
    context: "親となる修理票はT1・T2です。部品明細の票番号は必須の外部キーで、削除規則はON DELETE CASCADEです。T1を削除して確定したあとに残る「修理票／明細」を選んでください。",
    table: {caption: "削除前の部品明細", headers: ["明細", "票番号"], rows: [["a", "T1"], ["b", "T1"], ["c", "T2"]]},
    options: ["T1・T2／a・b・c", "T2／c", "T2／a・b・c（a・bの票番号はNULL）", "T2／明細なし"],
    correct: 1,
    why: "T1を参照するa・bは、T1と一緒に削除されます。cはT2を参照するので、T2とともに残ります。",
    hints: [
      "これは親の削除を拒んだときに残る行です。CASCADEでは削除対象の親に対応する明細を一緒に削除します。",
      "",
      "参照列をNULLにするのはSET NULLの動作です。今回の規則はCASCADEで、票番号は必須です。",
      "cの参照先はT2です。削除するT1を参照しているのはaとbだけです。"
    ],
    solutionTable: {caption: "削除後に残る全部品明細（修理票はT2のみ）", headers: ["明細", "票番号"], rows: [["c", "T2"]]},
    revisit: {href: "#delete-references", label: "便Aを消したときに参照先がなくなる明細を見直す"}
  }
]);
