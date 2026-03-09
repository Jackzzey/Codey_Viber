function loadAce(callback) {
  const script = document.createElement("script");
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/ace/1.23.4/ace.js";
  script.onload = callback;
  document.head.appendChild(script);
}

const styles = {
  app: {
    root: {
      fontFamily: "Inter, sans-serif",
      background: "#000000",
      color: "#E0E0E0",
      height: "100%",
      width: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "stretch",
      padding: "0",
      boxSizing: "border-box"
    },

    mainColumn: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      width: "100%",
      flex: "1",
      padding: "20px",
      boxSizing: "border-box",
      overflow: "hidden"
    },

    rowStacked: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      width: "100%",
      flex: "1"
    }
  },

  header: {
    container: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "8px 16px",
      background: "linear-gradient(90deg, #24242B, #9963F1)",
      borderRadius: "0",
      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.3)",
      flexShrink: "0"
    },

    title: {
      margin: "0",
      fontSize: "18px",
      fontWeight: "700",
      color: "#BB86FC"
    },

    nav: {
      display: "flex",
      gap: "8px"
    },

    navButton: {
      background: "#2C2C2C",
      color: "#BB86FC",
      border: "none",
      padding: "8px 16px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "600",
      transition: "all 0.3s ease"
    },

    navButtonHover: {
      background: "#3D3D3D",
      color: "#FFFFFF"
    }
  },

  chatPanel: {
    container: {
      display: "flex",
      flexDirection: "column",
      flex: "1",
      minWidth: "0",
      height: "100%",
      background: "#1E1E1E",
      border: "1px solid #333",
      borderRadius: "16px",
      padding: "20px",
      overflowY: "auto",
      gap: "14px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.5)"
    },

    button: {
      background: "#BB86FC",
      color: "#121212",
      border: "none",
      borderRadius: "10px",
      padding: "12px 18px",
      cursor: "pointer",
      fontWeight: "600",
      transition: "all 0.2s ease"
    }
  },

  outputPanel: {
    container: {
      flex: "1",
      minWidth: "0",
      minHeight: "550px",
      background: "#1E1E1E",
      color: "#E0E0E0",
      border: "1px solid #333",
      borderRadius: "12px",
      padding: "20px",
      fontSize: "14px",
      overflow: "auto",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)"
    },

    runCodeContainer: {
      flex: "1",
      width: "100%",
      minHeight: "550px",
      background: "#1E1E1E",
      color: "#E0E0E0",
      border: "1px solid #333",
      borderRadius: "12px",
      padding: "20px",
      fontSize: "14px",
      height: "400px",
      overflow: "hidden",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)"
    }
  },

  history: {
    container: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      background: "#121212",
    },

    group: {
      border: "1px solid #333",
      borderRadius: "12px",
      padding: "12px",
      background: "#1F1F1F",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)"
    },

    titleDiv: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "12px"
    },

    title: {
      fontWeight: "600",
      fontSize: "15px",
      color: "#BB86FC",
      marginLeft: "10px"
    },

    deleteButton: {
      background: "#CF6679",
      color: "#121212",
      borderRadius: "6px",
      padding: "4px 8px",
      cursor: "pointer",
      fontWeight: "600",
      transition: "all 0.2s ease"
    },

    versionButton: {
      marginRight: "8px",
      padding: "6px 12px",
      background: "#BB86FC",
      marginTop: "10px",
      color: "#121212",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontWeight: "600",
      transition: "all 0.2s ease"
    }
  }
};





HTMLElement.prototype.applyStyles = function (styleObj) {
  for (let key in styleObj) this.style[key] = styleObj[key];
};



class App {
  constructor(parent) {
    this.root = parent;
    
    

    this.header = new Header(this.root, (page) => this.showPage(page), () => this.newChat());
    this.historyByPrompt = this.loadHistory();
    this.history = {};
    this.pages = {};
    this.pages.history = this.createHistoryPage();
    this.pages.home = this.createHomePage();


    this.activePrompt = null;
    this.showPage('home');
    this.restoreLastSession();
    //this.showPage('history');


  }

  

  loadHistory() {
    const h = JSON.parse(localStorage.getItem("vibeHistory") || "{}");

    
    for (let key in h) {
      if (!h[key].versions) {
        h[key] = { versions: h[key] };
      }
    }
    
    this.historyByPrompt = h;
    return h;
    
  }

  saveHistory() {
    localStorage.setItem("vibeHistory", JSON.stringify(this.historyByPrompt));
  }


