const music = document.querySelector("#music");
    if (music) {
      const observer = new IntersectionObserver((entries, instance) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        instance.disconnect();
        requestAnimationFrame(() => import("./music.js?v=3.1.3"));
      }, { rootMargin: "300px 0px" });
      observer.observe(music);
    }


/* Browser-based everyday tools: calendar, timer, stopwatch, and calculator. */
function initQuickToolDialog() {
  const dialog = document.querySelector("#quick-tool-dialog");
  if (!dialog) return;
  const title = dialog.querySelector("#quick-tool-dialog-title");
  const closes = [...dialog.querySelectorAll("[data-close-tool]")];
  const labels = { calendar: "Calendar", timer: "Countdown timer", stopwatch: "Stopwatch", calculator: "Calculator" };
  document.querySelectorAll("[data-open-tool]").forEach((button) => {
    button.addEventListener("click", () => {
      const tool = button.dataset.openTool;
      dialog.querySelectorAll("[data-tool-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.toolPanel !== tool;
      });
      title.textContent = labels[tool] || "Quick tool";
      if (!dialog.open) dialog.showModal();
      const activeClose = tool === "calendar" ? dialog.querySelector(".quick-tool-calendar-close") : dialog.querySelector(".quick-tool-close");
      activeClose?.focus();
    });
  });
  closes.forEach((button) => button.addEventListener("click", () => dialog.close()));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
initQuickToolDialog();

function initQuickTools() {
  const $ = (selector) => document.querySelector(selector);
  const timerDisplay = $("#timer-display");
  if (timerDisplay) {
    let remaining = 300000, endAt = 0, timerId = 0, running = false;
    const minutes = $("#timer-minutes"), seconds = $("#timer-seconds-input");
    const status = $("#timer-status"), start = $("#timer-start");
    const format = (ms) => {
      const total = Math.max(0, Math.ceil(ms / 1000));
      return `${String(Math.floor(total / 60)).padStart(2,"0")}:${String(total % 60).padStart(2,"0")}`;
    };
    const paint = () => { timerDisplay.textContent = format(remaining); };
    const stop = () => { window.clearInterval(timerId); timerId = 0; running = false; start.textContent = "Start"; };
    const tick = () => {
      remaining = Math.max(0, endAt - Date.now()); paint();
      if (remaining <= 0) {
        stop(); status.textContent = "Time is up!"; start.textContent = "Start";
        try { if ("vibrate" in navigator) navigator.vibrate([180,90,180]); } catch {}
      }
    };
    const readInputs = () => Math.min(59994000, (Math.max(0, Number(minutes.value)||0)*60 + Math.min(59,Math.max(0,Number(seconds.value)||0)))*1000);
    start.addEventListener("click", () => {
      if (running) { remaining = Math.max(0,endAt-Date.now()); stop(); status.textContent = "Paused."; paint(); return; }
      if (remaining <= 0) remaining = readInputs();
      if (remaining <= 0) { status.textContent = "Set a duration first."; return; }
      endAt = Date.now()+remaining; running = true; start.textContent = "Pause"; status.textContent = "Counting down…";
      timerId = window.setInterval(tick,100); tick();
    });
    $("#timer-reset").addEventListener("click", () => { stop(); remaining=readInputs(); status.textContent="Timer reset."; paint(); });
    [minutes,seconds].forEach(input=>input.addEventListener("change",()=>{if(!running){remaining=readInputs();paint();status.textContent="Ready when you are.";}}));
    paint();
  }

  const watchDisplay=$("#stopwatch-display");
  if(watchDisplay){
    let elapsed=0, startedAt=0, interval=0, running=false, lastLap=0, lapCount=0;
    const start=$("#stopwatch-start"), lap=$("#stopwatch-lap"), status=$("#stopwatch-status"), laps=$("#stopwatch-laps");
    const format=(ms)=>{const cs=Math.floor(ms/10)%100,sec=Math.floor(ms/1000)%60,min=Math.floor(ms/60000);return `${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}.${String(cs).padStart(2,"0")}`;};
    const paint=()=>{watchDisplay.textContent=format(elapsed+(running?Date.now()-startedAt:0));};
    start.addEventListener("click",()=>{if(running){elapsed+=Date.now()-startedAt;running=false;clearInterval(interval);start.textContent="Resume";status.textContent="Paused.";}else{startedAt=Date.now();running=true;start.textContent="Pause";status.textContent="Measuring…";interval=window.setInterval(paint,31);}lap.disabled=!running;paint();});
    lap.addEventListener("click",()=>{if(!running)return;const total=elapsed+Date.now()-startedAt;lapCount++;const split=total-lastLap;lastLap=total;const item=document.createElement("li");const label=document.createElement("span"),value=document.createElement("strong");label.textContent=`Lap ${lapCount}`;value.textContent=format(split);item.append(label,value);laps.prepend(item);});
    $("#stopwatch-reset").addEventListener("click",()=>{clearInterval(interval);elapsed=0;startedAt=0;lastLap=0;lapCount=0;running=false;start.textContent="Start";lap.disabled=true;laps.replaceChildren();status.textContent="Ready to measure.";paint();});
    paint();
  }

  const display=$("#calculator-display"), keys=$("#calculator-keys");
  if(display&&keys){
    let current="0",stored=null,operator=null,replace=true;
    const paint=()=>{display.value=current;};
    const calculate=()=>{if(stored===null||!operator)return;const a=stored,b=Number(current);let result=operator==="+"?a+b:operator==="-"?a-b:operator==="*"?a*b:b===0?NaN:a/b;current=Number.isFinite(result)?String(Number(result.toPrecision(11))):"Error";stored=null;operator=null;replace=true;};
    keys.addEventListener("click",(event)=>{const button=event.target.closest("button[data-calc]");if(!button)return;const key=button.dataset.calc;
      if(key==="clear"){current="0";stored=null;operator=null;replace=true;}
      else if(key==="sign"&&current!=="0"&&current!=="Error"){current=String(-Number(current));}
      else if(key==="percent"&&current!=="Error"){current=String(Number(current)/100);}
      else if(["+","-","*","/"].includes(key)){if(operator&&!replace)calculate();stored=Number(current);operator=key;replace=true;}
      else if(key==="="){calculate();}
      else if(key==="."){if(replace){current="0.";replace=false;}else if(!current.includes("."))current+=".";}
      else if(/^\d$/.test(key)){if(current==="Error"||replace){current=key;replace=false;}else if(current.length<14)current=current==="0"?key:current+key;}
      paint();
    });
    paint();
  }
}
initQuickTools();
