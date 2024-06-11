#!/bin/sh

sed -i "s|\${_IMAGE}|${_IMAGE}|g" values.yaml
sed -i "s|\${SHORT_SHA}|${SHORT_SHA}|g" values.yaml
sed -i "s|\${_INGRESS_CLASS_NAME}|${_INGRESS_CLASS_NAME}|g" values.yaml
sed -i "s|\${_INGRESS_URL}|${_INGRESS_URL}|g" values.yaml
sed -i "s|\${_CLUSTER_ISSUER}|${_CLUSTER_ISSUER}|g" values.yaml
sed -i "s|\${_PROM_LABEL_KEY}|${_PROM_LABEL_KEY}|g" values.yaml
sed -i "s|\${_PROM_LABEL_VALUE}|${_PROM_LABEL_VALUE}|g" values.yaml
sed -i "s|\${_LOBE_CHAT_SECRET}|${_LOBE_CHAT_SECRET}|g" values.yaml
sed -i "s|\${_KEYCLOAK_DOMAIN}|${_KEYCLOAK_DOMAIN}|g" values.yaml
sed -i "s|\${_KEYCLOAK_OPS_REALM}|${_KEYCLOAK_OPS_REALM}|g" values.yaml

_COOKIE=$(dd if=/dev/urandom bs=32 count=1 2>/dev/null | base64 | tr -d '\n' | tr '+/' '-_'; echo)

sed -i "s|\${_COOKIE}|${_COOKIE}|g" values.yaml
