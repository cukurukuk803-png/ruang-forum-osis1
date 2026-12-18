FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package*.json ./
RUN --mount=type=secret,id=build_ca if [ -f /run/secrets/build_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/build_ca; fi; npm ci --omit=dev --fetch-retries=1
COPY --chown=node:node index.html schema.sql server.mjs ./
COPY --chown=node:node assets ./assets
COPY --chown=node:node css ./css
COPY --chown=node:node js ./js
COPY --chown=node:node fictur ./fictur
ENV NODE_ENV=production PORT=3000
USER node
EXPOSE 3000
CMD ["npm","start"]