  addToHistory(prompt, code) {
    let key;
    
    if (this.activePrompt){
      key = this.activePrompt;
    } else {
      key = prompt;
      this.activePrompt = key;
    }
    
    if (!this.historyByPrompt) this.historyByPrompt = {};
    
    if (!this.historyByPrompt[key]) {
      this.historyByPrompt[key] = { versions: [] };
    }
    
    
    this.historyByPrompt[key].versions.push({ prompt, code });

    localStorage.setItem("vibeHistory", JSON.stringify(this.historyByPrompt));

    this.historyPage.renderHistory();
  }

  

  createHomePage() {
    const div = document.createElement('div');
    div.applyStyles(styles.app.root);
    
    this.root.appendChild(div);
  
    const column = document.createElement('div');
    column.applyStyles(styles.app.mainColumn);
    div.appendChild(column);
  
    
    const outputRow = document.createElement('div');
    outputRow.applyStyles(styles.app.rowSideBySide);
    column.appendChild(outputRow);
  
    this.output = new OutputPanel(outputRow, this);
  
    
    const chatRow = document.createElement('div');
    column.appendChild(chatRow);
  
    this.chat = new ChatPanel(chatRow, this.output, this);
  
    return div;
  }



  createHistoryPage() {
    const div = document.createElement('div');
    div.applyStyles(styles.app.root);
    this.root.appendChild(div);

    const inner = document.createElement('div');
    inner.applyStyles(styles.history.container);
    div.appendChild(inner);

    this.historyPage = new History(inner, this);

    return div;
  }
  


  showPage(pageName){
    for (let key in this.pages){
      this.pages[key].style.display = key === pageName ? "" : 'none';
    }

    if (pageName === 'history' && this.historyPage) {
      this.historyPage.renderHistory();
    }
  }

  restoreLastSession() {
    this.loadHistory();

    const keys = Object.keys(this.historyByPrompt);
    if (keys.length === 0) return;

    const lastKey = keys[keys.length - 1];
    const group = this.historyByPrompt[lastKey];
    if (!group || !group.versions?.length) return;
    this.activePrompt = lastKey;
    

    this.loadVersion(lastKey, group.versions.length - 1);

  }


  newChat() {
    
    if (this.chat && this.chat.textarea) this.chat.textarea.value = '';

    
    if (this.output) this.output.elemCode.innerHTML = '';
    if (this.output) app.output.showCode('');;

    
    this.activePrompt = null;
    this.chat.conversation = [];
  }

  loadVersion(prompt, versionIndex){
    
    const group = this.historyByPrompt[prompt];
    if (!group) return;
    
    const version = group.versions[versionIndex];
    if (!version) return;

    this.activePrompt = prompt;
    this.chat.textarea.value = version.prompt;

    const code = version.code;
    this.output.showCode(code);
    this.output.runCode(code);
    this.chat.currentCode = code;
    this.showPage('home');
  }



}

class Header {
  constructor(parent, onNavigate, onNewChat) {
    this.parent = parent;
    this.onNavigate = onNavigate;

    
    this.ele = document.createElement('div');
    this.ele.applyStyles(styles.header.container);

    
    const title = document.createElement('h2');
    title.textContent = 'VibeCoder';
    title.applyStyles(styles.header.title);
    this.ele.appendChild(title);

    
    
    const nav = document.createElement('div');
    nav.applyStyles(styles.header.nav);
    
    const newChatBtn = document.createElement('button');
    newChatBtn.textContent = 'New Chat';
    newChatBtn.style.marginLeft = '10px';
    newChatBtn.onclick = onNewChat;
    newChatBtn.applyStyles(styles.header.navButton);
    newChatBtn.onmouseenter = () => newChatBtn.applyStyles(styles.header.navButtonHover);
    newChatBtn.onmouseleave = () => newChatBtn.applyStyles(styles.header.navButton);
    nav.appendChild(newChatBtn);
    
    const pages = ['home', 'history'];
    pages.forEach((p) => {
      const btn = document.createElement('button');
      btn.textContent = p.charAt(0).toUpperCase() + p.slice(1);
      btn.applyStyles(styles.header.navButton);
      btn.onmouseenter = () => Object.assign(btn.style, styles.header.navButtonHover);
      btn.onmouseleave = () => Object.assign(btn.style, styles.header.navButton);
      btn.onclick = () => this.onNavigate(p);
      nav.appendChild(btn);
    });

    this.ele.appendChild(nav);
    parent.appendChild(this.ele);
  }

 
}



