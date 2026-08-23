FROM node:22-bookworm-slim
WORKDIR /app
COPY server.mjs package.json README.md ./
RUN mkdir -p /var/data && chmod 777 /var/data
ENV NODE_ENV=production
ENV DATA_DIR=/var/data
EXPOSE 8080
CMD ["node", "server.mjs"]
