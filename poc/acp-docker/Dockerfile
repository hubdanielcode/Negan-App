FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    bash \
    git \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -u 10001 -s /bin/bash negan
USER negan
ENV HOME=/home/negan
ENV PATH="/home/negan/.local/bin:${PATH}"

RUN curl -fsSL https://antigravity.google/cli/install.sh | bash

WORKDIR /workspace
ENTRYPOINT ["agy"]
