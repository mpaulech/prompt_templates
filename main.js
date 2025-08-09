// Parse prompts from a markdown file
// Each prompt is divided by a random number of '-' lines
// Each prompt has a header (name) and a body


export function parsePrompts(markdown) {
    // Split by lines that are only dashes (3 or more), possibly surrounded by whitespace
    const promptBlocks = markdown.split(/\n\s*-{3,}\s*\n/g).filter(block => block.trim() !== '');
    return promptBlocks.map(block => {
        // Header is the first non-empty line
        const lines = block.split('\n');
        const headerIndex = lines.findIndex(line => line.trim() !== '');
        const header = lines[headerIndex]?.trim() || '';
        // Body is everything after the header
        const body = lines.slice(headerIndex + 1).join('\n').trim();
        return { name: header, content: body };
    });
}

// Fetch and render prompts
document.addEventListener('DOMContentLoaded', async () => {
    const res = await fetch('prompts.md');
    const text = await res.text();
    const prompts = parsePrompts(text);
    const list = document.getElementById('prompt-list');
    const content = document.getElementById('prompt-content');
    // Theme logic
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const THEME_KEY = 'theme';
    function setTheme(theme) {
        if (theme === 'dark') {
            body.classList.add('dark-theme');
            body.classList.remove('light-theme');
            themeToggle.textContent = '☀️ Light';
        } else {
            body.classList.add('light-theme');
            body.classList.remove('dark-theme');
            themeToggle.textContent = '🌙 Dark';
        }
        localStorage.setItem(THEME_KEY, theme);
    }
    // Load saved theme or system preference
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
    themeToggle.addEventListener('click', () => {
        const isDark = body.classList.contains('dark-theme');
        setTheme(isDark ? 'light' : 'dark');
    });

    // Prompts logic
    prompts.forEach((prompt, idx) => {
        const item = document.createElement('div');
        item.className = 'prompt-name';
        item.textContent = prompt.name;
        item.tabIndex = 0;
        item.addEventListener('click', () => {
            renderPrompt(prompt);
        });
        item.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                renderPrompt(prompt);
            }
        });
        list.appendChild(item);
    });
    if (prompts.length > 0) renderPrompt(prompts[0]);
    function renderPrompt(prompt) {
        content.innerHTML = `
            <h2>${prompt.name}</h2>
            <div style="display: flex; justify-content: flex-end; align-items: center; margin-bottom: 8px;">
                <button id="copy-btn" class="copy-btn">Copy to Clipboard</button>
            </div>
            <pre id="prompt-text">${prompt.content}</pre>
        `;
        const copyBtn = document.getElementById('copy-btn');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(prompt.content)
                .then(() => {
                    copyBtn.textContent = 'Copied!';
                    setTimeout(() => copyBtn.textContent = 'Copy to Clipboard', 1200);
                })
                .catch(() => {
                    copyBtn.textContent = 'Failed!';
                    setTimeout(() => copyBtn.textContent = 'Copy to Clipboard', 1200);
                });
        });
    }
    
        function renderPrompt(prompt) {
            // Replace {placeholder} with textarea, keep track of names
            const placeholderRegex = /\{([a-zA-Z0-9_]+)\}/g;
            let idx = 0;
            let placeholders = [];
            let html = prompt.content.replace(placeholderRegex, (match, name) => {
                placeholders.push(name);
                return `<textarea class="ph-input" data-ph="${name}" rows="1" style="vertical-align:middle;min-width:80px;"></textarea>`;
            });
            // Render as markdown-like (simple)
            html = html.replace(/\n/g, '<br>');
            content.innerHTML = html;
        
            // Add build button if there are placeholders
            if (placeholders.length > 0) {
                // Focus the first textarea after rendering
                setTimeout(() => {
                    const firstInput = content.querySelector('.ph-input');
                    if (firstInput) firstInput.focus();
                }, 0);

                const buildBtn = document.createElement('button');
                buildBtn.textContent = 'Build';
                buildBtn.style.marginTop = '24px';
                buildBtn.style.background = '';
                buildBtn.onclick = () => {
                    let final = prompt.content;
                    const inputs = content.querySelectorAll('.ph-input');
                    inputs.forEach(input => {
                        const val = input.value;
                        const ph = input.getAttribute('data-ph');
                        // Replace all occurrences of this placeholder
                        final = final.replace(new RegExp('\\{' + ph + '\\}', 'g'), val);
                    });
                    // Show result below button
                    let result = content.querySelector('.final-result');
                    if (!result) {
                        result = document.createElement('div');
                        result.className = 'final-result';
                        result.style.marginTop = '16px';
                        result.style.background = '#f3f4f6';
                        result.style.padding = '12px';
                        result.style.borderRadius = '6px';
                        result.style.position = 'relative';
                        content.appendChild(result);
                    }
                    result.innerHTML = `
                        <button class="copy-btn" style="position:absolute;top:12px;right:12px;">Copy to Clipboard</button>
                        <div class="final-text" style="white-space:pre-wrap;">${final}</div>
                    `;
                    const copyBtn = result.querySelector('.copy-btn');
                    const finalText = result.querySelector('.final-text');
                    copyBtn.addEventListener('click', () => {
                        navigator.clipboard.writeText(finalText.textContent)
                            .then(() => {
                                copyBtn.textContent = 'Copied!';
                                setTimeout(() => copyBtn.textContent = 'Copy to Clipboard', 1200);
                            })
                            .catch(() => {
                                copyBtn.textContent = 'Failed!';
                                setTimeout(() => copyBtn.textContent = 'Copy to Clipboard', 1200);
                            });
                    });
                };
                content.appendChild(document.createElement('br'));
                content.appendChild(buildBtn);
            }
        }
});
