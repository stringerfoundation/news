FROM public.ecr.aws/aws-cli/aws-cli:2.43.0 AS aws-cli
FROM node:24-bookworm-slim
COPY --from=aws-cli /usr/local/aws-cli/ /usr/local/aws-cli/
RUN ln -s /usr/local/aws-cli/v2/current/bin/aws /usr/local/bin/aws \
    && aws --version && npm install --global pnpm@11.18.0
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY *.ts ./
COPY relay/ relay/
COPY locales/ locales/
COPY sources/ sources/
COPY scripts/ scripts/
COPY deploy/linux-feed/*.ts deploy/linux-feed/
USER node
ENV THUMBNAIL_CACHE=/state/thumbnails
ENTRYPOINT ["node", "--import", "tsx", "deploy/linux-feed/publish.ts"]