class ChatPanel {
  constructor(parent, output, app) {
    this.app = app;
    this.output = output;
    this.ele = document.createElement('div');
    this.ele.applyStyles(styles.chatPanel.container);
    this.textarea = document.createElement('textarea');
    this.button = document.createElement('button');
    this.button.applyStyles(styles.chatPanel.button);
    this.button.textContent = 'Generate code';
    this.button.onclick = () =>  this.onSubmit();
    this.conversation = [];
    this.downloadBtn = document.createElement("button");
    this.downloadBtn.textContent = "Download Code";
    this.downloadBtn.onclick = () => this.downloadCode();
    this.currentCode = "";
    this.downloadBtn.applyStyles(styles.chatPanel.button);
    parent.appendChild(this.downloadBtn); 

    this.ele.append(this.textarea, this.button);
    parent.appendChild(this.ele);

    this.history = {}

    
  }
  
  onSubmit() { this.generateCode(this.textarea.value) };

  async generateCode(prompt) {
    
    if (!prompt) return;
    const key = this.app.activePrompt === prompt ? prompt : (this.app.activePrompt || prompt);
    
    const fullprompt = this.buildMemmoryPrompt(prompt);
    
    const code = await query(fullprompt);
    this.conversation.push(fullprompt);
    


    
    this.output.showCode(code);
    this.output.runCode(code);
    this.app.addToHistory(key, code);
    this.currentCode = code;
    this.textarea.value = "";
    
    
  }

  downloadCode(){
    if (!this.currentCode) {
        alert("No code to download yet.");
        return;
    }

  
    
    const file = new Blob([this.currentCode], { type: "text/javascript" });

  
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = "vibe_project.js";     

    
    document.body.appendChild(a);
    a.click();

   
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);


  }
  
  saveHistory() {
    localStorage.setItem(
      'vibeHistory',
      JSON.stringify(this.app.historyByPrompt)
    );
  }


  buildMemmoryPrompt(prompt) {
    let text = "";

    if (this.conversation.length > 0){
      for (let msg of this.conversation){
        text += `${msg}\n\n`;
      }
    }

    const key = this.app.activePrompt || prompt;
    const group = this.app.historyByPrompt?.[key];

    if (!group || !Array.isArray(group.versions)) {
      return `User: ${prompt}\nAI:`; 
    }

    const memory = group.versions
      .map(v => `Conversation so far: User: ${text}\nAI: ${v.code} Now update the code based on this new user instruction: "${v.prompt}`)
      .join("\n");

    return memory + `\nUser: ${prompt}\nAI:`;
  }


}

class OutputPanel {
  constructor(parent, app) {
    this.app = app;

    
    this.row = document.createElement('div');
    this.row.style.display = "flex";
    this.row.style.flexDirection = "row";
    this.row.style.gap = "20px";
    this.row.style.width = "100%";

    parent.appendChild(this.row);

    

    this.codeContainer = document.createElement("div");
    this.codeContainer.applyStyles(styles.outputPanel.container);
    this.codeContainer.style.width = "100%";
    this.codeContainer.style.height = "300px";
    this.codeContainer.style.flex = "1";
    this.row.appendChild(this.codeContainer);

    
    this.elemCode = document.createElement('div');
    this.elemCode.applyStyles(styles.outputPanel.runCodeContainer);
    this.elemCode.style.flex = "1";
    this.row.appendChild(this.elemCode);
  }

  initAce() {
    this.viewer = ace.edit(this.codeContainer);
    this.viewer.setTheme("ace/theme/monokai");
    this.viewer.session.setMode("ace/mode/javascript");
    this.viewer.setOptions({
      fontSize: "14px",
      readOnly: true,
      wrap: true,
      highlightActiveLine: false,
      showGutter: true
    });
  }

  getValue() {
    return this.viewer.getValue();
  }
  runCode(code) { 
    this.elemCode.innerHTML = ''; 
    const iframe = document.createElement('iframe'); 
    iframe.style.width = "100%"; 
    iframe.style.height = "100%"; 
    iframe.style.border = "none";
    iframe.style.overflow = "hidden"; 
    iframe.style.flex = "1"; 
    this.elemCode.appendChild(iframe); 
    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document; 
    iframeDoc.open(); 
    iframeDoc.write("<!DOCTYPE html><html><body><script>" + code + "<\/script></body></html>"); 
    iframeDoc.close(); 
  
        
  }


