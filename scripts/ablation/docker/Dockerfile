# The ablation image: one per task (node_modules come from the task base's lockfile), same base and
# layers otherwise. image.py assembles the build context: node/ (the host's Node), claude (the
# pinned Claude Code binary), the Playwright headless shell, the base's package.json and lockfile,
# and the abl-* scripts. Runs use --network none; only the build has network.
FROM ubuntu:24.04@sha256:168a88cc61bdd95c8f871e3903d4e0a525e340c2b28a70dadd6d1503ecc7c391

# The stock `ubuntu` user (uid 1000) goes, so /home shows only `agent`. `agent` gets the host
# user's uid so files copied in with `docker cp -a` keep a usable owner. Its HOME starts empty:
# no skeleton dotfiles; the run copies the condition's HOME in.
ARG UID=1000
RUN userdel -r ubuntu 2>/dev/null; \
    apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      git python3 socat ca-certificates curl procps ripgrep less \
    && rm -rf /var/lib/apt/lists/* \
    && useradd -M -u ${UID} -s /bin/bash agent && mkdir -p /home/agent /work/repo \
    && chown agent:agent /home/agent /work /work/repo && chmod 755 /home/agent

COPY node /opt/node
ENV PATH=/opt/node/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

# node_modules for the base's lockfile, git-ignored in every condition (the base's .gitignore and
# .git/info/exclude). The condition tree is copied over this directory at run time.
COPY package.json package-lock.json /work/repo/
RUN cd /work/repo && npm ci --ignore-scripts --no-audit --no-fund && rm -rf /root/.npm \
    && node_modules/.bin/playwright install-deps chromium \
    && rm -rf /var/lib/apt/lists/* && chown -R agent:agent /work

# The headless shell Playwright's chromium.launch() uses, where Playwright looks without any env
# var: identical in every condition.
COPY --chown=agent:agent ms-playwright /home/agent/.cache/ms-playwright

COPY claude /usr/local/bin/claude
COPY abl-agent abl-post /usr/local/bin/
RUN chmod 755 /usr/local/bin/claude /usr/local/bin/abl-agent /usr/local/bin/abl-post

CMD ["sleep", "infinity"]
