# I build the pinned DSH host plus probe HTTP for Cloud Run. Read me when deploying real DSH. Skip me for the slim DeepSeek-only gateway.
FROM node:22.20-bookworm
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.7.0 --activate \
  && mkdir -p /var/data && chmod 777 /var/data
COPY . .
ENV DSH_PIN=99f6f02fecdb7dff40c3fbc9470f5907c29f74ca
RUN printf '%s\n' "$DSH_PIN" > vendor/deepseek-harness/.dsh-pin \
  && pnpm --dir vendor/deepseek-harness install --frozen-lockfile || true \
  && npm --prefix vendor/deepseek-harness run build:lib \
  && pnpm install --frozen-lockfile \
  && node --input-type=module -e "import { bootstrapDshProfile } from './scripts/bootstrap-dsh-profile.mjs'; await bootstrapDshProfile()"
ENV NODE_ENV=production
ENV DATA_DIR=/var/data
ENV DSH_TELEMETRY_DISABLED=1
ENV QUEQIAO_LLM_PROVIDER=deepseek-official
EXPOSE 8080
CMD ["node", "scripts/start.mjs"]