  showCode(text, language="javascript") {
    if (!this.viewer) {
      return;
    }
    
    
    this.viewer.session.setMode("ace/mode/" + language);
    this.viewer.setValue(text, -1);
  }
}
const genAppPrompt = (userPrompt) => `
You are an expert JavaScript developer and teacher.
Always respond ONLY with executable JavaScript code — never explanations, markdown, or text outside of code.

Behavior rules:
1. If the user's prompt describes an app, feature, or coding task — generate working pure JavaScript code that builds and runs everything dynamically (no HTML/CSS files). 
   - Use only document.createElement, appendChild, etc.
   - Include an output area for console.log() messages and errors.
   - Make the code self-contained and runnable as-is.
2. If the user's prompt is a normal question (not code-related), output JavaScript that creates a <div> on the page and displays your answer as visible text (do NOT use console.log).
   Example:
     User: "What is an API?"
     You should output:
       const p = document.createElement("p");
       p.textContent = "An API is an interface that allows software to communicate with other software.";
       document.body.appendChild(p);
3. Do not include comments, explanations, or markdown.
4. Output only JavaScript code that can be executed directly with new Function(...).
5. Always ensure the returned code runs without syntax errors.

User prompt:
${userPrompt}
`;


async function query(prompt) {
  
  console.log("Question asked");
  const response = await fetch(
    "https://router.huggingface.co/v1/chat/completions",
    {
      headers: { 
        Authorization: `Bearer ${"Your_API_Key"}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: genAppPrompt(prompt)// "What is the capital of Ireland?",
          },
        ],
        model: "openai/gpt-oss-20b:nscale",
        temperature: 0.7
      }),
    }
  );

  if (response.status === 429) {
    if (retries > 0) {
      console.warn(`Rate limit hit. Retrying in ${delay}ms...`);
      await new Promise(r => setTimeout(r, delay));
      return query(prompt, retries - 1, delay * 2); 
    } else {
      throw new Error("Too many requests, try again later.");
    }
  }

  const result = await response.json();
  const content = result.choices?.[0]?.message?.content || "Error";
  return content;
}


class History {
  constructor(parent, app) {
    this.app = app;
    this.parent = parent;
    this.ele = document.createElement('div');
    this.ele.applyStyles(styles.history.title);
    parent.appendChild(this.ele);
  }

  renderHistory() {
    this.ele.innerHTML = '<h3>Prompt History</h3>';
    
    const list = document.createElement('div');
    list.applyStyles(styles.history.container)

    const history = this.app.historyByPrompt || {};
    


    Object.keys(history).forEach(prompt => {
      
      const group = history[prompt];

      const groupDiv = document.createElement('div');
      groupDiv.applyStyles(styles.history.group);
      
      const titleDiv = document.createElement('div');
      titleDiv.applyStyles(styles.history.titleDiv);

      const title = document.createElement('span');
      title.textContent = prompt;
      

      const deleteAllBtn = document.createElement('button');
      deleteAllBtn.textContent = 'Delete All';
      Object.assign(deleteAllBtn.style, styles.history.deleteButton);
      deleteAllBtn.onclick = () => this.deletePrompt(prompt);

      titleDiv.appendChild(title);
      titleDiv.appendChild(deleteAllBtn);
      groupDiv.appendChild(titleDiv);
      
      if (!group || !Array.isArray(group.versions)) return;
      
      
      group.versions.forEach((entry, i) => {
        const versionBtn = document.createElement('button');
        versionBtn.textContent = 'Version ' + (i + 1);
        versionBtn.applyStyles(styles.history.versionButton);
        
        versionBtn.onclick = () => this.onSelect(entry.prompt, i);

        

        
        
        groupDiv.appendChild(versionBtn);
      });

      list.appendChild(groupDiv);
    });

    this.ele.appendChild(list);

    const clearBtn = document.createElement("button");
    clearBtn.textContent = "Clear All";
    clearBtn.className = "clear-history-btn";

    clearBtn.onclick = () => {
        if (confirm("Delete ALL history?")) {
            this.clearAllHistory();
        }
    };
    clearBtn.applyStyles(styles.history.deleteButton);
    this.ele.appendChild(clearBtn);


  }

  
  onSelect(prompt, index) {
    this.app.activePrompt = prompt;
    

    this.app.loadVersion(prompt, index);
  }

  
  deletePrompt(prompt) {
    if (!this.app.historyByPrompt) return;

    delete this.app.historyByPrompt[prompt];

    localStorage.setItem("vibeHistory", JSON.stringify(this.app.historyByPrompt));
    this.renderHistory();
  }

  clearAllHistory() {
    this.app.historyByPrompt = {};    
    localStorage.removeItem("vibeHistory"); 
          
    this.renderHistory();            
  }
}

document.body.style.background = "#000000";
document.body.style.color = "#E0E0E0";
document.body.style.margin = "0";
document.body.style.height = "100vh";


loadAce(() => {

  window.app = new App(document.body);

  
  app.output.initAce();
});