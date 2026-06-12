let tree;
let current;

let historyStack = [];
let pathStack = [];

/* =========================
   初始化
========================= */

async function init(){

    const md =
        await fetch("wheel.md")
        .then(r=>r.text());

    tree = parse(md);

    current = tree;

    render();
}

/* =========================
   Markdown解析
========================= */

function parse(md){

    const lines =
        md.split("\n")
          .filter(l=>l.trim());

    const root = {
        children:[]
    };

    const stack = [
        {
            level:-1,
            node:root
        }
    ];

    lines.forEach(line=>{

        const indent =
            line.match(/^ */)[0].length;

        const level =
            indent / 2;

        const raw =
            line.replace(/^ *[-*] /,"");

        const parts =
            raw.split("|")
               .map(s=>s.trim());

        const text =
            parts[0] || "";

        const emotion =
            parts[1] || "";

        const type =
            line.trim().startsWith("*")
            ? "action"
            : "node";

        const node = {
            text,
            emotion,
            type,
            children:[]
        };

        while(
            stack.length &&
            stack[stack.length-1].level >= level
        ){
            stack.pop();
        }

        stack[
            stack.length-1
        ].node.children.push(node);

        stack.push({
            level,
            node
        });

    });

    return root.children[0];
}

/* =========================
   渲染
========================= */

function render(){

    document.getElementById("title")
        .innerText =
            current.text || "行动轮盘";

    document.getElementById("breadcrumb")
        .innerText =
            pathStack.join(" > ");

    const app =
        document.getElementById("app");

    app.innerHTML = "";

    const nodes =
        current.children.filter(
            n=>n.type==="node"
        );

    const actions =
        current.children.filter(
            n=>n.type==="action"
        );

    if(nodes.length){

        drawWheel(app,nodes);

        if(actions.length){

            renderActions(
                app,
                actions
            );

        }

    }else{

        renderTerminalPanel(
            app,
            actions
        );

    }

    renderNavigation(app);
}

/* =========================
   轮盘
========================= */

function drawWheel(app,nodes){

    const wheel =
        document.createElement("div");

    wheel.id = "wheel";

    const radius = 150;

    nodes.forEach((n,i)=>{

        const angle =
            (Math.PI*2/nodes.length)*i
            -Math.PI/2;

        const x =
            210 +
            radius*Math.cos(angle)
            -60;

        const y =
            210 +
            radius*Math.sin(angle)
            -60;

        const btn =
            document.createElement("button");

        btn.className="node";

        btn.style.left=x+"px";
        btn.style.top=y+"px";

        btn.innerHTML=`
            <div>${n.text}</div>
            <div style="font-size:11px;color:#888">
                ${n.emotion || ""}
            </div>
        `;

        btn.onclick=()=>{

            historyStack.push(current);

            pathStack.push(n.text);

            current = n;

            render();
        };

        wheel.appendChild(btn);

    });

    const center =
        document.createElement("div");

    center.className="center";

    center.innerText="🌱";

    wheel.appendChild(center);

    app.appendChild(wheel);
}

/* =========================
   混合节点行动区
========================= */

function renderActions(app,actions){

    const panel =
        document.createElement("div");

    panel.className="panel";

    panel.innerHTML=`
        <div class="title">
            🌱 现在就可以试试
        </div>

        <div class="emotion">
            不一定要继续分析，
            也可以直接行动。
        </div>
    `;

    actions.forEach(a=>{

        const btn =
            document.createElement("button");

        btn.className="btn";

        btn.innerHTML=`
            <b>${a.text}</b><br>
            <span style="font-size:12px;color:#888">
                ${a.emotion || ""}
            </span>
        `;

        btn.onclick=()=>{

            alert(
                "🌱 已记录：\n\n" +
                a.text
            );

        };

        panel.appendChild(btn);

    });

    app.appendChild(panel);
}

/* =========================
   终端行动面板
========================= */

function renderTerminalPanel(
    app,
    actions
){

    const panel =
        document.createElement("div");

    panel.className="panel";

    panel.innerHTML=`
        <div class="title">
            ${current.text}
        </div>

        <div class="emotion">
            ${
                current.emotion ||
                "你现在可能只是有点卡住。"
            }
        </div>

        <div class="action">
            下一步可以尝试：
        </div>
    `;

    actions.forEach(a=>{

        const btn =
            document.createElement("button");

        btn.className="btn";

        btn.innerHTML=`
            <b>${a.text}</b><br>
            <span style="font-size:12px;color:#888">
                ${a.emotion || ""}
            </span>
        `;

        btn.onclick=()=>{

            alert(
                "🌱 已记录：\n\n"+
                a.text
            );

        };

        panel.appendChild(btn);

    });

    app.appendChild(panel);
}

/* =========================
   导航按钮
========================= */

function renderNavigation(app){

    if(historyStack.length){

        const back =
            document.createElement("button");

        back.className =
            "btn primary";

        back.innerText =
            "← 返回上一层";

        back.onclick=()=>{

            current =
                historyStack.pop();

            pathStack.pop();

            render();
        };

        app.appendChild(back);
    }

    const restart =
        document.createElement("button");

    restart.className =
        "btn";

    restart.innerText =
        "重新开始";

    restart.onclick=()=>{

        historyStack = [];

        pathStack = [];

        current = tree;

        render();
    };

    app.appendChild(restart);
}

init();