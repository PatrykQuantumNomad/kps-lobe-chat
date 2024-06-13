#!/bin/sh

VALUES_YAML_PATH="helm/values.yaml"

sed -i "s|\${_IMAGE}|${_IMAGE}|g" "$VALUES_YAML_PATH"
sed -i "s|\${SHORT_SHA}|${SHORT_SHA}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_INGRESS_CLASS_NAME}|${_INGRESS_CLASS_NAME}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_INGRESS_HOSTNAME}|${_INGRESS_HOSTNAME}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_CLUSTER_ISSUER}|${_CLUSTER_ISSUER}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_PROM_LABEL_KEY}|${_PROM_LABEL_KEY}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_PROM_LABEL_VALUE}|${_PROM_LABEL_VALUE}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_LOBE_CHAT_SECRET}|${_LOBE_CHAT_SECRET}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_KEYCLOAK_DOMAIN}|${_KEYCLOAK_DOMAIN}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_KEYCLOAK_OPS_REALM}|${_KEYCLOAK_OPS_REALM}|g" "$VALUES_YAML_PATH"

_COOKIE=$(dd if=/dev/urandom bs=32 count=1 2>/dev/null | base64 | tr -d '\n' | tr '+/' '-_'; echo)

sed -i "s|\${_COOKIE}|${_COOKIE}|g" "$VALUES_YAML_PATH"

sed -i "s|\${_INGRESS_HOSTNAME}|${_INGRESS_HOSTNAME}|g" "next-sitemap.config.mjs"

sed -i "s|\${_AGENT_REPO_HOSTNAME}|${_AGENT_REPO_HOSTNAME}|g" "$VALUES_YAML_PATH"
sed -i "s|\${_PLUGIN_REPO_HOSTNAME}|${_PLUGIN_REPO_HOSTNAME}|g" "$VALUES_YAML_PATH"

# These to .env file to support the nextjs build which requires these vars
echo -e "AGENTS_INDEX_URL=https://${_AGENT_REPO_HOSTNAME}\nPLUGINS_INDEX_URL=https://${_PLUGIN_REPO_HOSTNAME}" > .env
