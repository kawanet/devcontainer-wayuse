import {defineConfig} from "@wayuse/build"
import pkg from "./package.json" with {type: "json"}

const initializeCommand = `
docker run --rm --user "$(id -u):$(id -g)" -v "\${localWorkspaceFolder}:/w" -w /w \
    -e HOME="/tmp" \
    node:26-trixie \
    sh -c "SKIP_CLEAN=YES npm install && npx wayuse build"
`.trim()

// Outside of the home volume, so a key goes away with its container.
const postCreateCommand = `
if [ -n "$SSH_AUTHORIZED_KEYS" ]; then \
    sudo mkdir -p /etc/xdg/wayuse/ssh && \
    echo "$SSH_AUTHORIZED_KEYS" | sudo tee /etc/xdg/wayuse/ssh/authorized_keys > /dev/null; \
fi
`.trim()

export default defineConfig({
    output: {
        dir: ".devcontainer",
        runner: "devcontainer",
    },
    user: {
        name: "wayuse",
        sudo: true,
    },
    docker: {
        from: "node:26-trixie",
        env: {
            EDITOR: "vim",
            WAYUSE_JWT_PUBLIC_KEY: true,
            WAYUSE_SCREEN_OUTPUTS: true,
        },
        ports: [
            // wayuse
            "127.0.0.1:9580:9580",
            // OpenCode
            // "127.0.0.1:4096:14096",
            // VS Code
            // "127.0.0.1:8000:18000",
            // CDP
            // "127.0.0.1:9222:19222",
        ],
        hostname: pkg.name,
        homeVolume: "devcontainer_wayuse_home_wayuse",
        workspaceFolder: "/workspaces/wayuse",
    },
    node: {
        version: "none",
    },
    apps: {
        chrome: {
            channel: "stable",
            env: {
                LANGUAGE: "en",
            },
            policies: {
                BrowserGuestModeEnabled: false,
                BrowserAddPersonEnabled: false,
            },
        },
        opencode: {},
        redir: {
            ports: {
                // OpenCode
                // 14096: "127.0.0.1:4096",
                // VS Code
                // 18000: "127.0.0.1:8000",
                // CDP
                // 19222: "127.0.0.1:9222",
            },
        },
        // vscode: {},
    },
    timezone: "Asia/Tokyo",
    screen: {
        outputs: 1,
        width: 1280,
        height: 960,
    },
    packages: [
        "fonts-noto-core",
        "fonts-noto-cjk",
        "fonts-noto-color-emoji",
        "git",
        "make",
        "vim",
    ],
    terminal: {
        exec: {},
        run: {
            bash: {
                command: "/usr/bin/bash",
                description: "Bash shell",
            },
            claude: {
                command: "command -v claude || curl -fsSL https://claude.ai/install.sh | bash && exec claude",
                description: "Claude Code CLI",
            },
            codex: {
                command: "command -v codex || curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=1 bash && exec codex --sandbox danger-full-access --ask-for-approval on-request",
                description: "Codex CLI",
            },
            antigravity: {
                command: "command -v agy || curl -fsSL https://antigravity.google/cli/install.sh | bash && exec agy",
                description: "Antigravity CLI",
            },
            grok: {
                command: "command -v grok || curl -fsSL https://grok.com/product/build/install.sh | bash && exec grok",
                description: "Grok CLI",
            },
            copilot: {
                command: "command -v copilot || curl -fsSL https://gh.io/copilot-install | bash && exec copilot",
                description: "Copilot CLI",
            },
        },
        ssh: {
            inheritContext: true,
        },
    },
    devcontainer: {
        initializeCommand,
        postCreateCommand,
    },
})
